/**
 * Ranges and in-clause hooks for the realizer: a range (ranges.md#ranges) or an in-clause hook
 * (in-clause-hooks.md#in-clause) sits between two phrases of one kind, right after the part whose letter its hosted
 * phrase shares (`values.part`). Its label is written from the reader's `values.series` and `values.ending`.
 */
import type { MeaningDetail } from "./meaning.js";
import { Unrealized } from "./gaps.js";
import { detailsAt, hookWord, hostedOf, IN_CLAUSE, SPAN, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";

/**
 * The `range` and `hook` detail realizer (details.ts): a span hook (`hookJob:span`) or an in-clause hook
 * (`hookJob:clause`) and its hosted phrase, attached after its part. Other range keys (`reading:fromTo`) have no rule
 * here.
 */
export function rangeDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "hookJob:span" && detail.key !== "hookJob:clause") return false;
  const part = detail.values["part"];
  const hosted = hostedOf(detail);
  if (!part) throw new Unrealized("missingValue", `${detail.key} with no part letter in the view`);
  // Right after the first phrase (`afterFirstPhrase`), as the row of its job places it.
  const pieces = detailsAt(out, detail.key === "hookJob:span" ? "hookJob.span" : "hookJob.clause", part);
  // A same-role hook on -n makes the whole `A HOOK B` phrase a name (in-clause-hooks.md#in-clause), which carries the -n.
  const named = detail.key === "hookJob:clause" && detail.values["ending"] === "n" && !detail.values["gloss"];
  if (named) out.named.add(part);
  const word = hookWord(named ? { ...detail, values: { ...detail.values, ending: "l" } } : detail, detail.key === "hookJob:span" ? SPAN : IN_CLAUSE, context);
  pieces.push(word, context.phrase(hosted, part, context.endingOf(hosted)));
  return true;
}

/** Ranges and in-clause hooks among the claim's details. */
export const RANGE_DETAILS = detailEntry(["range", "hook"], rangeDetail);
