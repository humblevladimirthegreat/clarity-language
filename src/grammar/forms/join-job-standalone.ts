// The join vowels that stand alone as a word, each with its reading (joins.md#join-type-vowel-series): join series
// members, read standalone.
import type { FormTable } from "../claim-types.js";

export const JOIN_JOB_STANDALONE_FORMS = {
  name: "parser.JOIN_JOB_STANDALONE",
  members: [
    { job: "none", same: "parser.JOIN_SERIES.and" },
    { job: "noOptions", same: "parser.JOIN_SERIES.orExactlyOne" },
    { job: "no", same: "parser.JOIN_SERIES.not" },
    { job: "everything", same: "parser.JOIN_SERIES.everythingBut" },
    { job: "anythingGoes", same: "parser.JOIN_SERIES.anythingBut" },
  ],
} satisfies FormTable;
