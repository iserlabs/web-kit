#!/usr/bin/env node
import { runDoctor } from "../src/doctor/index.mjs";

const argv = process.argv.slice(2);
const cmd = argv[0];

function positionalDir(args) {
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      i++; // skip the flag's value
      continue;
    }
    return args[i];
  }
  return process.cwd();
}

if (cmd === "doctor") {
  const dir = argv[1] || process.cwd();
  const { adopted, ok, findings } = runDoctor(dir);
  if (!adopted) {
    console.log("web-kit: site has not adopted @iserlabs/web-kit — skipping.");
    process.exit(0);
  }
  for (const f of findings) console.log(`[${f.severity}] ${f.code}: ${f.message}`);
  console.log(ok ? "web-kit doctor: OK" : "web-kit doctor: FAILED");
  process.exit(ok ? 0 : 1);
}

if (cmd === "audit") {
  const args = argv.slice(1);
  const tierIdx = args.indexOf("--tier");
  const tier = tierIdx >= 0 ? args[tierIdx + 1] : "required";
  if (tier === "v3") {
    // The v3 design checks run against a live or preview URL and block only on failures that
    // are not in the site's .web-kit/v3-baseline.json. See docs/v3-checks.md.
    const { runV3Cli } = await import("../src/audits/v3/cli.mjs");
    const { lines, code } = await runV3Cli(args);
    for (const l of lines) console.log(l);
    process.exit(code);
  }
  // NO SILENT NO-OP (teardown 2026-09-25). CLAUDE.md named a "browser" tier that has never
  // existed here. It did not error: it ran the required set and printed "audit (browser): OK",
  // so a browser-level check read as passing on a live client site when none had run.
  if (tier !== "required" && tier !== "extended") {
    console.error(
      `web-kit audit: there is no "${tier}" tier. The tiers are v3, required and extended.`,
    );
    process.exit(2);
  }
  const dir = positionalDir(args);
  const findings =
    tier === "extended"
      ? await (await import("../src/audits/extended/index.mjs")).runExtendedAudit(dir)
      : await (await import("../src/audits/index.mjs")).runRequiredAudit(dir);
  for (const f of findings) {
    console.log(`[${f.severity}] ${f.code}${f.route ? ` (${f.route})` : ""}: ${f.message}`);
  }
  const errors = findings.filter((f) => f.severity === "error").length;
  const warns = findings.filter((f) => f.severity === "warn").length;
  console.log(
    errors
      ? `web-kit audit (${tier}): FAILED (${errors} error)`
      : `web-kit audit (${tier}): OK${warns ? ` (${warns} warn)` : ""}`,
  );
  process.exit(errors ? 1 : 0);
}

if (cmd === "brand-pack") {
  const sub = argv[1];
  if (sub !== "init") {
    console.log("Usage: web-kit brand-pack init [siteDir]");
    process.exit(1);
  }
  const dir = argv[2] || process.cwd();
  const { initBrandPack } = await import("../src/brand-pack/init.mjs");
  const { written, skipped } = initBrandPack(dir);
  for (const p of written) console.log(`wrote  ${p}`);
  for (const p of skipped) console.log(`kept   ${p} (already exists)`);
  console.log(
    `web-kit brand-pack: ${written.length} written, ${skipped.length} kept. Fill in every __UNFILLED__ in brand-pack.config.mjs, then run \`web-kit audit --tier required\`.`,
  );
  process.exit(0);
}

if (cmd === "inquiry") {
  if (argv[1] !== "init") {
    console.log("Usage: web-kit inquiry init [siteDir]");
    process.exit(1);
  }
  const dir = argv[2] || process.cwd();
  const { initInquiry } = await import("../src/inquiry/init.mjs");
  const { written, skipped, routeSnippet } = initInquiry(dir);
  for (const p of written) console.log(`wrote  ${p}`);
  for (const p of skipped) console.log(`kept   ${p} (already exists)`);
  console.log(`\nAdd this route (for example src/app/api/inquiry/route.ts):\n\n${routeSnippet}`);
  console.log(
    `web-kit inquiry: ${written.length} written, ${skipped.length} kept. Edit src/content/inquiry-flow.ts for your questions and copy, then render <InquiryFlow /> on your inquiry page.`,
  );
  process.exit(0);
}

if (
  cmd === "guide-leaks" ||
  cmd === "guide-check" ||
  cmd === "guide-build" ||
  cmd === "guide-picks"
) {
  const cli = await import("../src/guest-guide/cli.mjs");
  const { lines, code } =
    cmd === "guide-leaks"
      ? await cli.runGuideLeaks(argv.slice(1))
      : cmd === "guide-build"
        ? await cli.runGuideBuild(argv.slice(1))
        : cmd === "guide-picks"
          ? await cli.runGuidePicks(argv.slice(1))
          : await cli.runGuideCheck(argv.slice(1));
  for (const l of lines) console.log(l);
  process.exit(code);
}

if (cmd === "owner-statement") {
  const { runOwnerStatement } = await import("../src/owner-statement/cli.mjs");
  const code = await runOwnerStatement(argv.slice(1));
  // Not process.exit: let Chrome's pipe and the logo download finish flushing first.
  process.exitCode = code;
  if (code) process.exit(code);
} else {
  console.log(
    "Usage: web-kit <doctor|audit|brand-pack|inquiry|guide-leaks|guide-check|guide-build|guide-picks|owner-statement> [--tier required|extended|v3] [siteDir]",
  );
  process.exit(cmd ? 1 : 0);
}
