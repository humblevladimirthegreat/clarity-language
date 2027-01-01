// The rank fences whose comparee may be a `/th/` stance bar (stance-bars.md#every-bar).
import type { JobList } from "../claim-types.js";

export const BAR_SERIES_JOBS = {
  name: "parser.BAR_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["rankMore", "rankLess", "equalRank"],
} satisfies JobList;
