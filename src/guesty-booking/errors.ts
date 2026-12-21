/**
 * Typed Guesty failures, so a route can tell "Guesty never processed this"
 * from "Guesty may have acted and we lost the answer".
 */

/**
 * Guesty answered with an error status. The message keeps its long-standing shape.
 *
 * `detail` is Guesty's own error code and wording, when it sent any, cut short
 * and with long digit runs masked, so a log line or alert can say why a card
 * was refused without ever carrying card data.
 */
export class GuestyApiError extends Error {
  readonly status: number;
  readonly detail: string | null;
  constructor(path: string, status: number, detail: string | null = null) {
    super(`Guesty API ${path} failed: ${status}`);
    this.name = "GuestyApiError";
    this.status = status;
    this.detail = detail;
  }
}

const DETAIL_MAX = 200;

/**
 * Pull a short, safe reason out of an error body. Guesty's error bodies are not
 * documented for these endpoints, so this reads only the common string fields
 * and never the whole object.
 */
export function readErrorDetail(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const top = body as Record<string, unknown>;
  const inner =
    top.error && typeof top.error === "object" ? (top.error as Record<string, unknown>) : top;
  const parts = [inner.code, inner.message]
    .filter((v): v is string => typeof v === "string" && v.trim() !== "")
    .map((v) => v.trim());
  if (parts.length === 0) return null;
  const text = parts.join(": ").replace(/\d{6,}/g, "[digits]");
  return text.length > DETAIL_MAX ? `${text.slice(0, DETAIL_MAX)}...` : text;
}

/** The call to Guesty was never sent (no token could be had). */
export class GuestyNotSentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GuestyNotSentError";
  }
}

/**
 * True when Guesty certainly did not act on the request: it was never sent, or
 * Guesty refused it at the door (rate limit, expired or refused token). A retry
 * is safe. Anything else (a 5xx, a timeout, a dropped connection) may have
 * charged the card, so it is not in this list.
 */
export function guestyDidNotProcess(error: unknown): boolean {
  if (error instanceof GuestyNotSentError) return true;
  return (
    error instanceof GuestyApiError &&
    (error.status === 429 || error.status === 401 || error.status === 403)
  );
}

/**
 * What a failed instant-charge means, decided in one place so every site tells
 * the guest the same true thing.
 *
 *   refused       Guesty refused the charge and created no booking. Nothing was
 *                 taken. `reason` says whether to show "card not accepted" or
 *                 "price no longer held".
 *   not_processed Guesty never acted (not sent, or turned away at the door).
 *                 Safe to try again.
 *   unclear       Money may or may not have moved (409, 422, 5xx, a timeout, a
 *                 dropped connection). The caller must read the booking back
 *                 and never tell the guest "declined".
 *
 * Guesty answers a made-up card with HTTP 404 "NOT_FOUND: Error processing
 * request, reservation was not created" (seen live 2026-12-21), so a 404 is a
 * decline unless its detail names the quote. 409 and 422 are not among
 * Guesty's documented answers for this call, so they are unclear.
 */
export type ChargeErrorVerdict =
  | { kind: "refused"; reason: "declined" | "quote_expired"; status: number; detail: string | null }
  | { kind: "not_processed" }
  | { kind: "unclear" };

const REFUSAL_STATUSES = new Set([400, 402, 404, 410]);

export function classifyChargeError(error: unknown): ChargeErrorVerdict {
  if (guestyDidNotProcess(error)) return { kind: "not_processed" };
  if (error instanceof GuestyApiError && REFUSAL_STATUSES.has(error.status)) {
    const quoteGone =
      error.status === 410 || (error.status === 404 && /quote/i.test(error.detail ?? ""));
    return {
      kind: "refused",
      reason: quoteGone ? "quote_expired" : "declined",
      status: error.status,
      detail: error.detail,
    };
  }
  return { kind: "unclear" };
}
