// The bare restrictors an `/h/` hooked join bounds, each made of a join series and an ending
// (restrictors.md#restrictors). A restrictor's vowels are the join's, not a hook's, so none is named after the hook it
// shares letters with.
import type { FormTable } from "../claim-types.js";

export const TIME_JOINS_FORMS = {
  name: "parser.TIME_JOINS",
  members: [
    { job: "never", parts: ["parser.JOIN_SERIES.and", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "neverAsFarAsKnown", parts: ["parser.JOIN_SERIES.and", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "always", parts: ["parser.JOIN_SERIES.everythingBut", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "usually", parts: ["parser.JOIN_SERIES.everythingBut", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "sometimes", parts: ["parser.JOIN_SERIES.and", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "anytime", parts: ["parser.JOIN_SERIES.orExactlyOne", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "someOtherTime", parts: ["parser.JOIN_SERIES.not", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "preferredTime", parts: ["parser.JOIN_SERIES.rankMore", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
  ],
} satisfies FormTable;
