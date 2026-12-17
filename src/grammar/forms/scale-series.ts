// The rank series that order rather than equate (rank-joins.md#rank-joins).
import type { FormTable } from "../types.js";

export const SCALE_SERIES_FORMS = {
  name: "parser.SCALE_SERIES",
  members: [
    { job: "rankMore", same: "parser.JOIN_SERIES.rank/more" },
    { job: "inOrder", same: "parser.JOIN_SERIES.in-order" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
  ],
} satisfies FormTable;
