import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetPaymentLocks,
  claimPaymentLock,
  type PaymentLockStore,
  releasePaymentLock,
} from "./payment-lock";

describe("the payment lock", () => {
  beforeEach(() => __resetPaymentLocks());

  it("lets one of two simultaneous claims through", async () => {
    const results = await Promise.all([claimPaymentLock("a", 60), claimPaymentLock("a", 60)]);
    expect(results.sort()).toEqual([false, true]);
  });

  it("opens again once released", async () => {
    expect(await claimPaymentLock("b", 60)).toBe(true);
    expect(await claimPaymentLock("b", 60)).toBe(false);
    await releasePaymentLock("b");
    expect(await claimPaymentLock("b", 60)).toBe(true);
  });

  it("keeps separate payments apart", async () => {
    expect(await claimPaymentLock("c", 60)).toBe(true);
    expect(await claimPaymentLock("d", 60)).toBe(true);
  });
});

/** A shared store, as a second server instance would see it. */
function sharedStore() {
  const data = new Map<string, unknown>();
  const store: PaymentLockStore = {
    async setIfAbsent(key, value) {
      if (data.has(key)) return false;
      data.set(key, value);
      return true;
    },
    async delete(key) {
      data.delete(key);
    },
  };
  return { store, data };
}

describe("the payment lock with a shared store", () => {
  beforeEach(() => __resetPaymentLocks());

  it("holds across instances: a second instance cannot take what the first holds", async () => {
    const { store } = sharedStore();
    expect(await claimPaymentLock("e", 60, store)).toBe(true);
    // A different instance has its own memory but the same store.
    __resetPaymentLocks();
    expect(await claimPaymentLock("e", 60, store)).toBe(false);
  });

  it("frees the shared key on release", async () => {
    const { store, data } = sharedStore();
    await claimPaymentLock("f", 60, store);
    expect(data.size).toBe(1);
    await releasePaymentLock("f", store);
    expect(data.size).toBe(0);
    expect(await claimPaymentLock("f", 60, store)).toBe(true);
  });

  it("keeps the guest's email out of the key it stores", async () => {
    const { store, data } = sharedStore();
    await claimPaymentLock("quote1:ana@example.com", 60, store);
    const [key] = [...data.keys()];
    expect(key).toMatch(/^booking:lock:[0-9a-f]{32}$/);
    expect(key).not.toContain("ana");
  });

  it("carries on when the store does not answer", async () => {
    const down: PaymentLockStore = {
      async setIfAbsent() {
        return null;
      },
    };
    expect(await claimPaymentLock("g", 60, down)).toBe(true);
  });

  it("carries on when the store throws", async () => {
    const broken: PaymentLockStore = {
      async setIfAbsent() {
        throw new Error("down");
      },
    };
    expect(await claimPaymentLock("h", 60, broken)).toBe(true);
  });
});
