import { buildDigest, cleanChanges } from "./core";
import type {
  ActionCode,
  ActionResult,
  QuestionnaireConfig,
  QuestionnaireSender,
  QuestionnaireStore,
} from "./types";

/** Words the person sees for each failure. A site may pass its own. */
export const DEFAULT_MESSAGES: Record<ActionCode, string> = {
  expired: "This link has expired. Please ask for a fresh one.",
  invalid: "That answer could not be saved. Please shorten it.",
  "store-down": "Saving is not working right now. Please text your answers instead.",
  "not-saved": "Not saved yet. Check your connection; it tries again as you type.",
  "mail-not-configured":
    "Your answers are saved, but sending is not set up yet. Please text instead.",
  "mail-failed": "Your answers are saved, but they did not send. Tap Send again in a minute.",
};

export interface QuestionnaireServerOptions {
  config: QuestionnaireConfig;
  store: QuestionnaireStore;
  /** Proves the caller holds a valid signed link. Checked on every call. */
  isAuthorized: () => Promise<boolean>;
  /** The one inbox the answers go to, fixed by the site. */
  to: string;
  from: string;
  replyTo?: string;
  /** Null when the mail key is not set: send then reports it, never a quiet success. */
  sender: QuestionnaireSender | null;
  /** A link to the form placed at the end of the email (usually a fresh signed link). */
  link?: () => string | undefined;
  messages?: Partial<Record<ActionCode, string>>;
  /** Observation seam: alert on a failed email. The failure is still reported. */
  onMailError?: (err: unknown) => void | Promise<void>;
}

export function createQuestionnaireServer(opts: QuestionnaireServerOptions) {
  const words = { ...DEFAULT_MESSAGES, ...opts.messages };
  const fail = (code: ActionCode): ActionResult => ({ ok: false, code, error: words[code] });

  return {
    async load() {
      if (!(await opts.isAuthorized())) return { ok: false as const, code: "expired" as const };
      return opts.store.read();
    },

    async save(input: unknown): Promise<ActionResult> {
      if (!(await opts.isAuthorized())) return fail("expired");
      const changes = cleanChanges(opts.config, input);
      if (!changes) return fail("invalid");
      const r = await opts.store.write(changes);
      if (r.ok) return r;
      return fail(r.reason === "not-configured" ? "store-down" : "not-saved");
    },

    /** Email every saved answer to the fixed inbox; mark sent only after the email goes. */
    async send(): Promise<ActionResult> {
      if (!(await opts.isAuthorized())) return fail("expired");
      const read = await opts.store.read();
      if (!read.ok) return fail(read.reason === "not-configured" ? "store-down" : "not-saved");
      if (!opts.sender) return fail("mail-not-configured");
      const digest = buildDigest(opts.config, read.record.answers, { link: opts.link?.() });
      try {
        await opts.sender.send({
          to: opts.to,
          from: opts.from,
          replyTo: opts.replyTo,
          subject: digest.subject,
          text: digest.text,
          html: digest.html,
        });
      } catch (err) {
        await opts.onMailError?.(err);
        return fail("mail-failed");
      }
      const marked = await opts.store.markSent();
      if (marked.ok) return marked;
      return fail("not-saved");
    },
  };
}
