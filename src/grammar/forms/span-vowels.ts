// The stacked vowels of the range hooks (ranges.md#ranges), each a pair of the vowel series.
import type { FormTable } from "../claim-types.js";

export const SPAN_VOWELS_FORMS = {
  name: "parser.SPAN_VOWELS",
  members: [
    { job: "bothEndsIn", parts: ["form.vowelSeries.backFront"] },
    { job: "secondEndOut", parts: ["form.vowelSeries.closeFront"] },
    { job: "outsideOnly", parts: ["form.vowelSeries.closeOpen"] },
    { job: "bothEndsOut", parts: ["form.vowelSeries.closeBack"] },
    { job: "inOrder", parts: ["form.vowelSeries.openBack"] },
  ],
} satisfies FormTable;
