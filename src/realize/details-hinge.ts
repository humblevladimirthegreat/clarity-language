/**
 * Time hinges for the realizer (dependents.md#time-hinges, as-of.md#as-of): a relation word on a time (`herom` *while*,
 * `halam` *after*, `henam` *as of*) with its time as the `bl-` word right after it. The reader keeps the word's letter
 * as `values.pos`, which says what it applies to: on the claim, `/h/` the clause and `/th/` the stances
 * (as-of.md#stance-as-of), written after the outcome with the other hinges; on a noun, `/ɡ/` that noun, written with
 * its adjectives. A resumed *as-of* word (`henar`) hosts nothing and is written bare.
 */
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import type { DetailContext, PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** The time-hinge keys: a relation word whose key drops its letter (`overlay:clause_hinge:*:GLOSS`). */
export const isTimeHinge = (detail: MeaningDetail): boolean => detail.key.startsWith("overlay:clause_hinge:*:");

/** A hinge's word with its time as the `bl-` word right after it (causation.md#if: "keep the hinge and its `/b/` together"), or the word alone. */
export const hingePair = (word: string, landmark: string | undefined): string => (landmark === undefined ? word : `[${word} | ${landmark}]`);

/**
 * A time hinge on the letter the reader keeps (`h-after`, `th-as-of.ledger`, `g-while`), with its time as a `bl-` word
 * written by `landmark`; a resumed *as-of* word (as-of.md#as-of: `henar`, `-r` and no `/b/`) alone.
 */
export function timeHingeGloss(detail: MeaningDetail, letters: readonly string[], landmark: (term: MeaningTerm) => string): string {
  const { gloss, pos, ending } = detail.values;
  if (!gloss || !pos) throw new Unrealized("missingValue", `a ${detail.key} detail with no gloss or letter`);
  if (!letters.includes(pos)) throw noRule(`${detail.key} on /${pos}/ here`);
  if (detail.content || detail.frames?.length || detail.details?.length) throw noRule(`${detail.key} with its own frame or detail`);
  if (!detail.hosted && ending !== "r") throw noRule(`${detail.key} with no time`);
  return hingePair(`${pos}-${gloss}`, detail.hosted && landmark(detail.hosted));
}

/**
 * The `time` detail realizer (details.ts): a claim's time hinge, on `/h/` or `/th/`, written after the outcome with the
 * other hinges (clause.md#adverbs-h places an `/h/` word anywhere; dependents.md#time-hinges writes
 * `zazozon vowurol herom blozulul`; as-of.md#as-of: the pair "goes last" when its time is the next sentence).
 */
export function timeHingeDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (!isTimeHinge(detail)) return false;
  out.hinges.push(timeHingeGloss(detail, ["h", "th"], context.landmark));
  return true;
}

/** Time hinges among the claim's details, placed after the outcome. */
export const TIME_HINGE_DETAILS = detailEntry(["time"], timeHingeDetail);
