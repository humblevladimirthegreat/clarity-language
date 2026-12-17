// The role letters that have a join token (join-limits.md#allowed-joins-by-pos).
import type { FormTable } from "../types.js";

export const JOIN_BY_POS_FORMS = {
  name: "parser.JOIN_BY_POS",
  members: [
    { job: "subject", same: "form.roleLetter.subject" },
    { job: "object", same: "form.roleLetter.object" },
    { job: "extraNoun", same: "form.roleLetter.extraNoun" },
    { job: "adjective", same: "form.roleLetter.adjective" },
    { job: "nextDescriber", same: "form.roleLetter.nextDescriber" },
    { job: "adverb", same: "form.roleLetter.adverb" },
    { job: "stance", same: "form.roleLetter.stance" },
    { job: "verb", same: "form.roleLetter.verb" },
    { job: "joiner", same: "form.roleLetter.joiner" },
  ],
} satisfies FormTable;
