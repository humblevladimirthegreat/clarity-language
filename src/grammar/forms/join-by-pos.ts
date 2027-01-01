// The role letters that have a join token (join-limits.md#allowed-joins-by-pos).
import type { JobList } from "../claim-types.js";

export const JOIN_BY_POS_JOBS = {
  name: "parser.JOIN_BY_POS",
  of: "form.roleLetter",
  jobs: ["subject", "object", "extraNoun", "adjective", "nextDescriber", "adverb", "stance", "verb", "joiner"],
} satisfies JobList;
