import type { LocalPick } from "./types";

export type PicksFile = { home: string; picks: LocalPick[] };
export type PickDecision = { name: string; call: "keep" | "strike" | "swap"; swapFor?: string };
export type PicksDecisions = { home: string; decidedOn: string; picks: PickDecision[] };

export declare const PICK_KINDS: string[];
export declare const MAX_PICKS: number;
export declare function checkPicks(file: PicksFile): string[];
export declare function picksBoardHtml(file: PicksFile): string;
export declare function applyDecisions(
  file: PicksFile,
  decisions: PicksDecisions,
): { kept: LocalPick[]; struck: string[]; swaps: { out: string; in: string }[] };
