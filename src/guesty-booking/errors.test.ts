import { describe, expect, it } from "vitest";
import {
  classifyChargeError,
  GuestyApiError,
  GuestyNotSentError,
  guestyDidNotProcess,
  readErrorDetail,
} from "./errors";

describe("readErrorDetail", () => {
  it("joins Guesty's code and message", () => {
    expect(readErrorDetail({ error: { code: "NOT_FOUND", message: "Quote not found" } })).toBe(
      "NOT_FOUND: Quote not found",
    );
  });

  it("reads a flat body too, and ignores everything that is not a string", () => {
    expect(readErrorDetail({ code: "X", message: "y", card: { number: "4242" } })).toBe("X: y");
    expect(readErrorDetail({ code: 4, message: "" })).toBeNull();
  });

  it("masks long digit runs so a card number can never reach a log", () => {
    const detail = readErrorDetail({ message: "card 4242424242424242 refused" });
    expect(detail).toBe("card [digits] refused");
  });

  it("cuts long text short", () => {
    const detail = readErrorDetail({ message: "x".repeat(500) });
    expect(detail?.length).toBe(203);
    expect(detail?.endsWith("...")).toBe(true);
  });

  it("is null for anything that is not an object", () => {
    expect(readErrorDetail(null)).toBeNull();
    expect(readErrorDetail("boom")).toBeNull();
  });
});

describe("guestyDidNotProcess", () => {
  it("is true when the call was never sent or was turned away at the door", () => {
    expect(guestyDidNotProcess(new GuestyNotSentError("no token"))).toBe(true);
    for (const status of [401, 403, 429]) {
      expect(guestyDidNotProcess(new GuestyApiError("/x", status))).toBe(true);
    }
  });

  it("is false for a 5xx or a dropped connection, which may have charged the card", () => {
    expect(guestyDidNotProcess(new GuestyApiError("/x", 500))).toBe(false);
    expect(guestyDidNotProcess(new Error("socket hang up"))).toBe(false);
  });
});

describe("classifyChargeError: what a failed instant-charge means", () => {
  const api = (status: number, detail: string | null = null) =>
    classifyChargeError(new GuestyApiError("/x", status, detail));

  it("reads Guesty's 404 for a made-up card as DECLINED", () => {
    // The exact answer Guesty gave a fake card on 2026-12-21.
    const verdict = api(404, "NOT_FOUND: Error processing request, reservation was not created");
    expect(verdict).toMatchObject({ kind: "refused", reason: "declined", status: 404 });
  });

  it("reads a 404 that names the quote as an expired quote", () => {
    expect(api(404, "NOT_FOUND: Quote not found")).toMatchObject({
      kind: "refused",
      reason: "quote_expired",
    });
  });

  it("reads 400 and 402 as declined", () => {
    expect(api(400)).toMatchObject({ kind: "refused", reason: "declined" });
    expect(api(402, "card_declined")).toMatchObject({ kind: "refused", reason: "declined" });
  });

  it("reads 410 as a refusal that took no money: the price is gone", () => {
    expect(api(410)).toMatchObject({ kind: "refused", reason: "quote_expired" });
  });

  it("keeps Guesty's detail on a refusal, for the operator's log", () => {
    expect(api(402, "card_declined")).toMatchObject({ detail: "card_declined" });
  });

  it.each([409, 422, 500, 502, 503])("reads %i as UNCLEAR, never a decline", (status) => {
    expect(api(status)).toEqual({ kind: "unclear" });
  });

  it("reads 401, 403, 429 and a call that was never sent as safe to retry", () => {
    for (const status of [401, 403, 429]) expect(api(status)).toEqual({ kind: "not_processed" });
    expect(classifyChargeError(new GuestyNotSentError("no token"))).toEqual({
      kind: "not_processed",
    });
  });

  it("reads a timeout or any other thrown thing as UNCLEAR", () => {
    expect(classifyChargeError(new Error("charge timed out"))).toEqual({ kind: "unclear" });
    expect(classifyChargeError("weird")).toEqual({ kind: "unclear" });
  });
});
