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
 * The `adverb` and `degree` detail realizer (details.ts): a plain adverb where its row places it, before the verb (a
 * number by `word.reading.number`, any other by `sentence.unit.hCoord`).
 */
export function adverbDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (!isPlainAdverb(detail)) return false;
  detailsAt(out, detail.key === "lexReading:number" ? "word.reading.number" : "sentence.unit.hCoord").push(detail.key === "lexReading:number" && detail.hosted ? perLeaf(detail, detail.hosted, context) : context.adverb(detail));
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
 * Plain adverbs among the claim's details. A number word is `adverb`, or `degree` on `/w/` (read.ts), and either is
 * written as an adverb on the claim, so the entry takes both kinds and keys on the detail's key.
 */
export const ADVERB_DETAILS = detailEntry(["adverb", "degree"], adverbDetail);
