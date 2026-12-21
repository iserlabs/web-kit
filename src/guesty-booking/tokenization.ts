/**
 * Guesty's hosted card tokenization, which is the only way a site off
 * guesty.com can take a card.
 *
 * `pay.guesty.com/api/tokenize/v2` sits behind an AWS WAF. Guesty's own form
 * solves a firewall challenge with `AwsWafIntegration.getToken()` before calling
 * it, and that challenge can only be answered from a page served by
 * pay.guesty.com. So a direct POST from our origin is refused by design, in
 * every browser, and no credential would change that. Their SDK renders their
 * iframe inside our page; the guest's card never touches our code, which is
 * also what keeps us out of PCI scope.
 */

/**
 * Must be loaded from Guesty, never bundled or self-hosted. Their README:
 * "To be PCI-compliant, you must load the SDK directly from
 * https://pay.guesty.com ... You cannot include it in a bundle or host it
 * yourself." So this is a URL rather than a dependency, on purpose.
 */
export const TOKENIZATION_SDK_URL = "https://pay.guesty.com/tokenization/v3/init.js";

/** The origin the SDK's iframe posts back from, and the one our CSP must allow. */
export const TOKENIZATION_ORIGIN = "https://pay.guesty.com";

export type TokenizationGuest = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
};

export type TokenizationSubmitInput = {
  /** The unit that actually priced, not the one availability assigned. */
  listingId: string;
  /** The live quote this card is being attached to. */
  quoteId: string;
  /** The quote's all-in total, in dollars (major units). */
  amount: number;
  /** Three-letter currency code of that total. */
  currency: string;
  guest: TokenizationGuest;
};

export type TokenizationSubmitPayload = {
  listingId: string;
  quoteId: string;
  amount: number;
  currency: string;
  guest: TokenizationGuest;
  method: "verify_no_3ds";
};

/** The most a single stay here could cost. An amount above it is a bug, not a booking. */
const AMOUNT_MAX = 100_000;

/** Guesty ids are Mongo ObjectIds: 24 hex characters, either case. */
const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

/**
 * Whether a string is a Guesty id, checked before it is ever put in a URL.
 *
 * Guest-supplied ids are interpolated into Guesty paths (`/listings/{id}/
 * calendar`, `/reservations/quotes/{id}/instant-charge`). `fetch` resolves dot
 * segments, so on 2026-09-24 this was proven to rewrite
 * `/reservations/quotes/../../v1/anything/instant` into
 * `https://booking.guesty.com/api/v1/anything/instant`: an anonymous caller
 * could aim our authenticated, credentialed call at another Booking API path
 * and choose its body. Checked in the library rather than only at the route,
 * so a later caller cannot reintroduce it.
 */
export function isGuestyId(value: unknown): value is string {
  return typeof value === "string" && OBJECT_ID.test(value);
}

/**
 * What we hand `guestyTokenization.submit()`.
 *
 * Their loader validates this payload itself and throws a raw developer string
 * on the first thing missing. On 2026-09-11 the owner pressed Pay on the live
 * site and was shown **"listingId is required"** above his filled-in card,
 * because this used to send `{ skip3DS: true }` and nothing else. Their order,
 * transcribed from `pay.guesty.com/tokenization/v3/init.js`:
 *
 *   listingId required, then 24-hex; quoteId or reservationId required, then
 *   24-hex; with a quoteId, guest.firstName and guest.lastName required
 *   strings; then, unless skip3DS is set, a numeric amount and a string
 *   currency; and method, if sent, is "verify" or "verify_no_3ds".
 *
 * **Charge first (2026-12-21).** The card is now charged by Guesty's
 * instant-charge before any booking exists, and the bank's extra check
 * (3-D Secure) runs during that charge, through the SDK's handle3DSChallenge.
 * Guesty's v3 reference says exactly this: "Use 'verify_no_3ds' when
 * tokenizing ahead of an instant charge; 3DS authentication is handled later
 * during the charge via handle3DSChallenge."
 *
 * `skip3DS` is gone. Their hosted form sends it to the card API as
 * `threeDS.moto`, marking the card a phone order, which waives the bank check.
 *
 * The amount is the quote's total in DOLLARS. Guesty does not document the
 * unit, and their hosted form passes it through unchanged. Dollars is the safe
 * error: if Guesty meant cents, the figure understates the check a hundredfold
 * and never overstates it. The money actually taken is Guesty's own quote
 * total, charged by instant-charge, never this number. The first live booking
 * shows the unit in the GuestyPay dashboard's Verify row.
 *
 * Throws on anything Guesty would reject. Better to fail here, where the
 * checkout can say something a guest can act on, than inside their frame where
 * the only wording available is theirs.
 */
export function buildTokenizationSubmit(input: TokenizationSubmitInput): TokenizationSubmitPayload {
  const firstName = input.guest?.firstName?.trim() ?? "";
  const lastName = input.guest?.lastName?.trim() ?? "";

  if (!OBJECT_ID.test(input.listingId)) {
    throw new Error(`Cannot take a card for listing "${input.listingId}".`);
  }
  if (!OBJECT_ID.test(input.quoteId)) {
    throw new Error(`Cannot take a card against quote "${input.quoteId}".`);
  }
  if (!firstName || !lastName) {
    throw new Error("A first and last name are needed before the card can be taken.");
  }

  if (
    typeof input.amount !== "number" ||
    !Number.isFinite(input.amount) ||
    input.amount <= 0 ||
    input.amount > AMOUNT_MAX
  ) {
    throw new Error(
      "The stay total is missing, so the card cannot be taken. Please price the stay again.",
    );
  }
  const currency = typeof input.currency === "string" ? input.currency.trim().toUpperCase() : "";
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error(
      "The stay's currency is missing, so the card cannot be taken. Please price the stay again.",
    );
  }

  const email = input.guest.email?.trim();
  const phone = input.guest.phone?.trim();

  return {
    listingId: input.listingId,
    quoteId: input.quoteId,
    amount: Math.round(input.amount * 100) / 100,
    currency,
    guest: {
      firstName,
      lastName,
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
    },
    method: "verify_no_3ds",
  };
}

/**
 * The shape of a Guesty payment method id: a Mongo ObjectId, or the UUID their
 * payment service also issues. The reserve route refuses anything else, so this
 * is the single definition both sides read and they cannot drift apart.
 */
export const PAYMENT_METHOD_ID =
  /^(?:[0-9a-fA-F]{24}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;

/**
 * Whether a value could be a GuestyPay payment method id: a SHAPE check, not
 * proof of payment. It refuses a token that cannot possibly have come from
 * GuestyPay before it is put in a charge. Guesty's older `/instant` endpoint
 * never validated the token it was given (a made-up one booked a real room with
 * no payment behind it, 2026-08-29), which is why charge-first replaced it; this
 * check stays as the cheap first line of defense.
 */
export function isPlausibleCardToken(token: unknown): token is string {
  return typeof token === "string" && PAYMENT_METHOD_ID.test(token);
}

/**
 * Where a payment method id may sit in what `submit()` resolves with.
 *
 * `_id` is what Guesty's own docs describe and was the only key read until
 * 2026-09-24. That day, cards were being refused on the live site and this
 * became a candidate: their loader resolves with the RAW body of
 * `pay.guesty.com/api/tokenize/v2.1` (verified in their hosted-form bundle,
 * which does `postMessage({type: SUCCESS, token: await submit()})` with the
 * axios `data`), and no success body has ever been seen here, because no card
 * has ever completed. A key we do not read means a guest is told their card
 * failed after their card was accepted.
 *
 * `PaymentToken` is deliberately NOT in this list. A declined body carries one
 * (a UUID from the processor), and it identifies a card at the processor, not a
 * payment method at Guesty. Guesty's instant-reservation endpoint does not
 * validate the token it is handed, so passing the wrong one would confirm a
 * room with no payment behind it, which is an earlier incident the reserve
 * route's guard exists to prevent.
 */
const ID_KEYS = ["_id", "id", "paymentMethodId"] as const;

/**
 * A Guesty payment method id, which is what `submit()` resolves to and what we
 * pass on as `initialPaymentMethodId`. Null means we could not find one, which is not the same
 * as the card being refused and must never be reported to a guest as if it were.
 */
export function readPaymentMethodId(raw: unknown): string | null {
  if (typeof raw === "string") return PAYMENT_METHOD_ID.test(raw) ? raw : null;
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  for (const key of ID_KEYS) {
    const value = record[key];
    if (typeof value === "string" && PAYMENT_METHOD_ID.test(value)) return value;
  }
  return null;
}

/**
 * The key names of a payload we could not read an id from, for the error report.
 *
 * Names only, never values: this runs on a body that came back from a card
 * form. If this is ever the reason a booking failed, these names say which key
 * to add to `ID_KEYS`, without a second failed booking to find out.
 */
export function describeUnreadableToken(raw: unknown): { type: string; keys: string[] } {
  if (raw === null) return { type: "null", keys: [] };
  if (typeof raw !== "object") return { type: typeof raw, keys: [] };
  return { type: "object", keys: Object.keys(raw as Record<string, unknown>).slice(0, 20) };
}

/**
 * What the hosted form is told before a guest touches it.
 *
 * `country` is preset because their picker opens unset on a list that starts at
 * Afghanistan, and street, city and ZIP stay LOCKED until it is set. Proven
 * against their live form on 2026-09-24: without this the country reads
 * "Choose" and the street field is disabled; with it the country reads "United
 * States" and the street field is editable. A guest from another country
 * changes one field. Pass `initialValues` to the card fields to change the default.
 */
export const TOKENIZATION_INITIAL_VALUES = { country: "US" } as const;

/**
 * Tear down Guesty's frame without ever throwing.
 *
 * Their types declare `destroy(): Promise<void>`. Measured on the live site
 * 2026-09-11: it returned nothing, so `destroy().catch(...)` in a React effect
 * cleanup threw `Cannot read properties of undefined (reading 'catch')`, React
 * surfaced it from the cleanup, and the whole checkout was replaced by "This
 * page couldn't load" the moment a guest changed the number of guests or the
 * dates. The owner watched it happen.
 *
 * Nothing about tearing down a card form is worth the page, so every shape is
 * absorbed here: no namespace, a synchronous throw, a rejected promise, or a
 * plain undefined.
 */
export function teardownTokenization(
  namespace: { destroy?: () => unknown } | null | undefined,
): void {
  if (!namespace || typeof namespace.destroy !== "function") return;
  try {
    const result = namespace.destroy();
    if (result && typeof (result as PromiseLike<unknown>).then === "function") {
      (result as PromiseLike<unknown>).then(undefined, () => {});
    }
  } catch {
    // A frame that refuses to be destroyed is Guesty's problem, not the guest's.
  }
}

/**
 * A rejection out of Guesty's SDK, reshaped so that Sentry can read it.
 *
 * `error` is what to capture and `detail` is what to attach as extra context.
 */
export type TokenizationRejection = {
  error: Error;
  detail: Record<string, unknown>;
};

/** The parts of a response object that say something and survive JSON. */
function summarizeResponse(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) return raw;
  const r = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of ["status", "statusText", "data"]) {
    if (key in r && r[key] !== undefined) out[key] = r[key];
  }
  return out;
}

/**
 * Turn whatever `submit()` or `render()` rejected with into an Error.
 *
 * In an earlier incident a guest's card was refused on a live booking page. Their SDK
 * rejected with a plain `{ code, message, response }` object rather than an
 * Error, and it was captured as-is, so the report that reached the error tracker
 * was titled "Object captured as exception with keys:
 * code, message, response": the SDK has nothing to title a non-Error by except
 * its key names, and the values are dropped. Every later refusal, whether a
 * declined card or a payload their loader disliked, would have been filed
 * under that same title, unreadable and indistinguishable.
 *
 * Their loader also throws raw strings ("listingId is required"), and our own
 * timeout is already a real Error; each keeps its wording. Nothing here is
 * ever shown to a guest, who is told CARD_NOT_TAKEN regardless.
 */
export function describeTokenizationRejection(raw: unknown): TokenizationRejection {
  if (raw instanceof Error) return { error: raw, detail: {} };
  if (typeof raw === "string") {
    return { error: new Error(`Guesty tokenization rejected: ${raw}`), detail: {} };
  }
  if (typeof raw === "object" && raw !== null) {
    const r = raw as Record<string, unknown>;
    const code = typeof r.code === "string" || typeof r.code === "number" ? String(r.code) : null;
    const message = typeof r.message === "string" ? r.message : null;
    if (code !== null || message !== null) {
      const detail: Record<string, unknown> = {};
      if (code !== null) detail.code = code;
      if (message !== null) detail.message = message;
      if ("response" in r) detail.response = summarizeResponse(r.response);
      const text = [code === null ? null : `(${code})`, message].filter(Boolean).join(" ");
      return { error: new Error(`Guesty tokenization rejected ${text}`.trim()), detail };
    }
    let shape = "an object with no code or message";
    try {
      shape = JSON.stringify(raw) ?? shape;
    } catch {
      // Circular or otherwise unserialisable: the generic sentence will do.
    }
    return { error: new Error(`Guesty tokenization rejected: ${shape}`), detail: {} };
  }
  return { error: new Error(`Guesty tokenization rejected: ${String(raw)}`), detail: {} };
}
