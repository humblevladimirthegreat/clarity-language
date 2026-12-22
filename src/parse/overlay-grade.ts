/**
 * The settled-to-passing grade of a `/th/` stance overlay (`knowing.md#settled-to-passing`): `-l` settled,
 * `-m` middle, `-r` passing. Derived from the sense form's ending, not stored in `lexicon-overlays.csv`;
 * each kind keeps its own gloss (`MEMORY.strong`, `WANT-passing`).
 */
import type { OverlayKind } from "../lexicon-search.js";

import { ENDING, endingText } from "./ending-jobs.js";
import { ROLE } from "./role-jobs.js";
import type { Ending } from "./types.js";

/** Where a graded `/th/` stance sits on the settled-to-passing scale. */
export type StanceGrade = "settled" | "middle" | "passing";

/** The grade each scale ending names. */
export const STANCE_GRADE_BY_ENDING = {
  [ENDING.concrete]: "settled",
  [ENDING.abstract]: "middle",
  [ENDING.resume]: "passing",
} as const satisfies Partial<Record<Ending, StanceGrade>>;

/** The scale's endings. */
const SCALE_ENDINGS = [ENDING.concrete, ENDING.abstract, ENDING.resume] as const;

/** Overlay kinds whose `/th/` `-l` / `-m` / `-r` rows read the grade. */
export const GRADED_STANCE_KINDS: ReadonlySet<OverlayKind> = new Set<OverlayKind>([
  "evidential",
  "mirative",
  "phasal",
  "want",
  "decision",
  "plan",
  "may",
  "notional",
]);

/** The grade of an overlay row, or undefined when the row is not a graded `/th/` stance. */
export function stanceGrade(row: { role: string; kind: OverlayKind; senseForm: string }): StanceGrade | undefined {
  if (row.role !== ROLE.stance || !GRADED_STANCE_KINDS.has(row.kind)) return undefined;
  const code = row.senseForm.slice(-1);
  const ending = SCALE_ENDINGS.find((scale) => endingText(scale) === code);
  return ending === undefined ? undefined : STANCE_GRADE_BY_ENDING[ending];
}
