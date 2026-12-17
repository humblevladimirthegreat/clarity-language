// The join vowels that stand alone as a word, each with its reading (joins.md#join-type-vowel-series).
import type { FormTable } from "../types.js";

export const JOIN_JOB_STANDALONE_FORMS = {
  name: "parser.JOIN_JOB_STANDALONE",
  members: [
    { job: "none", form: "a" },
    { job: "noOptions", form: "e" },
    { job: "no", form: "u" },
    { job: "everything", form: "ua" },
    { job: "anythingGoes", form: "ue" },
  ],
} satisfies FormTable;
