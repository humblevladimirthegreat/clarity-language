/**
 * Time hinges for the realizer (dependents.md#time-hinges, as-of.md#as-of): a relation word on a time (`herom` *while*,
 * `halam` *after*, `henam` *as of*) with its time as the `bl-` word right after it. The reader keeps the word's letter
 * as `values.pos`, which says what it applies to: on the claim, `/h/` the clause and `/th/` the stances
 * (as-of.md#stance-as-of), written after the outcome with the other hinges; on a noun, `/ɡ/` that noun, written with
 * its adjectives. A resumed one (`henar`, `habar`) hosts the time it takes again, which is its meaning and no word of
 * its own, so it is written bare.
 */
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import type { Pos } from "../parse/types.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import type { DetailContext, PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { isSameRole, rangeDetail } from "./details-range.js";
import { frontText, frontLeaf, type LeafFront } from "../forms/leaf-front.js";

const noRule = (detail: string): Unrealized => new Unrealized("noRule", detail);

/** The time-hinge keys: a relation word whose key drops its letter (`overlay:clause_hinge:*:GLOSS`). */
export const isTimeHinge = (detail: MeaningDetail): boolean => detail.key.startsWith("overlay:clause_hinge:*:");

/** A hinge's word with its time as the `bl-` word right after it (causation.md#if: "keep the hinge and its `/b/` together"), or the word alone. */
export const hingePair = (word: string, landmark: string | undefined): string => (landmark === undefined ? word : `[${word} | ${landmark}]`);

/**
 * A resumed time hinge (as-of.md#as-of: `henar`, "the same word with `-r` and no `/b/`"; `habar` after `habam`,
 * resume-sense.md#how-english-approximates-r). The time it hosts is the earlier pair's, said there, so the word is
 * written with no `bl-` word after it.
 */
export const isHingeResume = (detail: MeaningDetail): boolean => detail.values["ending"] === ENDING.resume;

/** A relation word's gloss, with the arrow where the word is a resume. */
export const resumedGloss = (detail: MeaningDetail, gloss: string): string => `${isHingeResume(detail) ? "←" : ""}${gloss}`;

/** A hinge word's label on `pos`; a resumed one with the arrow (as-of.md#as-of: `henar` → `h-←as-of.ledger`). */
export function hingeLabel(detail: MeaningDetail, pos: LeafFront): string {
  const { gloss = "" } = detail.values;
  return frontLeaf(pos, resumedGloss(detail, gloss));
}

/**
 * A time hinge on the letter the reader keeps (`h-after`, `th-as-of.ledger`, `g-while`), with its time as a `bl-` word
 * written by `landmark`; a resumed one (as-of.md#as-of: `henar`, `-r` and no `/b/`) alone. Its `/w/`
 * degree words, written by `degree`, go right before it, with it one unit (dependents.md#time-hinges: `wadurom halam
 * blarl`, *as soon as*, `[[w-haste | h-after] | bl-that-clause]`).
 */
export function timeHingeGloss(
  detail: MeaningDetail,
  fronts: readonly LeafFront[],
  landmark: (term: MeaningTerm) => string,
  degree?: (detail: MeaningDetail) => string,
): string {
  const { gloss, ending } = detail.values;
  const pos = detail.values["pos"] as Pos | undefined;
  if (!gloss || !pos) throw new Unrealized("missingValue", `a ${detail.key} detail with no gloss or letter`);
  if (!fronts.includes(pos)) throw noRule(`${detail.key} on /${frontText(pos)}/ here`);
  const degrees = detail.details ?? [];
  const plain = degrees.every((d) => d.key === "slot:nextDescriber" && !d.hosted && !d.content && !d.frames?.length && !d.details?.length);
  if (detail.content || detail.frames?.length || (degrees.length && (!degree || !plain))) throw noRule(`${detail.key} with its own frame or detail`);
  if (!detail.hosted && ending !== ENDING.resume) throw noRule(`${detail.key} with no time`);
  const label = hingeLabel(detail, pos);
  const word = degrees.length ? `[${[...degrees.map((d) => degree!(d)), label].join(" | ")}]` : label;
  return hingePair(word, isHingeResume(detail) ? undefined : detail.hosted && landmark(detail.hosted));
}

/**
 * The `time` detail realizer (details.ts): a claim's time hinge, on `/h/` or `/th/`, written after the outcome with the
 * other hinges (clause.md#adverbs-h places an `/h/` word anywhere; dependents.md#time-hinges writes
 * `zazozon vowurol herom blozulul`; as-of.md#as-of: the pair "goes last" when its time is the next sentence). A
 * same-role word (`abam`, `alam`, `erom`) is written between its two phrases, as an in-clause hook is.
 */
export function timeHingeDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (isSameRole(detail)) return rangeDetail(detail, out, context);
  if (!isTimeHinge(detail)) return false;
  out.hinges.push(timeHingeGloss(detail, [ROLE.adverb, ROLE.stance], context.landmark, context.degree));
  return true;
}

/** Time hinges among the claim's details, placed after the outcome. */
export const TIME_HINGE_DETAILS = detailEntry(["time"], timeHingeDetail);
