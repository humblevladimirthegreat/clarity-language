// The join series whose list part binds a scope frame over its clause (rank-joins.md#rank-joins).
import type { FormTable } from "../types.js";

export const BINDER_SERIES_FORMS = {
  name: "parser.BINDER_SERIES",
  members: [
    { job: "everythingBut", same: "parser.JOIN_SERIES.everything-but" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
  ],
} satisfies FormTable;
