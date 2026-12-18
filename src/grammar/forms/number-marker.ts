// The spoken number markers, `r` and a vowel series, each the spoken form of a written marker
// (number-markers.md#writing-preferred-shorthand): a part the range ends and the number words name.
import type { FormTable } from "../types.js";

export const NUMBER_MARKER_FORMS = {
  name: "form.numberMarker",
  members: [
    { job: "plus", form: "ra" },
    { job: "minus", form: "ru" },
    { job: "rank", form: "ro" },
    { job: "rankFromEnd", form: "ruo" },
    { job: "label", form: "re" },
    { job: "labelRank", form: "roe" },
    { job: "negativeLabel", form: "rue" },
    { job: "errorBound", form: "rua" },
  ],
} as const satisfies FormTable;
