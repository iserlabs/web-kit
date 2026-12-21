import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { classifyChargeError, GuestyApiError, GuestyNotSentError } from "./errors";
import { buildInstantChargeBody, chargeAndReserve } from "./reservation";

const QUOTE = "6a92dc399177537dcc74c001";
const METHOD = "6a92dc3a424ad23263107777";
const RES = "6a92dc3a424ad23263109999";
const GUEST = { firstName: "Ana", lastName: "Lee", email: "ana@example.com" };
const INPUT = { quoteId: QUOTE, ratePlanId: "rp1", paymentMethodId: METHOD, guest: GUEST };

type Call = { url: string; init: RequestInit };

/** A fake fetch that records its calls and answers with one canned response. */
function fakeFetch(status: number, body: unknown) {
  const calls: Call[] = [];
  const fetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });
  });
  return { fetch: fetch as unknown as typeof globalThis.fetch, calls };
}

const deps = (fetch: typeof globalThis.fetch, over = {}) => ({
  baseUrl: "https://booking.example/api/",
  getToken: async () => "tok-abc",
  fetch,
  ...over,
});

const PAID = {
  reservation: { _id: RES, status: "confirmed", confirmationCode: "GY-abc12345" },
  payment: { _id: "pay1", status: "SUCCEEDED", amount: 442.4, paidAt: "2026-12-21T15:00:00Z" },
};

describe("buildInstantChargeBody", () => {
  it("sends the rate plan, the card's method id, reuse and the guest", () => {
    expect(buildInstantChargeBody(INPUT)).toEqual({
      ratePlanId: "rp1",
      initialPaymentMethodId: METHOD,
      reuse: true,
      guest: GUEST,
    });
  });

  it("drops blank optional guest fields so Guesty never receives them", () => {
    const body = buildInstantChargeBody({
      ...INPUT,
      guest: { ...GUEST, phone: "", address: { street: "1 Main", city: "", zipCode: undefined } },
    });
    expect(body.guest).toEqual({ ...GUEST, address: { street: "1 Main" } });
  });
});

describe("chargeAndReserve: the exact call Guesty receives", () => {
  it("POSTs one instant-charge to the quote, with the bearer token and no cache", async () => {
    const { fetch, calls } = fakeFetch(200, PAID);
    const out = await chargeAndReserve(deps(fetch), INPUT);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(
      `https://booking.example/api/reservations/quotes/${QUOTE}/instant-charge`,
    );
    expect(calls[0]?.init.method).toBe("POST");
    expect(new Headers(calls[0]?.init.headers).get("authorization")).toBe("Bearer tok-abc");
    expect(JSON.parse(String(calls[0]?.init.body))).toEqual(buildInstantChargeBody(INPUT));
    expect(out).toMatchObject({ kind: "confirmed", confirmationCode: "GY-abc12345" });
  });

  it("makes no verify call for a frictionless card", async () => {
    const { fetch, calls } = fakeFetch(200, PAID);
    await chargeAndReserve(deps(fetch), INPUT);
    expect(calls.filter((c) => c.url.includes("verify-payment"))).toHaveLength(0);
  });

  it("hands back the 3DS challenge, untouched, for the browser helper", async () => {
    const challenge = { provider: "Forter", forterInit3dsData: { x: 1 }, merchantId: "m1" };
    const { fetch, calls } = fakeFetch(200, {
      reservation: { _id: RES, status: "reserved" },
      payment: { _id: "pay1", status: "PENDING_AUTH" },
      threeDSChallenge: challenge,
    });
    const out = await chargeAndReserve(deps(fetch), INPUT);
    expect(out).toMatchObject({ kind: "pending_auth", paymentId: "pay1", challenge });
    expect(calls).toHaveLength(1);
  });

  it("refuses a quote id that is not a Guesty id, before any call", async () => {
    const { fetch } = fakeFetch(200, PAID);
    await expect(
      chargeAndReserve(deps(fetch), { ...INPUT, quoteId: "../../v1/anything" }),
    ).rejects.toThrow(/quote id/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses a payment method id that is not shaped like GuestyPay's, before any call", async () => {
    const { fetch } = fakeFetch(200, PAID);
    await expect(
      chargeAndReserve(deps(fetch), { ...INPUT, paymentMethodId: "not-a-real-token" }),
    ).rejects.toThrow(/payment method id/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("never puts the payment method id in an error message", async () => {
    const { fetch } = fakeFetch(200, PAID);
    const bad = "4242424242424242";
    const error = await chargeAndReserve(deps(fetch), { ...INPUT, paymentMethodId: bad }).catch(
      (e: Error) => e,
    );
    expect((error as Error).message).not.toContain(bad);
  });
});

describe("chargeAndReserve: how Guesty's refusals read", () => {
  it("a 404 for a made-up card throws an error that classifies as DECLINED", async () => {
    const { fetch } = fakeFetch(404, {
      error: {
        code: "NOT_FOUND",
        message: "Error processing request, reservation was not created",
      },
    });
    const error = await chargeAndReserve(deps(fetch), INPUT).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GuestyApiError);
    expect((error as GuestyApiError).status).toBe(404);
    expect(classifyChargeError(error)).toMatchObject({ kind: "refused", reason: "declined" });
  });

  it("a 500 classifies as UNCLEAR", async () => {
    const { fetch } = fakeFetch(500, { message: "boom" });
    const error = await chargeAndReserve(deps(fetch), INPUT).catch((e: unknown) => e);
    expect(classifyChargeError(error)).toEqual({ kind: "unclear" });
  });

  it("an error body never carries a long digit run into the error detail", async () => {
    const { fetch } = fakeFetch(402, { message: "card 4242424242424242 not accepted" });
    const error = (await chargeAndReserve(deps(fetch), INPUT).catch(
      (e: unknown) => e,
    )) as GuestyApiError;
    expect(error.detail).toBe("card [digits] not accepted");
  });
});

describe("chargeAndReserve: time budgets", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("gives the money call 30 s, then aborts it; a timeout is UNCLEAR, not declined", async () => {
    let seen: AbortSignal | undefined;
    const fetch = vi.fn((_url: unknown, init?: RequestInit) => {
      seen = init?.signal ?? undefined;
      return new Promise<Response>((_resolve, reject) => {
        seen?.addEventListener("abort", () => reject(seen?.reason ?? new Error("aborted")));
      });
    }) as unknown as typeof globalThis.fetch;
    const result = chargeAndReserve(deps(fetch), INPUT).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(29_999);
    expect(seen?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(2);
    expect(seen?.aborted).toBe(true);
    expect(classifyChargeError(await result)).toEqual({ kind: "unclear" });
  });

  it("gives the token getter 10 s; a token that never arrives means nothing was sent", async () => {
    const fetch = vi.fn() as unknown as typeof globalThis.fetch;
    const result = chargeAndReserve(
      deps(fetch, { getToken: () => new Promise<string>(() => {}) }),
      INPUT,
    ).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(10_001);
    const error = await result;
    expect(error).toBeInstanceOf(GuestyNotSentError);
    expect(classifyChargeError(error)).toEqual({ kind: "not_processed" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("a token getter that throws means nothing was sent either", async () => {
    const fetch = vi.fn() as unknown as typeof globalThis.fetch;
    const error = await chargeAndReserve(
      deps(fetch, {
        getToken: async () => {
          throw new Error("429 rate limited");
        },
      }),
      INPUT,
    ).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GuestyNotSentError);
    expect(fetch).not.toHaveBeenCalled();
  });
});
