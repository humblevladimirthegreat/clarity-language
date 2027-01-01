// The rank series that order rather than equate (rank-joins.md#rank-joins).
import type { JobList } from "../claim-types.js";

export const SCALE_SERIES_JOBS = {
  name: "parser.SCALE_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["rankMore", "inOrder", "rankLess"],
} satisfies JobList;
