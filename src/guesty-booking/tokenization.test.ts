import { describe, expect, it } from "vitest";
import {
  buildTokenizationSubmit,
  describeTokenizationRejection,
  describeUnreadableToken,
  isGuestyId,
  isPlausibleCardToken,
  readPaymentMethodId,
  TOKENIZATION_INITIAL_VALUES,
  TOKENIZATION_ORIGIN,
  TOKENIZATION_SDK_URL,
  teardownTokenization,
} from "./tokenization";

describe("the payload Guesty's submit() actually accepts", () => {
  /**
   * Transcribed from their own loader (pay.guesty.com/tokenization/v3/init.js,
   * read 2026-09-11), which validates in this order and throws a raw string a
   * guest should never see:
   *
   *   if (!listingId) throw "listingId is required"
   *   if (!hex24(listingId)) throw "listingId is invalid"
   *   if (!quoteId && !reservationId) throw "quoteId or reservationId is required"
   *   if (quoteId && !hex24(quoteId)) throw "quoteId is invalid"
   *   if (quoteId && !firstName) throw "guest.firstName is required"
   *   if (quoteId && !lastName) throw "guest.lastName is required"
   *   if (!skip3DS && typeof amount !== "number") throw "amount must be a valid number"
   *
   * Shipping `{ skip3DS: true }` alone satisfied only the last line, so the
   * first one threw and the owner was shown "listingId is required" above a
   * filled-in card on the live site.
   */
  const ok = {
    listingId: "6a0000000000000000000001",
    quoteId: "6a92d5229177537dcc747e8c",
    amount: 442.4,
    currency: "USD",
    guest: {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      phone: "8455550101",
    },
  };

  it("carries the three things the v3 path demands", () => {
    const payload = buildTokenizationSubmit(ok);
    expect(payload.listingId).toBe(ok.listingId);
    expect(payload.quoteId).toBe(ok.quoteId);
    expect(payload.guest.firstName).toBe("Ada");
    expect(payload.guest.lastName).toBe("Lovelace");
  });

  it("asks for no bank check now, because the charge runs it (verify_no_3ds), and sends no skip3DS", () => {
    // Guesty's v3 reference: "Use 'verify_no_3ds' when tokenizing ahead of an
    // instant charge; 3DS authentication is handled later during the charge
    // via handle3DSChallenge." skip3DS is what their hosted form sends to the
    // card API as a phone order (moto), which waives the bank check for good.
    const payload = buildTokenizationSubmit(ok);
    expect(payload.method).toBe("verify_no_3ds");
    expect(payload).not.toHaveProperty("skip3DS");
  });

  it("sends the stay total in dollars with its currency, which the loader now requires", () => {
    // Dollars, not cents, on purpose: Guesty does not document the unit, and
    // if it meant cents, dollars understate the check a hundredfold instead of
    // overstating it. The charge itself is Guesty's quote total, not this.
    const payload = buildTokenizationSubmit({ ...ok, amount: 442.399999 });
    expect(payload.amount).toBe(442.4);
    expect(payload.currency).toBe("USD");
  });

  it("refuses an amount or currency the loader would reject", () => {
    for (const amount of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, 100_001]) {
      expect(() => buildTokenizationSubmit({ ...ok, amount }), String(amount)).toThrow();
    }
    for (const currency of ["", "US", "usd1"]) {
      expect(() => buildTokenizationSubmit({ ...ok, currency }), currency).toThrow();
    }
    expect(buildTokenizationSubmit({ ...ok, currency: "usd" }).currency).toBe("USD");
  });

  it("passes the contact fields through when present, and omits them when not", () => {
    const bare = buildTokenizationSubmit({
      ...ok,
      guest: { firstName: "Ada", lastName: "Lovelace" },
    });
    expect(bare.guest.email).toBeUndefined();
    expect(bare.guest.phone).toBeUndefined();
    expect(buildTokenizationSubmit(ok).guest.email).toBe("ada@example.com");
  });

  it("refuses to build a payload Guesty would reject, rather than letting it throw at the guest", () => {
    const bad = [
      { ...ok, listingId: "" },
      { ...ok, listingId: "not-an-object-id" },
      { ...ok, listingId: "6a000000000000000000000" },
      { ...ok, quoteId: "" },
      { ...ok, quoteId: "nope" },
      { ...ok, guest: { firstName: "", lastName: "Lovelace" } },
      { ...ok, guest: { firstName: "Ada", lastName: "  " } },
    ];
    for (const input of bad) {
      expect(() => buildTokenizationSubmit(input), JSON.stringify(input)).toThrow();
    }
  });

  it("trims the name, so a trailing space cannot read as missing", () => {
    const payload = buildTokenizationSubmit({
      ...ok,
      guest: { firstName: " Ada ", lastName: " Lovelace " },
    });
    expect(payload.guest.firstName).toBe("Ada");
    expect(payload.guest.lastName).toBe("Lovelace");
  });
});

describe("hosted tokenization", () => {
  it("loads the SDK from Guesty's own origin, never a bundle", () => {
    // Their README: the SDK cannot be bundled or self-hosted, for PCI.
    expect(TOKENIZATION_SDK_URL.startsWith("https://pay.guesty.com/")).toBe(true);
    expect(TOKENIZATION_ORIGIN).toBe("https://pay.guesty.com");
    expect(new URL(TOKENIZATION_SDK_URL).origin).toBe(TOKENIZATION_ORIGIN);
  });

  it("hands the hosted form a country, because it locks the address without one", () => {
    // Proven against their live form: unset, the country reads "Choose" and the
    // street, city and ZIP fields are disabled, so a guest who does not find
    // the picker cannot complete the card at all.
    expect(TOKENIZATION_INITIAL_VALUES.country).toBe("US");
  });

  it("accepts the payment method id the SDK resolves with", () => {
    expect(readPaymentMethodId({ _id: "6a6b2f2efd434c71c9762748" })).toBe(
      "6a6b2f2efd434c71c9762748",
    );
  });

  it("reads the id from the other keys Guesty could put it under", () => {
    // Their loader resolves with the raw tokenize body and no success body has
    // ever been seen here, because no card has ever completed. A key we do not
    // read tells a guest their card failed after Guesty accepted it.
    expect(readPaymentMethodId({ id: "6a6b2f2efd434c71c9762748" })).toBe(
      "6a6b2f2efd434c71c9762748",
    );
    expect(readPaymentMethodId({ paymentMethodId: "6a6b2f2efd434c71c9762748" })).toBe(
      "6a6b2f2efd434c71c9762748",
    );
    expect(readPaymentMethodId("6a6b2f2efd434c71c9762748")).toBe("6a6b2f2efd434c71c9762748");
  });

  it("accepts the UUID shape their payment service also issues", () => {
    expect(readPaymentMethodId({ _id: "9bee8a3f-421d-4aab-8cff-983ac94557de" })).toBe(
      "9bee8a3f-421d-4aab-8cff-983ac94557de",
    );
  });

  it("never reads the processor's own PaymentToken, which is not a Guesty id", () => {
    // A declined body carries one. It names a card at the processor, and
    // handing it to the instant-reservation endpoint, which validates nothing,
    // would confirm a room with no payment behind it (GY-EXAMPLE01).
    expect(
      readPaymentMethodId({ PaymentToken: "9bee8a3f-421d-4aab-8cff-983ac94557de" }),
    ).toBeNull();
  });

  it("refuses anything that is not an id shape", () => {
    for (const bad of [
      {},
      { _id: "" },
      { _id: "not-a-token" },
      { _id: "6a6b2f2efd434c71c976274" },
      { _id: 12345 },
      { _id: "9bee8a3f-421d-4aab-8cff-983ac94557d" },
      null,
      "string",
      "not-a-real-token",
    ]) {
      expect(readPaymentMethodId(bad)).toBeNull();
    }
  });

  it("names the keys of a payload it could not read, and never their values", () => {
    const described = describeUnreadableToken({ status: "ok", cardLast4: "4242" });
    expect(described).toEqual({ type: "object", keys: ["status", "cardLast4"] });
    expect(JSON.stringify(described)).not.toContain("4242");
    expect(describeUnreadableToken(null)).toEqual({ type: "null", keys: [] });
    expect(describeUnreadableToken("x")).toEqual({ type: "string", keys: [] });
  });
});

describe("tearing the frame down can never take the page with it", () => {
  /**
   * Measured on the live checkout 2026-09-11: Guesty's `destroy()` returned
   * undefined despite its `Promise<void>` type, `.catch` on that threw inside a
   * React effect cleanup, and every change of guests or dates replaced the
   * checkout with "This page couldn't load".
   */
  it("survives destroy returning nothing, which is what Guesty actually does", () => {
    expect(() => teardownTokenization({ destroy: () => undefined })).not.toThrow();
  });

  it("survives destroy throwing synchronously", () => {
    expect(() =>
      teardownTokenization({
        destroy: () => {
          throw new Error("frame gone");
        },
      }),
    ).not.toThrow();
  });

  it("survives a rejected promise without an unhandled rejection", async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on("unhandledRejection", onUnhandled);
    try {
      expect(() =>
        teardownTokenization({ destroy: () => Promise.reject(new Error("late")) }),
      ).not.toThrow();
      await new Promise((r) => setTimeout(r, 10));
      expect(unhandled).toEqual([]);
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });

  it("survives no namespace at all, the unmount-before-load case", () => {
    expect(() => teardownTokenization(null)).not.toThrow();
    expect(() => teardownTokenization(undefined)).not.toThrow();
    expect(() => teardownTokenization({})).not.toThrow();
  });

  it("still calls destroy when it can, so frames do not leak", () => {
    let calls = 0;
    teardownTokenization({ destroy: () => void calls++ });
    expect(calls).toBe(1);
  });
});

describe("what Guesty's submit() rejects with becomes an error an error tracker can read", () => {
  /**
   * In an earlier incident a guest's card was refused on a live booking page and the
   * report that reached the error tracker was titled "Object
   * captured as exception with keys: code, message, response". Their SDK
   * rejects with a plain object, not an Error, so the two fields that said
   * what happened were thrown away and every future refusal would have been
   * filed under that same title.
   */
  it("keeps Guesty's code and message in the error's own message", () => {
    const { error } = describeTokenizationRejection({
      code: "card_declined",
      message: "Your card was declined.",
      response: { status: 402 },
    });
    expect(error).toBeInstanceOf(Error);
    expect(error.message).toContain("card_declined");
    expect(error.message).toContain("Your card was declined.");
    expect(error.message).not.toMatch(/object/i);
  });

  it("hands their fields over as detail, with the response reduced to what serialises", () => {
    const { detail } = describeTokenizationRejection({
      code: "card_declined",
      message: "Your card was declined.",
      response: {
        status: 402,
        statusText: "Payment Required",
        data: { reason: "insufficient_funds" },
        headers: new Map(),
      },
    });
    expect(detail.code).toBe("card_declined");
    expect(detail.message).toBe("Your card was declined.");
    expect(detail.response).toEqual({
      status: 402,
      statusText: "Payment Required",
      data: { reason: "insufficient_funds" },
    });
    expect(() => JSON.stringify(detail)).not.toThrow();
  });

  it("wraps the raw strings their loader throws on a bad payload", () => {
    const { error, detail } = describeTokenizationRejection("listingId is required");
    expect(error.message).toContain("listingId is required");
    expect(detail).toEqual({});
  });

  it("passes a real Error through untouched, so our own timeout keeps its identity", () => {
    const own = new Error("nobody answered");
    const { error } = describeTokenizationRejection(own);
    expect(error).toBe(own);
  });

  it("still produces a sentence for shapes nobody planned for", () => {
    for (const raw of [undefined, null, 42, { unexpected: true }]) {
      const { error } = describeTokenizationRejection(raw);
      expect(error, String(raw)).toBeInstanceOf(Error);
      expect(error.message, String(raw)).not.toBe("");
      expect(error.message, String(raw)).not.toContain("[object Object]");
    }
  });
});

describe("ids that go into a Guesty path or a charge", () => {
  it("accepts a 24-hex Guesty id and refuses anything that could rewrite a path", () => {
    expect(isGuestyId("6a92dc399177537dcc74c001")).toBe(true);
    for (const bad of ["../../v1/anything", "6a92dc399177537dcc74c00", "", null, 12]) {
      expect(isGuestyId(bad), String(bad)).toBe(false);
    }
  });

  it("recognizes only the shapes GuestyPay issues as a payment method id", () => {
    expect(isPlausibleCardToken("6a92dc3a424ad23263107777")).toBe(true);
    expect(isPlausibleCardToken("0b8d6c1e-2f3a-4b5c-8d9e-0a1b2c3d4e5f")).toBe(true);
    expect(isPlausibleCardToken("not-a-real-token")).toBe(false);
    expect(isPlausibleCardToken(undefined)).toBe(false);
  });
});
