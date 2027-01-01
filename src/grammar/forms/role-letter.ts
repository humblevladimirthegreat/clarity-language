// The role letters as a part of the sets that list one form per role letter (clause.md#role-letters).
import type { FormTable } from "../claim-types.js";

export const ROLE_LETTER_FORMS = {
  name: "form.roleLetter",
  members: [
    { job: "subject", form: "z" },
    { job: "object", form: "d" },
    { job: "extraNoun", form: "b" },
    { job: "verb", form: "v" },
    { job: "adjective", form: "g" },
    { job: "nextDescriber", form: "w" },
    { job: "adverb", form: "h" },
    { job: "stance", form: "th" },
    { job: "joiner", form: "x" },
    { job: "act", form: "y" },
  ],
} satisfies FormTable;
