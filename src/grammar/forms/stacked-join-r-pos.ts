// The role letters on which a stacked join's `-r` is rejected (join-limits.md#allowed-joins-by-pos).
import type { JobList } from "../claim-types.js";

export const STACKED_JOIN_R_POS_JOBS = {
  name: "parser.STACKED_JOIN_R_POS",
  of: "form.roleLetter",
  jobs: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber"],
} satisfies JobList;
