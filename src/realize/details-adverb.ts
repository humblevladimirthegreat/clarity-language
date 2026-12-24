/**
 * Plain adverbs for the realizer (clause.md#adverbs-h): an `/h/` word (`unit:adverb`) or a number read as an adverb
 * (number-roles.md#number-as-verb-by-marker), written right before the verb by the claim's `adverb` writer (terms.ts).
 */
import type { MeaningDetail } from "./meaning.js";
import { detailsAt, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { hNumberLeaf } from "./numbers.js";

/** The keys a plain adverb comes under. */
export const isPlainAdverb = (detail: MeaningDetail): boolean =>
  detail.key === "unit:adverb" || detail.key === "lexReading:number" || detail.key === "xFamily:numeric" || (detail.kind === "adverb" && detail.values["ask"] === "fillAsk");

/**
 * The `adverb` detail realizer (details.ts): a plain adverb where its row places it, before the verb (a
 * number by `word.reading.number`, any other by `sentence.unit.adverbCoord`).
 */
export function adverbDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (!isPlainAdverb(detail)) return false;
  detailsAt(out, detail.key === "lexReading:number" ? "word.reading.number" : "sentence.unit.adverbCoord").push(detail.key === "lexReading:number" && detail.hosted ? perLeaf(detail, detail.hosted, context) : context.adverb(detail));
  return true;
}

/**
 * A number adverb with a hosted noun (say-amounts.md#per-unit: `hrubal blugorum`, *per hour*): the number's `/h/` leaf
 * with the noun as the `bl-` word right after it, the two bracketed.
 */
function perLeaf(detail: MeaningDetail, hosted: NonNullable<MeaningDetail["hosted"]>, context: DetailContext): string {
  const { hosted: _, ...bare } = detail;
  return `[${hNumberLeaf(bare)} | ${context.landmark(hosted)}]`;
}

/**
 * The `degree` detail realizer (details.ts): a `/w/` word is on the claim itself only in a reply of `/w/` words alone
 * (fill-ask-jobs.md#short-replies: `zodozel guzemel vowurol. welazem.`), so it is the `/w/` word by itself, a number
 * included (`wruwul.`), whatever word of the sentence before it grades.
 */
export function loneDegree(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  out.before.push(context.degree(detail));
  return true;
}

/** Plain adverbs among the claim's details, a number on `/h/` included. */
export const ADVERB_DETAILS = detailEntry(["adverb"], adverbDetail);

/** The `/w/` words a reply says alone. */
export const DEGREE_DETAILS = detailEntry(["degree"], loneDegree);
