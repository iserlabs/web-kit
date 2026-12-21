import { describe, expect, it, vi } from "vitest";
import { classifyChargeError } from "./errors";
import { finishBankCheck } from "./verify-payment";

const RES = "6a0000000000000000d09999";
const PAY = "6a0000000000000000d08888";

function fakeFetch(status: number, body: unknown) {
  const fetch = vi.fn(
    async (_url: string | URL | Request, _init?: RequestInit) =>
      new Response(JSON.stringify(body), { status }),
  );
  return fetch;
}
const deps = (fetch: ReturnType<typeof fakeFetch>) => ({
  baseUrl: "https://booking.example/api",
  getToken: async () => "tok",
  fetch: fetch as unknown as typeof globalThis.fetch,
});
const lastBody = (fetch: ReturnType<typeof fakeFetch>) =>
  JSON.parse(String(fetch.mock.calls[0]?.[1]?.body));

describe("finishBankCheck: the exact call Guesty receives", () => {
  it("POSTs verify-payment with the payment id and the SDK's result", async () => {
    const fetch = fakeFetch(200, {
      reservation: { _id: RES, status: "confirmed", confirmationCode: "GY-abc12345" },
      payment: { _id: PAY, status: "SUCCEEDED" },
    });
    const out = await finishBankCheck(deps(fetch), {
      reservationId: RES,
      paymentId: PAY,
      threeDSResult: { provider: "Forter", clientSideChallengeResultToken: "tok-1" },
    });
    expect(String(fetch.mock.calls[0]?.[0])).toBe(
      `https://booking.example/api/reservations/${RES}/verify-payment`,
    );
    expect(fetch.mock.calls[0]?.[1]?.method).toBe("POST");
    expect(lastBody(fetch)).toEqual({
      paymentId: PAY,
      threeDSResult: { provider: "Forter", clientSideChallengeResultToken: "tok-1" },
    });
    expect(out.kind).toBe("confirmed");
  });

  it("sends no threeDSResult when the bank check produced no token", async () => {
    const fetch = fakeFetch(200, { reservation: { _id: RES, status: "closed" } });
    await finishBankCheck(deps(fetch), { reservationId: RES, paymentId: PAY });
    expect(lastBody(fetch)).toEqual({ paymentId: PAY });
  });

  it("refuses a reservation id that is not a Guesty id, before any call", async () => {
    const fetch = fakeFetch(200, {});
    await expect(
      finishBankCheck(deps(fetch), { reservationId: "../x", paymentId: PAY }),
    ).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses a payment id that is not shaped like one, before any call", async () => {
    const fetch = fakeFetch(200, {});
    await expect(
      finishBankCheck(deps(fetch), { reservationId: RES, paymentId: "a b" }),
    ).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("an error answer to the bank check is UNCLEAR, never 'no money taken'", async () => {
    const fetch = fakeFetch(422, { message: "nope" });
    const error = await finishBankCheck(deps(fetch), { reservationId: RES, paymentId: PAY }).catch(
      (e: unknown) => e,
    );
    expect(classifyChargeError(error)).toEqual({ kind: "unclear" });
  });
});
