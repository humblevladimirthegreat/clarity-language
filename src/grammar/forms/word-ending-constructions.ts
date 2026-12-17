// The word endings: the members of the `word.ending.*` ids (word-endings.md#concrete-l).
import type { FormTable } from "../types.js";

export const WORD_ENDING_CONSTRUCTIONS_FORMS = {
  name: "parser.WORD_ENDING_CONSTRUCTIONS",
  members: [
    { job: "concrete", form: "l" },
    { job: "abstract", form: "m" },
    { job: "named", form: "n" },
    { job: "nameInstance", form: "ln" },
    { job: "resume", form: "r" },
    { job: "standInLocked", form: "rl" },
    { job: "standInOpen", form: "rm" },
    { job: "standInNamed", form: "rn" },
    { job: "standInBack", form: "rth" },
  ],
} satisfies FormTable;
