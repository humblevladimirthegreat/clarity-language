// The spoken number markers, each made of `r` and a member of the vowel series, the spoken form of a written marker
// (number-markers.md#writing-preferred-shorthand): a part the range ends and the number words name.
import type { FormTable } from "../claim-types.js";

export const NUMBER_MARKER_FORMS = {
  name: "form.numberMarker",
  members: [
    { job: "plus", parts: ["form.letter.approximant", "form.vowelSeries.open"] },
    { job: "minus", parts: ["form.letter.approximant", "form.vowelSeries.close"] },
    { job: "rank", parts: ["form.letter.approximant", "form.vowelSeries.back"] },
    { job: "rankFromEnd", parts: ["form.letter.approximant", "form.vowelSeries.closeBack"] },
    { job: "label", parts: ["form.letter.approximant", "form.vowelSeries.front"] },
    { job: "labelRank", parts: ["form.letter.approximant", "form.vowelSeries.backFront"] },
    { job: "negativeLabel", parts: ["form.letter.approximant", "form.vowelSeries.closeFront"] },
    { job: "errorBound", parts: ["form.letter.approximant", "form.vowelSeries.closeOpen"] },
  ],
} as const satisfies FormTable;
