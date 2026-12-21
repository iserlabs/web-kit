/**
 * Reads Guesty's answer to `/instant-charge` and `/verify-payment` and says what
 * really happened. A reservation existing is not proof of money, and a payment
 * object is not proof of a booking, so this is the one place that decides, as a
 * pure function with no I/O.
 *
 * Kinds:
 *   confirmed         paid AND a confirmed reservation with a confirmation code. The only "booked".
 *   pending_auth      the bank wants its extra card check (3-D Secure). Nothing is charged yet.
 *   paid_unconfirmed  money moved, but we do not hold a confirmed booking.
 *   failed            the charge did not go through. Guesty creates no booking (or closes it).
 *   unknown           an answer we cannot read. Treated like a lost response: never retried.
 *
 * Failure is checked FIRST, ahead of paidAt: `{ status: FAILED, paidAt }` is a
 * charge that did not settle. Anything unrecognized is never "paid". Guesty's
 * docs print no payment status list; the readers accept the likely spellings
 * and refuse everything else. Proven live on a production hotel booking site; the
 * challenge here is GuestyPay's (Forter or Amaryllis), not Stripe's.
 */

const FAIL = /^(FAILED|DECLINED|ERROR|REFUSED|CANCEL\w*)$/;
const PAID = new Set(["SUCCEEDED", "PAID", "CAPTURED", "COMPLETED", "SUCCESS"]);
const PENDING_AUTH = new Set(["PENDING_AUTH", "REQUIRES_ACTION", "REQUIRES_AUTHENTICATION"]);
const BAD_RESERVATION =
  /^(CANCEL\w*|CLOSED|DECLINED|EXPIRED|INQUIRY|RESERVED|PENDING|AWAITING_PAYMENT)$/;

/** The 3-D Secure providers Guesty's v3 SDK can run (pay.guesty.com/tokenization/v3/init.js). */
const PROVIDERS = new Set(["Forter", "Amaryllis"]);
/** A real challenge is a few kilobytes. Anything far larger is not passed to a guest's browser. */
const CHALLENGE_MAX_BYTES = 32_000;

/**
 * The time budgets for one booking request. A hung call must end in our own
 * "unclear, call the guest" path, not in the platform killing the request in
 * silence, so the three add up to less than a 60-second route limit:
 * 10 s to get a token, 30 s for the money call, 12 s to read the booking back.
 *
 * A timeout on the money call is UNCLEAR, never declined: the charge may have
 * run. The caller reads back before it says anything to the guest.
 */
export const TOKEN_MINT_TIMEOUT_MS = 10_000;
export const MONEY_CALL_TIMEOUT_MS = 30_000;
export const READ_BACK_TIMEOUT_MS = 12_000;

export type ChargeKind = "confirmed" | "pending_auth" | "paid_unconfirmed" | "failed" | "unknown";

export type ChargeOutcome = {
  kind: ChargeKind;
  reservationId: string | null;
  confirmationCode: string | null;
  reservationStatus: string;
  paymentId: string | null;
  /** What Guesty says it charged, in cents. Null when it did not say. */
  chargedMinor: number | null;
  /** Opaque, for the browser SDK's handle3DSChallenge. Only on pending_auth. */
  challenge: Record<string, unknown> | null;
  /** Why, in a word an operator can read. Never card data. */
  why: string;
};

type Json = Record<string, unknown>;

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const upper = (v: unknown): string => (typeof v === "string" ? v.trim().toUpperCase() : "");
const isObj = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

/** Guesty sometimes nests the reservation, sometimes sends it flat. */
function reservationOf(raw: Json): Json {
  return isObj(raw.reservation) ? raw.reservation : raw;
}

function judgeReservation(rsv: Json) {
  const reservationId = str(rsv._id ?? rsv.reservationId ?? rsv.id);
  const confirmationCode = str(rsv.confirmationCode);
  const status = upper(rsv.status);
  const ok = Boolean(reservationId && confirmationCode) && !BAD_RESERVATION.test(status);
  return { reservationId, confirmationCode, status, ok };
}

/**
 * The challenge object Guesty hands back for its SDK, passed through as
 * received (the SDK's own instruction: "do not construct or modify it"), but
 * only when it names a provider the SDK can run and has what that provider
 * needs. Anything else is null, and the route says the check cannot start.
 */
export function readChallenge(raw: unknown): Record<string, unknown> | null {
  if (!isObj(raw)) return null;
  const provider = str(raw.provider);
  if (!provider || !PROVIDERS.has(provider)) return null;
  if (provider === "Amaryllis") {
    const enrollment = raw.threeDSEnrollment;
    if (!isObj(enrollment) || !str(enrollment.authURL)) return null;
  }
  try {
    if (JSON.stringify(raw).length > CHALLENGE_MAX_BYTES) return null;
  } catch {
    return null;
  }
  return raw;
}

function money(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? Math.round(v * 100) : null;
}

/** The `/instant-charge` response, read. */
export function interpretCharge(raw: unknown): ChargeOutcome {
  const empty: ChargeOutcome = {
    kind: "unknown",
    reservationId: null,
    confirmationCode: null,
    reservationStatus: "",
    paymentId: null,
    chargedMinor: null,
    challenge: null,
    why: "unreadable",
  };
  if (!isObj(raw)) return empty;
  const rsv = judgeReservation(reservationOf(raw));
  const pay = isObj(raw.payment) ? raw.payment : null;
  const base: ChargeOutcome = {
    ...empty,
    reservationId: rsv.reservationId,
    confirmationCode: rsv.confirmationCode,
    reservationStatus: rsv.status,
    paymentId: pay ? str(pay._id ?? pay.id ?? pay.paymentId) : null,
    chargedMinor: pay ? money(pay.amount) : null,
  };

  if (pay) {
    const ps = upper(pay.status);
    if (pay.error || FAIL.test(ps)) {
      // A completed-payment date beside an error is a contradiction. Telling
      // that guest "no money was taken" could be false, so it is unknown.
      if (pay.paidAt) return { ...base, kind: "unknown", why: `mixed_${ps || "error"}_paid` };
      return { ...base, kind: "failed", why: ps || "error" };
    }
    if (PENDING_AUTH.has(ps) || (raw.threeDSChallenge && !pay.paidAt && !PAID.has(ps))) {
      return {
        ...base,
        kind: "pending_auth",
        challenge: readChallenge(raw.threeDSChallenge),
        why: "pending_auth",
      };
    }
    const paid = Boolean(pay.paidAt) || PAID.has(ps);
    if (!paid) return { ...base, kind: "unknown", why: `payment_status_${ps || "none"}` };
    if (rsv.ok) return { ...base, kind: "confirmed", why: "paid" };
    return {
      ...base,
      kind: "paid_unconfirmed",
      why: rsv.reservationId ? `reservation_${rsv.status || "no_code"}` : "no_reservation",
    };
  }
  // No payment block. instant-charge confirms only after a successful charge,
  // so a confirmed reservation with its code is accepted; anything less is
  // unknown, never a guess.
  // Guesty documents the payment section as always present, so an answer
  // without one is not proof of payment: unknown, and a person looks.
  return { ...base, why: "no_payment_block" };
}

/** The `/verify-payment` response on a 2xx. A 4xx is handled by the caller as a closed booking. */
export function interpretVerify(raw: unknown): ChargeOutcome {
  // Guesty documents both a reservation and a payment in this answer, so the
  // same proof is required as for the charge itself: a booking is confirmed
  // only with a paid payment beside it. A payment still waiting on the bank,
  // or one we cannot read, is unknown, never "booked".
  const read = interpretCharge(raw);
  const pay = isObj(raw) && isObj(raw.payment) ? raw.payment : null;
  if (read.kind === "failed" || read.kind === "paid_unconfirmed") {
    return { ...read, challenge: null };
  }
  if (read.kind === "confirmed" && pay) return { ...read, challenge: null, why: "verified" };
  return {
    ...read,
    kind: "unknown",
    challenge: null,
    why: read.kind === "pending_auth" ? "still_pending_auth" : `verify_${read.why}`,
  };
}
