// The endings a content root is glossed under when building the gloss index (glosses.md#round-trip).
import type { FormTable } from "../types.js";

export const ENDINGS_FORMS = {
  name: "parser.ENDINGS",
  members: [
    { job: "concrete", same: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" },
    { job: "abstract", same: "parser.WORD_ENDING_CONSTRUCTIONS.abstract" },
    { job: "named", same: "parser.WORD_ENDING_CONSTRUCTIONS.named" },
  ],
} satisfies FormTable;
