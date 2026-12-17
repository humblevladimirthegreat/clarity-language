// The series whose shared item ranks or equates (rank-joins.md#rank-joins).
import type { FormTable } from "../types.js";

export const RANK_SERIES_FORMS = {
  name: "parser.RANK_SERIES",
  members: [
    { job: "rankMore", same: "parser.JOIN_SERIES.rank/more" },
    { job: "inOrder", same: "parser.JOIN_SERIES.in-order" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
    { job: "equalRank", same: "parser.JOIN_SERIES.equal-rank" },
  ],
} satisfies FormTable;
