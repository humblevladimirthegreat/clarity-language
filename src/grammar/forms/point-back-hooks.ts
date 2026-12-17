// The hooks whose free `-r` points back (in-clause-hooks.md#hook-resume).
import type { FormTable } from "../types.js";

export const POINT_BACK_HOOKS_FORMS = {
  name: "parser.POINT_BACK_HOOKS",
  members: [
    { job: "inThere", same: "parser.HOOK_EXTRA_NOUN.inThere" },
    { job: "withIt", same: "parser.HOOK_EXTRA_NOUN.withIt" },
    { job: "there", same: "parser.HOOK_EXTRA_NOUN.there" },
    { job: "fromThere", same: "parser.HOOK_EXTRA_NOUN.fromThere" },
    { job: "throughThere", same: "parser.HOOK_EXTRA_NOUN.throughThere" },
    { job: "forThat", same: "parser.HOOK_EXTRA_NOUN.forThat" },
    { job: "onIt", same: "parser.HOOK_EXTRA_NOUN.onIt" },
  ],
} satisfies FormTable;
