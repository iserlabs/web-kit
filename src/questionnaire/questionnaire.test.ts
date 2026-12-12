import { describe, expect, it } from "vitest";
import {
  buildDigest,
  cleanChanges,
  defineQuestionnaire,
  isAnswered,
  progress,
  sectionStatus,
} from "./core";
import { createQuestionnaireServer } from "./server";
import { createMemoryStore, createRedisStore } from "./store";
import type { QuestionnaireConfig } from "./types";

const config: QuestionnaireConfig = defineQuestionnaire({
  id: "test-handover",
  title: "12 Sample Street",
  place: "Sampletown, New York",
  preparedFor: "Pat",
  preparedBy: "Sam, Sample Stays",
  sendLabel: "Send to Sam",
  sections: [
    {
      id: "rent",
      title: "How rent comes in",
      nodes: [
        {
          t: "field",
          field: {
            id: "rent_how",
            label: "How do tenants pay?",
            kind: "choice",
            options: ["Check", "Cash"],
          },
        },
        { t: "field", field: { id: "rent_day", label: "Rent due day", kind: "text" } },
      ],
    },
    {
      id: "keys",
      title: "Keys",
      intro: "Where they are.",
      nodes: [
        { t: "sub", text: "Front door" },
        { t: "field", field: { id: "keys_sets", label: "How many sets?", kind: "text" } },
      ],
    },
  ],
});

describe("defineQuestionnaire", () => {
  it("adds Not sure to every choice once", () => {
    const f = config.sections[0]?.nodes[0];
    expect(f?.t === "field" && f.field.options).toEqual(["Check", "Cash", "Not sure"]);
  });

  it("refuses a repeated question id", () => {
    expect(() =>
      defineQuestionnaire({
        ...config,
        sections: [
          {
            id: "a",
            title: "A",
            nodes: [{ t: "field", field: { id: "x", label: "X", kind: "text" } }],
          },
          {
            id: "b",
            title: "B",
            nodes: [{ t: "field", field: { id: "x", label: "X", kind: "text" } }],
          },
        ],
      }),
    ).toThrow(/x/);
  });

  it("refuses a choice with no options", () => {
    expect(() =>
      defineQuestionnaire({
        ...config,
        sections: [
          {
            id: "a",
            title: "A",
            nodes: [{ t: "field", field: { id: "c", label: "C", kind: "choice" } }],
          },
        ],
      }),
    ).toThrow(/options/);
  });
});

describe("cleanChanges", () => {
  it("keeps known ids with valid values", () => {
    expect(cleanChanges(config, { rent_how: "Cash", keys_sets: "3" })).toEqual({
      rent_how: "Cash",
      keys_sets: "3",
    });
  });
  it("allows clearing a choice", () => {
    expect(cleanChanges(config, { rent_how: "" })).toEqual({ rent_how: "" });
  });
  it("refuses unknown ids, off-list choices, long answers and non-objects", () => {
    expect(cleanChanges(config, { nope: "1" })).toBeNull();
    expect(cleanChanges(config, { rent_how: "Bitcoin" })).toBeNull();
    expect(cleanChanges(config, { rent_day: "x".repeat(3001) })).toBeNull();
    expect(cleanChanges(config, [])).toBeNull();
    expect(cleanChanges(config, {})).toBeNull();
    expect(cleanChanges(config, { rent_day: 5 })).toBeNull();
  });
});

describe("progress", () => {
  it("counts answered fields overall and per section", () => {
    const answers = { rent_how: "Cash", rent_day: "  ", keys_sets: "2" };
    expect(isAnswered(answers.rent_day)).toBe(false);
    const p = progress(config, answers);
    expect(p.answered).toBe(2);
    expect(p.total).toBe(3);
    expect(p.sections.map((s) => [s.id, s.answered, s.total])).toEqual([
      ["rent", 1, 2],
      ["keys", 1, 1],
    ]);
  });
  it("names each section's status", () => {
    expect(sectionStatus({ answered: 0, total: 2 })).toBe("not-started");
    expect(sectionStatus({ answered: 1, total: 2 })).toBe("in-progress");
    expect(sectionStatus({ answered: 2, total: 2 })).toBe("done");
  });
});

describe("buildDigest", () => {
  it("lists every section, marks blanks and escapes HTML", () => {
    const d = buildDigest(
      config,
      { rent_how: "Cash", keys_sets: "<b>2</b>" },
      { link: "https://example.test/f" },
    );
    expect(d.subject).toBe("12 Sample Street | Pat sent the form (2 of 3 answered)");
    expect(d.text).toContain("How rent comes in");
    expect(d.text).toContain("How do tenants pay?: Cash");
    expect(d.text).toContain("Rent due day: (blank)");
    expect(d.text).toContain("https://example.test/f");
    expect(d.html).toContain("&lt;b&gt;2&lt;/b&gt;");
    expect(d.html).not.toContain("<b>2</b>");
  });
  it("keeps line breaks out of the subject", () => {
    const d = buildDigest({ ...config, preparedFor: "Pat\r\nBcc: x@y.z" }, {});
    expect(d.subject).not.toMatch(/[\r\n]/);
  });
});

describe("stores", () => {
  it("memory store writes only changes and records sent time", async () => {
    const store = createMemoryStore();
    await store.write({ a: "1" }, new Date("2026-12-11T15:00:00Z"));
    await store.markSent(new Date("2026-12-11T16:00:00Z"));
    const r = await store.read();
    expect(r).toEqual({
      ok: true,
      record: {
        answers: { a: "1" },
        updatedAt: "2026-12-11T16:00:00.000Z",
        sentAt: "2026-12-11T16:00:00.000Z",
      },
    });
  });

  it("redis store keeps answers under prefixed hash fields", async () => {
    const hash: Record<string, string> = {};
    const redis = {
      hgetall: async <T>() => ({ ...hash }) as T,
      hset: async (_k: string, f: Record<string, string>) => {
        Object.assign(hash, f);
        return 1;
      },
    };
    const store = createRedisStore({ redis, key: "q:test" });
    await store.write({ a: "1" });
    expect(hash["a:a"]).toBe("1");
    expect((await store.read()).ok).toBe(true);
  });

  it("redis store with no client says not-configured, never pretends", async () => {
    const store = createRedisStore({ redis: null, key: "q:test" });
    expect(await store.read()).toEqual({ ok: false, reason: "not-configured" });
    expect(await store.write({ a: "1" })).toEqual({ ok: false, reason: "not-configured" });
  });
});

describe("createQuestionnaireServer", () => {
  function setup(opts: { authorized?: boolean; failSend?: boolean; noSender?: boolean } = {}) {
    const store = createMemoryStore();
    const sent: { to: string; subject: string; text: string; html?: string }[] = [];
    const server = createQuestionnaireServer({
      config,
      store,
      isAuthorized: async () => opts.authorized ?? true,
      to: "inbox@example.test",
      from: "Forms <forms@example.test>",
      sender: opts.noSender
        ? null
        : {
            send: async (m) => {
              if (opts.failSend) throw new Error("boom");
              sent.push(m);
              return { id: "m1" };
            },
          },
    });
    return { store, sent, server };
  }

  it("saves clean changes and refuses bad ones", async () => {
    const { server, store } = setup();
    expect((await server.save({ rent_day: "1st" })).ok).toBe(true);
    expect((await server.save({ nope: "1" })).ok).toBe(false);
    const r = await store.read();
    expect(r.ok && r.record.answers).toEqual({ rent_day: "1st" });
  });

  it("refuses everything without a valid link", async () => {
    const { server, sent } = setup({ authorized: false });
    expect(await server.save({ rent_day: "1st" })).toMatchObject({ ok: false, code: "expired" });
    expect(await server.send()).toMatchObject({ ok: false, code: "expired" });
    expect(sent).toHaveLength(0);
  });

  it("send emails the digest to the fixed inbox, then marks sent", async () => {
    const { server, sent, store } = setup();
    await server.save({ rent_how: "Check" });
    const r = await server.send();
    expect(r.ok).toBe(true);
    expect(sent).toHaveLength(1);
    expect(sent[0]?.to).toBe("inbox@example.test");
    expect(sent[0]?.text).toContain("How do tenants pay?: Check");
    const rec = await store.read();
    expect(rec.ok && rec.record.sentAt).toBeTruthy();
  });

  it("a failed email is reported and leaves the form unsent", async () => {
    const { server, store } = setup({ failSend: true });
    await server.save({ rent_how: "Check" });
    expect(await server.send()).toMatchObject({ ok: false, code: "mail-failed" });
    const rec = await store.read();
    expect(rec.ok && rec.record.sentAt).toBeNull();
  });

  it("no mail sender is a visible not-configured, never a silent success", async () => {
    const { server } = setup({ noSender: true });
    expect(await server.send()).toMatchObject({ ok: false, code: "mail-not-configured" });
  });
});
