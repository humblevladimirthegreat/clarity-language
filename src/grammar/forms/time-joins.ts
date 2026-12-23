// The bare restrictors an `/h/` hooked join bounds, each made of a vowel of the series and an ending
// (restrictors.md#restrictors). A restrictor's vowels are the join's, not a hook's, so none is named after the hook it
// shares letters with.
import type { FormTable } from "../types.js";

export const TIME_JOINS_FORMS = {
  name: "parser.TIME_JOINS",
  members: [
    { job: "never", parts: ["form.vowelSeries.open", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "neverAsFarAsKnown", parts: ["form.vowelSeries.open", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "always", parts: ["form.vowelSeries.closeOpen", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "usually", parts: ["form.vowelSeries.closeOpen", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "sometimes", parts: ["form.vowelSeries.open", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "anytime", parts: ["form.vowelSeries.front", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "someOtherTime", parts: ["form.vowelSeries.close", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "preferredTime", parts: ["form.vowelSeries.back", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
  ],
} satisfies FormTable;
