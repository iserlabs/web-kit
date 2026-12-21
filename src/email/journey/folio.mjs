// The Folio look for the guest emails after a direct booking, the one Jake approved on 2026-12-21
// ("1 Folio"), and for Roam North Stays and Owner Hosted Homes the same day. Table-based, inline
// styles right at 390px, light only, one full-width button with an Outlook twin, a plain-text part
// that carries every fact. A brand pack changes only the mark, type, colors and contact lines.
// journey.test.ts locks every approved render by hash: a change to the look fails it on purpose.
import { compose } from "./content.mjs";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
function rich(s, color, extra = "") {
  const out = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (const m of String(s).matchAll(re)) {
    out.push(esc(s.slice(last, m.index)));
    const nowrap = m[2].startsWith("tel:") ? "white-space:nowrap;" : "";
    out.push(
      `<a href="${esc(m[2])}" style="color:${color};text-decoration:underline;text-underline-offset:2px;${nowrap}${extra}">${esc(m[1])}</a>`,
    );
    last = m.index + m[0].length;
  }
  out.push(esc(String(s).slice(last)));
  return out.join("");
}
const plain = (s) =>
  String(s ?? "").replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) =>
    u.startsWith("tel:") || u.includes("google.com/maps") || u.replace(/^https?:\/\//, "") === t
      ? t
      : `${t} (${u})`,
  );
function tokens(b) {
  const c = b.colors;
  return {
    look: "folio",
    ground: c.ground,
    paper: c.paper,
    ink: c.ink,
    muted: c.muted,
    rule: c.rule,
    deep: c.deep,
    accent: c.accent,
    hair: c.brass,
    btnBg: c.button ?? c.deep,
    btnFg: c.onDeep ?? "#fbf8f1",
    radius: 3,
    head: b.serif,
    body: b.serif,
    ui: b.sans,
    link: c.accent,
    positive: c.positive,
    warn: c.warn,
  };
}
const tone = (T, t) => (t === "positive" ? T.positive : t === "warn" ? T.warn : T.muted);
const row = (html, pad = "0 24px") =>
  `<tr><td class="pad" style="padding:${pad};">${html}</td></tr>`;
const gap = (h) =>
  `<tr><td style="height:${h}px;line-height:${h}px;font-size:1px;">&nbsp;</td></tr>`;
function button(T, href, label2) {
  const arc = Math.round((T.radius / 52) * 100);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td align="center" bgcolor="${T.btnBg}" style="background:${T.btnBg};border-radius:${T.radius}px;">
<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(href)}" style="height:52px;v-text-anchor:middle;width:552px;" arcsize="${arc}%" stroke="f" fillcolor="${T.btnBg}"><w:anchorlock/><center style="color:${T.btnFg};font-family:Arial,sans-serif;font-size:17px;font-weight:bold;">${esc(label2)}</center></v:roundrect><![endif]-->
<!--[if !mso]><!--><a href="${esc(href)}" style="display:block;padding:15px 20px;font-family:${T.ui};font-size:17px;line-height:22px;font-weight:600;color:${T.btnFg};text-decoration:none;border-radius:${T.radius}px;text-align:center;">${esc(label2)}</a><!--<![endif]-->
</td></tr></table>`;
}
const label = (T, s, color) =>
    `<p style="margin:0 0 6px;font-family:${T.ui};font-size:12px;line-height:16px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${color ?? T.muted};">${esc(s)}</p>`,
  para = (T, s, o = {}) =>
    `<p style="margin:${o.m ?? "0 0 14px"};font-family:${o.f ?? T.body};font-size:${o.s ?? 17}px;line-height:${o.lh ?? Math.round((o.s ?? 17) * 1.55)}px;color:${o.c ?? T.ink};${o.x ?? ""}">${rich(s, T.link)}</p>`,
  dot = (color, size = 8) =>
    `<span style="display:inline-block;width:${size}px;height:${size}px;border-radius:${size / 2}px;background:${color};vertical-align:middle;margin:-2px 8px 0 0;"></span>`;
function sectionHead(T, s) {
  return label(T, s);
}
function header(T, m) {
  const b = m.brand;
  if (b.lockup) {
    const small = b.lockup.size === "small",
      mh = small ? 30 : 40,
      mw = Math.round((b.lockup.mark.w / b.lockup.mark.h) * mh),
      name = small
        ? `<p style="margin:10px 0 0;font-family:${T.ui};font-size:13px;line-height:18px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:${T.muted};text-align:center;">${esc(b.lockup.text)}</p>`
        : `<p style="margin:10px 0 0;font-family:${T.head};font-size:22px;line-height:28px;font-weight:500;letter-spacing:0.01em;color:${T.deep};text-align:center;">${esc(b.lockup.text)}</p>`;
    return `<tr><td align="center" style="padding:30px 24px 22px;"><a href="${b.site}" style="text-decoration:none;color:${T.deep};"><img src="${b.lockup.mark.src}" width="${mw}" height="${mh}" alt="" style="display:block;margin:0 auto;width:${mw}px;height:${mh}px;border:0;">${name}</a></td></tr>`;
  }
  return `<tr><td align="center" style="padding:30px 24px 22px;"><img src="${b.logo.src}" width="164" alt="${esc(b.logo.alt)}" style="display:block;width:164px;max-width:164px;height:auto;border:0;"></td></tr>`;
}
function status(T, m) {
  const col = tone(T, m.status.tone);
  return row(
    `<p style="margin:0 0 14px;font-family:${T.ui};font-size:13px;line-height:18px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:${col};">${dot(col)}${esc(m.status.label)}</p>`,
  );
}
function headline(T, m) {
  const long = m.headline.length > 42;
  return row(
    `<h1 class="${long ? "" : "hl"}" style="margin:0 0 20px;font-family:${T.head};font-size:${long ? 26 : 34}px;line-height:${long ? 33 : 40}px;font-weight:500;letter-spacing:-0.01em;color:${T.deep};">${esc(m.headline)}</h1>`,
  );
}
function dates(T, m) {
  const d = m.dates;
  const cell = (
    x,
    left,
  ) => `<td width="50%" valign="top" style="padding:18px 0 18px ${left ? 20 : 0}px;${left ? `border-left:1px solid ${T.rule};` : ""}">
${label(T, x.label)}<p style="margin:0;font-family:${T.body};font-size:16px;line-height:22px;font-style:italic;color:${T.muted};">${esc(x.weekday)}</p>
<p style="margin:2px 0 4px;font-family:${T.head};font-size:34px;line-height:40px;font-weight:500;color:${T.deep};">${esc(x.mon)} ${esc(x.day)}</p>
<p style="margin:0;font-family:${T.ui};font-size:15px;line-height:20px;color:${T.ink};">${esc(x.time)}</p></td>`;
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${T.rule};border-bottom:1px solid ${T.rule};"><tr>${cell(d.in, !1)}${cell(d.out, !0)}</tr></table>
<p style="margin:14px 0 6px;font-family:${T.body};font-size:17px;line-height:26px;color:${T.ink};">${esc(d.nights)} in ${rich(m.place, T.link)}</p>`);
}
function divider(T) {
  return `${gap(26)}<tr><td align="center"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="width:44px;border-top:1px solid ${T.hair};font-size:0;line-height:0;">&nbsp;</td><td style="padding:0 8px;"><span style="display:block;width:6px;height:6px;border-radius:3px;background:${T.hair};"></span></td><td style="width:44px;border-top:1px solid ${T.hair};font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>${gap(26)}`;
}
function action(T, m) {
  const a = m.action;
  return a.heading
    ? row(
        `<h2 style="margin:0 0 10px;font-family:${T.head};font-size:22px;line-height:29px;font-weight:500;color:${T.deep};">${esc(a.heading)}</h2>${para(T, a.body, { m: "0 0 20px" })}${button(T, a.href, a.label)}`,
      )
    : row(button(T, a.href, a.label)) + gap(8);
}
function timeline(T, heading, steps) {
  const rows = steps
    .map(
      (s, i) =>
        `<tr><td valign="top" style="width:34px;padding:0 0 16px;font-family:${T.head};font-size:22px;line-height:26px;color:${T.accent};">${i + 1}</td><td valign="top" style="padding:2px 0 16px;">${label(T, s.when)}${para(T, s.text, { m: "0" })}</td></tr>`,
    )
    .join("");
  return row(
    `${sectionHead(T, heading)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">${rows}</table>`,
  );
}
function facts(T, heading, items) {
  if (!items.length) return "";
  const rows = items
    .map(
      (f, i) =>
        `<tr><td style="padding:14px 0;${i ? `border-top:1px solid ${T.rule};` : ""}">${label(T, f.label)}${para(T, f.value, { m: "0", s: f.big ? 22 : 17, c: f.big ? T.deep : T.ink })}</td></tr>`,
    )
    .join("");
  return row(
    `${heading ? sectionHead(T, heading) : ""}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`,
  );
}
function receipt(T, r) {
  const f = T.ui,
    rows = r.rows
      .map(
        ([a, b]) =>
          `<tr><td style="padding:7px 0;font-family:${f};font-size:15px;line-height:22px;color:${T.muted};">${esc(a)}</td><td align="right" style="padding:7px 0;font-family:${f};font-size:15px;line-height:22px;color:${T.ink};font-variant-numeric:tabular-nums;white-space:nowrap;">${esc(b)}</td></tr>`,
      )
      .join(""),
    totalFont = T.head;
  return row(`${sectionHead(T, r.heading)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">${rows}
<tr><td style="padding:12px 0 0;border-top:1px solid ${T.deep};font-family:${totalFont};font-size:19px;line-height:26px;font-weight:500;color:${T.deep};">${esc(r.total[0])}</td><td align="right" style="padding:12px 0 0;border-top:1px solid ${T.deep};font-family:${totalFont};font-size:19px;line-height:26px;font-weight:500;color:${T.deep};font-variant-numeric:tabular-nums;">${esc(r.total[1])}</td></tr>
<tr><td colspan="2" style="padding:4px 0 0;font-family:${T.ui};font-size:13px;line-height:18px;color:${T.muted};">${esc(r.note)}</td></tr></table>`);
}
function links(T, items) {
  return row(
    items
      .map(
        (l) =>
          `<p style="margin:0 0 4px;font-family:${T.ui};font-size:16px;line-height:22px;"><a href="${esc(l.href)}" style="display:inline-block;padding:8px 0;color:${T.link};text-decoration:underline;text-underline-offset:2px;font-weight:600;">${esc(l.label)}</a></p>`,
      )
      .join(""),
  );
}
function arrival(T, heading, steps) {
  const rows = steps
    .map(
      (s, i) =>
        `<tr><td valign="top" style="width:44px;padding:0 0 18px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" style="width:28px;height:28px;border:1px solid ${T.hair};border-radius:14px;font-family:${T.head};font-size:15px;line-height:15px;color:${T.accent};">${i + 1}</td></tr></table></td><td valign="top" style="padding:2px 0 18px;">${s.title ? `<p style="margin:0 0 4px;font-family:${T.head};font-size:19px;line-height:25px;font-weight:500;color:${T.deep};">${esc(s.title)}</p>` : ""}${para(T, s.text, { s: 16, m: "0" })}</td></tr>`,
    )
    .join("");
  return row(
    `${sectionHead(T, heading)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;">${rows}</table>`,
  );
}
function regStatus(T, r) {
  const col = tone(T, r.tone);
  return row(
    `<p style="margin:0;font-family:${T.ui};font-size:16px;line-height:24px;color:${T.ink};">${dot(col)}<strong style="color:${col};font-weight:600;">${esc(r.label)}.</strong> ${esc(r.text)}</p>`,
  );
}
function notes(T, list) {
  return row(list.map((n) => para(T, n, { s: 16 })).join(""));
}
function aside(T, s) {
  return s
    ? row(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-left:2px solid ${T.hair};padding:2px 0 2px 16px;">${para(T, s, { m: "0", c: T.muted, x: "font-style:italic;" })}</td></tr></table>`,
      )
    : "";
}
function deadline(T, d) {
  return row(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${T.rule};border-bottom:1px solid ${T.rule};"><tr><td style="padding:18px 0;">${label(T, d.label)}<p style="margin:0;font-family:${T.head};font-size:46px;line-height:52px;font-weight:500;color:${T.deep};">${esc(d.time)}</p><p style="margin:2px 0 0;font-family:${T.ui};font-size:15px;line-height:20px;color:${T.ink};">${esc(d.day)}</p></td></tr></table>${para(T, d.sub, { s: 16, c: T.muted, m: "14px 0 0" })}`,
  );
}
function asks(T, heading, list) {
  const num = (i) =>
      `<td valign="top" style="width:30px;padding:0 0 10px;font-family:${T.head};font-size:18px;line-height:26px;color:${T.accent};">${i + 1}</td>`,
    rows = list
      .map(
        (a, i) =>
          `<tr>${num(i)}<td valign="top" style="padding:0 0 10px;font-family:${T.body};font-size:17px;line-height:26px;color:${T.ink};">${esc(a)}</td></tr>`,
      )
      .join("");
  return row(
    `${sectionHead(T, heading)}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;">${rows}</table>`,
  );
}
function codesBlock(T, codes, note) {
  const rows = codes
    .map(
      (c, i) =>
        `<tr><td style="padding:16px 20px;${i ? `border-top:1px solid ${T.rule};` : ""}">${label(T, c.label)}<p style="margin:0;font-family:${T.head};font-size:40px;line-height:46px;font-weight:500;letter-spacing:0.22em;color:${T.deep};font-variant-numeric:tabular-nums;">${esc(c.code)}</p></td></tr>`,
    )
    .join("");
  return row(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${T.deep};">${rows}</table>${para(T, note, { s: 16, m: "14px 0 0" })}`,
  );
}
function rating(T, r) {
  const box = (n, url) =>
      `<td align="center" style="border:1px solid ${T.rule};background:${T.paper};"><a href="${esc(url)}" style="display:block;padding:14px 0;font-family:${T.head};font-size:24px;line-height:28px;color:${T.deep};text-decoration:none;">${n}</a></td>`,
    cells = r.urls
      .map((u, i) => `${i ? '<td style="width:8px;font-size:0;">&nbsp;</td>' : ""}${box(i + 1, u)}`)
      .join("");
  return row(`${para(T, r.ask, { f: T.ui, s: 15, c: T.muted, m: "0 0 10px" })}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;table-layout:fixed;"><tr>${cells}</tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td style="font-family:${T.ui};font-size:12px;line-height:16px;color:${T.muted};">1 ${esc(r.low)}</td><td align="right" style="font-family:${T.ui};font-size:12px;line-height:16px;color:${T.muted};">5 ${esc(r.high)}</td></tr></table>`);
}
function footerRows(T, m) {
  const f = m.footer,
    center = !0,
    p = (s, o = {}) =>
      `<p style="margin:0 0 6px;font-family:${T.ui};font-size:${o.s ?? 14}px;line-height:${o.lh ?? 20}px;color:${o.c ?? T.muted};${center ? "text-align:center;" : ""}">${rich(s, T.muted)}</p>`;
  return `<tr><td class="pad" style="padding:24px 24px 36px;">${p(f.help, { s: 15, lh: 22, c: T.ink })}${p(f.address ? `${f.name}, ${f.address}` : f.name)}${p(`${f.site}. ${f.confirmation}`).replace(esc(f.confirmation), `<span style="white-space:nowrap;">${esc(f.confirmation)}</span>`)}</td></tr>`;
}
function card(T, rowsHtml) {
  const border = `border:1px solid ${T.rule};`;
  return `<tr><td style="padding:0 0px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${T.paper}" style="background:${T.paper};${border}border-collapse:separate;overflow:hidden;">${rowsHtml}</table></td></tr>`;
}
function bodyRows(T, m) {
  const k = m.kind;
  const r = [gap(32), status(T, m), headline(T, m)];
  if (m.hostLine) r.push(row(para(T, m.hostLine, { f: T.ui, s: 16, c: T.muted, m: "0 0 22px" })));
  if (k === "booked") {
    r.push(
      dates(T, m),
      gap(22),
      action(T, m),
      divider(T),
      timeline(T, m.timelineHeading, m.timeline),
      divider(T),
      facts(T, m.factsHeading, m.facts),
      divider(T),
      receipt(T, m.receipt),
      gap(18),
      links(T, m.links),
    );
  } else if (k === "before") {
    r.push(row(para(T, m.lead, { m: "0 0 22px" })), arrival(T, m.arrivalHeading, m.arrival));
    r.push(
      regStatus(T, m.regStatus),
      gap(16),
      notes(T, m.notes),
      aside(T, m.aside),
      gap(22),
      action(T, m),
    );
    if (m.guideLink) r.push(gap(4), links(T, [m.guideLink]));
  } else if (k === "nudge") {
    r.push(
      deadline(T, m.deadline),
      gap(22),
      action(T, m),
      gap(26),
      asks(T, m.asksHeading, m.asks),
      gap(6),
    );
    r.push(row(para(T, m.help, { f: T.ui, s: 15, c: T.muted, m: "0" })));
  } else if (k === "codes") {
    if (m.keyLink) r.push(links(T, [m.keyLink]), gap(6));
    r.push(
      codesBlock(T, m.codes, m.codesNote),
      divider(T),
      arrival(T, m.arrivalHeading, m.arrival),
      gap(8),
    );
    const items = [
      m.wifi && { label: "Wi-Fi network", value: m.wifi.network, big: true },
      m.wifi && { label: "Wi-Fi password", value: m.wifi.password, big: true },
      { label: "If a code won't work", value: m.trouble },
      { label: "Checkout", value: m.checkout },
      m.rules && { label: "House rules", value: m.rules },
    ].filter(Boolean);
    r.push(facts(T, null, items), gap(18), action(T, m));
  } else if (k === "after") {
    r.push(rating(T, m.rating), gap(26), notes(T, m.notes));
  }
  r.push(gap(34));
  return r.join("\n");
}
function doc(T, m, inner) {
  const b = m.brand,
    pre = `${esc(m.preheader)}${"&#8199;&#65279;&#847; ".repeat(40)}`;
  return `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${esc(m.subject)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<link href="${b.fontsHref}" rel="stylesheet">
<style>
:root{color-scheme:light only;supported-color-schemes:light only}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important;font-size:inherit!important;font-family:inherit!important;font-weight:inherit!important;line-height:inherit!important}
@media (min-width:620px){.pad{padding-left:44px!important;padding-right:44px!important}.hl{font-size:42px!important;line-height:48px!important}}
</style>
</head>
<body style="margin:0;padding:0;background:${T.ground};-webkit-text-size-adjust:100%;" bgcolor="${T.ground}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${T.ground}" style="background:${T.ground};"><tr><td align="center" style="padding:0px 0 0;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
${inner}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;
}
function textPart(m) {
  const L = [];
  const add = (...xs) => {
    for (const x of xs) if (x !== undefined && x !== null && x !== false) L.push(plain(x));
  };
  const steps = (list, fmt) => {
    list.forEach((s, i) => {
      add(fmt(s, i));
    });
  };
  add(m.status.label.toUpperCase(), "", m.headline, m.hostLine, "");
  if (m.kind === "booked") {
    const d = m.dates;
    add(`${d.in.label}: ${d.in.weekday}, ${d.in.monDay}, ${d.in.time}`);
    add(
      `${d.out.label}: ${d.out.weekday}, ${d.out.monDay}, ${d.out.time}`,
      `${d.nights} in ${m.place}`,
      "",
    );
    add(
      m.action.heading,
      m.action.body,
      `${m.action.label}: ${m.action.href}`,
      "",
      m.timelineHeading,
    );
    steps(m.timeline, (s, i) => `${i + 1}) ${s.when}: ${s.text}`);
    add("", m.factsHeading);
    steps(m.facts, (f) => `${f.label}: ${f.value}`);
    add("", m.receipt.heading);
    steps(m.receipt.rows, ([a, b]) => `${a}: ${b}`);
    add(`${m.receipt.total[0]}: ${m.receipt.total[1]}. ${m.receipt.note}`, "");
    steps(m.links, (l) => `${l.label}: ${l.href}`);
  } else if (m.kind === "before") {
    add(m.lead, "", m.arrivalHeading);
    steps(m.arrival, (s, i) => `${i + 1}) ${s.title ? `${s.title}. ` : ""}${s.text}`);
    add(
      "",
      `${m.regStatus.label}. ${m.regStatus.text}`,
      ...m.notes,
      m.aside,
      "",
      `${m.action.label}: ${m.action.href}`,
    );
    if (m.guideLink) add(`${m.guideLink.label}: ${m.guideLink.href}`);
  } else if (m.kind === "nudge") {
    add(`${m.deadline.label}: ${m.deadline.time}, ${m.deadline.day}.`, m.deadline.sub, "");
    add(`${m.action.label}: ${m.action.href}`, "", `${m.asksHeading}:`);
    steps(m.asks, (a, i) => `${i + 1}) ${a}`);
    add("", m.help);
  } else if (m.kind === "codes") {
    if (m.keyLink) add(`${m.keyLink.label}: ${m.keyLink.href}`);
    steps(m.codes, (c) => `${c.label}: ${c.code}`);
    add(m.codesNote, "", m.arrivalHeading);
    steps(m.arrival, (s, i) => `${i + 1}) ${s.title ? `${s.title}. ` : ""}${s.text}`);
    if (m.wifi) add("", `Wi-Fi network: ${m.wifi.network}`, `Wi-Fi password: ${m.wifi.password}`);
    add(
      "",
      `If a code won't work: ${m.trouble}`,
      `Checkout: ${m.checkout}`,
      m.rules && `House rules: ${m.rules}`,
    );
    add("", `${m.action.label}: ${m.action.href}`);
  } else if (m.kind === "after") {
    add(m.rating.ask);
    steps(m.rating.urls, (u, i) => `${i + 1}: ${u}`);
    add("", ...m.notes);
  }
  const f = m.footer;
  add(
    "",
    "--",
    f.help,
    f.address ? `${f.name}, ${f.address}` : f.name,
    `${f.site}. ${f.confirmation}`,
  );
  return L.join("\n");
}
function renderEmail(kind, brand, stay) {
  const m = compose(kind, brand, stay);
  const T = tokens(brand);
  const inner = [header(T, m), card(T, bodyRows(T, m)), footerRows(T, m)].join("\n");
  return {
    kind,
    look: "folio",
    when: m.when,
    subject: m.subject,
    preheader: m.preheader,
    html: doc(T, m, inner),
    text: textPart(m),
  };
}

/** One guest email in the approved Folio look: { kind, subject, preheader, html, text, when }. */
export function renderGuestEmail(kind, brand, stay) {
  return renderEmail(kind, brand, stay);
}
