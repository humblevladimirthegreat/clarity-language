// The bare restrictors an `/h/` hooked join bounds: series and ending (restrictors.md#restrictors).
import type { FormTable } from "../types.js";

export const TIME_JOINS_FORMS = {
  name: "parser.TIME_JOINS",
  members: [
    { job: "never", same: "parser.HOOK_EXTRA_NOUN.in" },
    { job: "neverAsFarAsKnown", same: "parser.HOOK_EXTRA_NOUN.amid" },
    { job: "always", same: "parser.HOOK_EXTRA_NOUN.outOf" },
    { job: "usually", same: "parser.HOOK_EXTRA_NOUN.outFromAmong" },
    { job: "sometimes", same: "parser.HOOK_EXTRA_NOUN.inThere" },
    { job: "anytime", same: "parser.HOOK_EXTRA_NOUN.there" },
    { job: "someOtherTime", same: "parser.HOOK_EXTRA_NOUN.fromThere" },
    { job: "preferredTime", same: "parser.HOOK_EXTRA_NOUN.forThat" },
  ],
} satisfies FormTable;
