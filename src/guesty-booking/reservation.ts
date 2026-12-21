import { type ChargeOutcome, interpretCharge } from "./charge";
import { type GuestyDeps, guestyPost } from "./client";
import { isGuestyId, isPlausibleCardToken } from "./tokenization";

export type GuestAddress = {
  street?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  zipCode?: string;
  state?: string;
};

export type ReservationGuest = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: GuestAddress;
};

export type InstantChargeInput = {
  quoteId: string;
  ratePlanId: string;
  /** The payment method id GuestyPay's card form resolved with. */
  paymentMethodId: string;
  guest: ReservationGuest;
};

type InstantChargeBody = {
  ratePlanId: string;
  initialPaymentMethodId: string;
  reuse: true;
  guest: ReservationGuest;
};

/** Drop empty/undefined values so Guesty never receives blank optional fields. */
function compact<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined && value !== null && value !== "") out[key] = value;
  }
  return out as Partial<T>;
}

/**
 * The body for `POST /reservations/quotes/{quoteId}/instant-charge`, GuestyPay's
 * "option 1": the card as `initialPaymentMethodId`, and the guest's email,
 * which Guesty requires on this path. The quote id is a path parameter.
 *
 * `reuse: true` because the charge may not be the last thing taken from this
 * card (a held amount before check-in, a balance at check-out, both against the
 * card on the reservation). Guesty's default is false.
 */
export function buildInstantChargeBody(input: InstantChargeInput): InstantChargeBody {
  const { firstName, lastName, email, phone, address } = input.guest;
  const guest: ReservationGuest = { firstName, lastName, email };
  if (phone) guest.phone = phone;
  if (address) {
    const compacted = compact(address);
    if (Object.keys(compacted).length > 0) guest.address = compacted;
  }
  return {
    ratePlanId: input.ratePlanId,
    initialPaymentMethodId: input.paymentMethodId,
    reuse: true,
    guest,
  };
}

/**
 * Charge the card, then create the reservation: Guesty's instant-charge.
 *
 * This replaces `/instant`, which confirms a reservation for a card token it
 * never checks (a made-up token booked a real room with no payment, 2026-08-29).
 * Here the money is taken first, and Guesty's rule is that a charge that fails
 * creates no booking.
 *
 * Throws GuestyApiError when Guesty answers with an error status, and
 * GuestyNotSentError when no token could be had. Feed any throw to
 * `classifyChargeError` to learn whether the guest was declined, may retry, or
 * must be read back. Server-side only.
 */
export async function chargeAndReserve(
  deps: GuestyDeps,
  input: InstantChargeInput,
): Promise<ChargeOutcome> {
  // Guest-supplied, and interpolated into the path below. `fetch` resolves dot
  // segments, so without this an anonymous caller aims our authenticated POST
  // at another Booking API path and chooses its body. See isGuestyId.
  if (!isGuestyId(input.quoteId)) throw new Error(`Not a quote id: "${input.quoteId}".`);
  if (!isPlausibleCardToken(input.paymentMethodId)) {
    throw new Error("Not a GuestyPay payment method id.");
  }
  const raw = await guestyPost<unknown>(
    deps,
    `/reservations/quotes/${input.quoteId}/instant-charge`,
    {
      body: buildInstantChargeBody(input),
    },
  );
  return interpretCharge(raw);
}
