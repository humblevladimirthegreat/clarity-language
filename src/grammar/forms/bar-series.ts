// The rank fences whose comparee may be a `/th/` stance bar (stance-bars.md#every-bar).
import type { FormTable } from "../types.js";

export const BAR_SERIES_FORMS = {
  name: "parser.BAR_SERIES",
  members: [
    { job: "rankMore", same: "parser.JOIN_SERIES.rank/more" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
    { job: "equalRank", same: "parser.JOIN_SERIES.equal-rank" },
  ],
} satisfies FormTable;
