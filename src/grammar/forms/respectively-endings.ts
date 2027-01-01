// The endings of an and-list join that *respectively* may sit on (list-structure.md#respectively).
import type { JobList } from "../claim-types.js";

export const RESPECTIVELY_ENDINGS_JOBS = {
  name: "parser.RESPECTIVELY_ENDINGS",
  of: "parser.WORD_ENDING_CONSTRUCTIONS",
  jobs: ["concrete", "abstract"],
} satisfies JobList;
