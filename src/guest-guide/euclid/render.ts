/**
 * The Euclid look, "The Alley Plate": the first screen is the apartment and an
 * arrival card of large figures; a photograph of the way in carries numbered
 * pins and a drawn route, keyed to the numbered steps, and sits fixed beside
 * them on a wide screen; checkout, help and the quiet reference rows follow.
 * Ported from the Euclid Grand builder (build_d1.py) behind
 * roamnorthstays.com/stay/<unit>. It renders any house from the same model and
 * plan as Alpenglow; a house with no map plate gets its cover photograph there.
 */
import {
  anchorOf,
  esc,
  focusStyle,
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
import { type GroupInfo, isUnknown, type MapPlate, type PhotoV2, type VideoV2 } from "../model";
import { firstSentence, monthYear, newestChecked } from "../plan";
import { fontFaceCss } from "../static";
import { EUCLID_CSS } from "./styles";

/** Every word the look prints that is not the house's own. */
export const EUCLID_WORDS = {
  whereToArrive: "Where to arrive",
  directions: "Directions",
  wifi: "Wi-Fi",
  password: "Password",
  copy: "Copy password",
  parking: "Parking",
  help: "Help",
  text: "Text",
  call: "Call",
  print: "Print",
  step: "Step",
  play: "Play",
  pause: "Pause",
  first: "Message us first",
  emergency: "Emergency",
  checkIn: "Check-in",
  checkout: "Checkout",
  goodToKnow: "Good to know",
  nearby: "Nearby",
  thanks: "Thank you for staying with us.",
} as const;
const W = EUCLID_WORDS;

const FONTS_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@300..700&family=Source+Serif+4:opsz,wght@8..60,300..700&display=swap" rel="stylesheet">';

/** A house with no map plate: the plate sits beside the steps all the same, as a plain photograph. */
const EXTRA_CSS =
  ".plate.plain .frame>img{aspect-ratio:auto;object-fit:cover}.ess .code{font:600 20px/1.3 var(--serif);word-break:break-all}@media (min-width:1024px){.route.noplate .wrap{display:block;max-width:960px}}";

const h = (t: string) => esc(t.replace(/\.$/, ""));

type Pin = MapPlate["pins"][number];

function svgRoute(plate: MapPlate, w: number, hh: number): string {
  const routes = plate.routes ?? [];
  const paths =
    routes.map((r) => `<path class="halo" pathLength="1" d="${esc(r.d)}"/>`).join("") +
    routes.map((r) => `<path class="line ${r.kind}" pathLength="1" d="${esc(r.d)}"/>`).join("");
  return `<svg viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${paths}</svg>`;
}

function videoFig(v: VideoV2, cls: string): string {
  const label = v.alt.split(" at ")[0]?.toLowerCase() ?? v.alt;
  return `<figure class="${cls} vid"><video playsinline preload="none" muted tabindex="-1" aria-label="${esc(v.alt)}" width="${v.width}" height="${v.height}"><source src="${esc(v.src)}" type="${esc(v.type)}"></video><img class="vposter" src="${esc(v.poster)}" alt="" width="${v.width}" height="${v.height}" loading="lazy" decoding="async"><button type="button" class="vplay" data-vplay aria-label="${W.play} ${esc(label)}" data-label="${esc(label)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="i-play" d="M8 5.5v13l10.5-6.5z"/><path class="i-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button></figure>`;
}

const imgFig = (p: PhotoV2, cls = "") =>
  `<figure class="${cls}"><img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async"${focusStyle(p)}></figure>`;

export function renderEuclidHtml(o: LookInput): string {
  const { plan, model: m, brand } = o;
  const copy = plan.copy;
  const n = o.nonce ? ` nonce="${esc(o.nonce)}"` : "";
  const phone = plan.help.phone;
  const a = m.address.value;
  const addressLine = `${a.street}, ${a.city}, ${a.state} ${a.zip}`;
  const telLink = (cls: string) =>
    phone ? `<a class="${cls}" href="${telHref(phone)}">${esc(phone)}</a>` : "";
  // A line that names another part of this page, "(Trash section.)", "(Your apartment)" or
  // "see Checkout", links to that part.
  const parts = new Map<string, string>();
  for (const s of m.sections) {
    const anchor = s.id === "house" ? "apartment" : s.id;
    if (s.title) parts.set(s.title.toLowerCase(), anchor);
    for (const [name, g] of Object.entries(s.groups ?? {}))
      if (name) parts.set((g.title ?? name).toLowerCase(), g.id ?? anchorOf(name));
  }
  const crossRef = (html: string) =>
    html.replace(
      /\(([A-Z][\w ’'\u00a0]*?)([ \u00a0]section)?(\.)?\)|\b(see[ \u00a0])([A-Z][\w ’'\u00a0]*?)(?=[.,;]|$)/g,
      (all, a, sec, dot, see, b) => {
        const name = (a ?? b) as string;
        const id = parts.get(name.replace(/\u00a0/g, " ").toLowerCase());
        if (!id) return all;
        return see
          ? `${see}<a class="tl" href="#${id}">${name}</a>`
          : sec || dot
            ? `<a class="tl" href="#${id}">(${name}${sec ?? ""}${dot ?? ""})</a>`
            : `(<a class="tl" href="#${id}">${name}</a>)`;
      },
    );
  // The last two words of a line stay together, so no line ends on one short word.
  const tie = (t: string) => t.replace(/ (\S{1,16})$/, "\u00a0$1");
  const tl = (t: string) => crossRef(linkPhones(tie(t), "tl"));

  // The plate: the house's map plate, else its cover photograph.
  const mp = m.look.plate;
  const platePhoto = photoOf(m, mp?.src);
  const cover = m.look.cover;
  const coverPhoto = cover.kind === "photo" ? photoOf(m, cover.src) : undefined;
  const wide = cover.kind === "photo" ? (cover.wide ?? cover.portrait) : undefined;
  const plateImg = platePhoto ?? (coverPhoto && wide ? { ...coverPhoto, ...wide } : undefined);
  const walk = m.entry.walk;
  const steps = walk?.steps ?? [];
  const pins: Pin[] = mp && platePhoto ? mp.pins.filter((p) => steps[p.step - 1]) : [];
  const pinned = new Set(pins.map((p) => p.step));
  const titleOf = (step: number) => steps[step - 1]?.title ?? "";

  const pinsHtml = (only?: number[], interactive = true) =>
    plateImg
      ? pins
          .filter((p) => !only || only.includes(p.step))
          .map((p) => {
            const left = ((p.x / plateImg.width) * 100).toFixed(2);
            const top = ((p.y / plateImg.height) * 100).toFixed(2);
            return interactive
              ? `<a class="pin" data-pin="${p.step}" href="#step-${p.step}" style="left:${left}%;top:${top}%"><span class="num" aria-hidden="true">${p.step}</span><span class="sr">${W.step} ${p.step}. ${h(titleOf(p.step))}</span></a>`
              : `<span class="pin on" aria-hidden="true" style="left:${left}%;top:${top}%"><span class="num">${p.step}</span></span>`;
          })
          .join("")
      : "";
  const plate = (eager: boolean) => {
    if (!plateImg) return "";
    const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    const keyRows = [...pins]
      .sort((x, y) => x.step - y.step)
      .map(
        (p) =>
          `<li><a href="#step-${p.step}" data-pin="${p.step}"><span class="d num" aria-hidden="true">${p.step}</span><span><span class="sr">${W.step} ${p.step}. </span>${h(titleOf(p.step))}</span></a></li>`,
      )
      .join("");
    const key = pins.length
      ? `<ol class="key">${keyRows}</ol><p class="printrow"><button type="button" class="btn" data-print>${W.print}</button></p>`
      : "";
    return `<figure class="plate${mp && platePhoto ? "" : " plain"}" data-plate data-sequence><div class="frame"><img src="${esc(plateImg.src)}" alt="${esc(plateImg.alt)}" width="${plateImg.width}" height="${plateImg.height}" ${load} decoding="async">${mp && platePhoto ? svgRoute(mp, plateImg.width, plateImg.height) : ""}${pinsHtml()}</div></figure>${key}`;
  };

  // The first screen: the apartment, its line, the arrival card.
  const inLine = slotLine(m.checkIn, copy);
  const outLine = slotLine(m.checkOut, copy);
  const figs =
    m.glance?.slice(0, 4).map((g) => ({ k: g.label, n: g.value, v: g.line ?? "" })) ??
    [
      inLine ? { k: copy.labels.coverIn?.text ?? W.checkIn, n: inLine, v: "" } : undefined,
      outLine ? { k: copy.labels.coverOut?.text ?? W.checkout, n: outLine, v: "" } : undefined,
    ].filter((x): x is { k: string; n: string; v: string } => Boolean(x));
  const figsHtml = figs
    .map(
      (f) =>
        `<div class="fig"><span class="k">${esc(f.k)}</span><span class="n num${f.n.length > 8 ? " sm" : ""}">${esc(f.n)}</span>${f.v ? `<span class="v">${esc(f.v)}</span>` : ""}</div>`,
    )
    .join("");
  const wifi = wifiView(m, copy);
  const ess: string[] = [];
  const row = (k: string, v: string, acts = "") =>
    ess.push(`<li><span class="k">${esc(k)}</span><span class="v">${v}</span>${acts}</li>`);
  row(
    W.whereToArrive,
    esc(m.arrive?.value ?? addressLine),
    `<div class="acts"><a class="btn" href="${esc(m.arrive?.mapUrl ?? m.address.mapUrl)}">${esc(copy.labels.directions?.text ?? W.directions)}</a></div>`,
  );
  if (wifi.password)
    row(
      W.wifi,
      `${esc(wifi.network ?? "")}<br><span class="code" id="wifiPass">${esc(wifi.password)}</span>`,
      `<div class="acts"><button type="button" class="btn" data-copy="wifiPass">${W.copy}</button></div>`,
    );
  else if (wifi.network || wifi.line) row(W.wifi, esc(wifi.network ?? wifi.line ?? ""));
  row(copy.labels.coverDoor?.text ?? "Getting in", tl(copy.codeDelivery.text));
  const hasParkingFig = m.glance?.some((g) => /parking/i.test(g.label));
  const parking = isUnknown(m.parking)
    ? slotLine(m.parking, copy)
    : (copy.bodies.parking?.text ?? slotLine(m.parking, copy));
  if (parking && !hasParkingFig) row(W.parking, tl(parking));
  row(
    W.help,
    tl(m.contact.firstLine ?? plan.help.contact),
    phone
      ? `<div class="acts"><a class="btn" href="${smsHref(phone, m.contact.textBody)}">${W.text}</a><a class="btn" href="${telHref(phone)}">${W.call}</a></div>`
      : "",
  );
  const emergency = m.contact.emergencyLine ?? "Call 911.";
  const essentials = `<section class="unit" id="essentials" aria-labelledby="t-unit"><h1 id="t-unit">${esc(m.name)}</h1>${m.summary ? `<p class="floor">${esc(m.summary.value)}</p>` : ""}<div class="card">${figsHtml ? `<div class="figs">${figsHtml}</div>` : ""}<ul class="ess">${ess.join("")}</ul><p class="print-only">${W.emergency}. ${esc(emergency)}</p></div></section>`;

  // Arrival: the heading, the line, the plate on a phone, the steps.
  const stepHtml = (i: number) => {
    const s = steps[i];
    if (!s) return "";
    const num = i + 1;
    const photo = photoOf(m, s.photo);
    let media = "";
    if (photo && s.video) media = imgFig(photo, "half") + videoFig(s.video, "half");
    else if (photo) media = imgFig(photo);
    else if (s.video) media = videoFig(s.video, "solo");
    const fix = s.fix ? `<p class="fix">${tl(s.fix)}</p>` : "";
    const br = s.branch
      ? `<p class="branch"><a href="#step-${s.branch.to}">${esc(s.branch.text)}</a></p>`
      : "";
    const link = s.link
      ? `<p class="branch"><a href="${esc(s.link.href)}">${esc(s.link.label)}</a></p>`
      : "";
    return `<li class="step${pinned.has(num) ? " pinned" : ""}" id="step-${num}" data-step="${num}"><h3>${num} <span class="t">${h(s.title)}</span></h3><div class="body">${s.text.map((t) => `<p>${tl(t)}</p>`).join("")}${fix}${br}${link}</div>${media ? `<div class="media">${media}</div>` : ""}</li>`;
  };
  const plainSteps = m.entry.steps.value
    .map((t, i) => {
      const title = firstSentence(t);
      const rest = t.slice(title.length).trim();
      return `<li class="step" id="step-${i + 1}" data-step="${i + 1}"><h3>${i + 1} <span class="t">${h(title)}</span></h3><div class="body">${rest ? `<p>${tl(rest)}</p>` : ""}</div></li>`;
    })
    .join("");
  const fails = copy.ifCodeFails?.steps.length
    ? `<p class="fix">${copy.ifCodeFails.steps.map((t) => tl(t)).join(" ")}</p>`
    : "";
  const arrivalHead =
    walk?.title ?? plan.chapters.find((c) => c.id === "arrival")?.head.text ?? "Arrival";
  const arrivalLede = walk?.intro ?? m.door?.value;
  const arrival = `<section id="arrival" aria-labelledby="t-arr"><h2 id="t-arr">${esc(arrivalHead)}</h2>${arrivalLede ? `<p class="lede">${tl(arrivalLede)}</p>` : ""}
${plate(false)}
<ol class="steps">${walk ? steps.map((_, i) => stepHtml(i)).join("") : plainSteps}</ol>${fails}</section>`;

  // Checkout.
  const outSec = sectionOf(m, "checkout");
  let checkout = "";
  if (outSec) {
    const rows = rowsOf(m, copy, "checkout");
    const lis = rows
      .map((r, i) => {
        const it = r.item;
        let media = "";
        if (it.pin && plateImg && pins.some((p) => p.step === it.pin))
          media = `<div class="media"><figure><div class="miniplate"><img src="${esc(plateImg.src)}" alt="${esc(firstSentence(r.item.label).replace(/\.$/, ""))}" width="${plateImg.width}" height="${plateImg.height}" loading="lazy">${pinsHtml([it.pin], false)}</div></figure></div>`;
        else {
          const ps = [it.photo, ...(it.more ?? [])]
            .map((s) => photoOf(m, s))
            .filter((p): p is PhotoV2 => Boolean(p));
          if (
            it.video &&
            !it.video.ai &&
            it.video.rights !== "unconfirmed" &&
            !it.video.shows?.length
          )
            media = `<div class="media">${videoFig(it.video, "solo")}</div>`;
          else if (ps.length > 1)
            media = `<div class="media">${ps
              .slice(0, 2)
              .map((p) => imgFig(p, "half"))
              .join("")}</div>`;
          else if (ps[0]) media = `<div class="media">${imgFig(ps[0])}</div>`;
        }
        return `<li class="step" id="co-${i + 1}"><h3>${i + 1} <span class="t">${h(it.label)}</span></h3><div class="body">${r.body ? `<p>${tl(r.body)}</p>` : ""}</div>${media}</li>`;
      })
      .join("");
    const after = outSec.after?.value.length
      ? `<div class="after">${outSec.after.value.map((x) => `<p>${tl(x)}</p>`).join("")}</div>`
      : "";
    const note = outSec.note ? `<p class="pass">${tl(outSec.note.value)}</p>` : "";
    checkout = `<section id="checkout" aria-labelledby="t-co"><div class="wrap"><h2 id="t-co">${esc(outSec.title)}</h2>${outSec.intro ? `<p class="lede">${tl(outSec.intro)}</p>` : ""}<ol class="co">${lis}</ol>${after}${note}</div></section>`;
  }

  // Help: the back of the card.
  const helpSec = sectionOf(m, "help");
  const helpCols = [
    `<div><h3>${W.emergency}</h3><p>${esc(tie(emergency))}</p></div>`,
    ...rowsOf(m, copy, "help").map(
      (r) =>
        `<div><p class="hh">${esc(r.item.label)}</p><ol>${lines(r.body)
          .map((l) => `<li>${tl(l)}</li>`)
          .join(
            "",
          )}</ol>${r.item.link ? `<p class="branch"><a href="${esc(r.item.link.href)}">${esc(r.item.link.label)}</a></p>` : ""}</div>`,
    ),
    ...unknownRows(m, copy, "help").map(
      (u) => `<div><p class="hh">${esc(u.label)}</p><p>${esc(u.text)}</p></div>`,
    ),
  ];
  const help = `<section id="help" aria-labelledby="t-help"><div class="wrap"><h2 id="t-help">${esc(helpSec?.title ?? W.help)}</h2><div class="first"><p class="sub" style="margin-top:18px">${W.first}</p><p>${esc(tie(plan.help.contact))}</p>${phone ? `<p class="callnum num">${telLink("")}</p><div class="acts"><a class="btn" href="${smsHref(phone, m.contact.textBody)}">${W.text}</a><a class="btn fill" href="${telHref(phone)}">${W.call}</a></div>` : ""}</div><div class="hgrid">${helpCols.join("")}</div></div></section>`;

  // Reference: quiet rows.
  const info = (sec: ReturnType<typeof sectionOf>, name: string): GroupInfo =>
    sec?.groups?.[name] ?? {};
  const li = (r: Row, plain: boolean) =>
    plain ? `<li>${tl(r.body)}</li>` : `<li><b>${esc(r.item.label)}</b>${tl(r.body)}</li>`;
  const ref: string[] = [];
  const houseSec = sectionOf(m, "house");
  if (houseSec) {
    const lists = groupsOf(rowsOf(m, copy, "house"))
      .map(
        (g, i) =>
          `<ol class="lines"${i ? ' style="margin-top:22px"' : ""}>${g.rows.map((r) => (info(houseSec, g.name).lines ? `<li>${tl(r.body)}</li>` : `<li><b>${esc(r.item.label)}${r.item.bed ? `, ${esc(r.item.bed)}` : ""}.</b> ${tl(r.body)}</li>`)).join("")}</ol>`,
      )
      .join("");
    const unk = unknownRows(m, copy, "house")
      .map((u) => `<li><b>${esc(u.label)}.</b> ${esc(u.text)}</li>`)
      .join("");
    const plates = plan.chapters.find((c) => c.id === "house")?.plate;
    const houseSrcs = plates
      ? (Array.isArray(plates) ? plates : [plates]).map((p) => p.src)
      : (m.look.gallery ?? []).slice(0, 2);
    const photos = houseSrcs
      .map((s) => photoOf(m, s))
      .filter((p): p is PhotoV2 => Boolean(p))
      .slice(0, 2)
      .map(
        (p) =>
          `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">`,
      )
      .join("");
    ref.push(
      `<section class="ref" id="apartment" aria-labelledby="t-apt"><div class="wrap"><h2 id="t-apt">${esc(houseSec.title)}</h2><div class="apt"><div>${lists}${unk ? `<ul class="lines">${unk}</ul>` : ""}</div>${photos ? `<div class="ph">${photos}</div>` : ""}</div></div></section>`,
    );
  }
  const know = sectionOf(m, "good-to-know");
  if (know) {
    const groups = groupsOf(rowsOf(m, copy, "good-to-know"));
    const compact = groups.filter((g) => g.name && info(know, g.name).compact);
    if (compact.length)
      ref.push(
        `<section class="ref" aria-label="${esc(compact.map((g) => info(know, g.name).title ?? g.name).join(", "))}"><div class="wrap ledger">${compact
          .map(
            (g) =>
              `<div id="${info(know, g.name).id ?? anchorOf(g.name)}"><h3>${esc(info(know, g.name).title ?? g.name)}</h3>${g.rows.map((r) => `<p>${info(know, g.name).lines ? tl(r.body) : `<b>${esc(r.item.label)}.</b> ${tl(r.body)}`}</p>`).join("")}</div>`,
          )
          .join("")}</div></section>`,
      );
    for (const g of groups.filter((x) => !compact.includes(x))) {
      const gi = info(know, g.name);
      const id = g.name ? (gi.id ?? anchorOf(g.name)) : "good-to-know";
      const title = g.name ? (gi.title ?? g.name) : know.title;
      const tables = g.rows.map((r) => m.tables.find((t) => t.title === r.item.label));
      let body: string;
      if (tables.some(Boolean))
        body = `<div class="ledger">${g.rows
          .map((r, i) => {
            const tb = tables[i];
            const tiers = tb?.rows
              .map(
                (x) =>
                  `<dt class="num">${esc(x.item)}</dt><dd>${esc(x.price)}${x.note ? ` ${esc(x.note)}` : ""}</dd>`,
              )
              .join("");
            return `<div><p class="sub" style="margin-top:0">${esc(r.item.label)}</p><p>${tl(r.body)}</p>${tiers ? `<dl class="tiers">${tiers}</dl>` : ""}${tb?.terms ? `<p style="margin-top:12px">${tl(tb.terms)}</p>` : ""}</div>`;
          })
          .join("")}</div>`;
      else
        body = `<ul class="rows" style="margin-top:18px">${g.rows
          .map((r) => {
            const p = photoOf(m, r.item.photo);
            return gi.lines
              ? `<li>${tl(r.body)}</li>`
              : `<li><b>${h(r.item.label)}</b>${tl(r.body)}${r.item.link ? ` <a class="tl" href="${esc(r.item.link.href)}">${esc(r.item.link.label)}</a>` : ""}${p ? `<img src="${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}" loading="lazy">` : ""}</li>`;
          })
          .join("")}</ul>`;
      const intro = g.name ? gi.intro : know.intro;
      const photo = photoOf(m, gi.photo);
      ref.push(
        photo
          ? `<section class="ref" id="${id}" aria-labelledby="t-${id}"><div class="wrap"><div class="apt"><div><h2 id="t-${id}">${esc(title)}</h2>${intro ? `<p class="lede">${tl(intro)}</p>` : ""}${body}</div><img class="roof" src="${esc(photo.src)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy"></div></div></section>`
          : `<section class="ref" id="${id}" aria-labelledby="t-${id}"><div class="wrap"><h2 id="t-${id}">${esc(title)}</h2>${intro ? `<p class="lede">${tl(intro)}</p>` : ""}${body}</div></section>`,
      );
    }
    const unk = unknownRows(m, copy, "good-to-know");
    if (unk.length)
      ref.push(
        `<section class="ref" id="good-to-know-open"><div class="wrap"><ul class="rows">${unk.map((u) => `<li><b>${esc(u.label)}</b>${esc(u.text)}</li>`).join("")}</ul></div></section>`,
      );
  }
  const first = sectionOf(m, "first-hour");
  if (first)
    ref.push(
      `<section class="ref" id="first-hour" aria-labelledby="t-first"><div class="wrap"><h2 id="t-first">${esc(first.title)}</h2><ul class="rows" style="margin-top:18px">${[
        ...rowsOf(m, copy, "first-hour").map((r) =>
          li(r, Boolean(info(first, r.item.group ?? "").lines)),
        ),
        ...unknownRows(m, copy, "first-hour").map(
          (u) => `<li><b>${esc(u.label)}</b>${esc(u.text)}</li>`,
        ),
      ].join("")}</ul></div></section>`,
    );
  const rules = sectionOf(m, "rules");
  if (rules)
    ref.push(
      `<section class="ref" id="rules" aria-labelledby="t-rules"><div class="wrap"><h2 id="t-rules">${esc(rules.title)}</h2>${rules.intro ? `<p class="lede">${tl(rules.intro)}</p>` : ""}<ol class="lines" style="margin-top:18px">${[
        ...rowsOf(m, copy, "rules").map((r) =>
          info(rules, r.item.group ?? "").lines
            ? `<li>${tl(r.body)}</li>`
            : `<li><b>${esc(r.item.label)}.</b> ${tl(r.body)}</li>`,
        ),
        ...unknownRows(m, copy, "rules").map(
          (u) => `<li><b>${esc(u.label)}.</b> ${esc(u.text)}</li>`,
        ),
      ].join("")}</ol></div></section>`,
    );
  const area = m.area;
  const picks = m.nearby.filter((p) => p.kind !== "er");
  if (area || picks.length) {
    const pickRows = picks
      .map((p) => {
        const parts = /^(.*?),\s*(\d.*)$/.exec(p.name);
        return `<li><b>${esc(parts?.[1] ?? p.name)}</b>${p.note ? tl(p.note) : ""}${parts?.[2] ? ` ${esc(parts[2])}.` : ""}${p.distance ? ` ${esc(p.distance)}.` : ""} <a class="tl" href="${esc(p.mapUrl ?? p.url)}">${W.directions}</a></li>`;
      })
      .join("");
    ref.push(
      `<section class="ref" id="things-to-do" aria-labelledby="t-th"><div class="wrap"><h2 id="t-th">${esc(area?.title ?? W.nearby)}</h2>${area?.intro ? `<p class="lede">${tl(area.intro)}</p>` : ""}${area?.link ? `<p style="margin-top:18px"><a class="btn" href="${esc(area.link.href)}">${esc(area.link.label)}</a></p>` : ""}${area?.links?.length ? `<div class="links">${area.links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</div>` : ""}${pickRows ? `<ul class="rows" style="margin-top:18px">${pickRows}</ul>` : ""}</div></section>`,
    );
  }

  const checked = `${copy.labels.checked?.text ?? "Checked"} ${monthYear(newestChecked(m))}.`;
  const footer = `<footer class="foot"><div class="wrap"><p>${esc(m.closing?.thanks ?? W.thanks)}</p><p>${esc(checked)}${m.closing?.text ? ` ${esc(m.closing.text)}` : ""}</p></div></footer>`;

  // Which pin each step lights: a pin's own step and the steps it covers.
  const pinMap: Record<number, number> = {};
  for (const p of pins) {
    pinMap[p.step] = p.step;
    for (const c of p.covers ?? []) pinMap[c] = p.step;
  }
  const js = `(function(){
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print()})});
 document.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.getAttribute('data-copy')).textContent.trim();var o=b.textContent;var d=function(){b.textContent='Copied';setTimeout(function(){b.textContent=o},1600)};if(navigator.clipboard)navigator.clipboard.writeText(t).then(d,d);else d()})});
 document.querySelectorAll('[data-vplay]').forEach(function(b){
  var f=b.parentNode, v=f.querySelector('video'), l=b.getAttribute('data-label');
  function sync(){var on=!v.paused&&!v.ended; f.classList.toggle('playing',on); if(on)f.classList.add('started'); b.setAttribute('aria-label',(on?'${W.pause} ':'${W.play} ')+l);}
  function go(){if(v.paused||v.ended){var p=v.play(); if(p&&p.catch)p.catch(function(){});} else v.pause();}
  b.addEventListener('click',go); v.addEventListener('click',go);
  ['play','pause','ended'].forEach(function(ev){v.addEventListener(ev,sync)});
 });
 var plates=[].slice.call(document.querySelectorAll('[data-plate]'));
 if('IntersectionObserver' in window && !reduce.matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('drawn');io.unobserve(en.target)}})},{threshold:.4});
  plates.forEach(function(p){io.observe(p)});
 } else plates.forEach(function(p){p.classList.add('drawn')});
 window.addEventListener('beforeprint',function(){plates.forEach(function(p){p.classList.add('drawn')})});
 var MAP=${JSON.stringify(pinMap)};
 var cur=null;
 function mark(n){var p=MAP[n]||null; if(p===cur)return; cur=p;
  document.querySelectorAll('[data-pin]').forEach(function(el){el.classList.toggle('on',+el.getAttribute('data-pin')===p)});}
 if('IntersectionObserver' in window){
  var vis={};
  var so=new IntersectionObserver(function(es){
   es.forEach(function(en){vis[en.target.getAttribute('data-step')]=en.isIntersecting});
   var on=Object.keys(vis).filter(function(k){return vis[k]}).map(Number).sort(function(a,b){return a-b});
   mark(on.length?on[0]:null);
  },{rootMargin:'-35% 0px -55% 0px'});
  document.querySelectorAll('#arrival [data-step]').forEach(function(s){so.observe(s)});
 }
})();`;

  const bar = `<header class="bar"><div class="wrap">${brand.mark ? `<img src="${esc(brand.mark.src)}" alt="" width="${brand.mark.width}" height="${brand.mark.height}">` : ""}<b>${esc(brand.name)}</b>${telLink("tel")}</div></header>`;
  const pageTitle = o.head.title ?? `${m.name} guest guide · ${brand.name}`;
  const head = [
    headMeta({
      title: pageTitle,
      description: o.head.description ?? m.summary?.value ?? pageTitle,
      canonical: o.head.canonical,
      themeColor: "#F3EEE7",
      ogImage: o.head.ogImage,
    }),
    o.fonts?.length ? `<style${n}>${fontFaceCss(o.fonts)}</style>` : FONTS_LINK,
    `<script${n}>document.documentElement.classList.add('js')</script>`,
    `<style${n}>${EUCLID_CSS}${EXTRA_CSS}</style>`,
  ].join("\n");

  return `<!doctype html>
<html lang="en" data-template="euclid">
<head>
${head}
</head>
<body data-surface="document">
${bar}
<main>
<div class="route${plateImg ? "" : " noplate"}"><div class="wrap">
${plateImg ? `<div class="rail">${plate(true)}</div>` : ""}
${essentials}
${arrival}
</div></div>
${checkout}
${help}
${ref.join("\n")}
</main>
${footer}
<script${n}>${js}</script>
</body>
</html>
`;
}
