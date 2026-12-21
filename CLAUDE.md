# CLAUDE.md

Guidance for Claude Code in the **`@iserlabs/web-kit`** repository.

## Project

`@iserlabs/web-kit` is the shared toolkit for the Iser Labs sites (separate
repos): config presets, SEO/schema/forms helpers,
audit + conformance CLIs, and a token contract. It is **consumed as source via a
git ref — there is no build, `dist/`, or npm release**. Consumers pin a git tag
or commit SHA in their `package.json` (`github:iserlabs/web-kit#<ref>`).

## Consumption model

- Sites pin a git tag or a commit SHA in `package.json`
  (`github:iserlabs/web-kit#<tag-or-SHA>`); both are valid.
- App-consumed code is `.ts` (transpiled by the consuming app). CLI code is
  `.mjs` (runs under bare Node — no `tsx` available to consumers).
- To upgrade a consumer: bump its pinned ref, `pnpm install`, re-run its
  `wk:doctor` / `wk:audit`.

## Exports

The full export list is `exports` in `package.json`. Notes:
- `tsconfig` is **lib-oriented** (ES2022 / `noUncheckedIndexedAccess` /
  `verbatimModuleSyntax`) and breaks Next apps — Next sites extend
  `tsconfig-next` instead (the Next-safe preset).
- `tailwind` is the shadcn-base-nova-aligned token contract (share the contract,
  not the costume).
- `observability` provides error/event notification helpers (dedup, severity
  scrubbing, Discord notify); `observability/env` and `observability/server`
  are scoped sub-paths for env-var access and server-side transport.
- `desk/*` is the back-office Desk's general engines, one path per file (see `docs/desk.md`).
  Framework-free `.ts` except `unsaved` (React). A site's own facts are handed in, never written
  here; this repo is public, so no client name, address or hosting ID goes in a file or a comment.
- `artist` is the artist-site module (artwork record, availability, CV, shows,
  press kit, studio auth, studio store, studio route handlers), first used by
  julianpotulicki.com.
  Framework-free `.ts`: handlers take a Web `Request` and return a `Response`, and
  the visible pages stay in each site. The `"web-kit": { "artist": { "enabled": true } }`
  flag is reserved for phase-2 tooling (`web-kit artist init`, an audit check); nothing
  reads it yet and the export works without it.

- `legal` builds every site's Privacy Policy and Terms and Conditions from one config
  (`privacyPolicy`, `termsAndConditions`, `legalText`); `legal/consent` is the cookie choice
  (`getConsent`, `setConsent`, `onConsentGranted`, GPC honored). Framework-free; the pages render in
  each site. The ten launch items every site ships are in `docs/launch-checklist.md`, and
  `audit --tier required` checks them through `checks/launch.mjs`.

- `inquiry` is the one-question-per-screen inquiry flow (`defineInquiry`, `useInquiryFlow`,
  `createInquiryController`, `createInquiryHandler`/`createInquiryRoute`). Logic in the kit,
  `.ts` with no brand names; the visible UI is scaffolded into each site by
  `web-kit inquiry init` and art-directed there. See `docs/inquiry.md`.

- `guesty-booking` is "charge the card at booking" for Guesty sites (`chargeAndReserve`, `finishBankCheck`,
  `interpretCharge`, `interpretVerify`, `classifyChargeError`, `claimPaymentLock`, `buildTokenizationSubmit`).
  Framework-free `.ts` (no Next.js, no `process.env`; the site passes base URL, token getter and fetch), so it
  runs in a Cloudflare function. `guesty-booking/react` is the card iframe and 3DS helper. See
  `src/guesty-booking/README.md`.

- `questionnaire` (plus `questionnaire/autosave`, React) is the private multi-section form engine
  (`defineQuestionnaire`, `progress`, `cleanChanges`, `buildDigest`, `createRedisStore`,
  `createQuestionnaireServer`, `useQuestionnaireAutosave`): signed link, autosave, check answers,
  Send emails every answer to one fixed inbox. Logic in the kit; each site draws its own screens.
  See `docs/questionnaire.md`.

- `guest-guide` (plus `guest-guide/alpenglow`, `/static`, `/sw`, `/manifest`, `/robots`) is the
  one guest guide template, brand-switched by tokens. Model, checks and planner are framework-free
  `.ts`; the components are React server components with no client code; `static` renders them
  under `tsx` for plain-HTML sites. Every `.tsx` carries the automatic JSX runtime pragma, because
  tsx compiles kit files in node_modules with no tsconfig. Fixtures use stand-in Wi-Fi values and
  no photos (public repo). See `docs/guest-guide.md`.

- `owner-portal` is the owner statements module (`StatementTabs`, `groupStatements`,
  `portalTotals`, `validateModel`): statements by year, then month, as accessible tabs.
  Figures come from the statement itself; the kit holds no client name or number. See
  `docs/owner-portal.md`.

- `owner-statement` renders one engine-written `owner-statement/1` model as the owner's monthly
  statement page and print PDF (`renderStatement`, `validate`, `formatCents`, `BRANDS`), plus its link
  preview (`statementShareMeta`, `renderStatementShareCard`; see `src/owner-statement/README.md`). `.mjs` plus
  `index.d.ts`, framework free; every rule scoped under `.os`. Fixtures hold invented
  figures and stand-in names, written by `fixtures/build_fixtures.py` (public repo: never paste a real one). The sites keep their own model files and logos.

- `email` is the one framework for a site's automatic emails: `composeConfirmation` (paper letterhead from
  `brand-pack/letterheads.mjs`, plain-text part, reference number), `emailSubject`
  ("Business | what | name, Month D, YYYY"), `makeReference`, `mailSwitch` (a kind sends only when its
  variable is exactly 1/true/on/yes), `deliver` (hands a message to the site's own transport only when the
  switch is on), `lintMessage` (the standard as checks) and `email/preview` (`writePreviews`). It never
  delivers mail itself and holds no client facts. A business with no header artwork yet sets
  `letterhead.textHeader: true` in its brand config. See `docs/email.md`.

## CLI

The `web-kit` bin (used by consumers as `pnpm wk:doctor` / `wk:audit`):
- `web-kit doctor` — conformance: Biome/tsconfig presets wired, token slots
  present. Has a template-skip so the starter passes its own identity check.
- `web-kit audit --tier required` — SEO, schema/JSON-LD, canonical, contrast,
  a11y, bundle. The merge-gate tier.
- `web-kit brand-pack init` scaffolds the `/brand` signature and link preview
  boards into a client site. Required on every new client build and major
  redesign; `audit --tier required` fails an adopted site without one, unless
  its `package.json` carries a dated `web-kit.brandPack.skip` with a reason.
- `web-kit owner-statement validate|render` checks a statement model and renders it to a standalone
  HTML file (and a PDF through headless Chrome).
- `web-kit inquiry init` scaffolds the inquiry flow component and an example config into a site.
- `web-kit audit --tier v3 --url <live url>` — the 50 v3 design checks (C01 to C50) in a real browser,
  tiered T1/T2/T3/warn, blocking only on failures that are not in `.web-kit/v3-baseline.json`;
  `--record-baseline` writes that file. Reads `docs/design/{FACTS.md,scales.json,DECISIONS.md}` from the
  site repo. See `docs/v3-checks.md`.
- `web-kit audit --tier extended` — Lighthouse (perf/SEO/BP/a11y + CWV) + axe
  (WCAG), advisory `warn` by default. Browser deps (`lighthouse`,
  `chrome-launcher`, `@axe-core/playwright`, `playwright`) install on demand so
  required-only consumers stay lean.

## Conventions & gotchas

- A shared Biome preset MUST set `"root": false` or Biome 2 treats it as a
  competing root.
- Tailwind 4 CLI bin is `tailwindcss` (not `@tailwindcss/cli`); use `@source`,
  not `--content`.
- Token-contract retrofits clobber a branded site's `@theme` overrides — new
  sites get the contract via the starter; already-branded clones keep their
  brand (adopt biome/audits/doctor only).
- `brand-pack` is `.mjs`, not `.ts`: the audit check and the CLI read the
  client's `brand-pack.config.mjs` under bare Node, which cannot import
  TypeScript. The scaffolded config imports nothing at all (its type comes from
  a JSDoc annotation) so the gate still works in a repo with a broken install.
  The kit carries no React: cards are serializable trees the consumer turns into
  elements with `createElement`.
- Audits assume real canonical origins: `parseSitemap` uses `URL.pathname`;
  preview teardown SIGKILLs the process group.

## Repo / workflow

Public repo (`github.com/iserlabs/web-kit`). Branch → PR → green CI → merge. CI
(`.github/workflows/ci.yml`) runs lint, typecheck, the fixture check and every test, browser ones included
(locally: `pnpm exec playwright install chromium`). Each real-world
audit bug fix should land with a regression test.
