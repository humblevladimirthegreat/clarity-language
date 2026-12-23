// The series whose shared item ranks or equates (rank-joins.md#rank-joins).
import type { FormTable } from "../types.js";

export const RANK_SERIES_FORMS = {
  name: "parser.RANK_SERIES",
  members: [
    { job: "rankMore", same: "parser.JOIN_SERIES.rankMore" },
    { job: "inOrder", same: "parser.JOIN_SERIES.inOrder" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rankLess" },
    { job: "equalRank", same: "parser.JOIN_SERIES.equalRank" },
  ],
} satisfies FormTable;
