import type { QuestionnaireRecord, QuestionnaireStore, ReadResult, WriteResult } from "./types";

const ANSWER_PREFIX = "a:";
const UPDATED_AT = "meta:updatedAt";
const SENT_AT = "meta:sentAt";

/**
 * The two Redis hash calls the store needs. An Upstash `Redis` client fits as
 * is (its generic `hgetall` narrows to this signature).
 */
export interface HashClient {
  hgetall(key: string): Promise<Record<string, unknown> | null>;
  hset(key: string, fields: Record<string, string>): Promise<unknown>;
}

/** Turn a raw hash into answers plus the two timestamps. */
export function parseRecord(raw: Record<string, unknown> | null): QuestionnaireRecord {
  const answers: Record<string, string> = {};
  let updatedAt: string | null = null;
  let sentAt: string | null = null;
  for (const [key, value] of Object.entries(raw ?? {})) {
    if (typeof value !== "string") continue;
    if (key.startsWith(ANSWER_PREFIX)) answers[key.slice(ANSWER_PREFIX.length)] = value;
    else if (key === UPDATED_AT) updatedAt = value;
    else if (key === SENT_AT) sentAt = value;
  }
  return { answers, updatedAt, sentAt };
}

/**
 * One Redis hash per questionnaire; each answer its own field, so two people
 * typing in different questions never overwrite each other. A null client
 * (env not set) reports not-configured on every call: nothing pretends to save.
 */
export function createRedisStore({
  redis,
  key,
}: {
  redis: HashClient | null;
  key: string;
}): QuestionnaireStore {
  return {
    async read(): Promise<ReadResult> {
      if (!redis) return { ok: false, reason: "not-configured" };
      try {
        return { ok: true, record: parseRecord(await redis.hgetall(key)) };
      } catch {
        return { ok: false, reason: "read-failed" };
      }
    },
    async write(changes, now = new Date()): Promise<WriteResult> {
      if (!redis) return { ok: false, reason: "not-configured" };
      const savedAt = now.toISOString();
      const fields: Record<string, string> = { [UPDATED_AT]: savedAt };
      for (const [id, value] of Object.entries(changes)) fields[`${ANSWER_PREFIX}${id}`] = value;
      try {
        await redis.hset(key, fields);
        return { ok: true, savedAt };
      } catch {
        return { ok: false, reason: "write-failed" };
      }
    },
    async markSent(now = new Date()): Promise<WriteResult> {
      if (!redis) return { ok: false, reason: "not-configured" };
      const savedAt = now.toISOString();
      try {
        await redis.hset(key, { [SENT_AT]: savedAt, [UPDATED_AT]: savedAt });
        return { ok: true, savedAt };
      } catch {
        return { ok: false, reason: "write-failed" };
      }
    },
  };
}

/** In-memory store for tests and local previews. */
export function createMemoryStore(seed: Partial<QuestionnaireRecord> = {}): QuestionnaireStore {
  const record: QuestionnaireRecord = {
    answers: { ...(seed.answers ?? {}) },
    updatedAt: seed.updatedAt ?? null,
    sentAt: seed.sentAt ?? null,
  };
  return {
    async read() {
      return { ok: true, record: { ...record, answers: { ...record.answers } } };
    },
    async write(changes, now = new Date()) {
      Object.assign(record.answers, changes);
      record.updatedAt = now.toISOString();
      return { ok: true, savedAt: record.updatedAt };
    },
    async markSent(now = new Date()) {
      record.sentAt = now.toISOString();
      record.updatedAt = record.sentAt;
      return { ok: true, savedAt: record.sentAt };
    },
  };
}
