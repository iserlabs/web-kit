import { describe, expect, it } from "vitest";
import { baseSentryOptions, REPLAY_MASKING_DEFAULTS } from "../options";

describe("baseSentryOptions", () => {
  it("bakes in the errors-only, PII-safe posture", () => {
    const opts = baseSentryOptions({
      runtime: "node",
      dsn: "https://x@sentry.io/1",
      environment: "production",
      release: "abc123",
      enabled: true,
    });
    expect(opts.tracesSampleRate).toBe(0);
    expect(opts.sendDefaultPii).toBe(false);
    expect(opts.ignoreErrors).toContain("Load failed");
    expect(opts.beforeSend).toBeTypeOf("function");
    expect(opts.dsn).toBe("https://x@sentry.io/1");
    expect(opts.enabled).toBe(true);
  });
  it("turns off every private category that Sentry 11 collects by default", () => {
    const params = {
      runtime: "node",
      dsn: undefined,
      environment: "production",
      release: undefined,
      enabled: true,
    } as const;
    const { dataCollection } = baseSentryOptions(params);
    expect(dataCollection).toEqual({
      userInfo: false,
      cookies: false,
      httpHeaders: {
        request: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
        response: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
      },
      httpBodies: [],
      urlQueryParams: false,
      queryParams: false,
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      graphQL: { document: false, variables: false },
    });
    expect(baseSentryOptions(params).dataCollection).not.toBe(dataCollection);
  });
  it("beforeSend scrubs PII", () => {
    const opts = baseSentryOptions({
      runtime: "browser",
      dsn: undefined,
      environment: "preview",
      release: undefined,
      enabled: false,
    });
    const scrubbed = opts.beforeSend({ message: "x a@b.com" });
    expect(scrubbed.message).toBe("x [email]");
  });
  it("mandates replay masking defaults", () => {
    expect(REPLAY_MASKING_DEFAULTS).toEqual({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    });
  });
});
