import { describe, expect, it, vi } from "vitest";
import { guestyPost } from "./client";
import { GuestyNotSentError } from "./errors";

function fakeFetch() {
  return vi.fn(
    async (_url: string | URL | Request, _init?: RequestInit) =>
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  );
}

const base = "https://booking.example/api";

describe("guestyPost request shape", () => {
  it("does not put a cache field on the fetch init (some runtimes throw on it before sending)", async () => {
    const fetch = fakeFetch();
    await guestyPost(
      {
        baseUrl: base,
        getToken: async () => "tok",
        fetch: fetch as unknown as typeof globalThis.fetch,
      },
      "/x",
      { body: {} },
    );
    const init = fetch.mock.calls[0]?.[1] as RequestInit;
    expect("cache" in init).toBe(false);
  });

  it.each(["", undefined, null, 123])(
    "throws GuestyNotSentError and sends nothing when the token is %j",
    async (token) => {
      const fetch = fakeFetch();
      const error = await guestyPost(
        {
          baseUrl: base,
          getToken: async () => token as unknown as string,
          fetch: fetch as unknown as typeof globalThis.fetch,
        },
        "/x",
        { body: {} },
      ).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(GuestyNotSentError);
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});
