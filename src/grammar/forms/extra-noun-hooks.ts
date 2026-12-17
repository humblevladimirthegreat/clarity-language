// The extra-noun hooks a hook compound fuses, stacked vowels first (hook-compounds.md#hook-compounds).
import type { FormTable } from "../types.js";

export const EXTRA_NOUN_HOOKS_FORMS = {
  name: "parser.EXTRA_NOUN_HOOKS",
  members: [
    { job: "on", same: "parser.HOOK_EXTRA_NOUN.on" },
    { job: "over", same: "parser.HOOK_EXTRA_NOUN.over" },
    { job: "using", same: "parser.HOOK_EXTRA_NOUN.using" },
    { job: "by", same: "parser.HOOK_EXTRA_NOUN.by" },
    { job: "toward", same: "parser.HOOK_EXTRA_NOUN.toward" },
    { job: "inTheDirectionOf", same: "parser.HOOK_EXTRA_NOUN.inTheDirectionOf" },
    { job: "outOf", same: "parser.HOOK_EXTRA_NOUN.outOf" },
    { job: "outFromAmong", same: "parser.HOOK_EXTRA_NOUN.outFromAmong" },
    { job: "through", same: "parser.HOOK_EXTRA_NOUN.through" },
    { job: "byWayOf", same: "parser.HOOK_EXTRA_NOUN.byWayOf" },
    { job: "against", same: "parser.HOOK_EXTRA_NOUN.against" },
    { job: "contraryTo", same: "parser.HOOK_EXTRA_NOUN.contraryTo" },
    { job: "in", same: "parser.HOOK_EXTRA_NOUN.in" },
    { job: "amid", same: "parser.HOOK_EXTRA_NOUN.amid" },
    { job: "at", same: "parser.HOOK_EXTRA_NOUN.at" },
    { job: "near", same: "parser.HOOK_EXTRA_NOUN.near" },
    { job: "for", same: "parser.HOOK_EXTRA_NOUN.for" },
    { job: "usedBy", same: "parser.HOOK_EXTRA_NOUN.usedBy" },
    { job: "from", same: "parser.HOOK_EXTRA_NOUN.from" },
    { job: "awayFrom", same: "parser.HOOK_EXTRA_NOUN.awayFrom" },
  ],
} satisfies FormTable;
