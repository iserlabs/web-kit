import { describe, expect, it } from "vitest";
// @ts-expect-error — plain ESM module
import { gateCookies } from "./gate-cookie.mjs";

const origin = "https://example.com";

describe("gateCookies (GATE_COOKIE for pages behind a sign-in)", () => {
  it("sets one cookie on the audited origin", () => {
    expect(gateCookies("session=abc123", origin)).toEqual([
      { name: "session", value: "abc123", url: origin },
    ]);
  });
  it("keeps an = inside the value", () => {
    expect(gateCookies(" tok = a=b= ", origin)).toEqual([
      { name: "tok", value: "a=b=", url: origin },
    ]);
  });
  it("sets nothing when unset, empty or malformed", () => {
    for (const raw of [undefined, "", "   ", "novalue", "=abc", "name="]) {
      expect(gateCookies(raw, origin)).toEqual([]);
    }
  });
});
