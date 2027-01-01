// The join series whose list part binds a scope frame over its clause (rank-joins.md#rank-joins).
import type { JobList } from "../claim-types.js";

export const BINDER_SERIES_JOBS = {
  name: "parser.BINDER_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["everythingBut", "rankLess"],
} satisfies JobList;
