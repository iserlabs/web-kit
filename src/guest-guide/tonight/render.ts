/**
 * The "tonight" look (hybrid board, direction 1): the guide reads the clock and
 * the booking dates and puts the moment of the stay on top. On arrival night
 * the first screen is only the way in, in a low-glare night palette; on day 2
 * it leads with how the house works; on checkout morning it is a checklist the
 * guest ticks, and the ticks stay on that phone. The whole guide always sits
 * underneath as one long column, reordered to follow the stay; nothing is
 * hidden. It takes the pinned bottom bar and the photo-first cover from Peak,
 * the card of times and the numbered arrival steps with real photos from
 * Euclid's Alley Plate, and the Day rail idea from Sun Mountain.
 *
 * The server-rendered page is the full guide in its default order and works
 * with no JavaScript; the phase, the night palette and the reorder are an
 * enhancement.
 *
 * Booking dates reach the page as one URL parameter, an ISO 8601 interval of
 * two moments with their UTC offsets (see phase.ts):
 *   /guide/243?stay=2026-12-04T16:00-05:00/2026-12-07T10:00-05:00
 * Without it the page decides from the device clock alone.
 */
import {
  anchorOf,
  esc,
  groupsOf,
  headMeta,
  type LookInput,
  lines,
  linkPhones,
  photoOf,
  type Row,
  rowsOf,
  sectionOf,
  slotLine,
  smsHref,
  telHref,
  unknownRows,
  wifiView,
} from "../html";
import { type GroupInfo, isUnknown, type PhotoV2, type SectionV2 } from "../model";
import { monthYear, newestChecked } from "../plan";
import { type FontFile, fontFaceCss } from "../static";
import { hourOf, PHASE_SRC } from "./phase";
import { TONIGHT_CSS } from "./styles";

/** Every word the look prints that is not the house's own. */
export const TONIGHT_WORDS = {
  showing: "Showing",
  yourStay: "Your stay",
  beforeYouArrive: "Before you arrive",
  arrivalDay: "Arrival day",
  arrivalNight: "Arrival night",
  day: "Day",
  duringStay: "During your stay",
  lastNight: "Last night",
  checkoutMorning: "Checkout morning",
  checkoutDay: "Checkout day",
  at: "at",
  ready: "ready",
  fromNow: "from now.",
  hr: "hr",
  min: "min",
  wayIn: "Your way in at",
  startSteps: "Start the arrival steps",
  directions: "Directions",
  directionsTo: "Directions to",
  step: "Step",
  steps: "steps",
  withPhotos: "with photos",
  wholeHouse: "The whole house",
  howItWorks: "How the house works",
  tomorrowOut: "Tomorrow: out by",
  checkoutBy: "Checkout by",
  of: "of",
  done: "done",
  allDone: "All done. Safe travels.",
  arrival: "Arrival",
  wifi: "Wi-Fi",
  copy: "Copy",
  details: "Details",
  network: "Network",
  password: "Password",
  copyPassword: "Copy password",
  copied: "Copied. Paste it when your phone asks.",
  close: "Close",
  text: "Text",
  call: "Call",
  us: "Us",
  help: "Help",
  messageUs: "Message us",
  checkout: "Checkout",
  checkIn: "Check-in",
  by: "by",
  emergency: "Emergency",
  parking: "Parking",
  ifCodeFails: "If the code does not work",
  nearby: "Nearby",
  alwaysHere: "Always here",
  thanks: "Thank you for staying with us.",
} as const;
const W = TONIGHT_WORDS;

/** The self-hosted faces, served from `fonts/` beside the page (guide-build copies them there). */
export const TONIGHT_FONT_FILES = [
  "SchibstedGrotesk-var.woff2",
  "AtkinsonHyperlegible-400.woff2",
  "AtkinsonHyperlegible-700.woff2",
] as const;

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

/**
 * Schibsted Grotesk (variable, 400 to 900; the look sets it at 800) and
 * Atkinson Hyperlegible 400 and 700, both SIL OFL 1.1 (fonts/OFL.txt). The
 * fallbacks are Arial scaled to each face's measured average width, ascent
 * and descent (fontTools, against Arial 2048 UPM), so the swap barely moves
 * a line.
 */
export function tonightFonts(base = "fonts/"): FontFile[] {
  return [
    {
      family: "Schibsted Grotesk",
      src: `${base}SchibstedGrotesk-var.woff2`,
      weight: "400 900",
      preload: true,
      unicodeRange: LATIN,
      fallback: {
        local: "Arial",
        sizeAdjust: "104.28%",
        ascentOverride: "93.65%",
        descentOverride: "24.72%",
      },
    },
    {
      family: "Atkinson Hyperlegible",
      src: `${base}AtkinsonHyperlegible-400.woff2`,
      weight: 400,
      preload: true,
      unicodeRange: LATIN,
      fallback: {
        local: "Arial",
        sizeAdjust: "98.94%",
        ascentOverride: "96.01%",
        descentOverride: "29.31%",
      },
    },
    {
      family: "Atkinson Hyperlegible",
      src: `${base}AtkinsonHyperlegible-700.woff2`,
      weight: 700,
      unicodeRange: LATIN,
    },
  ];
}

/** The order of the column for each phase, by part id. A part the house lacks is skipped. */
export const TONIGHT_ORDER = {
  default: [
    "arrival",
    "first-hour",
    "house",
    "good-to-know",
    "checkout",
    "help",
    "wifi",
    "rules",
    "nearby",
  ],
  before: [
    "arrival",
    "first-hour",
    "house",
    "good-to-know",
    "checkout",
    "help",
    "wifi",
    "rules",
    "nearby",
  ],
  arrive: [
    "arrival",
    "first-hour",
    "house",
    "good-to-know",
    "checkout",
    "help",
    "wifi",
    "rules",
    "nearby",
  ],
  stay: [
    "house",
    "first-hour",
    "good-to-know",
    "help",
    "wifi",
    "checkout",
    "nearby",
    "arrival",
    "rules",
  ],
  eve: [
    "checkout",
    "house",
    "first-hour",
    "good-to-know",
    "help",
    "wifi",
    "nearby",
    "arrival",
    "rules",
  ],
  leave: [
    "checkout",
    "help",
    "wifi",
    "house",
    "first-hour",
    "good-to-know",
    "arrival",
    "rules",
    "nearby",
  ],
} as const;

/** The day-2 topics, in the order the card names them. `head: false` rows show but are not named. */
const STAY_TOPICS: {
  re: RegExp;
  exact?: RegExp;
  noun: (label: string) => string;
  head: boolean;
}[] = [
  { re: /hot tub/i, noun: () => "the hot tub", head: true },
  { re: /^(washer|laundry)/i, noun: () => "the washer", head: true },
  { re: /\btv\b/i, exact: /^tv$/i, noun: () => "the TV", head: true },
  { re: /^(thermostat|heat)/i, noun: () => "the heat", head: true },
  {
    re: /fireplace/i,
    noun: (l) => (/fireplaces/i.test(l) ? "the fireplaces" : "the fireplace"),
    head: true,
  },
  { re: /^trash/i, noun: () => "the trash", head: false },
];

const HOUSE_SECTIONS = ["first-hour", "house", "good-to-know"] as const;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const joinAnd = (xs: string[]) =>
  xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
const noDot = (t: string) => t.replace(/\.$/, "");

export function renderTonightHtml(o: LookInput): string {
  const { plan, model: m, brand } = o;
  const copy = plan.copy;
  const n = o.nonce ? ` nonce="${esc(o.nonce)}"` : "";
  const phone = plan.help.phone;
  const a = m.address.value;
  const addressLine = `${a.street}, ${a.city}, ${a.state} ${a.zip}`;
  const mapUrl = m.arrive?.mapUrl ?? m.address.mapUrl;
  const arriveShort = (m.arrive?.value ?? a.street).split(",")[0]?.trim() || a.street;

  // A line naming another part of the page, "(Trash section.)" or "see Checkout", links to it.
  const parts = new Map<string, string>();
  for (const s of m.sections) {
    parts.set(s.title.toLowerCase(), s.id);
    for (const [name, g] of Object.entries(s.groups ?? {}))
      if (name) parts.set((g.title ?? name).toLowerCase(), g.id ?? anchorOf(name));
  }
  const crossRef = (html: string) =>
    html.replace(
      /\(([A-Z][\w ’' ]*?)([  ]section)?(\.)?\)|\b(see[  ])([A-Z][\w ’' ]*?)(?=[.,;]|$)/g,
      (all, x, sec, dot, see, y) => {
        const name = (x ?? y) as string;
        const id = parts.get(name.replace(/ /g, " ").toLowerCase());
        if (!id) return all;
        return see
          ? `${see}<a href="#${id}">${name}</a>`
          : `(<a href="#${id}">${name}${sec ?? ""}${dot ?? ""}</a>)`;
      },
    );
  const tie = (t: string) => t.replace(/ (\S{1,16})$/, " $1");
  const tl = (t: string) => crossRef(linkPhones(tie(t)));
  const img = (p: PhotoV2, eager = false) =>
    `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${p.focus && /^[0-9.% a-z]+$/.test(p.focus) ? ` style="object-position:${p.focus}"` : ""}>`;

  // The times: the house's glance facts, else check-in and checkout. Each tile says its fact once.
  const inLine = slotLine(m.checkIn, copy);
  const outLine = slotLine(m.checkOut, copy);
  const facts =
    m.glance?.slice(0, 4).map((g) => ({ k: g.label, n: g.value, v: g.line ?? "" })) ??
    [
      inLine ? { k: copy.labels.coverIn?.text ?? W.checkIn, n: inLine, v: "" } : undefined,
      outLine ? { k: copy.labels.coverOut?.text ?? W.checkout, n: outLine, v: "" } : undefined,
    ].filter((x): x is { k: string; n: string; v: string } => Boolean(x));
  const once = (value: string, line: string) => {
    const v = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return line
      .replace(new RegExp(`^${v}\\.\\s*`), "")
      .replace(new RegExp(`,\\s*(ready )?(at|from) ${v}\\.?$`), "")
      .trim();
  };
  const tiles = facts.length
    ? `<div class="tiles">${facts
        .map((f) => {
          const v = f.v ? once(f.n, f.v) : "";
          return `<div class="tile"><span class="k">${esc(f.k)}</span><span class="n">${esc(f.n)}</span>${v ? `<span class="v">${esc(v)}</span>` : ""}</div>`;
        })
        .join("")}</div>`
    : "";

  // The way in opens at the earliest arrival time on record (keys, check-in).
  const firstFact = m.glance?.find(
    (g) => hourOf(g.value) !== undefined && !/check-?\s?out/i.test(g.label),
  );
  const inHour = Math.min(hourOf(firstFact?.value) ?? 24, hourOf(inLine) ?? 24);
  const openFact = firstFact
    ? {
        k: firstFact.label,
        v: firstFact.value,
        // "ready" only when the house's own line says it ("ready at 3:45 PM").
        ready: (firstFact.line ?? "").includes(`ready at ${firstFact.value}`),
      }
    : inLine && !isUnknown(m.checkIn)
      ? { k: copy.labels.coverIn?.text ?? W.checkIn, v: inLine, ready: false }
      : undefined;
  const outBy =
    m.glance?.find((g) => /check-?\s?out/i.test(g.label))?.value ??
    (isUnknown(m.checkOut) ? undefined : m.checkOut.value);

  const allRows = HOUSE_SECTIONS.flatMap((id) =>
    rowsOf(m, copy, id).map((r) => ({ ...r, sec: sectionOf(m, id) as SectionV2 })),
  );
  const goodRow = (re: RegExp) => allRows.find((r) => re.test(r.item.label));
  const early = goodRow(/^(arriving early|early check-?in)/i);
  const late = goodRow(/^(leaving later|late check-?out)/i);

  // The first screen's cards, one per phase.
  const directionsBtn = (fill: boolean) =>
    `<a class="btn${fill ? " fill" : ""}" href="${esc(mapUrl)}">${fill ? `${W.directionsTo} ${esc(arriveShort)}` : esc(copy.labels.directions?.text ?? W.directions)}</a>`;
  const beforeSub = m.timesNote?.value ?? (early ? `${early.item.label}: ${early.body}` : "");
  const beforeCard = (countdown: boolean) =>
    `<h2>${openFact ? `${esc(openFact.k)} ${openFact.ready ? `${W.ready} ` : ""}${W.at} ${esc(openFact.v)}` : esc(m.name)}</h2>${
      countdown || beforeSub
        ? `<p class="sub">${countdown ? "<span data-until></span>" : ""}${beforeSub ? tl(beforeSub) : ""}</p>`
        : ""
    }${tiles}<div class="acts">${directionsBtn(true)}</div>`;

  const walk = m.entry.walk;
  const plate = photoOf(m, m.look.plate?.src);
  const stepPhoto = (i: number) =>
    photoOf(m, walk?.steps[i]?.photo) ?? (i === 0 && plate ? plate : undefined);
  const stepCount = walk ? walk.steps.length : m.entry.steps.value.length;
  const withPhotos = walk ? walk.steps.some((_, i) => stepPhoto(i)) : false;
  const firstTitle = walk ? noDot(walk.steps[0]?.title ?? "") : noDot(m.entry.steps.value[0] ?? "");
  const peekPhoto = walk ? stepPhoto(0) : undefined;
  const doorLabel = copy.labels.coverDoor?.text ?? "Getting in";
  const delivery = copy.codeDelivery.text;
  const arriveCard = `<h2>${W.wayIn} ${esc(arriveShort)}</h2><p class="sub">${
    /[.?]$/.test(delivery)
      ? tl(delivery)
      : `${esc(doorLabel)}: ${tl(delivery.charAt(0).toLowerCase() + delivery.slice(1))}.`
  }</p><div class="peek${peekPhoto ? "" : " bare"}">${peekPhoto ? `<img src="${esc(peekPhoto.src)}" alt="" width="84" height="84" loading="lazy" decoding="async">` : ""}<div><b>${W.step} 1: ${esc(firstTitle)}</b><span>${stepCount} ${W.steps}${withPhotos ? `, ${W.withPhotos}` : ""}</span></div></div><div class="acts"><a class="btn fill" href="#arrival">${W.startSteps}</a>${directionsBtn(false)}</div>`;

  type Pick = { b: string; text: string; noun: string; head: boolean };
  const picks: Pick[] = [];
  for (const t of STAY_TOPICS) {
    if (picks.length >= 4) break;
    const groupHit = HOUSE_SECTIONS.flatMap((id) =>
      Object.entries(sectionOf(m, id)?.groups ?? {}).map(([name, gi]) => ({ id, name, gi })),
    ).find((g) => g.name && t.re.test(g.name));
    if (groupHit) {
      const first = allRows.find((r) => r.item.group === groupHit.name);
      picks.push({
        b: groupHit.gi.title ?? groupHit.name,
        text: groupHit.gi.intro ?? first?.body ?? "",
        noun: t.noun(groupHit.name),
        head: t.head,
      });
      continue;
    }
    const row =
      (t.exact && allRows.find((r) => t.exact?.test(r.item.label))) ??
      allRows.find((r) => t.re.test(r.item.label));
    if (row)
      picks.push({ b: row.item.label, text: row.body, noun: t.noun(row.item.label), head: t.head });
  }
  const named = picks
    .filter((p) => p.head)
    .slice(0, 3)
    .map((p) => p.noun);
  const stayCard = `<h2>${named.length ? esc(cap(joinAnd(named))) : W.howItWorks}</h2>${
    picks.length
      ? `<ul class="quick">${picks.map((p) => `<li><b>${esc(p.b)}</b>${tl(p.text)}</li>`).join("")}</ul>`
      : ""
  }<div class="acts"><a class="btn fill" href="#${sectionOf(m, "house") ? "house" : "first-hour"}">${W.wholeHouse}</a></div>`;

  const outSec = sectionOf(m, "checkout");
  const outRows = rowsOf(m, copy, "checkout");
  const lateLine = m.timesNote?.value ?? late?.body;
  const eveCard = `<h2>${outBy ? `${W.tomorrowOut} ${esc(outBy)}` : esc(outSec?.title ?? W.checkout)}</h2>${outSec?.intro ? `<p class="sub">${tl(outSec.intro)}</p>` : ""}${
    outRows.length
      ? `<ul class="quick">${outRows.map((r) => `<li><b>${esc(r.item.label)}</b></li>`).join("")}</ul>`
      : ""
  }${lateLine ? `<p class="sub">${tl(lateLine)}</p>` : ""}`;
  const leaveCard = `<h2>${outBy ? `${W.checkoutBy} ${esc(outBy)}` : esc(outSec?.title ?? W.checkout)}</h2>${outSec?.intro ? `<p class="sub">${tl(outSec.intro)}</p>` : ""}${
    outRows.length
      ? `<ul class="check">${outRows
          .map(
            (r, i) =>
              `<li><label><input type="checkbox" data-i="${i}"><div><b>${esc(r.item.label)}</b>${r.body ? `<span>${tl(r.body)}</span>` : ""}</div></label></li>`,
          )
          .join("")}</ul><p class="count" data-count aria-live="polite"></p>`
      : ""
  }`;

  // The cover: a real photo for each moment (the approach, the house, the way out).
  const cover = m.look.cover;
  const coverPhoto = cover.kind === "photo" ? photoOf(m, cover.src) : undefined;
  const coverFocus = cover.kind === "photo" ? cover.focus.portrait : undefined;
  const firstPlate = (v: string | [string, string] | undefined) => (Array.isArray(v) ? v[0] : v);
  const approach = coverPhoto ?? plate ?? (walk ? stepPhoto(0) : undefined);
  const stayPhoto =
    photoOf(m, m.look.gallery?.[0]) ??
    photoOf(m, firstPlate(m.look.plates?.["first-hour"])) ??
    photoOf(m, firstPlate(m.look.plates?.house)) ??
    approach;
  const leavePhoto =
    [...outRows]
      .reverse()
      .map((r) => photoOf(m, r.item.photo))
      .find(Boolean) ?? approach;
  // A photo's focus, checked as a plain CSS position, so its subject sits where the house set it.
  const safePos = (v: string | undefined) => (v && /^[0-9.% a-z]+$/.test(v) ? v : "50% 50%");
  const coverLandscape = cover.kind === "photo" ? cover.focus.landscape : undefined;
  const pos = (p: PhotoV2 | undefined) =>
    safePos(p === coverPhoto && coverFocus ? coverFocus : p?.focus);
  const posL = (p: PhotoV2 | undefined) =>
    safePos(p === coverPhoto && coverLandscape ? coverLandscape : p?.focus);
  const heroData = (key: string, p: PhotoV2 | undefined) =>
    p
      ? ` data-${key}="${esc(JSON.stringify({ src: p.src, alt: p.alt, pos: pos(p), posL: posL(p) }))}"`
      : "";
  const hero = approach
    ? `<img id="hero" src="${esc(approach.src)}" alt="${esc(approach.alt)}" width="${approach.width}" height="${approach.height}" fetchpriority="high" decoding="async" style="--pos:${esc(pos(approach))};--pos-l:${esc(posL(approach))}"${heroData("approach", approach)}${heroData("stay", stayPhoto)}${heroData("leave", leavePhoto)}>`
    : "";

  const first = `<div class="first" data-hero>
<div class="photo">${brand.name !== m.name ? `<div class="brand">${esc(brand.name)}</div>` : ""}${hero}<div class="id"><div class="town">${esc(a.city)}</div><h1 data-essential>${esc(m.name)}</h1></div></div>
<div class="wrap"><div class="clock"><div class="row"><span class="lbl">${W.showing}</span><output id="when">${W.yourStay}</output></div></div>
<div class="now" id="now">${beforeCard(false)}</div>
${(
  [
    ["before", beforeCard(true)],
    ["arrive", arriveCard],
    ["stay", stayCard],
    ["eve", eveCard],
    ["leave", leaveCard],
  ] as const
)
  .map(([k, html]) => `<template data-card="${k}">${html}</template>`)
  .join("")}
</div></div>`;

  // The column.
  const partsHtml: { id: string; html: string }[] = [];
  const part = (id: string, title: string, body: string, lede?: string) =>
    partsHtml.push({
      id,
      html: `<section class="part" id="${id}" data-part="${id}" aria-labelledby="t-${id}"><div class="wrap"><h2 id="t-${id}">${esc(title)}</h2>${lede ? `<p class="lede">${tl(lede)}</p>` : ""}${body}</div></section>`,
    });

  // Arrival: the numbered steps, each with its real photo.
  const stepLi = (num: number, title: string, body: string, photo?: PhotoV2) =>
    `<li id="step-${num}"><span class="num" aria-hidden="true"><span>${num}</span></span><div><h3><span class="sr">${W.step} ${num}. </span>${esc(noDot(title))}</h3>${photo ? img(photo) : ""}${body}</div></li>`;
  const steps = walk
    ? walk.steps
        .map((s, i) =>
          stepLi(
            i + 1,
            s.title,
            s.text.map((t) => `<p>${tl(t)}</p>`).join("") +
              (s.fix ? `<p class="fix">${tl(s.fix)}</p>` : "") +
              (s.branch ? `<p><a href="#step-${s.branch.to}">${esc(s.branch.text)}</a></p>` : "") +
              (s.link
                ? `<p><a class="btn" href="${esc(s.link.href)}">${esc(s.link.label)}</a></p>`
                : ""),
            stepPhoto(i),
          ),
        )
        .join("")
    : m.entry.steps.value
        .map((t, i) => {
          const title = /^[^.?]+[.?]/.exec(t)?.[0] ?? t;
          const rest = t.slice(title.length).trim();
          return stepLi(i + 1, title, rest ? `<p>${tl(rest)}</p>` : "");
        })
        .join("");
  const arrivalRows: string[] = [];
  const rowDiv = (b: string, body: string) => `<div><b>${esc(b)}</b>${body}</div>`;
  arrivalRows.push(
    rowDiv(
      copy.labels.coverDoor?.text ?? "Getting in",
      `<p>${/[.?]$/.test(delivery) ? tl(delivery) : `${tl(delivery)}.`}</p>`,
    ),
  );
  const fixes = walk ? walk.steps.map((s) => s.fix) : [];
  if (copy.ifCodeFails?.steps.length && !copy.ifCodeFails.steps.every((t) => fixes.includes(t)))
    arrivalRows.push(
      rowDiv(
        copy.labels.ifCodeFailsHead?.text ?? W.ifCodeFails,
        copy.ifCodeFails.steps.map((t) => `<p>${tl(t)}</p>`).join(""),
      ),
    );
  for (const r of m.entry.doorRows?.value ?? [])
    arrivalRows.push(rowDiv(r.label, `<p>${tl(r.text)}</p>`));
  const landmark = slotLine(m.entry.landmark, copy);
  if (landmark)
    arrivalRows.push(
      rowDiv(copy.labels.landmarkHead?.text ?? "Finding the front door", `<p>${tl(landmark)}</p>`),
    );
  const parking = isUnknown(m.parking)
    ? slotLine(m.parking, copy)
    : (copy.bodies.parking?.text ?? m.parking.value);
  if (parking)
    arrivalRows.push(
      rowDiv(
        copy.labels.arrivalParking?.text ?? W.parking,
        lines(parking.replace(/\n\s*\n/g, "\n"))
          .map((l) => `<p>${tl(l)}</p>`)
          .join(""),
      ),
    );
  arrivalRows.push(
    rowDiv(
      W.directions,
      `<p>${esc(m.arrive?.value ?? addressLine)}</p><p><a class="btn" href="${esc(mapUrl)}">${esc(copy.labels.directions?.text ?? W.directions)}</a></p>`,
    ),
  );
  part(
    "arrival",
    walk?.title ?? plan.chapters.find((c) => c.id === "arrival")?.head.text ?? W.arrival,
    `<ol class="steps">${steps}</ol><div class="rows">${arrivalRows.join("")}</div>`,
    walk?.intro ?? m.door?.value,
  );

  // How the house works: each group a card; a row with its own photo starts a card of its own.
  const tableFor = (label: string) => {
    const tb = m.tables.find((t) => t.title === label);
    if (!tb) return "";
    return `<dl class="tiers">${tb.rows.map((x) => `<dt>${esc(x.item)}</dt><dd>${esc(x.price)}${x.note ? ` ${esc(x.note)}` : ""}</dd>`).join("")}</dl>${tb.terms ? `<p>${tl(tb.terms)}</p>` : ""}`;
  };
  const used = new Set<string>();
  const houseParts = (id: (typeof HOUSE_SECTIONS)[number]) => {
    const sec = sectionOf(m, id);
    if (!sec) return;
    const lead = id === "house" ? photoOf(m, firstPlate(m.look.plates?.house)) : undefined;
    const pool = [
      ...[m.look.plates?.[id] ?? []].flat(),
      ...(id === "house" ? (m.look.gallery ?? []) : []),
    ]
      .map((s) => photoOf(m, s))
      .filter((p): p is PhotoV2 => Boolean(p));
    const matched = (r: Row) =>
      photoOf(m, r.item.photo) ??
      pool.find(
        (p) =>
          !used.has(p.src) &&
          r.item.label.length > 3 &&
          p.alt.toLowerCase().startsWith(r.item.label.toLowerCase()),
      );
    const cards: string[] = [];
    groupsOf(rowsOf(m, copy, id)).forEach((g, gi) => {
      const info: GroupInfo = sec.groups?.[g.name] ?? {};
      const asLines = Boolean(info.lines);
      type Card = { photo?: PhotoV2; title?: string; intro?: string; rows: Row[] };
      const cs: Card[] = [];
      let cur: Card = {
        photo:
          photoOf(m, info.photo) ?? (gi === 0 && lead && !used.has(lead.src) ? lead : undefined),
        title: g.name ? (info.title ?? g.name) : undefined,
        intro: g.name ? info.intro : undefined,
        rows: [],
      };
      if (cur.photo) used.add(cur.photo.src);
      for (const r of g.rows) {
        const p = matched(r);
        if (p && !used.has(p.src) && (cur.rows.length || cur.photo)) {
          cs.push(cur);
          cur = { photo: p, rows: [] };
          used.add(p.src);
        } else if (p && !used.has(p.src) && !cur.photo) {
          cur.photo = p;
          used.add(p.src);
        }
        cur.rows.push(r);
      }
      cs.push(cur);
      const anchor = g.name ? (info.id ?? anchorOf(g.name)) : undefined;
      cs.forEach((c, ci) => {
        const body = asLines
          ? c.rows.map((r) => `<p class="line">${tl(r.body)}</p>${tableFor(r.item.label)}`).join("")
          : `<dl>${c.rows
              .map(
                (r) =>
                  `<dt>${esc(r.item.label)}${r.item.bed ? `, ${esc(r.item.bed)}` : ""}</dt><dd>${lines(
                    r.body,
                  )
                    .map((l) => tl(l))
                    .join(
                      "<br>",
                    )}${r.item.link ? ` <a href="${esc(r.item.link.href)}">${esc(r.item.link.label)}</a>` : ""}${tableFor(r.item.label)}</dd>`,
              )
              .join("")}</dl>`;
        cards.push(
          `<article class="room"${ci === 0 && anchor ? ` id="${esc(anchor)}"` : ""}>${c.photo ? img(c.photo) : ""}<div class="in">${c.title ? `<h3>${esc(c.title)}</h3>` : ""}${c.intro ? `<p class="intro">${tl(c.intro)}</p>` : ""}${body}</div></article>`,
        );
      });
    });
    const unk = unknownRows(m, copy, id);
    if (unk.length)
      cards.push(
        `<article class="room"><div class="in"><dl>${unk.map((u) => `<dt>${esc(u.label)}</dt><dd>${esc(u.text)}</dd>`).join("")}</dl></div></article>`,
      );
    const links = sec.links?.length
      ? `<div class="links">${sec.links.map((l) => `<a class="btn" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</div>`
      : "";
    part(id, sec.title, cards.join("") + links, sec.intro);
  };
  for (const id of HOUSE_SECTIONS) houseParts(id);

  // Checkout, help, Wi-Fi, rules, nearby: plain rows.
  if (outSec) {
    const rows = outRows.map((r, i) => {
      const p = photoOf(m, r.item.photo);
      return `<div><b>${i + 1}. ${esc(noDot(r.item.label))}</b>${r.body ? `<p>${tl(r.body)}</p>` : ""}${p ? img(p) : ""}</div>`;
    });
    for (const x of outSec.after?.value ?? []) rows.push(`<div><p>${tl(x)}</p></div>`);
    for (const u of unknownRows(m, copy, "checkout"))
      rows.push(rowDiv(u.label, `<p>${esc(u.text)}</p>`));
    if (outSec.note) rows.push(`<div><p>${tl(outSec.note.value)}</p></div>`);
    part("checkout", outSec.title, `<div class="rows">${rows.join("")}</div>`, outSec.intro);
  }

  const helpSec = sectionOf(m, "help");
  const helpRows = rowsOf(m, copy, "help").map((r) =>
    rowDiv(
      r.item.label,
      lines(r.body)
        .map((l) => `<p>${tl(l)}</p>`)
        .join("") +
        (r.item.link
          ? `<p><a href="${esc(r.item.link.href)}">${esc(r.item.link.label)}</a></p>`
          : ""),
    ),
  );
  for (const u of unknownRows(m, copy, "help"))
    helpRows.push(rowDiv(u.label, `<p>${esc(u.text)}</p>`));
  if (!rowsOf(m, copy, "help").some((r) => /emergenc/i.test(r.item.label)))
    helpRows.push(rowDiv(W.emergency, `<p>${tl(m.contact.emergencyLine ?? "Call 911.")}</p>`));
  const callActs = phone
    ? `<div class="acts"><a class="btn fill" href="${smsHref(phone, m.contact.textBody)}">${W.text}${m.contact.name ? ` ${esc(m.contact.name)}` : ""}</a><a class="btn" href="${telHref(phone)}">${W.call}</a></div>`
    : "";
  part(
    "help",
    helpSec?.title ?? W.help,
    `${callActs}<div class="rows">${helpRows.join("")}</div>`,
    m.contact.firstLine ?? plan.help.contact,
  );

  const wifi = wifiView(m, copy);
  const wifiBody = wifi.password
    ? `<span class="k">${W.network}</span><p class="pw">${esc(wifi.network ?? "")}</p><span class="k">${W.password}</span><p class="pw" data-pw>${esc(wifi.password)}</p><div class="acts"><button type="button" class="btn fill" data-copy>${W.copyPassword}</button></div><p class="copied" aria-live="polite"></p>`
    : wifi.network
      ? `<span class="k">${W.network}</span><p class="pw">${esc(wifi.network)}</p>`
      : wifi.line
        ? `<p>${tl(wifi.line)}</p>`
        : "";
  if (wifiBody)
    partsHtml.push({
      id: "wifi",
      html: `<section class="part wifi" id="wifi" data-part="wifi" aria-labelledby="t-wifi"><div class="wrap"><h2 id="t-wifi">${W.wifi}</h2>${wifiBody}</div></section>`,
    });

  const rules = sectionOf(m, "rules");
  if (rules) {
    const rows = rowsOf(m, copy, "rules").map((r) =>
      rules.groups?.[r.item.group ?? ""]?.lines
        ? `<div><p>${tl(r.body)}</p>${tableFor(r.item.label)}</div>`
        : rowDiv(r.item.label, `<p>${tl(r.body)}</p>${tableFor(r.item.label)}`),
    );
    for (const u of unknownRows(m, copy, "rules"))
      rows.push(rowDiv(u.label, `<p>${esc(u.text)}</p>`));
    const shown = new Set(rowsOf(m, copy, "rules").map((r) => r.item.label));
    for (const tb of m.tables.filter((t) => t.chapter === "rules" && !shown.has(t.title)))
      rows.push(rowDiv(tb.title, tableFor(tb.title)));
    part("rules", rules.title, `<div class="rows">${rows.join("")}</div>`, rules.intro);
  }

  const area = m.area;
  const picksAll = m.nearby.filter((p) => p.kind !== "er");
  if (area || picksAll.length) {
    const body =
      (area?.link
        ? `<div class="links"><a class="btn" href="${esc(area.link.href)}">${esc(area.link.label)}</a></div>`
        : "") +
      (area?.links?.length
        ? `<div class="links">${area.links.map((l) => `<a class="btn" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</div>`
        : "") +
      (picksAll.length
        ? `<div class="rows">${picksAll
            .map(
              (p) =>
                `<div><b>${esc(p.name)}</b>${p.note ? `<p>${tl(p.note)}</p>` : ""}${p.distance ? `<p>${esc(p.distance)}</p>` : ""}<p><a href="${esc(p.mapUrl ?? p.url)}">${esc(copy.labels.directions?.text ?? W.directions)}</a></p></div>`,
            )
            .join("")}</div>`
        : "") +
      (area?.picksNote ? `<p class="lede">${tl(area.picksNote)}</p>` : "");
    part("nearby", area?.title ?? W.nearby, body, area?.intro);
  }

  const byId = new Map(partsHtml.map((p) => [p.id, p.html]));
  const column = TONIGHT_ORDER.default.flatMap((id) =>
    byId.has(id) ? [byId.get(id) as string] : [],
  );

  const checked = `${copy.labels.checked?.text ?? "Checked"} ${monthYear(newestChecked(m))}.`;
  const footer = `<footer><p>${esc(m.closing?.thanks ?? W.thanks)}</p><p>${esc(checked)}${m.closing?.text ? ` ${esc(m.closing.text)}` : ""}</p></footer>`;

  // The bar: Wi-Fi, Text, Call, Checkout, always at hand. With no phone to print, one Help.
  const who = m.contact.name ?? W.us;
  const barItems = [
    `<a href="#wifi" data-wifi>${W.wifi}<small>${wifi.password ? W.copy : W.details}</small></a>`,
    ...(phone
      ? [
          `<a href="${smsHref(phone, m.contact.textBody)}">${W.text}<small>${esc(who)}</small></a>`,
          `<a href="${telHref(phone)}">${W.call}<small>${esc(who)}</small></a>`,
        ]
      : [`<a href="#help">${W.help}<small>${W.messageUs}</small></a>`]),
    ...(outSec
      ? [
          `<a href="#checkout">${W.checkout}<small>${outBy ? `${W.by} ${esc(outBy)}` : ""}</small></a>`,
        ]
      : []),
  ];
  const bar = `<nav class="bar" aria-label="${W.alwaysHere}" style="--n:${barItems.length}">${barItems.join("")}</nav>
<div class="sheet wifi" id="sheet" role="dialog" aria-modal="false" aria-labelledby="sheet-t" hidden><h2 id="sheet-t">${W.wifi}</h2>${wifiBody}<div class="acts"><button type="button" class="btn" data-close>${W.close}</button></div></div>`;

  const config = {
    inHour: inHour === 24 ? 16 : inHour,
    order: TONIGHT_ORDER,
    key: `tonight:${m.slug}`,
    words: {
      yourStay: W.yourStay,
      beforeYouArrive: W.beforeYouArrive,
      arrivalDay: W.arrivalDay,
      arrivalNight: W.arrivalNight,
      day: W.day,
      duringStay: W.duringStay,
      lastNight: W.lastNight,
      checkoutMorning: W.checkoutMorning,
      checkoutDay: W.checkoutDay,
      fromNow: W.fromNow,
      hr: W.hr,
      min: W.min,
      of: W.of,
      done: W.done,
      allDone: W.allDone,
      copied: W.copied,
    },
  };
  const headJs = `(function(){var d=document.documentElement;d.classList.add('js');
${PHASE_SRC}
try{var q=new URLSearchParams(location.search).get('stay');var r=tonightPhase(Date.now(),-new Date().getTimezoneOffset(),q,${config.inHour});window.__tonight=r;d.setAttribute('data-phase',r.phase);if(r.night){d.classList.add('night');}}catch(e){}
})();`;
  const bodyJs = `(function(){
var C=${JSON.stringify(config).replace(/</g, "\\u003c")},W=C.words,d=document.documentElement,r=window.__tonight;
function $(s){return document.querySelector(s)}
function clock(h){var m=Math.round(h*60)%1440,hh=Math.floor(m/60),mm=m%60,ap=hh<12?'AM':'PM',h12=hh%12||12;return h12+(mm?':'+(mm<10?'0':'')+mm:'')+' '+ap}
function dur(h){var m=Math.round(h*60),a=Math.floor(m/60),b=m%60;return (a?a+' '+W.hr:'')+(a&&b?' ':'')+(b?b+' '+W.min:'')}
if(r&&r.phase!=='default'){
 var p=r.phase,label=p==='before'?(r.dated&&r.day===1?W.arrivalDay:W.beforeYouArrive):p==='arrive'?(r.night?W.arrivalNight:W.arrivalDay):p==='stay'?(r.dated?W.day+' '+r.day:W.duringStay):p==='eve'?W.lastNight:(r.hour<12?W.checkoutMorning:W.checkoutDay);
 $('#when').textContent=label+', '+clock(r.hour);
 var t=document.querySelector('template[data-card="'+p+'"]');
 if(t){var now=$('#now');now.innerHTML='';now.appendChild(t.content.cloneNode(true));}
 var u=$('[data-until]');if(u){if(r.dated&&r.day===1&&C.inHour>r.hour)u.textContent=dur(C.inHour-r.hour)+' '+W.fromNow+' ';else u.remove();}
 var hero=$('#hero'),k=p==='stay'||p==='eve'?'stay':p==='leave'?'leave':'approach',ph=hero&&hero.getAttribute('data-'+k);
 if(ph){ph=JSON.parse(ph);if(hero.getAttribute('src')!==ph.src){hero.src=ph.src;hero.alt=ph.alt;}hero.style.setProperty('--pos',ph.pos);hero.style.setProperty('--pos-l',ph.posL);}
 var main=$('main'),ord=C.order[p]||C.order['default'];
 ord.forEach(function(id){var s=main.querySelector('[data-part="'+id+'"]');if(s)main.appendChild(s);});
 if(r.night){var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.setAttribute('content','#141a24');}
}
var box=[].slice.call(document.querySelectorAll('#now .check input'));
if(box.length){var key=C.key+':'+((r&&r.outDay)||'any'),saved=[];try{saved=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
 function upd(){var n=box.filter(function(b){return b.checked}).length,c=$('[data-count]');if(c)c.textContent=n===box.length?W.allDone:n+' '+W.of+' '+box.length+' '+W.done;}
 box.forEach(function(b,i){b.checked=saved.indexOf(i)>=0;b.addEventListener('change',function(){var on=[];box.forEach(function(x,j){if(x.checked)on.push(j)});try{localStorage.setItem(key,JSON.stringify(on))}catch(e){}upd();});});upd();}
document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var s=b.closest('.wifi'),pw=s&&s.querySelector('[data-pw]'),out=s&&s.querySelector('.copied');var done=function(){if(out)out.textContent=W.copied};if(pw&&navigator.clipboard)navigator.clipboard.writeText(pw.textContent.trim()).then(done,done);else done();});});
var sheet=$('#sheet'),opener=$('[data-wifi]');
if(sheet&&opener){opener.addEventListener('click',function(e){e.preventDefault();sheet.hidden=false;requestAnimationFrame(function(){sheet.classList.add('open')});var f=sheet.querySelector('[data-copy]')||sheet.querySelector('[data-close]');if(f)f.focus();});
 sheet.querySelector('[data-close]').addEventListener('click',function(){sheet.classList.remove('open');setTimeout(function(){sheet.hidden=true;opener.focus()},matchMedia('(prefers-reduced-motion: reduce)').matches?0:260);});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!sheet.hidden)sheet.querySelector('[data-close]').click();});}
requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add('ready')})});
})();`;

  const fonts = o.fonts ?? tonightFonts();
  const pageTitle = o.head.title ?? `${m.name} guest guide · ${brand.name}`;
  const head = [
    headMeta({
      title: pageTitle,
      description: o.head.description ?? m.summary?.value ?? pageTitle,
      canonical: o.head.canonical,
      themeColor: "#f7f4ee",
      ogImage: o.head.ogImage,
    }),
    ...(approach
      ? [`<link rel="preload" as="image" href="${esc(approach.src)}" fetchpriority="high">`]
      : []),
    ...fonts
      .filter((f) => f.preload)
      .map(
        (f) => `<link rel="preload" as="font" type="font/woff2" href="${esc(f.src)}" crossorigin>`,
      ),
    `<style${n}>${fontFaceCss(fonts)}${TONIGHT_CSS}</style>`,
    `<script${n}>${headJs}</script>`,
  ].join("\n");

  return `<!doctype html>
<html lang="en" data-template="tonight">
<head>
${head}
</head>
<body data-surface="document">
${first}
<main>
${column.join("\n")}
</main>
${footer}
${bar}
<script${n}>${bodyJs}</script>
</body>
</html>
`;
}
