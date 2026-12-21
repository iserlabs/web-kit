import { type ChargeOutcome, interpretVerify } from "./charge";
import { type GuestyDeps, guestyPost } from "./client";
import { isGuestyId } from "./tokenization";

/** What Guesty's SDK `handle3DSChallenge` resolves with, as verify-payment wants it. */
export type ThreeDSResult = {
  provider: string;
  clientSideChallengeResultToken?: string;
};

export type FinishBankCheckInput = {
  reservationId: string;
  paymentId: string;
  /** Absent when the check produced no token (Amaryllis, or no challenge needed). */
  threeDSResult?: ThreeDSResult;
};

/** A Guesty payment id. It travels in the body, never a path, so this is a sanity bound. */
const PAYMENT_ID = /^[A-Za-z0-9_-]{6,64}$/;

/**
 * Step two of a card payment when the bank asked for its extra check:
 * `POST /reservations/{reservationId}/verify-payment`.
 *
 * Guesty's rule: "If the 3DS verification succeeds, the payment is charged and
 * the reservation is confirmed. If the verification fails, the reservation is
 * closed." A guest who failed or closed the check is still reported here
 * (without a result), so the reservation is closed and the dates go back on
 * sale instead of sitting held.
 *
 * Throws GuestyApiError on an error status. Any other refusal is UNCLEAR
 * (Guesty documents what a failed check does, not what an error answer means
 * for the card), so nobody is told "no money was taken" on it.
 */
export async function finishBankCheck(
  deps: GuestyDeps,
  input: FinishBankCheckInput,
): Promise<ChargeOutcome> {
  if (!isGuestyId(input.reservationId)) {
    throw new Error(`Not a reservation id: "${input.reservationId}".`);
  }
  if (!PAYMENT_ID.test(input.paymentId)) throw new Error("Not a payment id.");
  const body: { paymentId: string; threeDSResult?: ThreeDSResult } = {
    paymentId: input.paymentId,
  };
  if (input.threeDSResult) body.threeDSResult = input.threeDSResult;
  const raw = await guestyPost<unknown>(
    deps,
    `/reservations/${input.reservationId}/verify-payment`,
    {
      body,
    },
  );
  return interpretVerify(raw);
}
