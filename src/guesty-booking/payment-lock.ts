/**
 * A short lock around a call that can take a guest's money.
 *
 * The booking record says what state a payment is in, but reading it and then
 * writing it are two steps, so two presses of Pay a few milliseconds apart can
 * both read "nothing yet" and both charge. This lock closes that gap: only the
 * request that takes it may call Guesty.
 *
 * Pass a shared store (anything with set-if-absent) and it holds across server
 * instances. Without one it holds within this instance only, which is as good
 * as the booking record itself in that setup.
 *
 * Lock names are hashed: the idempotency key they come from carries the
 * guest's email, and a lock key has no reason to.
 */

/** The part of a key-value store the lock needs. Both methods are optional on purpose. */
export type PaymentLockStore = {
  /** Set only if absent. true = taken, false = already held, null = store did not answer. */
  setIfAbsent?(key: string, value: unknown, ttlSeconds: number): Promise<boolean | null>;
  delete?(key: string): Promise<unknown>;
};

const PREFIX = "booking:lock:";
const held = new Map<string, number>();

async function keyOf(name: string): Promise<string> {
  const bytes = new TextEncoder().encode(name);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return PREFIX + hex.slice(0, 32);
}

/** True when this request now holds the lock; false when another one does. */
export async function claimPaymentLock(
  name: string,
  ttlSeconds: number,
  store?: PaymentLockStore | null,
): Promise<boolean> {
  const key = await keyOf(name);
  const now = Date.now();
  const local = held.get(key);
  if (local !== undefined && local > now) return false;
  // Taken here before any further await: a second request in this instance
  // that arrives while the store is being asked must already see it held.
  held.set(key, now + ttlSeconds * 1000);

  if (store?.setIfAbsent) {
    const taken = await store.setIfAbsent(key, now, ttlSeconds).catch(() => null);
    // Held by another instance. null = the store did not answer; carrying on
    // then matches how the booking record behaves when the store is down.
    if (taken === false) {
      held.delete(key);
      return false;
    }
  }
  return true;
}

/** Let the next request in. Safe to call when the lock is not held. */
export async function releasePaymentLock(
  name: string,
  store?: PaymentLockStore | null,
): Promise<void> {
  const key = await keyOf(name);
  held.delete(key);
  if (store?.setIfAbsent && store.delete) {
    await Promise.resolve(store.delete(key)).catch(() => undefined);
  }
}

/** Test-only. */
export function __resetPaymentLocks(): void {
  held.clear();
}
