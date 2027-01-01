// The join series vowels, each with its job, which the `join.*` ids name (joins.md#join-type-vowel-series), and made of its member of the vowel series:
// the part every other series set names.
import type { FormTable } from "../claim-types.js";

export const JOIN_SERIES_FORMS = {
  name: "parser.JOIN_SERIES",
  members: [
    { job: "and", parts: ["form.vowelSeries.open"] },
    { job: "rankMore", parts: ["form.vowelSeries.back"] },
    { job: "inOrder", parts: ["form.vowelSeries.openBack"] },
    { job: "not", parts: ["form.vowelSeries.close"] },
    { job: "everythingBut", parts: ["form.vowelSeries.closeOpen"] },
    { job: "rankLess", parts: ["form.vowelSeries.closeBack"] },
    { job: "orExactlyOne", parts: ["form.vowelSeries.front"] },
    { job: "andOr", parts: ["form.vowelSeries.openFront"] },
    { job: "equalRank", parts: ["form.vowelSeries.backFront"] },
    { job: "anythingBut", parts: ["form.vowelSeries.closeFront"] },
  ],
} satisfies FormTable;
