/**
 * Small, framework-free helpers the string-built looks (peak, euclid) share:
 * escaping, phone links, and the rules every look must keep the same way as
 * Alpenglow: an Unknown prints only its approved line or its own live line,
 * the Wi-Fi password prints only when the model says it is printed, and a
 * photo that may not be placed never is.
 */

import type { GuideBrand } from "./brand";
import type { Copy } from "./copy";
import {
  type GuideModel,
  type ItemV2,
  isUnknown,
  itemKey,
  type PhotoV2,
  type SectionV2,
  type Slot,
} from "./model";
import type { Plan } from "./plan";
import type { FontFile } from "./static";
import { unplaceable } from "./validate";

/** What a string-built look renders from: the same plan and model every look reads. */
export type LookInput = {
  plan: Plan;
  model: GuideModel;
  brand: GuideBrand;
  head: {
    canonical?: string;
    title?: string;
    description?: string;
    ogImage?: { url: string; width: number; height: number };
  };
  /** The CSP nonce for the inline style and script. */
  nonce?: string;
  /** Self-hosted faces. Without them the look loads its faces from Google Fonts. */
  fonts?: FontFile[];
};

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
/** Text or an attribute value, escaped. */
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESC[c] ?? c);

/** Digits for a tel: or sms: link, a ten-digit US number led by +1. */
export function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `+1${d}` : d.length === 11 && d.startsWith("1") ? `+${d}` : d;
}
export const telHref = (phone: string) => `tel:${phoneDigits(phone)}`;
export const smsHref = (phone: string, body?: string) =>
  `sms:${phoneDigits(phone)}${body ? `?&body=${encodeURIComponent(body).replace(/'/g, "%27")}` : ""}`;

const PHONE_IN_TEXT = /\(\d{3}\) \d{3}-\d{4}|\b\d{3}-\d{3}-\d{4}\b|\b911\b/g;

/** Escape a line and link each phone number in it (and 911). */
export function linkPhones(text: string, cls?: string): string {
  const c = cls ? ` class="${cls}"` : "";
  let out = "";
  let last = 0;
  for (const m of text.matchAll(PHONE_IN_TEXT)) {
    const at = m.index ?? 0;
    out += esc(text.slice(last, at));
    out += `<a${c} href="${telHref(m[0] === "911" ? "911" : m[0])}">${esc(m[0])}</a>`;
    last = at + m[0].length;
  }
  return out + esc(text.slice(last));
}

/** Escape a line and turn the first appearance of a link's label into that link. */
export function linkLabel(text: string, link?: { label: string; href: string }): string {
  if (!link) return esc(text);
  const at = text.indexOf(link.label);
  if (at < 0) return esc(text);
  return `${esc(text.slice(0, at))}<a href="${esc(link.href)}">${esc(link.label)}</a>${esc(text.slice(at + link.label.length))}`;
}

/** Paragraphs of a body: split on blank lines. */
export const paragraphs = (t: string): string[] =>
  t
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Lines of a body: split on single line breaks. */
export const lines = (t: string): string[] =>
  t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

/** A slot's printed line: its value, else the approved unknown line, else its own live line, else nothing. */
export function slotLine(slot: Slot | undefined, copy: Copy): string | undefined {
  if (!slot) return undefined;
  if (!isUnknown(slot)) return slot.value;
  return copy.unknownLine?.text ?? slot.liveLine;
}

/** The Wi-Fi as a look prints it. A password only ever comes from a "printed" Wi-Fi. */
export function wifiView(
  m: GuideModel,
  copy: Copy,
): { network?: string; password?: string; line?: string } {
  const w = m.wifi;
  if (w.kind === "printed") return { network: w.network.value, password: w.password.value };
  if (w.kind === "open") return { network: w.network.value };
  if (w.kind === "in-message") return { line: w.line.value };
  return { line: slotLine(w.fact, copy) };
}

/** A photo by src, only when it may be placed. */
export function photoOf(m: GuideModel, src: string | undefined): PhotoV2 | undefined {
  if (!src) return undefined;
  const p = m.photos.find((x) => x.src === src);
  if (!p || unplaceable(p) || m.look.skip?.includes(src)) return undefined;
  return p;
}

/** A row with its key and its printed body (an approved short answer, else the live body). */
export type Row = { key: string; item: ItemV2; body: string };

export function rowsOf(m: GuideModel, copy: Copy, id: SectionV2["id"]): Row[] {
  const sec = m.sections.find((s) => s.id === id);
  if (!sec) return [];
  return sec.items.map((item) => {
    const key = itemKey(id, item);
    return { key, item, body: copy.bodies[key]?.text ?? item.body };
  });
}

export const sectionOf = (m: GuideModel, id: SectionV2["id"]) =>
  m.sections.find((s) => s.id === id);

/** The rows not on record that print, each as its own line only. */
export function unknownRows(
  m: GuideModel,
  copy: Copy,
  id: SectionV2["id"],
): { key: string; label: string; text: string }[] {
  const sec = sectionOf(m, id);
  return (sec?.unknowns ?? []).flatMap((u) => {
    const text = copy.unknownsOn ? copy.unknownLine?.text : u.fact.liveLine;
    return text ? [{ key: itemKey(id, u), label: u.label, text }] : [];
  });
}

/** Groups in the order their first row appears, each with its rows (rows with no group under ""). */
export function groupsOf(rows: Row[]): { name: string; rows: Row[] }[] {
  const out: { name: string; rows: Row[] }[] = [];
  for (const r of rows) {
    const name = r.item.group ?? "";
    const g = out.find((x) => x.name === name);
    if (g) g.rows.push(r);
    else out.push({ name, rows: [r] });
  }
  return out;
}

/** Rows of a group in the house's order when it set one; rows it did not list come after. */
export function ordered(m: GuideModel, name: string, rows: Row[]): { steps: Row[]; rest: Row[] } {
  const order = m.look.order?.[name];
  if (!order) return { steps: [], rest: rows };
  const steps = order.flatMap((k) => rows.filter((r) => r.key === k));
  return { steps, rest: rows.filter((r) => !order.includes(r.key)) };
}

/** An anchor id from any words. */
export const anchorOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The inline crop position a photo asks for, or nothing. Only digits, %, and spaces pass. */
export const focusStyle = (p: { focus?: string }) =>
  p.focus && /^[0-9.% a-z]+$/.test(p.focus) ? ` style="object-position:${p.focus}"` : "";

/** The page head every look carries: noindex always, and the link preview. */
export function headMeta(h: {
  title: string;
  description: string;
  canonical?: string;
  themeColor: string;
  ogImage?: { url: string; width: number; height: number };
}): string {
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    '<meta name="robots" content="noindex, nofollow">',
    '<meta name="color-scheme" content="light only">',
    `<meta name="theme-color" content="${esc(h.themeColor)}">`,
    ...(h.canonical
      ? [
          `<link rel="canonical" href="${esc(h.canonical)}">`,
          `<meta property="og:url" content="${esc(h.canonical)}">`,
        ]
      : []),
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    '<meta property="og:type" content="website">',
    ...(h.ogImage
      ? [
          `<meta property="og:image" content="${esc(h.ogImage.url)}">`,
          `<meta property="og:image:width" content="${h.ogImage.width}">`,
          `<meta property="og:image:height" content="${h.ogImage.height}">`,
        ]
      : []),
  ].join("\n");
}
