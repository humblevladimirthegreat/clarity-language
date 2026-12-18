/**
 * A count's range for the realizer (ranges.md#ranges): in `zodozel gragel oel grazal` the reader nests the range
 * (`hookJob:span`) in the noun's count, but it is written as it reads, after the noun's phrase at clause level
 * (`[z-dog | g-three] | through | g-five`). The phrase that writes the noun lifts its count's ranges out with
 * `liftRanges` before writing it, and the count is then written without them (`withoutLifted`).
 */
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import { hookWord, hostedOf, spanLabels, type DetailWriters } from "./details.js";
import type { FormInventory } from "../forms/inventory.js";
import { numberTermLeaf } from "./numbers.js";
import { Unrealized } from "./gaps.js";

/** The ranges lifted out of a count, which the count's own leaf leaves out. */
const lifted = new WeakSet<MeaningDetail>();

/** A count's ranges: the `hookJob:span` details nested in a number adjective, when that is all it holds. */
function countRanges(detail: MeaningDetail): MeaningDetail[] {
  if (detail.key !== "lexReading:number" || detail.content || detail.frames?.length) return [];
  const nested = detail.details ?? [];
  return nested.length && nested.every((d) => d.kind === "range" && d.key === "hookJob:span") ? [...nested] : [];
}

/**
 * The ranges of `term`'s counts, written as the pieces that follow the term's phrase (`through | g-five`), each its
 * span hook and its hosted number as a `/ɡ/` word; marks each lifted, so the count's leaf leaves it out.
 */
export function liftRanges(term: MeaningTerm, writers: DetailWriters, inventory: FormInventory): string[] {
  const details = "details" in term ? (term.details ?? []) : [];
  return details.flatMap(countRanges).flatMap((span) => {
    const hosted = hostedOf(span);
    // The range's far end is a count like the near one: a number on `/ɡ/`, written as a role number is, on its letter.
    if (hosted.kind !== "number") throw new Unrealized("noRule", `a count's range to a ${hosted.kind}`);
    const pieces = [hookWord(span, spanLabels(inventory), writers), numberTermLeaf(hosted, "z").replace(/^z-/, "g-")];
    lifted.add(span);
    return pieces;
  });
}

/** A count with the ranges `liftRanges` lifted out of it left out. */
export function withoutLifted(detail: MeaningDetail): MeaningDetail {
  if (!detail.details?.some((d) => lifted.has(d))) return detail;
  return { ...detail, details: detail.details.filter((d) => !lifted.has(d)) };
}
