// The role letters on which a stacked join's `-r` is rejected (join-limits.md#allowed-joins-by-pos).
import type { FormTable } from "../types.js";

export const STACKED_JOIN_R_POS_FORMS = {
  name: "parser.STACKED_JOIN_R_POS",
  members: [
    { job: "subject", same: "form.roleLetter.subject" },
    { job: "object", same: "form.roleLetter.object" },
    { job: "extraNoun", same: "form.roleLetter.extraNoun" },
    { job: "verb", same: "form.roleLetter.verb" },
    { job: "joiner", same: "form.roleLetter.joiner" },
    { job: "adjective", same: "form.roleLetter.adjective" },
    { job: "adverb", same: "form.roleLetter.adverb" },
    { job: "nextDescriber", same: "form.roleLetter.nextDescriber" },
  ],
} satisfies FormTable;
