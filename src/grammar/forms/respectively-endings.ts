// The endings of an and-list join that *respectively* may sit on (list-structure.md#respectively).
import type { FormTable } from "../types.js";

export const RESPECTIVELY_ENDINGS_FORMS = {
  name: "parser.RESPECTIVELY_ENDINGS",
  members: [
    { job: "concrete", same: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" },
    { job: "abstract", same: "parser.WORD_ENDING_CONSTRUCTIONS.abstract" },
  ],
} satisfies FormTable;
