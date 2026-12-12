/**
 * A private questionnaire: one person, one signed link, many sections, answers
 * saved as they type, one Send that emails every answer to a fixed inbox.
 * The kit holds the logic; each site art-directs its own screens.
 */

export type FieldKind = "text" | "textarea" | "choice" | "money" | "date" | "phone";

export interface QuestionnaireField {
  id: string;
  label: string;
  hint?: string;
  kind: FieldKind;
  options?: readonly string[];
}

export type QuestionnaireNode =
  | { t: "field"; field: QuestionnaireField }
  | { t: "sub"; text: string };

export interface QuestionnaireSection {
  id: string;
  title: string;
  intro?: string;
  nodes: QuestionnaireNode[];
}

export interface QuestionnaireConfig {
  /** Store key and analytics name; letters, digits and dashes. */
  id: string;
  /** The subject of the form, usually a place ("12 Sample Street"). */
  title: string;
  /** A second line under the title ("Sampletown, New York"). */
  place?: string;
  /** First name of the one person filling it in. */
  preparedFor: string;
  /** Who reads the answers ("Sam, Sample Stays"). */
  preparedBy: string;
  /** The send button's words ("Send to Sam"). */
  sendLabel: string;
  /** Lines under "How this works". */
  howItWorks?: readonly string[];
  /** Offered on every choice; default "Not sure". Empty string turns it off. */
  notSure?: string;
  /** Choices that keep their own list with no "Not sure" added. */
  noNotSure?: readonly string[];
  sections: QuestionnaireSection[];
}

export interface QuestionnaireRecord {
  answers: Record<string, string>;
  updatedAt: string | null;
  sentAt: string | null;
}

export type ReadResult =
  | { ok: true; record: QuestionnaireRecord }
  | { ok: false; reason: "not-configured" | "read-failed" };

export type WriteResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: "not-configured" | "write-failed" };

export interface QuestionnaireStore {
  read(): Promise<ReadResult>;
  write(changes: Record<string, string>, now?: Date): Promise<WriteResult>;
  markSent(now?: Date): Promise<WriteResult>;
}

export interface QuestionnaireSender {
  send(message: {
    to: string;
    from: string;
    subject: string;
    text: string;
    html?: string;
    replyTo?: string;
  }): Promise<{ id: string }>;
}

export type ActionCode =
  | "expired"
  | "invalid"
  | "store-down"
  | "not-saved"
  | "mail-not-configured"
  | "mail-failed";

export type ActionResult =
  | { ok: true; savedAt: string }
  | { ok: false; code: ActionCode; error: string };
