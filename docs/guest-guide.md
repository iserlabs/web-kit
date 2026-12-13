# guest-guide

One guest guide template, "Alpenglow", for every brand. The kit holds the model, the checks, the
layout planner, the components, the static renderer, the offline worker and the AI-crawler list.
Each site holds its own facts (with a source and a checked date on every one), its brand tokens,
its approvals and its held drafts, and maps them into the kit model with a small adapter.

```ts
import { planGuide, resolveCopy, validateModel, validateBrand } from "@iserlabs/web-kit/guest-guide";
import { AlpenglowGuide, guideHead, guideMetadata } from "@iserlabs/web-kit/guest-guide/alpenglow";
import { renderGuideHtml } from "@iserlabs/web-kit/guest-guide/static";   // static sites, under tsx
import { guideServiceWorker } from "@iserlabs/web-kit/guest-guide/sw";
import { guideManifest, guideIconSvg } from "@iserlabs/web-kit/guest-guide/manifest";
import { AI_CRAWLERS, aiGuideRules, robotsTxt } from "@iserlabs/web-kit/guest-guide/robots";
```

The v0.13 to v0.16 exports (`GuestGuide`, `validateGuide`, `factsTable`, `factsMarkdown`,
`findLeaks`) are unchanged.

## Flow

1) The site adapter builds a `GuideModel` (`model.ts`). A fact not on record is an `Unknown`:
   it prints only as its own `liveLine`, or as the approved unknown line. There is no field for
   an entry code.
2) `validateModel(model, { today, phone, forbidden })` and `validateBrand(brand)` run in a site
   test; any problem fails the build. `today` is passed in; nothing reads a clock.
3) `resolveCopy(model, { approvals, brandLabels })` returns every printed label and line, each
   marked `live` or `approved`. A held line prints only when its section is approved for that
   house (`scope: "brand"` or `"house:<slug>"`). Door timing also needs
   `entry.codeDeliveryNext.guestyConfirmed`. `drafts: "show"` is for the `/drafts` preview only.
4) `planGuide(model, copy, { page, extraUrls, imageUrl, phone })` lays the guide out: cover rows,
   quick find, chapters numbered over the chapters present, placed photos, the offline URL list.
5) Next sites render `<AlpenglowGuide plan brand renderImage imageUrl nonce serviceWorker />` in
   a server component. Static sites call `renderGuideHtml(...)` under `tsx`.

## Rules the code enforces

| Rule | Where |
|---|---|
| Live copy by default; held lines need an approval | `resolveCopy`; render test: zero approvals, no held string |
| Door timing printed verbatim (R6) | `copy.codeDelivery`; both gates for `codeDeliveryNext` |
| No clock in the render (R4) | frozen and shifted clock renders are byte-identical |
| No AI, unconfirmed-rights, door or defect photo; each photo once | `unplaceable`, `planGuide` |
| Light page, brand locks, contrast | `validateBrand` (4.5:1 text, 3:1 accent, fields above luminance 0.55, banned faces, noBlue) |
| Cover crop at least 1170 px wide, or a refine record | `validateModel` |
| Shade never above 0.35 | `validateModel`, `shadeOf`, `groundShadeOf` |
| Time-bound rows fail the build after their day; a guide unchecked for 60 days fails | `validateModel` |
| 911 once, no phone where the brand says never | `planGuide`, render test |

## Rows beyond text

- **Video** (`ItemV2.video`, `VideoV2`): `<video preload="none">`, the poster set only as the row nears
  the window and the captions track only on play, so it adds 0 KB to the first load; capped at its own
  width and 72vh; rendered in numbered lists too; never saved offline; the photo never-place rules apply.
- **Link rows** (`SectionV2.links`, `LinkItem`): a plain 44 px row link (https:// or a same-site path),
  an external one marked with an arrow and a hidden "(another site)". Quick find may point at one.
- **Photo credits** (`PhotoV2.credit`): printed verbatim in the colophon for each placed photo, once.
- **Short answers** (`DraftTarget` `{ kind: "item-body", key }`, key = an item key, `"parking"` or
  `"contact"`): replace a live body only under that chapter's approval for the house. A figure that
  is not in the short answer is dropped.

## Cover

`look.cover` is a photo (`layout` low, high or band, from the zone measurement) or a type cover.
Low covers set the facts on the photo's ground in white over a shade that rides behind the facts,
on every window but two: a landscape phone and a desktop window 620 px tall or less take the
side-by-side composition (photo and name on the left, timetable on the arrival field on the
right). High covers set the name in the sky and drop the timetable onto the arrival field on
upright phones and short laptops; band covers shorten the photo to its sky and are the last
resort for a photo whose zone fails. Cover rows: a live first sentence up to 90 characters, else
the row leaves the timetable and becomes one link in the live wording ("Getting in", "Parking")
on the Directions line, with no row label (a row never reads "Parking: Parking");
`look.coverRows` overrides per house. The In and Out times share
one figure size, sized to fit their column on one line. Every
essential row carries `data-essential`; `web-kit guide-check` proves them inside the first window.

## Brand tokens

`GuideBrand` (`brand.ts`): faces, ink, sec, accent, accentText, onPhoto, button, eight fields,
phone policy, cache prefix and the brand's own v1 labels. `brandCss(brand)` writes only the custom
properties on `.gg[data-brand="<id>"]`. Fonts are self-hosted by each site (next/font, or woff2
files passed to `renderGuideHtml({ fonts })`).

## Offline

Serve `guideServiceWorker({ cachePrefix, scope, version })` at the site's existing worker path with
`Cache-Control: no-cache`. The page posts `plan.offlineUrls` plus the same-origin stylesheets and
font files it actually loaded (next/font's hashed names included) after load and the fonts, on
idle, never with Save-Data on; the worker caches exactly those into `<cachePrefix>-v2-<version>`, drops only the
site's older `<cachePrefix>-*` caches, and answers; only then does the saved line show. A saved page
refreshes on each successful online visit. Proven in headless Chrome (`sw.browser.test.ts`); the
real-iPhone airplane-mode test before production is still owed.

## Home Screen

`guideManifest({ plan, brand, startUrl, scope, icons })` per house. The icon carries the house
initials (a house or unit number, then a unit code like A2, else the first letters of two words;
`GuideModel.iconText` overrides) on the arrival field in the brand
display face: `guideIconSvg(plan, brand, { font: { data } })` embeds the site's own face file;
`guideIconSpec(plan, brand)` gives a next/og renderer the same text, colors, face and size.

## Crawlers

`AI_CRAWLERS` (21 agents). `aiGuideRules(paths)` adds one rule beside a Next site's own `*` rule;
`robotsTxt({ star, guidePaths, sitemap })` writes a whole file for a static site. The `*` record is
never changed.

## Four looks from one model

The same `GuideModel` builds in any of four looks, picked by name:

| Name | Look | Built from |
|---|---|---|
| `sms` (default) | Alpenglow, React rendered to a static page | `alpenglow/` |
| `peak` | Photo first, the arrival essentials on the first screen | `peak/` (peakexperiences.co/guide/peakhouse) |
| `euclid` | "Alley Plate": the map plate beside the arrival steps | `euclid/` (roamnorthstays.com/stay/243) |
| `tonight` | The guide follows the stay: the moment on top, the whole guide reordered under it | `tonight/` (hybrid board, direction 1) |

```ts
renderGuideHtml({ plan, brand, model, head }, { template: "peak" });
```

`peak`, `euclid` and `tonight` need `model` as well as `plan`; an unknown name throws `UnknownTemplateError`.
Each look reads only optional model fields beyond the Alpenglow set (`summary`, `arrive`,
`glance`, `timesNote`, `entry.walk`, `entry.doorRows`, `look.plate`, `look.heroFact`,
`look.gallery`, `look.interludes`, `area`, `closing`, section `groups` and `after` and `note`,
item `bed`, `link` and `pin`, pick `photo` and `label`, photo `focus`, contact `name`,
`emergencyLine`, `firstLine` and `textBody`); a model without them still builds in every look.
Every look keeps the leak, Unknown and noindex rules (`templates.test.ts`).

### tonight: booking dates and the clock

The page reads the device clock and, when it has them, the booking dates, and puts the moment of
the stay on top: before check-in, the times and directions with a countdown; arrival night, only
the way in, in a low-glare night palette (6 PM to 6 AM); day 2, how the house works (washer, TV,
heat, fireplaces, hot tub, as the house has them); the last night, tomorrow's checkout; checkout
morning, a checklist whose ticks stay on that phone (`localStorage`, one list per stay). The whole
guide always follows as one column, reordered (`TONIGHT_ORDER`); nothing is hidden. With no
JavaScript the page is the full guide in its default order.

A guide gets its booking dates from one URL parameter, `stay`: an ISO 8601 interval of the
check-in and checkout moments, each with its UTC offset (a `+` offset is written `%2B`, though a
`+` read back as a space is restored):

```
/guides/243?stay=2026-12-04T16:00-05:00/2026-12-07T10:00-05:00
```

Days and hours then count in the house's own time, whatever zone the phone is in; the hour the way
in opens comes from the guide (the earliest of its keys or check-in time). A value with no offset,
a date alone, or an end before the start is refused and the page falls back to the clock: 6 PM to
6 AM leads with the way in, the rest of the day keeps the default order. The phase function is
`tonightPhase` in `tonight/phase.ts`; the page runs that same source. To see a phase in a test,
set the browser's clock from the test harness (Playwright `page.clock.setFixedTime` and a
`timezoneId`); the page carries no clock override.

`guide-build --template tonight` copies the look's self-hosted faces (Schibsted Grotesk, Atkinson
Hyperlegible, SIL OFL 1.1) into `<out>/fonts/`; a site that serves them elsewhere passes `fonts`
(`tonightFonts(base)`). The look places no video: its photos are stills only.

## CLI

```
web-kit guide-build --model <file.ts|json> --template sms|peak|euclid|tonight --out <dir> [--brand <id>]
GUEST_GUIDE_CODES=<codes> web-kit guide-leaks --dir <built html dir> [--slugs a,b] [--forbid "x|y"]
GUEST_GUIDE_CODES=<codes> web-kit guide-leaks --url <origin> --paths /guides/a,/guides/b
web-kit guide-check <url-or-html-file>
```

`guide-leaks` exits 0 when every page was scanned and none holds a code, 1 on a leak, 2 when no
codes were given, a page could not be read, or nothing was scanned. Codes come from the environment
only and print as "code N of M". `guide-check` needs Playwright and checks 18 geometries (the 17
design-check sizes plus 320 x 720).

## Fixtures

`src/guest-guide/fixtures/` holds `peak-house` and `euclid-243` (the two live guides the `peak`
and `euclid` looks were ported from, stand-in phone and Wi-Fi values), two board houses (live wording, stand-in Wi-Fi values: this repo
is public) and five edge cases. `pnpm exec tsx scripts/guide-fixture.tsx --out <dir> --assets
<photo dir> --fetch-fonts` writes each as `<id>.html` (live copy only) and `<id>-drafts.html`
(every held line in place). Photos are not in the repo.
