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

  it.each(["peak", "euclid"] as const)("%s renders its own look", (t) => {
    const html = render(yaleFixture, sunMountainBrand, t);
    expect(html).toContain(`data-template="${t}"`);
    for (const other of TEMPLATES.filter((x) => x !== t))
      expect(html).not.toContain(`data-template="${other}"`);
  });

  it("refuses an unknown look by name", () => {
    expect(() => render(yaleFixture, sunMountainBrand, "fancy")).toThrow(UnknownTemplateError);
    expect(() => render(yaleFixture, sunMountainBrand, "fancy")).toThrow(
      'unknown template "fancy": use sms, peak, euclid',
    );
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
    expect(r.lines[0]).toBe('unknown template "fancy": use sms, peak, euclid');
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
  ] as const)("%s: no em dash, no exclamation mark", (_t, words) => {
    for (const w of Object.values(words)) {
      expect(w).not.toContain(EM_DASH);
      expect(w).not.toContain("!");
    }
  });
});
