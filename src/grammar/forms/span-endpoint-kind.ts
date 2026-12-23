// The number markers, written and spoken (the spoken ones from `form.numberMarker`), that a range end's kind is read from (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const SPAN_ENDPOINT_KIND_FORMS = {
  name: "parser.SPAN_ENDPOINT_KIND",
  members: [
    { job: "plus", form: "+" },
    { job: "minus", form: "-" },
    { job: "plusSpoken", same: "form.numberMarker.plus" },
    { job: "minusSpoken", same: "form.numberMarker.minus" },
    { job: "rank", form: "#" },
    { job: "rankFromEnd", form: "#-" }, // whole: a glyph of the shorthand, which no trade moves
    { job: "rankSpoken", same: "form.numberMarker.rank" },
    { job: "rankFromEndSpoken", same: "form.numberMarker.rankFromEnd" },
    { job: "label", form: "_" },
    { job: "labelSpoken", same: "form.numberMarker.label" },
    { job: "labelRankSpoken", same: "form.numberMarker.labelRank" },
    { job: "negativeLabel", form: "_-" }, // whole: a glyph of the shorthand, which no trade moves
    { job: "negativeLabelSpoken", same: "form.numberMarker.negativeLabel" },
  ],
} satisfies FormTable;
