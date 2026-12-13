/**
 * The Peak look: a showstopper photograph first, the arrival essentials on the
 * first screen below it ("Start here"), then one part per topic, photo bands
 * between them, and a dark help band. Ported from the live hand-built Peak
 * Experience guide (peakhouse.html). It renders any house from the same model
 * and plan as Alpenglow; the words are the model's own, and the only words it
 * adds are its labels (TEMPLATE_WORDS).
 */
import {
  anchorOf,
  esc,
  focusStyle,
  groupsOf,
  headMeta,
  type LookInput,
  lines,
  linkLabel,
  linkPhones,
  ordered,
  paragraphs,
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
import { type ChapterId, type GroupInfo, type GuideModel, isUnknown, type PhotoV2 } from "../model";
import { captionOf, KIND_LABEL, type PickPlan } from "../plan";
import { fontFaceCss } from "../static";
import { PEAK_CSS } from "./styles";

/** Every word the look prints that is not the house's own. */
export const PEAK_WORDS = {
  side: "Guest guidebook",
  welcome: "Welcome to",
  start: "Start here",
  address: "Address",
  wifi: "Wi-Fi",
  network: "Network",
  password: "Password",
  copyPassword: "Copy password",
  copy: "Copy",
  parking: "Parking",
  door: "Front door",
  times: "Check-in and check-out",
  checkIn: "Check-in",
  checkOut: "Check-out",
  host: "Your host",
  emergency: "Emergency",
  call911: "Call 911",
  nearestEr: "Nearest ER",
  erDirections: "Directions to the ER",
  directions: "Directions",
  text: "Text",
  call: "Call",
  checkout: "Checkout",
  by: "by",
  room: "Room",
  bed: "Bed",
  goodToKnow: "Good to know",
  done: "done",
  allDone: "All done. Safe travels.",
  clear: "Clear",
  onTheRoad: "you’re on the road",
  picks: "picks",
  theHouse: "The house",
  aroundTown: "Around town",
  ourPicks: "Our picks",
  errands: "Groceries and errands",
  nearby: "Places nearby",
  driveTimes: "Drive times are from the house, without traffic.",
  thanks: "Thank you for staying with us.",
  sections: "Guidebook sections",
  quick: "Quick actions",
} as const;
const W = PEAK_WORDS;

const FONTS_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Hanken+Grotesk:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">';

const SAFE_POS = /^[0-9.%\s a-z-]{1,40}$/;
const pos = (p: string | undefined, fallback: string) => (p && SAFE_POS.test(p) ? p : fallback);
const nn = (i: number) => String(i).padStart(2, "0");

function img(p: PhotoV2, extra = "", lazy = true): string {
  return `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}"${lazy ? ' loading="lazy"' : ""} decoding="async"${focusStyle(p)}${extra}>`;
}

/** A body as paragraphs; a paragraph led by a short phrase and a colon sets that phrase bold. */
function bodyParas(text: string, cls = "pt"): string {
  return paragraphs(text)
    .map((p) => {
      const m = /^([A-Z][^.:\n]{1,24}):\s([\s\S]*)$/.exec(p);
      return m
        ? `<p class="${cls} keep"><b class="kc">${esc(m[1] ?? "")}:</b> ${linkPhones(m[2] ?? "")}</p>`
        : `<p class="${cls}">${linkPhones(p)}</p>`;
    })
    .join("");
}

const stepLi = (n: number, title: string | undefined, text: string, extra = "") =>
  `<li><span class="n">${nn(n)}</span><div>${title ? `<b>${esc(title)}</b>` : ""}<p>${linkPhones(text)}</p>${extra}</div></li>`;

function partHead(title: string, lede?: string, right?: string): string {
  return `<div class="part-head"><div><h2>${esc(title)}</h2></div>${right ?? (lede ? `<p class="lede">${linkPhones(lede)}</p>` : "")}</div>`;
}

type Part = { id: string; nav: string; html: string };

/** Pick plans with the model's photo and label, split the way the look sets them. */
function picksOf(m: GuideModel) {
  const placeKinds = new Set(["day-trip", "park", "trail", "event", "kids"]);
  const all = m.nearby.map((p) => {
    const parts = /^(.*?),\s*(\d.*)$/.exec(p.name);
    const plan: PickPlan = {
      name: parts?.[1] ?? p.name,
      address: parts?.[2],
      url: p.url,
      mapUrl: p.mapUrl,
      note: p.note,
      hours: p.hours,
      drive: p.distance,
    };
    return { p, plan, photo: photoOf(m, p.photo), label: p.label ?? KIND_LABEL[p.kind] };
  });
  return {
    er: all.find((x) => x.p.kind === "er"),
    places: all.filter((x) => x.photo && placeKinds.has(x.p.kind)),
    picks: all.filter((x) => x.photo && !placeKinds.has(x.p.kind) && x.p.kind !== "er"),
    errands: all.filter((x) => !x.photo && x.p.kind !== "er"),
  };
}

export function renderPeakHtml(o: LookInput): string {
  const { plan, model: m, brand } = o;
  const copy = plan.copy;
  const n = o.nonce ? ` nonce="${esc(o.nonce)}"` : "";
  const a = m.address.value;
  const addressLine = `${a.street}, ${a.city}, ${a.state} ${a.zip}`;
  const phone = plan.help.phone;
  const host = m.contact.name;
  const who = host ? ` ${host}` : "";
  const wifi = wifiView(m, copy);
  const inLine = slotLine(m.checkIn, copy);
  const outLine = slotLine(m.checkOut, copy);
  const picks = picksOf(m);
  const credits: string[] = [];
  const credit = (p: PhotoV2 | undefined) => {
    if (p?.credit && !credits.includes(p.credit)) credits.push(p.credit);
  };

  // Hero: the cover photograph, the name, the one line, Start here.
  const cover = m.look.cover;
  const coverPhoto = cover.kind === "photo" ? photoOf(m, cover.src) : undefined;
  const wide = cover.kind === "photo" ? (cover.wide ?? cover.portrait) : undefined;
  credit(coverPhoto);
  const heroImg =
    coverPhoto && wide
      ? `<div class="hero-img"><img src="${esc(wide.src)}" alt="${esc(coverPhoto.alt)}" width="${wide.width}" height="${wide.height}" fetchpriority="high" decoding="async"></div>`
      : "";
  const focus =
    cover.kind === "photo"
      ? `.hero-img img{object-position:${pos(cover.focus.landscape, "50% 50%")}}@media (max-width:720px){.hero-img img{object-position:${pos(cover.focus.portrait, "50% 45%")}}}`
      : "";
  const title = /[.?]$/.test(m.name) ? m.name : `${m.name}.`;
  const hero = `<header class="hero">
  <div class="band"><div class="wrap"><span class="side">${W.side}</span><div class="mark">${esc(brand.name)}</div><small>${esc(a.city)}</small></div></div>
  ${heroImg}
  <div class="wrap hero-copy">
    <p class="h1-pre">${W.welcome}</p>
    <h1><span class="gold-text">${esc(title)}</span></h1>
    ${m.summary ? `<p class="hero-sub">${esc(m.summary.value)}</p>` : ""}
    <a class="btn gold start-btn" href="#start">${W.start}</a>
  </div>
  ${m.look.heroFact ? `<div class="elev" aria-hidden="true"><b>${esc(m.look.heroFact.value)}</b>${esc(m.look.heroFact.label)}</div>` : ""}
  <span class="cue" aria-hidden="true"></span>
</header>`;

  // The phone dock: the four things a guest reaches for.
  const dockItems = [
    wifi.password
      ? `<button type="button" data-copy="wifiPass" aria-label="Copy the Wi-Fi password">${W.wifi}<small>${W.copy}</small></button>`
      : "",
    phone
      ? `<a href="${smsHref(phone, m.contact.textBody)}">${W.text}<small>${esc(host ?? brand.name)}</small></a>`
      : "",
    phone
      ? `<a href="${telHref(phone)}">${W.call}<small>${esc(host ?? brand.name)}</small></a>`
      : "",
    outLine && !isUnknown(m.checkOut)
      ? `<a href="#checkout">${W.checkout}<small>${W.by} ${esc(outLine)}</small></a>`
      : "",
  ].filter(Boolean);
  const dock = dockItems.length
    ? `<nav class="dock" aria-label="${W.quick}" style="grid-template-columns:repeat(${dockItems.length},1fr)">${dockItems.join("")}</nav>`
    : "";

  // Start here: address, Wi-Fi, parking, door, times, host and emergency.
  let k = 0;
  const pl = (label: string) =>
    `<h3 class="pl"><span class="n">${nn(++k)}</span>${esc(label)}</h3>`;
  const dirHref = m.arrive?.mapUrl ?? m.address.mapUrl;
  const pass: string[] = [];
  pass.push(
    `<div class="pi p-addr">${pl(W.address)}<p class="pv addr-v">${esc(addressLine)}</p>${m.arrive ? `<p class="ps">${esc(m.arrive.value)}</p>` : ""}${m.address.note ? `<p class="ps">${esc(m.address.note)}</p>` : ""}<div class="acts"><a class="btn" href="${esc(dirHref)}">${esc(copy.labels.directions?.text ?? W.directions)}</a></div></div>`,
  );
  const wifiBody = wifi.password
    ? `<dl class="wifi"><div><dt>${W.network}</dt><dd><span id="wifiName">${esc(wifi.network ?? "")}</span></dd></div><div><dt>${W.password}</dt><dd><span class="code" id="wifiPass">${esc(wifi.password)}</span></dd></div></dl><div class="acts"><button class="btn solid copy-btn" type="button" data-copy="wifiPass" aria-live="polite">${W.copyPassword}</button></div>`
    : wifi.network
      ? `<dl class="wifi"><div><dt>${W.network}</dt><dd><span id="wifiName">${esc(wifi.network)}</span></dd></div></dl>`
      : wifi.line
        ? `<p class="pt">${esc(wifi.line)}</p>`
        : "";
  if (wifiBody) pass.push(`<div class="pi p-wifi">${pl(W.wifi)}${wifiBody}</div>`);
  const parking = isUnknown(m.parking)
    ? slotLine(m.parking, copy)
    : (copy.bodies.parking?.text ?? slotLine(m.parking, copy));
  if (parking) pass.push(`<div class="pi p-park">${pl(W.parking)}${bodyParas(parking)}</div>`);
  const doorRows = m.entry.doorRows?.value;
  const doorBody = doorRows
    ? `<dl class="lockrows">${doorRows.map((r) => `<div><dt>${esc(r.label)}</dt><dd>${linkPhones(r.text)}</dd></div>`).join("")}</dl>`
    : [copy.codeDelivery.text, ...m.entry.steps.value, ...(copy.ifCodeFails?.steps ?? [])]
        .map((t) => `<p class="pt">${linkPhones(t)}</p>`)
        .join("");
  pass.push(
    `<div class="pi p-door">${pl(W.door)}${doorBody}${phone ? `<div class="acts"><a class="btn" href="${smsHref(phone, m.contact.textBody)}">${W.text}${esc(who)}</a></div>` : ""}</div>`,
  );
  const glance = (re: RegExp) => m.glance?.find((g) => re.test(g.label));
  const gin = glance(/^check-?in$/i);
  const gout = glance(/^check-?out$/i);
  const t = (label: string, value: string | undefined, line?: string) =>
    value
      ? `<div class="t"><span class="tl">${esc(label)}</span><span class="tv">${esc(value)}</span>${line ? `<span class="ts">${linkLabel(line, { label: "listed below", href: "#checkout" })}</span>` : ""}</div>`
      : "";
  const times = [
    t(W.checkIn, gin?.value ?? inLine, gin?.line),
    t(W.checkOut, gout?.value ?? outLine, gout?.line),
  ].join("");
  if (times || m.timesNote)
    pass.push(
      `<div class="pi p-times">${pl(W.times)}<div class="times">${times}${m.timesNote ? `<p class="ladder">${esc(m.timesNote.value)}</p>` : ""}</div></div>`,
    );
  const er = picks.er;
  pass.push(
    `<div class="pi p-host"><div class="host">${pl(W.host)}<p class="pv">${esc(host ?? brand.name)}</p>${
      phone
        ? `<p class="phone"><a href="${telHref(phone)}">${esc(phone)}</a></p><div class="acts"><a class="btn gold" href="${smsHref(phone, m.contact.textBody)}">${W.text}</a><a class="btn ghost" href="${telHref(phone)}">${W.call}</a></div>`
        : ""
    }<p class="ps">${linkPhones(plan.help.contact)}</p></div><div class="sos-pass"><h3 class="pl">${W.emergency}</h3>${
      m.contact.emergencyLine ? `<p class="rule911">${esc(m.contact.emergencyLine)}</p>` : ""
    }<div class="acts"><a class="btn gold" href="tel:911">${W.call911}</a></div>${
      er
        ? `<p class="er"><span class="erl">${W.nearestEr}</span>${esc([er.plan.name, er.plan.address].filter(Boolean).join(", "))}${er.plan.note ? `, ${linkPhones(er.plan.note.charAt(0).toLowerCase() + er.plan.note.slice(1))}` : ""}</p><div class="acts"><a class="btn ghost" href="${esc(er.plan.mapUrl ?? er.plan.url)}">${W.erDirections}</a></div>`
        : ""
    }</div></div>`,
  );
  const start = `<section class="start" id="start" aria-labelledby="start-h"><div class="wrap"><div class="start-head"><h2 id="start-h">${W.start}</h2></div><div class="pass">${pass.join("")}</div></div></section>`;

  // The parts, in the plan's chapter order.
  const parts: Part[] = [];
  const interlude = (after: string) =>
    (m.look.interludes ?? [])
      .filter((x) => x.after === after)
      .map((x) => {
        const p = photoOf(m, x.src);
        if (!p) return "";
        credit(p);
        return `<figure class="interlude" aria-label="${esc(x.title.replace(/\.$/, ""))}">${img(p, ` style="object-position:${pos(x.focus, "50% 50%")}"`)}<figcaption><b>${esc(x.title)}</b>${x.line ? `<span>${esc(x.line)}</span>` : ""}</figcaption></figure>`;
      })
      .join("");
  const tablesFor = (chapter: ChapterId) => m.tables.filter((x) => x.chapter === chapter);
  const tableHtml = (tb: (typeof m.tables)[number]) =>
    `<table class="rooms" style="margin-top:28px"><thead><tr><th scope="col">${esc(tb.title)}</th><th scope="col"></th></tr></thead><tbody>${tb.rows.map((r) => `<tr><td>${esc(r.item)}</td><td>${esc(r.price)}${r.note ? ` ${esc(r.note)}` : ""}</td></tr>`).join("")}</tbody></table>${tb.terms ? `<p class="aside">${esc(tb.terms)}</p>` : ""}`;
  const usedTables = new Set<string>();
  const note = (label: string, body: string, style = "") =>
    `<div class="note"${style}><h3>${esc(label)}</h3>${paragraphs(body)
      .map((p) => `<p>${linkPhones(p)}</p>`)
      .join("")}</div>`;
  const chapter = (id: ChapterId) => plan.chapters.find((c) => c.id === id);

  // Arrival: the walk in, the arrival photo, the first-hour notes.
  {
    const walk = m.entry.walk;
    const head = walk?.title ?? chapter("arrival")?.head.text ?? "Arrival";
    const lede = walk?.intro ?? m.door?.value;
    const steps = walk
      ? walk.steps
          .map((s, i) =>
            stepLi(
              i + 1,
              s.title.replace(/\.$/, ""),
              s.text.join(" "),
              `${s.fix ? `<p>${linkPhones(s.fix)}</p>` : ""}${s.link ? `<a class="dir" href="${esc(s.link.href)}">${esc(s.link.label)}</a>` : ""}`,
            ),
          )
          .join("")
      : m.entry.steps.value.map((s, i) => stepLi(i + 1, undefined, s)).join("");
    const plate = chapter("arrival")?.plate;
    const one = Array.isArray(plate) ? plate[0] : plate;
    credit(one);
    const fig = one
      ? `<figure class="framed">${img(one)}<figcaption>${esc(captionOf(one, m.look.captions))}</figcaption></figure>`
      : "";
    const notes = [
      ...rowsOf(m, copy, "first-hour").map((r) =>
        note(r.item.label, r.body, ' style="margin-top:28px"'),
      ),
      ...unknownRows(m, copy, "first-hour").map((u) =>
        note(u.label, u.text, ' style="margin-top:28px"'),
      ),
    ].join("");
    const tables = tablesFor("arrival").map(tableHtml).join("");
    parts.push({
      id: "arrival",
      nav: "Arrival",
      html: `<section class="part" id="arrival"><div class="wrap">${partHead(head, lede)}<div class="body cols"><ol class="steps">${steps}</ol><div>${fig}${notes.replace(/^<div class="note" style="margin-top:28px">/, fig ? '<div class="note" style="margin-top:28px">' : '<div class="note">')}${tables}</div></div></div></section>`,
    });
  }

  // The house: gallery, rooms, then the rows.
  const house = sectionOf(m, "house");
  if (house) {
    const rows = rowsOf(m, copy, "house");
    const gallerySrcs =
      m.look.gallery ??
      rows
        .flatMap((r) => [r.item.photo, ...(r.item.more ?? [])])
        .filter((s): s is string => Boolean(s));
    const gallery = gallerySrcs
      .map((s) => photoOf(m, s))
      .filter((p): p is PhotoV2 => Boolean(p))
      .slice(0, 6)
      .map((p, i) => {
        credit(p);
        return `<figure class="g${i + 1}">${img(p)}<figcaption>${esc(captionOf(p, m.look.captions))}</figcaption></figure>`;
      })
      .join("");
    const rooms = rows.filter((r) => r.item.room && r.item.bed);
    const plain = (r: Row) => Boolean(r.item.group && house.groups?.[r.item.group]?.lines);
    const asides = rooms.length ? rows.filter((r) => !rooms.includes(r) && plain(r)) : [];
    const rest = rows.filter((r) => !rooms.includes(r) && !asides.includes(r));
    const table = rooms.length
      ? `<table class="rooms"><thead><tr><th scope="col">${W.room}</th><th scope="col">${W.bed}</th><th scope="col">${W.goodToKnow}</th></tr></thead><tbody>${rooms.map((r) => `<tr><td>${esc(r.item.label)}</td><td>${esc(r.item.bed ?? "")}</td><td>${linkPhones(r.body)}</td></tr>`).join("")}</tbody></table>${asides.map((r) => `<p class="aside">${linkPhones(r.body)}</p>`).join("")}`
      : "";
    const kv = [
      ...rest.map((r) => `<div><h3>${esc(r.item.label)}</h3><p>${linkPhones(r.body)}</p></div>`),
      ...unknownRows(m, copy, "house").map(
        (u) => `<div><h3>${esc(u.label)}</h3><p>${esc(u.text)}</p></div>`,
      ),
    ].join("");
    const tables = tablesFor("house").map(tableHtml).join("");
    parts.push({
      id: "house",
      nav: W.theHouse,
      html: `<section class="part" id="house"><div class="wrap">${partHead(chapter("house")?.head.text ?? house.title, house.intro)}${gallery ? `<div class="gallery body">${gallery}</div>` : ""}<div class="body">${table}${kv ? `<div class="kv"${table ? "" : ' style="margin-top:0"'}>${kv}</div>` : ""}${tables}</div></div></section>`,
    });
  }

  // Good to know: each group is its own topic; loose rows read as one more.
  const know = sectionOf(m, "good-to-know");
  if (know) {
    const rows = rowsOf(m, copy, "good-to-know");
    const knowTables = tablesFor("good-to-know");
    for (const g of groupsOf(rows)) {
      const info: GroupInfo = g.name ? (know.groups?.[g.name] ?? {}) : {};
      const id = g.name ? (info.id ?? anchorOf(g.name)) : "good-to-know";
      const title = g.name
        ? (info.title ?? copy.subheads[`good-to-know|${g.name}`]?.text ?? g.name)
        : (chapter("good-to-know")?.head.text ?? know.title);
      const intro = g.name ? info.intro : know.intro;
      const { steps, rest } = ordered(m, g.name, g.rows);
      const stepsHtml = steps.length
        ? `<ol class="steps"${info.photo ? ' style="margin-top:36px"' : ""}>${steps.map((r, i) => stepLi(i + 1, r.item.label, r.body)).join("")}</ol>`
        : "";
      const tables = knowTables
        .filter(
          (tb) =>
            g.rows.some((r) => r.item.label === tb.title) || (!g.name && !usedTables.has(tb.title)),
        )
        .map((tb) => {
          usedTables.add(tb.title);
          return tableHtml(tb);
        })
        .join("");
      const restHtml = steps.length
        ? rest.map((r) => `<p class="aside">${linkPhones(r.body)}</p>`).join("")
        : info.lines || !g.name
          ? g.name
            ? `<ul class="rules">${rest.map((r) => `<li><span>${linkPhones(r.body)}</span></li>`).join("")}</ul>`
            : `<div class="kv" style="margin-top:0">${rest.map((r) => `<div><h3>${esc(r.item.label)}</h3><p>${linkPhones(r.body)}</p></div>`).join("")}</div>`
          : `<div class="cols">${rest.map((r) => note(r.item.label, r.body)).join("")}</div>`;
      const photo = photoOf(m, info.photo);
      credit(photo);
      let html: string;
      if (photo)
        html = `<section class="part split" id="${id}"><div class="wrap"><div class="split-grid"><figure class="framed tall">${img(photo)}<figcaption>${esc(captionOf(photo, m.look.captions))}</figcaption></figure><div><h2>${esc(title)}</h2>${intro ? `<p class="lede" style="margin-top:22px">${linkPhones(intro)}</p>` : ""}${stepsHtml}${restHtml}${tables}</div></div></div></section>`;
      else if (info.figures?.length) {
        const gauge = `<div class="alt" aria-label="${esc(title)}">${info.figures.map((f, i) => `<div class="alt-row${i === 0 ? " top" : ""}"><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join("")}</div>`;
        html = `<section class="part" id="${id}"><div class="wrap">${partHead(title, undefined, gauge)}<div class="body">${intro ? `<p class="lede alt-lede">${linkPhones(intro)}</p>` : ""}${stepsHtml}${restHtml}${tables}</div></div></section>`;
      } else
        html = `<section class="part" id="${id}"><div class="wrap">${partHead(title, intro)}<div class="body">${stepsHtml}${restHtml}${tables}</div></div></section>`;
      parts.push({ id, nav: g.name || know.title, html: html + interlude(g.name) });
    }
    const unk = unknownRows(m, copy, "good-to-know");
    if (unk.length)
      parts.push({
        id: "good-to-know-open",
        nav: know.title,
        html: `<section class="part" id="good-to-know-open"><div class="wrap"><div class="body kv" style="margin-top:0">${unk.map((u) => `<div><h3>${esc(u.label)}</h3><p>${esc(u.text)}</p></div>`).join("")}</div></div></section>`,
      });
  }

  // House rules.
  const rules = sectionOf(m, "rules");
  if (rules) {
    const items = [
      ...rowsOf(m, copy, "rules").map(
        (r) => `<li><b>${esc(r.item.label)}</b><span>${linkPhones(r.body)}</span></li>`,
      ),
      ...unknownRows(m, copy, "rules").map(
        (u) => `<li><b>${esc(u.label)}</b><span>${esc(u.text)}</span></li>`,
      ),
    ].join("");
    parts.push({
      id: "rules",
      nav: rules.title,
      html: `<section class="part" id="rules"><div class="wrap">${partHead(chapter("rules")?.head.text ?? rules.title, rules.intro)}<div class="body"><ul class="rules">${items}</ul>${tablesFor("rules").map(tableHtml).join("")}</div></div></section>${interlude("rules")}`,
    });
  }

  // Checkout: a checklist this phone remembers.
  const out = sectionOf(m, "checkout");
  if (out) {
    const rows = rowsOf(m, copy, "checkout");
    const total = rows.length;
    const list = rows
      .map(
        (r, i) =>
          `<li><span class="n">${nn(i + 1)}</span><label class="check"><input type="checkbox" data-step="${nn(i + 1)}"><span class="box" aria-hidden="true"></span><div><b>${esc(r.item.label.replace(/\.$/, ""))}</b>${r.body ? `<p>${linkPhones(r.body)}</p>` : ""}</div></label></li>`,
      )
      .join("");
    const after = (out.after?.value ?? [])
      .map((x) => `<p class="aside">${linkPhones(x)}</p>`)
      .join("");
    parts.push({
      id: "checkout",
      nav: W.checkout,
      html: `<section class="part" id="checkout"><div class="wrap">${partHead(chapter("checkout")?.head.text ?? out.title, out.intro)}<div class="body">${
        total
          ? `<div class="progress" aria-live="polite"><span class="msg">0 of ${total} ${W.done}</span><span class="bar" aria-hidden="true"><i></i></span>${phone ? `<a class="btn solid" id="coText" href="${smsHref(phone, m.contact.textBody)}" hidden>${W.text}${esc(who)} ${W.onTheRoad}</a>` : ""}<button type="button" id="coReset">${W.clear}</button></div><ol class="steps checklist">${list}</ol>`
          : ""
      }${after}${tablesFor("checkout").map(tableHtml).join("")}</div></div></section>${interlude("checkout")}`,
    });
  }

  // Around the house: distances, places with photos, the host's picks, errands.
  const area = m.area;
  if (area || m.nearby.some((p) => p.kind !== "er")) {
    const dist = area?.distances?.length
      ? `<div class="distances" aria-label="Distances from the house">${area.distances.map((d) => `<div><b>${esc(d.value)}</b><span>${esc(d.label)}</span></div>`).join("")}</div>`
      : "";
    const places = picks.places
      .map(({ plan: p, photo }) => {
        credit(photo);
        return `<article class="place"><figure>${photo ? img(photo) : ""}</figure><div class="in"><h3>${esc(p.name)}</h3><p>${linkPhones(p.note)}</p><a class="dir" href="${esc(p.mapUrl ?? p.url)}">${W.directions}</a></div></article>`;
      })
      .join("");
    const pickGrid = picks.picks
      .map(({ plan: p, photo, label }) => {
        credit(photo);
        return `<article class="pick"><a class="pick-img" href="${esc(p.mapUrl ?? p.url)}" aria-hidden="true" tabindex="-1">${photo ? img(photo) : ""}</a><div class="in"><span class="kind">${esc(label)}</span><h4>${esc(p.name)}</h4><p>${linkPhones(p.note)}</p>${p.address ? `<p class="addr">${esc(p.address)}</p>` : ""}<a class="dir" href="${esc(p.mapUrl ?? p.url)}">${W.directions}</a></div></article>`;
      })
      .join("");
    const errands = picks.errands
      .map(({ plan: p, label }) => {
        const [miles, time] = (p.drive ?? "").split(/,\s*/);
        return `<li><span class="kind">${esc(label)}</span><div class="er-main"><b>${esc(p.name)}</b>${p.note ? `<span class="er-note">${linkPhones(p.note)}</span>` : ""}${p.address ? `<a class="er-addr" href="${esc(p.url)}">${esc(p.address)}</a>` : ""}</div><span class="er-drive">${esc(miles ?? "")}${time ? `<small>${esc(time)}</small>` : ""}</span><a class="dir" href="${esc(p.mapUrl ?? p.url)}">${W.directions}</a></li>`;
      })
      .join("");
    const allGrocery = picks.errands.every((x) => x.p.kind === "grocery");
    const links =
      area?.link || area?.links?.length
        ? `<div class="picks">${area?.link ? `<div class="acts"><a class="btn" href="${esc(area.link.href)}">${esc(area.link.label)}</a></div>` : ""}${area?.links?.length ? `<div class="acts">${area.links.map((l) => `<a class="dir" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</div>` : ""}</div>`
        : "";
    const title = area?.title ?? chapter("nearby")?.head.text ?? "Nearby";
    parts.push({
      id: "around",
      nav: W.aroundTown,
      html: `<section class="part" id="around"><div class="wrap">${partHead(title, area?.intro)}${dist}${places ? `<div class="body places">${places}</div>` : ""}${pickGrid ? `<div class="picks tiff"><h3 class="picks-h">${host ? `${esc(host)}’s ${W.picks}` : W.ourPicks}</h3><div class="pick-grid">${pickGrid}</div>${area?.picksNote ? `<p class="picks-credit">${esc(area.picksNote)}</p>` : ""}</div>` : ""}${errands ? `<div class="picks errands"><h3 class="picks-h">${allGrocery ? W.errands : W.nearby}</h3>${picks.errands.some((x) => x.plan.drive) ? `<p class="er-lede">${W.driveTimes}</p>` : ""}<ul class="er-list">${errands}</ul></div>` : ""}${links}${tablesFor("nearby").map(tableHtml).join("")}</div></section>${interlude("nearby")}`,
    });
  }

  // Help: the dark band.
  {
    const help = sectionOf(m, "help");
    const rows = rowsOf(m, copy, "help");
    const cols = [
      ...rows.map(
        (r: Row) =>
          `<div><h3>${esc(r.item.label)}</h3><p>${lines(r.body)
            .map((l) => linkPhones(l))
            .join(
              "<br>",
            )}${r.item.link ? `<br><a class="dir" href="${esc(r.item.link.href)}">${esc(r.item.link.label)}</a>` : ""}</p></div>`,
      ),
      ...unknownRows(m, copy, "help").map(
        (u) => `<div><h3>${esc(u.label)}</h3><p>${esc(u.text)}</p></div>`,
      ),
    ];
    if (!cols.length)
      cols.push(
        `<div><h3>${esc(plan.help.emergencies)}</h3><p>${m.contact.emergencyLine ? linkPhones(m.contact.emergencyLine) : `<a href="tel:911">911</a>`}</p></div>`,
      );
    parts.push({
      id: "help",
      nav: plan.help.emergencies,
      html: `<section class="part dark" id="help"><div class="wrap">${partHead(chapter("help")?.head.text ?? help?.title ?? plan.help.head.text, help?.intro ?? plan.help.contact)}<div class="body sos">${cols.join("")}</div></div></section>`,
    });
  }

  const toc = `<nav class="toc" aria-label="${W.sections}"><ol><li><a href="#start">${W.start}</a></li>${parts
    .map((p) => `<li><a href="#${p.id}">${esc(p.nav)}</a></li>`)
    .join("")}</ol></nav>`;

  // Footer: thanks, the way back, the colophon.
  const close = m.closing;
  const footer = `<footer><div class="wrap"><p class="sign"><span class="gold-text">${esc(close?.thanks ?? W.thanks)}</span></p>${
    close?.text ? `<p>${linkLabel(close.text, close.link)}</p>` : ""
  }<p class="credits">${[plan.colophon.checked, ...(close?.credits ? [close.credits] : credits)].map((c) => esc(c.endsWith(".") ? c : `${c}.`)).join(" ")}</p></div></footer>`;

  const js = `(function(){
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var t=document.getElementById(btn.dataset.copy).textContent.trim();
      var lab=btn.querySelector('small')||btn;
      var done=function(){if(lab.dataset.busy)return;lab.dataset.busy=1;var o=lab.textContent;lab.textContent='Copied';btn.classList.add('done');setTimeout(function(){lab.textContent=o;btn.classList.remove('done');delete lab.dataset.busy},1600)};
      if(navigator.clipboard) navigator.clipboard.writeText(t).then(done,done); else done();
    });
  });
  var boxes=[].slice.call(document.querySelectorAll('.checklist input')),prog=document.querySelector('.progress'),KEY=${JSON.stringify(`${m.slug}-checkout`)};
  if(prog){
  function paint(){var n=boxes.filter(function(x){return x.checked}).length;prog.querySelector('.msg').textContent=n===boxes.length?${JSON.stringify(W.allDone)}:n+' of '+boxes.length+' ${W.done}';prog.querySelector('.bar i').style.width=(n/boxes.length*100)+'%';prog.classList.toggle('done',n===boxes.length);var co=document.getElementById('coText');if(co)co.hidden=n!==boxes.length}
  try{var saved=JSON.parse(localStorage.getItem(KEY)||'[]');boxes.forEach(function(x){x.checked=saved.indexOf(x.dataset.step)>-1})}catch(e){}
  boxes.forEach(function(x){x.addEventListener('change',function(){paint();try{localStorage.setItem(KEY,JSON.stringify(boxes.filter(function(y){return y.checked}).map(function(y){return y.dataset.step})))}catch(e){}})});
  document.getElementById('coReset').onclick=function(){boxes.forEach(function(x){x.checked=false});paint();try{localStorage.removeItem(KEY)}catch(e){}};
  paint();
  }
  var links=[].slice.call(document.querySelectorAll('.toc a'));
  var map={}; links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){links.forEach(function(a){a.removeAttribute('aria-current')});
        var a=map[e.target.id]; if(a){a.setAttribute('aria-current','true');var ol=a.closest('ol');ol.scrollTo({left:a.offsetLeft-ol.clientWidth/2+a.offsetWidth/2,behavior:'smooth'})}}
    })},{rootMargin:'-40% 0px -55% 0px'});
    document.querySelectorAll('section.part, #start').forEach(function(s){io.observe(s)});
  }
})();`;

  const pageTitle = o.head.title ?? `${m.name} | Guest Guidebook`;
  const head = [
    headMeta({
      title: pageTitle,
      description: o.head.description ?? m.summary?.value ?? pageTitle,
      canonical: o.head.canonical,
      themeColor: "#141413",
      ogImage: o.head.ogImage,
    }),
    o.fonts?.length ? `<style${n}>${fontFaceCss(o.fonts)}</style>` : FONTS_LINK,
    coverPhoto && wide
      ? `<link rel="preload" as="image" href="${esc(wide.src)}" fetchpriority="high">`
      : "",
    `<style${n}>img[height]{height:auto}${PEAK_CSS}footer p:not(.credits) a{color:inherit}${focus}</style>`,
  ]
    .filter(Boolean)
    .join("\n");

  return `<!doctype html>
<html lang="en" data-surface="document" data-template="peak">
<head>
${head}
</head>
<body>
${hero}
${dock}
${start}
${toc}
<main>
${parts.map((p) => p.html).join("\n")}
</main>
${footer}
<script${n}>${js}</script>
</body>
</html>
`;
}
