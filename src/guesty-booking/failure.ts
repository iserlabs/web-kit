/**
 * What a guest is told when the card step goes wrong, and the clocks around it.
 *
 * Nothing a machine wrote may reach a guest who is holding a card: Guesty's
 * loader validates the payload and throws developer strings ("listingId is
 * required"), and the browser's own network errors read like "Load failed".
 * These sentences are written for a guest, say plainly that no money moved, and
 * never leave a dead end. The machine's words go to the site's error hook.
 */

export const CARD_NOT_TAKEN =
  "We could not take that card, and nothing has been charged. Try again, or reach us and we will finish the booking for you.";

export const CARD_FORM_UNAVAILABLE =
  "The card form could not be loaded, so nothing has been charged. Reach us and we will take the booking for you.";

export const CARD_TIMED_OUT =
  "The card processor did not answer, so nothing has been charged and no booking was made. Try again, or reach us and we will finish the booking for you.";

/**
 * How long we wait for Guesty's card form to answer before telling the guest
 * ourselves. Its `submit()` resolves on a postMessage and has no timeout of its
 * own, so without this a guest can sit on a disabled button indefinitely.
 */
export const TOKENIZATION_TIMEOUT_MS = 30_000;

/**
 * How long the bank's extra check (3-D Secure) may take. Guesty's own script
 * gives up at 15 minutes; this only catches a promise that never settles.
 */
export const BANK_CHECK_TIMEOUT_MS = 16 * 60_000;

export const BANK_CHECK_TIMED_OUT = "bank check timed out";

/**
 * Reject if `work` has not settled within `ms`.
 *
 * The underlying promise is left alone rather than cancelled: it cannot be
 * canceled, and if it does answer later the result is simply unused. What
 * matters is that the guest stops waiting on it.
 */
export function withTimeout<T>(work: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}
