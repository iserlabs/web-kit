/**
 * The local picks board: up to 10 sourced places per home, kept, struck or swapped by Jake before a
 * guide carries them. One implementation in picks-core.mjs so `web-kit guide-picks` runs under bare Node.
 */
export {
  applyDecisions,
  checkPicks,
  MAX_PICKS,
  PICK_KINDS,
  type PickDecision,
  type PicksDecisions,
  type PicksFile,
  picksBoardHtml,
} from "./picks-core.mjs";
