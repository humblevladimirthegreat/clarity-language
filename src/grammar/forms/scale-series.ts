// The rank series that order rather than equate (rank-joins.md#rank-joins).
import type { FormTable } from "../types.js";

export const SCALE_SERIES_FORMS = {
  name: "parser.SCALE_SERIES",
  members: [
    { job: "rankMore", same: "parser.JOIN_SERIES.rankMore" },
    { job: "inOrder", same: "parser.JOIN_SERIES.inOrder" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rankLess" },
  ],
} satisfies FormTable;
