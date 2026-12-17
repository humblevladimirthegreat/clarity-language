// The number markers, written and spoken, that a range end's kind is read from (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const SPAN_ENDPOINT_KIND_FORMS = {
  name: "parser.SPAN_ENDPOINT_KIND",
  members: [
    { job: "plus", form: "+" },
    { job: "minus", form: "-" },
    { job: "plusSpoken", form: "ra" },
    { job: "minusSpoken", form: "ru" },
    { job: "rank", form: "#" },
    { job: "rankFromEnd", form: "#-" },
    { job: "rankSpoken", form: "ro" },
    { job: "rankFromEndSpoken", form: "ruo" },
    { job: "label", form: "_" },
    { job: "labelSpoken", form: "re" },
    { job: "labelRankSpoken", form: "roe" },
    { job: "negativeLabel", form: "_-" },
    { job: "negativeLabelSpoken", form: "rue" },
  ],
} satisfies FormTable;
