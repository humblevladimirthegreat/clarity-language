// The clause joins that take sequence `-n` (clause-sequence.md#clause-sequence).
import type { FormTable } from "../types.js";

export const SEQUENCE_SERIES_FORMS = {
  name: "parser.SEQUENCE_SERIES",
  members: [
    { job: "and", same: "parser.JOIN_SERIES.and" },
    { job: "orExactlyOne", same: "parser.JOIN_SERIES.or-exactly-one" },
    { job: "not", same: "parser.JOIN_SERIES.not" },
    { job: "andOr", same: "parser.JOIN_SERIES.and/or" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
  ],
} satisfies FormTable;
