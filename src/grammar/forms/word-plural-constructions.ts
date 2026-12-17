// The role letters that take the plural: the members of the `word.plural.*` ids (plurality.md#associative).
import type { FormTable } from "../types.js";

export const WORD_PLURAL_CONSTRUCTIONS_FORMS = {
  name: "parser.WORD_PLURAL_CONSTRUCTIONS",
  members: [
    { job: "subject", same: "form.roleLetter.subject" },
    { job: "object", same: "form.roleLetter.object" },
    { job: "extraNoun", same: "form.roleLetter.extraNoun" },
    { job: "act", same: "form.roleLetter.act" },
    { job: "verb", same: "form.roleLetter.verb" },
    { job: "adjective", same: "form.roleLetter.adjective" },
    { job: "joiner", same: "form.roleLetter.joiner" },
    { job: "stance", same: "form.roleLetter.stance" },
  ],
} satisfies FormTable;
