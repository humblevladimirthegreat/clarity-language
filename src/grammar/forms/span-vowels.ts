// The stacked vowels of the range hooks (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const SPAN_VOWELS_FORMS = {
  name: "parser.SPAN_VOWELS",
  members: [
    { job: "bothEndsIn", form: "oe" },
    { job: "secondEndOut", form: "ue" },
    { job: "outsideOnly", form: "ua" },
    { job: "bothEndsOut", form: "uo" },
    { job: "inOrder", form: "ao" },
  ],
} satisfies FormTable;
