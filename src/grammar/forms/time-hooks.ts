// The hooks an `/h/` hooked join takes (hooked-joins.md#hooked-joins-time).
import type { FormTable } from "../types.js";

export const TIME_HOOKS_FORMS = {
  name: "parser.TIME_HOOKS",
  members: [
    { job: "in", same: "parser.HOOK_EXTRA_NOUN.in" },
    { job: "at", same: "parser.HOOK_EXTRA_NOUN.at" },
    { job: "from", same: "parser.HOOK_EXTRA_NOUN.from" },
    { job: "toward", same: "parser.HOOK_EXTRA_NOUN.toward" },
    { job: "through", same: "parser.HOOK_EXTRA_NOUN.through" },
    { job: "near", same: "parser.HOOK_EXTRA_NOUN.near" },
    { job: "amid", same: "parser.HOOK_EXTRA_NOUN.amid" },
    { job: "inTheDirectionOf", same: "parser.HOOK_EXTRA_NOUN.inTheDirectionOf" },
    { job: "inThere", same: "parser.HOOK_EXTRA_NOUN.inThere" },
    { job: "there", same: "parser.HOOK_EXTRA_NOUN.there" },
    { job: "fromThere", same: "parser.HOOK_EXTRA_NOUN.fromThere" },
  ],
} satisfies FormTable;
