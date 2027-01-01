// The series whose shared item ranks or equates (rank-joins.md#rank-joins).
import type { JobList } from "../claim-types.js";

export const RANK_SERIES_JOBS = {
  name: "parser.RANK_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["rankMore", "inOrder", "rankLess", "equalRank"],
} satisfies JobList;
