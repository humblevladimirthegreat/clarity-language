// The join series vowels as the members of the `join.*` ids (joins.md#join-type-vowel-series).
import type { FormTable } from "../types.js";

export const JOIN_SERIES_CONSTRUCTIONS_FORMS = {
  name: "parser.JOIN_SERIES_CONSTRUCTIONS",
  members: [
    { job: "and", same: "parser.JOIN_SERIES.and" },
    { job: "rankMore", same: "parser.JOIN_SERIES.rank/more" },
    { job: "inOrder", same: "parser.JOIN_SERIES.in-order" },
    { job: "not", same: "parser.JOIN_SERIES.not" },
    { job: "everythingBut", same: "parser.JOIN_SERIES.everything-but" },
    { job: "rankLess", same: "parser.JOIN_SERIES.rank/less" },
    { job: "orExactlyOne", same: "parser.JOIN_SERIES.or-exactly-one" },
    { job: "andOr", same: "parser.JOIN_SERIES.and/or" },
    { job: "equalRank", same: "parser.JOIN_SERIES.equal-rank" },
    { job: "anythingBut", same: "parser.JOIN_SERIES.anything-but" },
  ],
} satisfies FormTable;
