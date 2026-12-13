import { describe, expect, it } from "vitest";
import { applyDecisions, checkPicks, PICK_KINDS, type PicksFile, picksBoardHtml } from "./picks";
import type { LocalPickKind } from "./types";

const pick = (name: string, kind: LocalPickKind = "coffee") => ({
  name,
  kind,
  note: "Open early, good pastries.",
  url: "https://example.com",
  source: "owner notes, 2026-11",
  checked: "2026-12-06",
});
const file: PicksFile = { home: "Test Home", picks: [pick("Cafe A"), pick("Trail B", "trail")] };

describe("checkPicks", () => {
  it("passes a sourced, dated draft", () => {
    expect(checkPicks(file)).toEqual([]);
  });
  it("refuses more than 10, a missing source, a bad date, http and a repeat", () => {
    const many = { home: "X", picks: Array.from({ length: 11 }, (_, i) => pick(`P${i}`)) };
    expect(checkPicks(many).join()).toMatch(/10 at most/);
    const bad = {
      home: "X",
      picks: [{ ...pick("A"), source: "", checked: "Dec 6", url: "http://a" }, pick("a")],
    };
    const errs = checkPicks(bad).join("\n");
    expect(errs).toMatch(/source is required/);
    expect(errs).toMatch(/checked must be/);
    expect(errs).toMatch(/https/);
    expect(errs).toMatch(/drafted twice/);
  });
  it("matches the model's pick kinds", () => {
    expect(PICK_KINDS).toContain("urgent-care");
  });
});

describe("board", () => {
  it("renders every pick, escaped, closed to crawlers", () => {
    const html = picksBoardHtml({ home: "A & B", picks: [pick("<Cafe>")] });
    expect(html).toContain("&lt;Cafe&gt;");
    expect(html).toContain('name="robots" content="noindex');
    expect(html).toContain("Copy my picks");
  });
  it("applies decisions and refuses a pick with no call", () => {
    const out = applyDecisions(file, {
      home: "Test Home",
      decidedOn: "2026-12-06",
      picks: [
        { name: "Cafe A", call: "keep" },
        { name: "Trail B", call: "swap", swapFor: "Lake C" },
      ],
    });
    expect(out.kept.map((p) => p.name)).toEqual(["Cafe A"]);
    expect(out.swaps).toEqual([{ out: "Trail B", in: "Lake C" }]);
    expect(() => applyDecisions(file, { home: "Test Home", decidedOn: "x", picks: [] })).toThrow(
      /no decision/,
    );
  });
});
