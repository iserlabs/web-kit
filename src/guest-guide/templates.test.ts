import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { GuideBrand } from "./brand";
import { runGuideBuild } from "./build";
import { resolveCopy } from "./copy";
import { EUCLID_WORDS } from "./euclid/render";
import {
  FIXTURES,
  sunMountainBrand,
  TEMPLATE_FIXTURES,
  unknownsFixture,
  yaleFixture,
} from "./fixtures";
import { findLeaks } from "./leaks";
import type { GuideModel } from "./model";
import { PEAK_WORDS } from "./peak/render";
import { planGuide } from "./plan";
import { renderGuideHtml, TEMPLATES, UnknownTemplateError } from "./static";
import { hourOf, PHASE_SRC, tonightPhase } from "./tonight/phase";
import { TONIGHT_FONT_FILES, TONIGHT_ORDER, TONIGHT_WORDS } from "./tonight/render";

function render(m: GuideModel, brand: GuideBrand, template?: string) {
  const copy = resolveCopy(m, { approvals: [], brandLabels: brand.labels });
  const plan = planGuide(m, copy, { page: `/${m.slug}`, phone: brand.phone });
  return renderGuideHtml(
    { plan, brand, model: m, head: { canonical: `https://example.invalid/${m.slug}` } },
    template === undefined ? {} : { template },
  );
}

/** The visible text of the page: tags, inline CSS and script removed, entities decoded. */
const visible = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/ /g, " ")
    .replace(/\s+/g, " ");

/** Codes a house holds outside its guide. None may reach any page. */
const HELD_CODES = ["4821", "7319", "0610"];
const EM_DASH = String.fromCharCode(0x2014);

const ALL = [...TEMPLATE_FIXTURES, ...FIXTURES.filter((f) => f.id !== "yale")];
const CASES = TEMPLATES.flatMap((t) => ALL.map((f) => ({ t, ...f })));

describe("renderGuideHtml picks a look by name", () => {
  it("defaults to sms, the Alpenglow page", () => {
    const html = render(yaleFixture, sunMountainBrand);
    expect(html).not.toMatch(/data-template=/);
    expect(html).toBe(render(yaleFixture, sunMountainBrand, "sms"));
  });

  it.each(["peak", "euclid", "tonight"] as const)("%s renders its own look", (t) => {
    const html = render(yaleFixture, sunMountainBrand, t);
    expect(html).toContain(`data-template="${t}"`);
    for (const other of TEMPLATES.filter((x) => x !== t))
      expect(html).not.toContain(`data-template="${other}"`);
  });

  it("refuses an unknown look by name", () => {
    expect(() => render(yaleFixture, sunMountainBrand, "fancy")).toThrow(UnknownTemplateError);
    expect(() => render(yaleFixture, sunMountainBrand, "fancy")).toThrow(
      'unknown template "fancy": use sms, peak, euclid, tonight',
    );
  });

  it("returns tonight by name", () => {
    expect(TEMPLATES).toContain("tonight");
    expect(render(yaleFixture, sunMountainBrand, "tonight")).toContain('data-template="tonight"');
  });

  it("refuses peak and euclid without the model", () => {
    const copy = resolveCopy(yaleFixture, { approvals: [] });
    const plan = planGuide(yaleFixture, copy, { page: "/yale" });
    expect(() =>
      renderGuideHtml(
        { plan, brand: sunMountainBrand, head: { canonical: "/yale" } },
        { template: "peak" },
      ),
    ).toThrow(/model/);
  });

  it("guide-build exits 2 on an unknown look, before reading the model", async () => {
    const r = await runGuideBuild(["--model", "nowhere.ts", "--template", "fancy", "--out", "x"]);
    expect(r.code).toBe(2);
    expect(r.lines[0]).toBe('unknown template "fancy": use sms, peak, euclid, tonight');
  });
});

describe.each(CASES)("$t renders $id", ({ t, model, brand }) => {
  const html = render(model, brand, t);
  const text = visible(html);

  it("as one whole static page with one h1, marked noindex", () => {
    expect(html.toLowerCase().startsWith("<!doctype html>")).toBe(true);
    expect(html).toMatch(/<\/html>\s*$/);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(/<meta name="robots" content="noindex/);
  });

  it("with no camera, Ring or recording mention", () => {
    expect(text.toLowerCase()).not.toMatch(/camera|recording|doorbell/);
    expect(text).not.toMatch(/\bRing\b/);
  });

  it("with no held code anywhere in the page", () => {
    expect(findLeaks(html, HELD_CODES)).toEqual([]);
  });

  it("printing the Wi-Fi password only when the model's Wi-Fi is printed", () => {
    if (model.wifi.kind === "printed") expect(text).toContain(model.wifi.password.value);
    const pw = model.wifi.kind === "printed" ? model.wifi.password.value : "fxtr-held-pass";
    const held = structuredClone(model);
    held.wifi = {
      kind: "in-message",
      line: {
        value: "The Wi-Fi is in your check-in message.",
        source: "test",
        checked: "2026-12-01",
      },
    };
    expect(render(held, brand, t)).not.toContain(pw);
  });

  it("with every img carrying width, height and alt", () => {
    for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
      expect(img, img).toMatch(/\swidth="\d+"/);
      expect(img, img).toMatch(/\sheight="\d+"/);
      expect(img, img).toMatch(/\salt="/);
    }
  });
});

describe.each(TEMPLATES)("the Unknown rule in %s", (t) => {
  const text = visible(render(unknownsFixture, sunMountainBrand, t));

  it("prints an Unknown only as its live line", () => {
    expect(text).toContain("Filled in before arrival");
    expect(text).toContain("Not confirmed yet. Ask us before you arrive.");
  });

  it("never prints why a fact is unknown", () => {
    for (const reason of [
      "Checkout time not on record",
      "Parking confirmed per stay",
      "Password read from the environment, unset",
    ])
      expect(text).not.toContain(reason);
  });
});

describe("the words a look writes", () => {
  it.each([
    ["peak", PEAK_WORDS],
    ["euclid", EUCLID_WORDS],
    ["tonight", TONIGHT_WORDS],
  ] as const)("%s: no em dash, no exclamation mark", (_t, words) => {
    for (const w of Object.values(words)) {
      expect(w).not.toContain(EM_DASH);
      expect(w).not.toContain("!");
    }
  });
});

/** The page as a guest with no JavaScript gets it: the phase cards (inert templates) removed. */
const noJs = (html: string) => html.replace(/<template[\s\S]*?<\/template>/g, " ");
const squash = (t: string) => t.replace(/\s+/g, "");

describe.each([...TEMPLATE_FIXTURES, ...FIXTURES.filter((f) => f.id !== "yale")])(
  "tonight with no JavaScript: $id",
  ({ model, brand }) => {
    const html = render(model, brand, "tonight");
    const page = noJs(html);
    const text = squash(visible(page));

    it("holds every section of the guide, in the default order", () => {
      const want = TONIGHT_ORDER.default.filter(
        (id) =>
          id === "arrival" ||
          model.sections.some((s) => s.id === id) ||
          (id === "nearby" && (model.area || model.nearby.some((p) => p.kind !== "er"))) ||
          id === "wifi",
      );
      const got = [...page.matchAll(/<section class="part[^"]*" id="([^"]+)"/g)].map((x) => x[1]);
      expect(got).toEqual(want);
      for (const s of model.sections) expect(text).toContain(squash(visible(s.title)));
    });

    it("prints every row, every arrival step and the help line", () => {
      for (const s of model.sections)
        for (const it of s.items) {
          const first = (it.body.split("\n")[0] ?? "").slice(0, 24);
          if (first) expect(text, `${s.id}: ${it.label}`).toContain(squash(first));
        }
      for (const st of model.entry.walk?.steps ?? [])
        expect(text).toContain(squash(st.title.replace(/\.$/, "")));
      expect(text).toContain(squash(model.contact.firstLine ?? model.contact.label).slice(0, 20));
    });

    it("carries the phase function the tests run, and a first screen without it", () => {
      expect(html).toContain(PHASE_SRC);
      expect(page).toMatch(/<div class="now" id="now"><h2>/);
      expect(html).toMatch(/<div class="first" data-hero>/);
    });

    it("keeps the hero at least the window tall, 100vh then 100dvh", () => {
      expect(html).toContain(".first{min-height:100vh;min-height:100dvh;");
    });

    it("moves nothing when the guest asks for reduced motion", () => {
      expect(html).toMatch(
        /@media \(prefers-reduced-motion:reduce\)\{[^}]*transition:none!important/,
      );
    });
  },
);

describe("tonightPhase: the moment of the stay", () => {
  const at = (iso: string) => Date.parse(iso);
  const CLE = "2026-12-04T16:00-05:00/2026-12-07T10:00-05:00";
  const phaseAt = (iso: string, stay: string | null = CLE, device = -300, inHour = 15.75) =>
    tonightPhase(at(iso), device, stay, inHour);

  it.each([
    ["2026-12-03T20:00:00Z", "before", false, 0],
    ["2026-12-04T19:00:00Z", "before", false, 1],
    ["2026-12-05T02:40:00Z", "arrive", true, 1],
    ["2026-12-05T06:30:00Z", "arrive", true, 2],
    ["2026-12-05T20:00:00Z", "stay", false, 2],
    ["2026-12-07T02:00:00Z", "eve", true, 3],
    ["2026-12-07T13:15:00Z", "leave", false, 4],
    ["2026-12-08T15:00:00Z", "leave", false, 5],
  ] as const)("Cleveland, %s is %s", (iso, phase, night, day) => {
    const r = phaseAt(iso);
    expect(r).toMatchObject({ phase, night, day, dated: true, outDay: "2026-12-07" });
  });

  it("counts the hours to the way in on arrival day, house time", () => {
    expect(phaseAt("2026-12-04T19:00:00Z").hour).toBe(14);
    expect(phaseAt("2026-12-04T20:40:00Z").phase).toBe("before");
    expect(phaseAt("2026-12-04T20:45:00Z").phase).toBe("arrive");
  });

  describe("a house east of UTC (Tokyo, +09:00)", () => {
    const TYO = "2026-12-04T15:00+09:00/2026-12-07T10:00+09:00";
    it.each([
      // 1 PM UTC on the 4th is 10 PM in Tokyo: arrival night, not an afternoon.
      ["2026-12-04T13:00:00Z", "arrive", true, 22],
      // 4 PM UTC on the 6th is 1 AM on the 7th in Tokyo: still last night.
      ["2026-12-06T16:00:00Z", "eve", true, 1],
      // 11:15 PM UTC on the 6th is 8:15 AM checkout morning in Tokyo.
      ["2026-12-06T23:15:00Z", "leave", false, 8.25],
      // 3 AM UTC on the 5th is noon on day 2 in Tokyo.
      ["2026-12-05T03:00:00Z", "stay", false, 12],
    ] as const)("%s is %s", (iso, phase, night, hour) => {
      const r = tonightPhase(at(iso), 0, TYO, 15);
      expect(r).toMatchObject({ phase, night, hour, dated: true, outDay: "2026-12-07" });
    });

    it("reads the same from a URL that turned the + into a space", () => {
      const spaced = TYO.replace(/\+/g, " ");
      expect(tonightPhase(at("2026-12-04T13:00:00Z"), 0, spaced, 15).phase).toBe("arrive");
    });

    it("does not depend on the device's own zone when the dates carry theirs", () => {
      for (const device of [-480, 0, 330, 540, 840])
        expect(tonightPhase(at("2026-12-06T23:15:00Z"), device, TYO, 15).phase).toBe("leave");
    });
  });

  it.each([
    ["no offset", "2026-12-04T16:00/2026-12-07T10:00"],
    ["date only", "2026-12-04/2026-12-07"],
    ["end before start", "2026-12-07T10:00-05:00/2026-12-04T16:00-05:00"],
    ["one moment", "2026-12-04T16:00-05:00"],
    ["not a date", "tomorrow/friday"],
  ])("refuses a booking with %s and falls back to the clock", (_why, stay) => {
    expect(phaseAt("2026-12-05T02:40:00Z", stay).dated).toBe(false);
  });

  it("without dates: the way in at night, the guide's own order by day, device time", () => {
    expect(phaseAt("2026-12-05T02:40:00Z", null)).toMatchObject({
      phase: "arrive",
      night: true,
      dated: false,
    });
    expect(phaseAt("2026-12-05T17:00:00Z", null)).toMatchObject({ phase: "default", night: false });
    // A device in Tokyo at 10 PM local, 1 PM UTC.
    expect(tonightPhase(at("2026-12-04T13:00:00Z"), 540, null, 16).phase).toBe("arrive");
  });

  it("reads printed times as hours", () => {
    expect(hourOf("3:45 PM")).toBe(15.75);
    expect(hourOf("4 PM")).toBe(16);
    expect(hourOf("10:00 AM")).toBe(10);
    expect(hourOf("12:30 AM")).toBe(0.5);
    expect(hourOf("Noon")).toBe(12);
    expect(hourOf("211")).toBeUndefined();
    expect(hourOf(undefined)).toBeUndefined();
  });
});

describe("guide-build --template tonight", () => {
  it("writes the page and its self-hosted faces beside it", async () => {
    const out = mkdtempSync(path.join(tmpdir(), "tonight-"));
    try {
      const r = await runGuideBuild([
        "--model",
        path.join(import.meta.dirname, "fixtures", "euclid-243.ts"),
        "--template",
        "tonight",
        "--out",
        out,
      ]);
      expect(r.code).toBe(0);
      expect(existsSync(path.join(out, "euclid-243.html"))).toBe(true);
      for (const f of TONIGHT_FONT_FILES) expect(existsSync(path.join(out, "fonts", f))).toBe(true);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  });
});
