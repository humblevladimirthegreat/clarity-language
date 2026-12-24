// The hooks that sit between phrases in the clause, closed, open and named (in-clause-hooks.md#in-clause).
import type { FormTable } from "../types.js";

export const HOOK_IN_CLAUSE_FORMS = {
  name: "parser.HOOK_IN_CLAUSE",
  members: [
    { job: "including", same: "parser.HOOK_EXTRA_NOUN.in" },
    { job: "includingOpen", same: "parser.HOOK_EXTRA_NOUN.amid" },
    { job: "includingNamed", same: "parser.HOOK_EXTRA_NOUN.inNamed" },
    { job: "rather", same: "parser.HOOK_EXTRA_NOUN.for", cue: "still A" },
    { job: "ratherOpen", same: "parser.HOOK_EXTRA_NOUN.usedBy" },
    { job: "instead", same: "parser.HOOK_EXTRA_NOUN.at", cue: "B replaces A" },
    { job: "insteadOpen", same: "parser.HOOK_EXTRA_NOUN.near" },
    { job: "except", same: "parser.HOOK_EXTRA_NOUN.from" },
    { job: "exceptOpen", same: "parser.HOOK_EXTRA_NOUN.awayFrom" },
    { job: "ratherNamed", same: "parser.HOOK_EXTRA_NOUN.forNamed" },
    { job: "insteadNamed", same: "parser.HOOK_EXTRA_NOUN.atNamed" },
    { job: "exceptNamed", same: "parser.HOOK_EXTRA_NOUN.fromNamed" },
  ],
} satisfies FormTable;
