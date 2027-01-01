// The clause joins that take sequence `-n` (clause-sequence.md#clause-sequence).
import type { JobList } from "../claim-types.js";

export const SEQUENCE_SERIES_JOBS = {
  name: "parser.SEQUENCE_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["and", "orExactlyOne", "not", "andOr", "rankLess"],
} satisfies JobList;
