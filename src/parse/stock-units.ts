/** The stock units of a measure phrase: their roots and the test for a unit word, shared by the parser and the reader. */
import type { LexWord } from "./types.js";
import { ENDING } from "../grammar/jobs.generated.js";

/**
 * The stock units' roots (measures-and-percent.md#stock-units): on **-m** each names a unit; quantity words (`arolem`)
 * are not units. Neither the lexicon nor the measure rows mark a root as a stock unit, so the list is kept here and
 * `value.test.ts` checks it against the page's table.
 */
export const STOCK_UNIT_ROOTS: ReadonlySet<string> = new Set([
  "ozero", "ubere", "azero", "umuro", "umuda", "ogava", "uzule", "omowe", "owe", "ugoru",
  "azuro", "ogoro", "amalo", "ovuva", "ebuvu", "evobo", "unoba", "awoba", "overo", "oduru",
]);

/** A stock unit word: a stock unit's root on **-m** (`ozerom`, *meter*; measures-and-percent.md#stock-units). */
export function isUnitWord(word: LexWord): boolean {
  return word.ending === ENDING.abstract && word.reading === "ordinary" && word.family.kind === "content" && STOCK_UNIT_ROOTS.has(word.family.roots.join(""));
}
