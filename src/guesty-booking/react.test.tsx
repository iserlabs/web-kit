import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { GuestyCardFields, runBankCheck } from "./react";

const FORTER = { provider: "Forter", forterInit3dsData: { x: 1 }, merchantId: "m1" };

describe("runBankCheck: the 3DS helper", () => {
  it("passes the challenge to the SDK and reports the bank's token", async () => {
    const handle3DSChallenge = vi.fn(async () => ({
      provider: "Forter",
      clientSideChallengeResultToken: "tok-1",
    }));
    const out = await runBankCheck({ handle3DSChallenge }, FORTER);
    expect(handle3DSChallenge).toHaveBeenCalledWith({ threeDSChallenge: FORTER });
    expect(out).toEqual({ ok: true, provider: "Forter", token: "tok-1" });
  });

  it("reports a check with no token as passed, provider only", async () => {
    const out = await runBankCheck(
      { handle3DSChallenge: async () => ({ provider: "Amaryllis", noChallengeNeeded: true }) },
      FORTER,
    );
    expect(out).toEqual({ ok: true, provider: "Amaryllis" });
  });

  it("never rejects: a check the guest closed is reported as not passed", async () => {
    const onError = vi.fn();
    const out = await runBankCheck(
      {
        handle3DSChallenge: async () => {
          throw new Error("user canceled");
        },
      },
      FORTER,
      { onError },
    );
    expect(out).toEqual({ ok: false });
    // A guest closing the bank's window is normal, not a bug to report.
    expect(onError).not.toHaveBeenCalled();
  });

  it("reports a check that failed for another reason to the site's error hook", async () => {
    const onError = vi.fn();
    const out = await runBankCheck(
      {
        handle3DSChallenge: async () => {
          throw new Error("bank said no");
        },
      },
      FORTER,
      { onError },
    );
    expect(out).toEqual({ ok: false });
    expect(onError).toHaveBeenCalledOnce();
    expect(onError.mock.calls[0]?.[1]).toMatchObject({ surface: "guesty-bank-check" });
  });

  it("is not passed when there is no challenge or the SDK cannot run one", async () => {
    expect(await runBankCheck({ handle3DSChallenge: async () => ({}) }, null)).toEqual({
      ok: false,
    });
    expect(await runBankCheck({}, FORTER)).toEqual({ ok: false });
  });

  it("never hands the bank's result object to the error hook", async () => {
    const onError = vi.fn();
    await runBankCheck(
      {
        handle3DSChallenge: async () => {
          throw new Error("bank said no");
        },
      },
      FORTER,
      { onError },
    );
    expect(JSON.stringify(onError.mock.calls)).not.toContain("clientSideChallengeResultToken");
  });
});

describe("GuestyCardFields", () => {
  it("renders its mount node and a loading line on the server", () => {
    const html = renderToString(
      <GuestyCardFields
        providerId="p1"
        onValidityChange={() => {}}
        onReady={() => {}}
        onUnavailable={() => {}}
      />,
    );
    expect(html).toContain("Loading the secure card form");
    expect(html).toMatch(/<div id="[^"]+"><\/div>/);
  });
});
