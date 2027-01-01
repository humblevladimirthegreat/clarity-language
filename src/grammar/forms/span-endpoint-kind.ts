// The number markers that a range end's kind is read from (ranges.md#ranges), by job: each the spoken marker of
// `form.numberMarker` and its written twin of `form.writtenMarker`. The calendar date's `_#` is two written markers, so
// `labelRank` names no twin, and the `+-` margin ends no range.
import type { FormTable } from "../claim-types.js";

export const SPAN_ENDPOINT_KIND_FORMS = {
  name: "parser.SPAN_ENDPOINT_KIND",
  members: [
    { job: "plus", same: "form.numberMarker.plus", written: "form.writtenMarker.plus" },
    { job: "minus", same: "form.numberMarker.minus", written: "form.writtenMarker.minus" },
    { job: "rank", same: "form.numberMarker.rank", written: "form.writtenMarker.rank" },
    { job: "rankFromEnd", same: "form.numberMarker.rankFromEnd", written: "form.writtenMarker.rankFromEnd" },
    { job: "label", same: "form.numberMarker.label", written: "form.writtenMarker.label" },
    { job: "labelRank", same: "form.numberMarker.labelRank" },
    { job: "negativeLabel", same: "form.numberMarker.negativeLabel", written: "form.writtenMarker.negativeLabel" },
  ],
} satisfies FormTable;
