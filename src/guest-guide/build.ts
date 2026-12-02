/**
 * guide-build: one model file to one static HTML page, in a look picked by
 * name. The CLI (cli.mjs) loads this under tsx, because model files are
 * TypeScript. A model file is .ts or .json and gives the model as its default
 * export, a `model` export, or its one export shaped like a guide model; the
 * brand comes from --brand, else a `brand` export, else the kit fixture brand
 * for that house.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { GuideBrand } from "./brand";
import { resolveCopy } from "./copy";
import { FIXTURE_BRANDS, FIXTURES, TEMPLATE_FIXTURES } from "./fixtures";
import type { GuideModel } from "./model";
import { planGuide } from "./plan";
import { isTemplate, renderGuideHtml, TEMPLATES } from "./static";
import { TONIGHT_FONT_FILES } from "./tonight/render";

export type BuildResult = { lines: string[]; code: 0 | 1 | 2 };

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

const looksLikeModel = (v: unknown): v is GuideModel =>
  typeof v === "object" &&
  v !== null &&
  typeof (v as GuideModel).slug === "string" &&
  typeof (v as GuideModel).entry === "object" &&
  typeof (v as GuideModel).look === "object";

const looksLikeBrand = (v: unknown): v is GuideBrand =>
  typeof v === "object" && v !== null && typeof (v as GuideBrand).cachePrefix === "string";

async function load(file: string): Promise<{ model?: GuideModel; brand?: GuideBrand }> {
  if (file.endsWith(".json")) {
    const data = JSON.parse(readFileSync(file, "utf8")) as unknown;
    if (looksLikeModel(data)) return { model: data };
    const o = data as { model?: unknown; brand?: unknown };
    return {
      model: looksLikeModel(o.model) ? o.model : undefined,
      brand: looksLikeBrand(o.brand) ? o.brand : undefined,
    };
  }
  const mod = (await import(pathToFileURL(path.resolve(file)).href)) as Record<string, unknown>;
  const models = Object.values(mod).filter(looksLikeModel);
  const model = looksLikeModel(mod.default)
    ? mod.default
    : looksLikeModel(mod.model)
      ? mod.model
      : models.length === 1
        ? models[0]
        : undefined;
  const brand = looksLikeBrand(mod.brand) ? mod.brand : undefined;
  return { model, brand };
}

/** web-kit guide-build --model <file.ts|json> --template sms|peak|euclid|tonight --out <dir> [--brand <id>] */
export async function runGuideBuild(args: string[]): Promise<BuildResult> {
  const usage =
    "usage: web-kit guide-build --model <file.ts|json> --template sms|peak|euclid|tonight --out <dir> [--brand sun-mountain|columbus|peak|euclid] [--canonical <url>]";
  const file = flag(args, "--model");
  const out = flag(args, "--out");
  const template = flag(args, "--template") ?? "sms";
  if (!isTemplate(template))
    return {
      lines: [`unknown template "${template}": use ${TEMPLATES.join(", ")}`, usage],
      code: 2,
    };
  if (!file || !out) return { lines: [usage], code: 2 };
  let loaded: Awaited<ReturnType<typeof load>>;
  try {
    loaded = await load(file);
  } catch (e) {
    return { lines: [`ERROR could not read ${file}: ${(e as Error).message}`], code: 2 };
  }
  const model = loaded.model;
  if (!model) return { lines: [`ERROR ${file} holds no guide model`], code: 2 };
  const brandId = flag(args, "--brand");
  const known = [...TEMPLATE_FIXTURES, ...FIXTURES].find((f) => f.model.slug === model.slug);
  const brand = brandId ? FIXTURE_BRANDS[brandId] : (loaded.brand ?? known?.brand);
  if (!brand)
    return {
      lines: [
        brandId
          ? `ERROR no brand "${brandId}": use ${Object.keys(FIXTURE_BRANDS).join(", ")}`
          : `ERROR no brand for "${model.slug}": export one as brand, or pass --brand`,
      ],
      code: 2,
    };
  const copy = resolveCopy(model, { approvals: [], brandLabels: brand.labels });
  const page = `/${model.slug}`;
  const plan = planGuide(model, copy, { page, phone: brand.phone });
  const html = renderGuideHtml(
    { plan, brand, model, head: { canonical: flag(args, "--canonical") ?? page } },
    { template },
  );
  mkdirSync(out, { recursive: true });
  const dest = path.join(out, `${model.slug}.html`);
  writeFileSync(dest, html);
  const lines = [`wrote ${dest} (${template}, ${html.length} bytes)`];
  if (template === "tonight") {
    // The look's self-hosted faces, beside the page where it asks for them.
    mkdirSync(path.join(out, "fonts"), { recursive: true });
    for (const name of TONIGHT_FONT_FILES)
      copyFileSync(
        new URL(`./tonight/fonts/${name}`, import.meta.url),
        path.join(out, "fonts", name),
      );
    lines.push(`copied ${TONIGHT_FONT_FILES.length} font files to ${path.join(out, "fonts")}`);
  }
  return { lines, code: 0 };
}
