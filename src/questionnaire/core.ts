import type { QuestionnaireConfig, QuestionnaireField } from "./types";

/** Longest single answer accepted. A long note fits; a pasted file does not. */
export const MAX_ANSWER_LENGTH = 3000;
/** Most answers one save may carry. */
export const MAX_CHANGES_PER_SAVE = 200;

/**
 * Check a config once, at module load, and add "Not sure" to every choice.
 * Throws on a repeated question id, a choice with no options, or a bad id.
 */
export function defineQuestionnaire(config: QuestionnaireConfig): QuestionnaireConfig {
  if (!/^[a-z0-9-]+$/.test(config.id))
    throw new Error(`questionnaire id "${config.id}" must be lowercase letters, digits and dashes`);
  const notSure = config.notSure ?? "Not sure";
  const keep = new Set(config.noNotSure ?? []);
  const seen = new Set<string>();
  const sections = config.sections.map((section) => ({
    ...section,
    nodes: section.nodes.map((node) => {
      if (node.t !== "field") return node;
      const f = node.field;
      if (seen.has(f.id)) throw new Error(`question id "${f.id}" is used twice`);
      seen.add(f.id);
      if (f.kind !== "choice") return node;
      if (!f.options || f.options.length === 0) throw new Error(`choice "${f.id}" has no options`);
      const options =
        notSure && !keep.has(f.id) && !f.options.includes(notSure)
          ? [...f.options, notSure]
          : f.options;
      return { t: "field" as const, field: { ...f, options } };
    }),
  }));
  return { ...config, sections };
}

export function allFields(config: QuestionnaireConfig): QuestionnaireField[] {
  return config.sections.flatMap((s) => s.nodes.flatMap((n) => (n.t === "field" ? [n.field] : [])));
}

const byIdCache = new WeakMap<QuestionnaireConfig, Map<string, QuestionnaireField>>();
export function fieldById(config: QuestionnaireConfig): Map<string, QuestionnaireField> {
  let map = byIdCache.get(config);
  if (!map) {
    map = new Map(allFields(config).map((f) => [f.id, f]));
    byIdCache.set(config, map);
  }
  return map;
}

/** True when an answer counts toward "answered" (anything but blank). */
export function isAnswered(value: string | undefined): boolean {
  return typeof value === "string" && value.trim() !== "";
}

/**
 * Gatekeeper for a save: only known ids, string answers, a choice that is one
 * of its options (or cleared), nothing too long. Null means refuse the whole save.
 */
export function cleanChanges(
  config: QuestionnaireConfig,
  input: unknown,
): Record<string, string> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const entries = Object.entries(input as Record<string, unknown>);
  if (entries.length === 0 || entries.length > MAX_CHANGES_PER_SAVE) return null;
  const fields = fieldById(config);
  const clean: Record<string, string> = {};
  for (const [id, value] of entries) {
    const field = fields.get(id);
    if (!field || typeof value !== "string" || value.length > MAX_ANSWER_LENGTH) return null;
    if (field.kind === "choice" && value !== "" && !field.options?.includes(value)) return null;
    clean[id] = value;
  }
  return clean;
}

export type SectionStatus = "not-started" | "in-progress" | "done";

export function sectionStatus(p: { answered: number; total: number }): SectionStatus {
  if (p.answered === 0) return "not-started";
  return p.answered >= p.total ? "done" : "in-progress";
}

export interface Progress {
  answered: number;
  total: number;
  sections: { id: string; title: string; answered: number; total: number; status: SectionStatus }[];
}

export function progress(config: QuestionnaireConfig, answers: Record<string, string>): Progress {
  const sections = config.sections.map((s) => {
    const ids = s.nodes.flatMap((n) => (n.t === "field" ? [n.field.id] : []));
    const answered = ids.filter((id) => isAnswered(answers[id])).length;
    const p = { answered, total: ids.length };
    return { id: s.id, title: s.title, ...p, status: sectionStatus(p) };
  });
  return {
    answered: sections.reduce((n, s) => n + s.answered, 0),
    total: sections.reduce((n, s) => n + s.total, 0),
    sections,
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Control characters (CR and LF included) become spaces, so a value can never add a header. */
function oneLine(s: string): string {
  let out = "";
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    out += code < 0x20 || code === 0x7f ? " " : ch;
  }
  return out.replace(/\s+/g, " ").trim();
}

export interface Digest {
  subject: string;
  text: string;
  html: string;
}

/** Every answer, section by section, as plain text and simple HTML. Blanks say "(blank)". */
export function buildDigest(
  config: QuestionnaireConfig,
  answers: Record<string, string>,
  opts: { link?: string; blank?: string } = {},
): Digest {
  const blank = opts.blank ?? "(blank)";
  const p = progress(config, answers);
  const subject = oneLine(
    `${config.title} | ${config.preparedFor} sent the form (${p.answered} of ${p.total} answered)`,
  );
  const text: string[] = [subject, ""];
  const html: string[] = [
    `<div style="font-family:Georgia,serif;font-size:16px;line-height:1.5;color:#1f1d1a">`,
    `<p style="margin:0 0 16px">${escapeHtml(subject)}</p>`,
  ];
  config.sections.forEach((s, i) => {
    const head = `${i + 1}. ${s.title}`;
    text.push(head);
    html.push(`<h2 style="font-size:18px;margin:24px 0 8px">${escapeHtml(head)}</h2>`);
    for (const node of s.nodes) {
      if (node.t === "sub") {
        text.push(`  ${node.text}`);
        html.push(`<p style="margin:12px 0 4px;font-weight:bold">${escapeHtml(node.text)}</p>`);
        continue;
      }
      const raw = answers[node.field.id];
      const value = isAnswered(raw) ? (raw as string).trim() : blank;
      text.push(`  ${node.field.label}: ${value}`);
      html.push(
        `<p style="margin:0 0 6px"><span style="color:#6b655c">${escapeHtml(node.field.label)}:</span> ${escapeHtml(value).replace(/\n/g, "<br>")}</p>`,
      );
    }
    text.push("");
  });
  if (opts.link) {
    text.push(`Open the form: ${opts.link}`);
    html.push(
      `<p style="margin:24px 0 0"><a href="${escapeHtml(opts.link)}">Open the form</a></p>`,
    );
  }
  html.push("</div>");
  return { subject, text: text.join("\n"), html: html.join("") };
}
