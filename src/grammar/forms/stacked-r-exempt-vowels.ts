// The stacked hook vowels whose `-r` is not held to a range between same-role words (ranges.md#ranges).
import type { JobList } from "../types.js";

export const STACKED_R_EXEMPT_VOWELS_JOBS = {
  name: "parser.STACKED_R_EXEMPT_VOWELS",
  of: "parser.JOIN_SERIES",
  jobs: ["inOrder", "andOr", "anythingBut"],
} satisfies JobList;
