import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BANK_CHECK_TIMEOUT_MS,
  CARD_FORM_UNAVAILABLE,
  CARD_NOT_TAKEN,
  CARD_TIMED_OUT,
  TOKENIZATION_TIMEOUT_MS,
  withTimeout,
} from "./failure";

describe("withTimeout", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("passes the value through when work settles in time", async () => {
    await expect(withTimeout(Promise.resolve(7), 1000, "late")).resolves.toBe(7);
  });

  it("passes the rejection through when work fails in time", async () => {
    await expect(withTimeout(Promise.reject(new Error("bad")), 1000, "late")).rejects.toThrow(
      "bad",
    );
  });

  it("rejects with the given message when work never settles", async () => {
    const result = withTimeout(new Promise<never>(() => {}), 1000, "late").catch((e: Error) => e);
    await vi.advanceTimersByTimeAsync(1001);
    expect(((await result) as Error).message).toBe("late");
  });
});

describe("guest wording", () => {
  it("says no money moved, and never uses a machine's words", () => {
    for (const text of [CARD_NOT_TAKEN, CARD_FORM_UNAVAILABLE, CARD_TIMED_OUT]) {
      expect(text).toMatch(/nothing has been charged|no booking was made/);
      expect(text).not.toMatch(/guesty|!/i);
    }
  });

  it("gives the card form 30 s and the bank check 16 min", () => {
    expect(TOKENIZATION_TIMEOUT_MS).toBe(30_000);
    expect(BANK_CHECK_TIMEOUT_MS).toBe(16 * 60_000);
  });
});
