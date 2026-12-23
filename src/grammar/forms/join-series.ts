// The join series vowels, each with its job (joins.md#join-type-vowel-series) and made of its member of the vowel series:
// the part every other series set names.
import type { FormTable } from "../types.js";

export const JOIN_SERIES_FORMS = {
  name: "parser.JOIN_SERIES",
  members: [
    { job: "and", parts: ["form.vowelSeries.open"] },
    { job: "rank/more", parts: ["form.vowelSeries.back"] },
    { job: "in-order", parts: ["form.vowelSeries.openBack"] },
    { job: "not", parts: ["form.vowelSeries.close"] },
    { job: "everything-but", parts: ["form.vowelSeries.closeOpen"] },
    { job: "rank/less", parts: ["form.vowelSeries.closeBack"] },
    { job: "or-exactly-one", parts: ["form.vowelSeries.front"] },
    { job: "and/or", parts: ["form.vowelSeries.openFront"] },
    { job: "equal-rank", parts: ["form.vowelSeries.backFront"] },
    { job: "anything-but", parts: ["form.vowelSeries.closeFront"] },
  ],
} satisfies FormTable;
