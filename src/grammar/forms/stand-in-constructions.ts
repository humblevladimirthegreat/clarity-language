// The stand-in series, the four single vowels: the `standIn.*` ids (stand-in-vowels.md#stand-in-vowels).
import type { FormTable } from "../claim-types.js";

export const STAND_IN_CONSTRUCTIONS_FORMS = {
  name: "parser.STAND_IN_CONSTRUCTIONS",
  members: [
    { job: "that", same: "parser.JOIN_SERIES.and" },
    { job: "to", same: "parser.JOIN_SERIES.rankMore" },
    { job: "whether", same: "parser.JOIN_SERIES.orExactlyOne" },
    { job: "lest", same: "parser.JOIN_SERIES.not" },
  ],
} satisfies FormTable;
