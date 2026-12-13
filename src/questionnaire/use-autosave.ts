"use client";

/**
 * Autosave for a questionnaire. Each change is queued and sent a moment after
 * typing stops, at once when a field loses focus, and when the page is hidden.
 * Only changed answers travel. A failed save keeps its queue and says so; the
 * next change or flush() resends it. Nothing shows as saved that the server
 * did not confirm.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult } from "./types";

export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: string }
  | { kind: "error"; message: string };

export const TYPE_DELAY_MS = 900;
const FALLBACK_ERROR = "Not saved yet. Check your connection; it tries again as you type.";

export function useQuestionnaireAutosave(
  save: (changes: Record<string, string>) => Promise<ActionResult>,
  initialSavedAt: string | null,
) {
  const pending = useRef<Record<string, string>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef<Promise<ActionResult | null> | null>(null);
  const [state, setState] = useState<SaveState>(
    initialSavedAt ? { kind: "saved", at: initialSavedAt } : { kind: "idle" },
  );

  const flush = useCallback(async (): Promise<boolean> => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (inFlight.current) await inFlight.current;
    const batch = pending.current;
    if (Object.keys(batch).length === 0) return true;
    pending.current = {};
    setState({ kind: "saving" });
    const call = save(batch).catch(() => null);
    inFlight.current = call;
    const result = await call;
    inFlight.current = null;
    if (result?.ok) {
      setState({ kind: "saved", at: result.savedAt });
      return true;
    }
    pending.current = { ...batch, ...pending.current };
    setState({ kind: "error", message: result && !result.ok ? result.error : FALLBACK_ERROR });
    return false;
  }, [save]);

  const queue = useCallback(
    (id: string, value: string, immediate = false) => {
      pending.current[id] = value;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), immediate ? 0 : TYPE_DELAY_MS);
    },
    [flush],
  );

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [flush]);

  return { state, queue, flush };
}
