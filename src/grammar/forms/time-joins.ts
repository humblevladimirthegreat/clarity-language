// The bare restrictors an `/h/` hooked join bounds: series and ending (restrictors.md#restrictors). A restrictor's
// vowels are the join's, not a hook's, so each is spelled here rather than named after the hook it shares letters with.
import type { FormTable } from "../types.js";

export const TIME_JOINS_FORMS = {
  name: "parser.TIME_JOINS",
  members: [
    { job: "never", form: "al" },
    { job: "neverAsFarAsKnown", form: "am" },
    { job: "always", form: "ual" },
    { job: "usually", form: "uam" },
    { job: "sometimes", form: "ar" },
    { job: "anytime", form: "er" },
    { job: "someOtherTime", form: "ur" },
    { job: "preferredTime", form: "or" },
  ],
} satisfies FormTable;
