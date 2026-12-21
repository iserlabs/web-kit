import { MONEY_CALL_TIMEOUT_MS, TOKEN_MINT_TIMEOUT_MS } from "./charge";
import { GuestyApiError, GuestyNotSentError, readErrorDetail } from "./errors";

/**
 * What the library needs from the site. Nothing is read from the environment:
 * the site passes its Guesty base URL, a function that returns a bearer token,
 * and (in tests) its own `fetch`.
 */
export type GuestyDeps = {
  /** The Guesty Booking API base, e.g. `https://booking.guesty.com/api`. */
  baseUrl: string;
  /** Returns a valid bearer token. Token caching and rate limits are the site's. */
  getToken: () => Promise<string>;
  /** Defaults to the global `fetch`. Inject a fake in tests. */
  fetch?: typeof fetch;
};

/** An abort signal that fires after `ms`. Own timer, so tests can drive it. */
function timeoutSignal(ms: number): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new Error(`Guesty call timed out after ${ms} ms`)),
    ms,
  );
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

/**
 * Get the token within its budget. A token that cannot be had means the money
 * call after it never started, so every failure here is "not sent": safe to try
 * again, and never mistaken for a charge that may have run.
 */
async function tokenWithinBudget(getToken: () => Promise<string>): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new GuestyNotSentError("Guesty token request did not complete in time")),
      TOKEN_MINT_TIMEOUT_MS,
    );
  });
  try {
    const token: unknown = await Promise.race([getToken(), late]);
    if (typeof token !== "string" || token.length === 0) {
      throw new GuestyNotSentError("Guesty token request returned no usable token");
    }
    return token;
  } catch (error) {
    if (error instanceof GuestyNotSentError) throw error;
    throw new GuestyNotSentError(
      `Guesty token request failed: ${error instanceof Error ? error.name : "error"}`,
    );
  } finally {
    clearTimeout(timer);
  }
}

type PostInit = { body: unknown; timeoutMs?: number };

/**
 * POST JSON to Guesty and read the answer. Throws GuestyNotSentError when no
 * token could be had, GuestyApiError on an error status (with a short, digit-
 * masked detail), and lets a timeout or dropped connection through as it is:
 * the caller reads those as UNCLEAR through `classifyChargeError`.
 *
 * Nothing here logs. The body holds a payment method id and must not be echoed.
 */
export async function guestyPost<T>(deps: GuestyDeps, path: string, init: PostInit): Promise<T> {
  const token = await tokenWithinBudget(deps.getToken);
  const doFetch = deps.fetch ?? ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));
  const limit = timeoutSignal(init.timeoutMs ?? MONEY_CALL_TIMEOUT_MS);
  try {
    const res = await doFetch(`${deps.baseUrl.replace(/\/+$/, "")}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify(init.body),
      signal: limit.signal,
    });
    if (!res.ok) {
      // The body says why (a declined card, an expired quote). A failure to
      // parse must never hide the status code underneath it.
      const body = await res.json().catch(() => null);
      throw new GuestyApiError(path, res.status, readErrorDetail(body));
    }
    return (await res.json()) as T;
  } finally {
    limit.clear();
  }
}
