# v3 design checks

`web-kit audit --tier v3` runs 51 machine checks (C01 to C51) against a live or preview URL in a real
browser (Playwright, Chromium). One plain line per check: `PASS`, `FAIL`, `WARN` or `UNPROVEN`, then the
check ID, its tier, a short reason and the count.

```
pnpm exec web-kit audit --tier v3 --url https://your-site.example
```

## Tiers

| Tier | Meaning | A failure |
|---|---|---|
| T1 | AI fingerprint | blocks unless `docs/design/DECISIONS.md` has a line naming the check ID with a real reason (3 or more words) |
| T2 | quality, honesty, legal | always blocks |
| T3 | taste call held to written limits | blocks unless waived the same way as T1 |
| warn | C37 word budgets | printed, never blocks |

`UNPROVEN` means the check could not be settled (no fact sheet, no scale file, no email folder, or the
check itself crashed). It is printed loudly and counted in the summary line, and it never turns into a quiet
pass. Pass `--strict` to make UNPROVEN block too.

## Probation

Judgment-heavy checks (C14, C15, C16, C18, C22, C32, C38, C40) print as `WARN` instead of `FAIL` until
2026-12-22, with `[probation until 2026-12-22, does not block yet]` on the line. After that date the same
failure blocks with no code change. The dates live in `PROBATION` in `src/audits/v3/lib.mjs`; push a date
out to extend a check that misfired, or delete its line to make it block now.

## Baseline

`web-kit audit --tier v3 --record-baseline` writes `.web-kit/v3-baseline.json`: the failures the site has
today. A normal run fails only on failures that are not in that file (a check ID plus the exact items that
failed). A new site has no file, so every failure is new. Commit the file; it shrinks as fixes land.

## Data files the checks read from the site repo

| File | Used by | Shape |
|---|---|---|
| `docs/design/FACTS.md` | C35, C41 | table `| claim | where | source | match |`; rows marked no, unsourced, missing or guess are ignored |
| `docs/design/scales.json` | C16, C17, C18 | `{ "radius": [0,8,16], "fontSizes": [14,16,18,32,48], "spacing": [4,8,16,24,48,96] }` (`fontSizes` may be `{desktop:[...], phone:[...]}`) |
| `docs/design/DECISIONS.md` | waivers | any line with a check ID and a reason, such as `C01: the wordmark ends with a period` |

Missing file means `UNPROVEN: no fact sheet` or `UNPROVEN: no brand scale on file`, except where the check
can still fail without it (the 6-size cap in C17, the 96 and 64 px section gaps in C18).

C41 skips the h1 and h2 inside an element marked `data-legal` (a privacy policy or terms page): those
titles label legal clauses and make no claim. A marketing headline beside that block is still checked.

## Options

| Flag | Effect |
|---|---|
| `--url` | the address to audit (or `v3.url` in `web-kit.audits.config.mjs`) |
| `--scope marketing\|app\|document\|email` | runs the subset for that surface (boards 93 to 95); default marketing runs everything |
| `--max-pages N` | home plus up to N-1 pages from `sitemap.xml` (default 6); heavy checks run on home only |
| `--emails <folder>` | HTML email previews for C46 |
| `--only C01,C02` | run just these |
| `--json <file>` | also write the full result |
| `--record-baseline` | record the baseline and exit 0 |
| `--strict` | UNPROVEN also blocks |
| `GATE_COOKIE="name=value"` (environment) | sets that cookie on the audited origin, for a page behind a signed link or sign-in; never printed |

## Deploy-time hook

The kit has no deploy hook of its own: its blocking checks are CLI commands that each site wires into its
own scripts, as `wk:audit` is. Do the same for v3. In the site's `package.json`:

```json
"scripts": {
  "wk:v3": "web-kit audit --tier v3 --url $WK_V3_URL"
}
```

Run it after the preview deploy, against the preview URL, and make a failing exit code stop the promotion.
On Vercel, call it from the deploy pipeline step that already runs `wk:audit`; on a post-deploy webhook,
`WK_V3_URL` is the deployment URL. Exit code 1 means a failure that is not in the baseline; 2 means no URL
was given.

## Checks C27, C29, C43 and friends are measured, not guessed

C19 resizes the page through the 17 geometries. C27 presses Tab up to 320 times. C29 loads the page on slow
3G, then again with its data requests failing. C43 loads on a 4x slower phone CPU with a slow 4G network.
Those are the slow ones (about a minute together); the rest finish in seconds.

## Hero film: C48, C49, C50

These hold the muted film that fills the first screen of the home page, measured at 1440x900 and 390x844.
A page with no such film passes all three with the note "no hero film".

| Check | Tier | Fails when | Measured how |
|---|---|---|---|
| C48 | T2 | the still a visitor sees while the film loads is not the film's first frame, so the open is a jump cut | the first screen with every film file refused, against the film's frame 0; mean luminance difference over 64x36 samples above 12 of 255 |
| C49 | T3 | the first shot holds under 5 s before the first cut or dissolve | the film stepped every 0.25 s; a cut is a step that differs by more than 9 of 255 over 32x18 samples |
| C50 | T2 | the film starts before the whole loop is loaded, stops to load while playing, or has not started 20 s after load | the buffered seconds ahead of the playhead at the first `playing` event, and every `waiting` event with under 1 s buffered, over 12 s of play |

The limits come from one real case, measured on 2026-12-06: a loop that opened on a still of its last
shot (difference 32.9), cut away at 2.25 s and streamed from its first bytes (14.1 s of 31.9 s loaded at the
start, stopped to load at 8.7 s and 9.6 s), against its fix, which opens on its own frame 0 (difference 0.4 at
desktop, 1 at phone), holds the first shot 6.75 s and plays from the whole file in memory (31.9 s loaded at
the start). A stop with the film already in hand is the test machine's decoder, not the visitor's network,
so C50 does not count it.

The fix the checks point to: make the poster the encoded film's frame 0, open on a shot that holds at least
5 s, and fetch the whole loop (`fetch` then `URL.createObjectURL`) before calling `play()`, with a fallback to
streaming after a few seconds; the site's Content-Security-Policy then needs `media-src 'self' blob:`.

## Control bars: C51

A bar is a flex or grid row holding two or more controls (buttons, links styled as buttons, segmented
choices, selects): a desk's foot bar, a page's action row, a table row's buttons. C51 (T1, in every scope,
apps and desks included) resizes the page through 15 widths, 1920 to 320, and fails when, at any of them:

| Fails when | Measured how |
|---|---|
| a control's label breaks onto a second line | the distinct line tops of the label's text |
| a short line of text beside a control is squeezed: under 18 characters a line, or four lines or more | the same, for text sharing a row with a control; a line with a row to itself may wrap |
| a control pokes past the window edge | its box against the window, unless it sits in a strip that scrolls sideways |

The case, 2026-12-10: the Bodhicitta book editor's foot bar capped its saved time at 80px to fit one row, so
"Saved at 7:48 AM" broke a word per line and "PDF made Dec 2 at 10:01 PM" stood seven lines tall at 1024px.
The same sweep found it on four more desk screens. The fix is always the same: every control and short line
keeps its words on one line (`white-space: nowrap; flex: none` on controls), the bar wraps between pieces
(`flex-wrap: wrap`, related controls grouped so a group moves as one), and a status line's width is never
capped to make a row fit. On a phone, give the action group the full row and let its buttons share it
(`flex: 1 1 auto`).
