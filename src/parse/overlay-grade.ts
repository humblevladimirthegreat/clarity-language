/**
 * The settled-to-passing grade of a `/th/` stance overlay (`knowing.md#settled-to-passing`): `-l` settled,
 * `-m` middle, `-r` passing. Derived from the sense form's ending, not stored in `lexicon-overlays.csv`;
 * each kind keeps its own gloss (`MEMORY.strong`, `WANT-passing`).
 */
import type { OverlayKind } from "../lexicon-search.js";

/** Where a graded `/th/` stance sits on the settled-to-passing scale. */
export type StanceGrade = "settled" | "middle" | "passing";

/** The grade each scale ending names. */
export const STANCE_GRADE_BY_ENDING: Readonly<Record<"l" | "m" | "r", StanceGrade>> = {
  l: "settled",
  m: "middle",
  r: "passing",
};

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
export function stanceGrade(row: { pos: string; kind: OverlayKind; senseForm: string }): StanceGrade | undefined {
  if (row.pos !== "th" || !GRADED_STANCE_KINDS.has(row.kind)) return undefined;
  const ending = row.senseForm.slice(-1);
  return ending === "l" || ending === "m" || ending === "r" ? STANCE_GRADE_BY_ENDING[ending] : undefined;
}
