// The stacked hook vowels whose `-r` is not held to a range between same-role words (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const STACKED_R_EXEMPT_VOWELS_FORMS = {
  name: "parser.STACKED_R_EXEMPT_VOWELS",
  members: [
    { job: "inOrder", same: "parser.JOIN_SERIES.inOrder" },
    { job: "andOr", same: "parser.JOIN_SERIES.andOr" },
    { job: "anythingBut", same: "parser.JOIN_SERIES.anythingBut" },
  ],
} satisfies FormTable;
