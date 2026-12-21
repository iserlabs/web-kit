import { describe, expect, it } from "vitest";
import {
  interpretCharge,
  interpretVerify,
  MONEY_CALL_TIMEOUT_MS,
  READ_BACK_TIMEOUT_MS,
  readChallenge,
  TOKEN_MINT_TIMEOUT_MS,
} from "./charge";

const RSV = {
  _id: "6a0000000000000000d09999",
  status: "confirmed",
  confirmationCode: "GY-abc12345",
};
const FORTER = {
  provider: "Forter",
  ThreeDS: { challenge: "x" },
  forterInit3dsData: { a: 1 },
  merchantId: "m1",
};

describe("interpretCharge: what Guesty's instant-charge answer really means", () => {
  it("is confirmed only for a paid payment AND a confirmed reservation with a code", () => {
    const out = interpretCharge({
      reservation: RSV,
      payment: { _id: "pay1", status: "SUCCEEDED", amount: 442.4, paidAt: "2026-12-21T15:00:00Z" },
    });
    expect(out).toMatchObject({
      kind: "confirmed",
      reservationId: RSV._id,
      confirmationCode: "GY-abc12345",
      paymentId: "pay1",
      chargedMinor: 44240,
    });
  });

  it("reads a failed status beside a completed-payment date as unknown, not failed", () => {
    // Guesty documents paidAt as "when payment was completed". The two
    // contradict, and "no money was taken" may be false, so a person looks.
    const out = interpretCharge({
      reservation: RSV,
      payment: { _id: "pay1", status: "FAILED", paidAt: "2026-12-21T15:00:00Z" },
    });
    expect(out.kind).toBe("unknown");
  });

  it("reads a payment carrying an error as failed", () => {
    const out = interpretCharge({
      payment: { _id: "pay1", status: "PENDING", error: "card_declined" },
    });
    expect(out.kind).toBe("failed");
  });

  it("reads PENDING_AUTH as the bank asking for its check, and passes the challenge through untouched", () => {
    const out = interpretCharge({
      reservation: { ...RSV, status: "reserved", confirmationCode: undefined },
      payment: { _id: "pay1", status: "PENDING_AUTH" },
      threeDSChallenge: FORTER,
    });
    expect(out.kind).toBe("pending_auth");
    expect(out.paymentId).toBe("pay1");
    expect(out.reservationId).toBe(RSV._id);
    expect(out.challenge).toEqual(FORTER);
  });

  it("is paid_unconfirmed when money moved but there is no confirmed booking", () => {
    const out = interpretCharge({
      reservation: { _id: RSV._id, status: "closed" },
      payment: { _id: "pay1", status: "SUCCEEDED", paidAt: "2026-12-21T15:00:00Z" },
    });
    expect(out.kind).toBe("paid_unconfirmed");
  });

  it("never reads an unrecognized payment status as paid", () => {
    expect(interpretCharge({ reservation: RSV, payment: { _id: "p", status: "WEIRD" } }).kind).toBe(
      "unknown",
    );
  });

  it("is unknown for an unreadable answer", () => {
    expect(interpretCharge(null).kind).toBe("unknown");
    expect(interpretCharge("ok").kind).toBe("unknown");
  });
});

describe("readChallenge", () => {
  it("accepts the two providers Guesty's SDK can run", () => {
    expect(readChallenge(FORTER)).toEqual(FORTER);
    const amaryllis = {
      provider: "Amaryllis",
      threeDSEnrollment: { authURL: "https://bank.example/3ds" },
    };
    expect(readChallenge(amaryllis)).toEqual(amaryllis);
  });

  it("refuses anything the SDK could not run, or that is oversized", () => {
    expect(readChallenge(null)).toBeNull();
    expect(readChallenge("secret")).toBeNull();
    expect(readChallenge({ provider: "Other" })).toBeNull();
    expect(readChallenge({ provider: "Amaryllis" })).toBeNull();
    expect(readChallenge({ provider: "Forter", junk: "x".repeat(40_000) })).toBeNull();
  });
});

describe("interpretVerify: the answer after the bank check", () => {
  it("is confirmed for a confirmed reservation with a code", () => {
    expect(interpretVerify({ reservation: RSV, payment: { status: "SUCCEEDED" } })).toMatchObject({
      kind: "confirmed",
      reservationId: RSV._id,
      confirmationCode: "GY-abc12345",
    });
  });

  it("is failed when Guesty answers 200 with a failed payment", () => {
    expect(
      interpretVerify({
        reservation: { _id: RSV._id, status: "closed" },
        payment: { status: "FAILED" },
      }).kind,
    ).toBe("failed");
  });

  it("is paid_unconfirmed for a 200 with money but no confirmed booking", () => {
    expect(
      interpretVerify({
        reservation: { _id: RSV._id, status: "closed" },
        payment: { status: "SUCCEEDED" },
      }).kind,
    ).toBe("paid_unconfirmed");
  });

  it("never confirms a booking whose payment is still waiting on the bank", () => {
    expect(interpretVerify({ reservation: RSV, payment: { status: "PENDING_AUTH" } }).kind).toBe(
      "unknown",
    );
  });

  it("never confirms a booking with no payment in the answer", () => {
    expect(interpretVerify({ reservation: RSV }).kind).toBe("unknown");
  });

  it("never confirms on an unreadable payment status", () => {
    expect(interpretVerify({ reservation: RSV, payment: { status: "WEIRD" } }).kind).toBe(
      "unknown",
    );
  });
});

describe("an instant-charge answer with no payment section", () => {
  it("is unknown, never booked: Guesty documents the section as always there", () => {
    expect(interpretCharge({ reservation: { ...RSV, status: "confirmed" } }).kind).toBe("unknown");
  });
});

describe("time budgets", () => {
  it("gives the money call 30 s, the token mint 10 s and the read-back 12 s", () => {
    expect(MONEY_CALL_TIMEOUT_MS).toBe(30_000);
    expect(TOKEN_MINT_TIMEOUT_MS).toBe(10_000);
    expect(READ_BACK_TIMEOUT_MS).toBe(12_000);
  });
});
