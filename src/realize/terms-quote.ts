/**
 * Cites as role terms (spans.md#writing): the `TERM_REALIZERS` entry for the `quote` kind, the role letter and the
 * quoted words in square brackets. The words inside are a sentence of their own, which keeps its own act word and frames
 * (quote-contents.md#quote-acts), so each is written as a whole reading; the cite's mark is its `quote` frame's
 * (frames-span.ts).
 */
import type { ClassifyTables } from "../parse/classify.js";
import { termEntry } from "./entries.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import type { RolePos } from "./terms.js";
import type { Ending } from "./words.js";
import { claimGloss } from "./claim.js";

/**
 * A cite under `pos` (spans.md#writing: `d[zalazun vezuvel]`, `d-CITE[z-Alazun | v-sleep]`): the quoted sentence,
 * written by `write`, in square brackets after the role letter. A cite of several sentences has no gloss yet.
 */
export function citeGloss(pos: string, readings: readonly MeaningReading[], write: (reading: MeaningReading) => string): string {
  if (readings.length !== 1) throw new Unrealized("noRule", `a cite of ${readings.length} readings`);
  return `${pos}-CITE[${write(readings[0]!)}]`;
}

/** A cite in a role: its sentence written as a reading of its own, with no end mark. */
function quoteRoleWord(term: Extract<MeaningTerm, { kind: "quote" }>, pos: RolePos, _ending: Ending | undefined, tables: ClassifyTables): string {
  return citeGloss(pos, term.readings, (reading) => claimGloss(reading, tables));
}

export const QUOTE_TERMS = termEntry(["quote"], quoteRoleWord);

/** A cite in the verb slot (spans.md#pos: `v[vezohul]`, `v-CITE[v-stop]`): its sentence under `v`. */
export function quoteVerbWord(term: Extract<MeaningTerm, { kind: "quote" }>, tables: ClassifyTables): string {
  return citeGloss("v", term.readings, (reading) => claimGloss(reading, tables));
}
