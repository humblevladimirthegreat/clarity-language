// The word endings: the members of the `word.ending.*` ids (word-endings.md#concrete-l). A composed ending is made of the
// endings it joins, a resume's sense after **-r** (resume-sense.md#resume-sense).
import type { FormTable } from "../claim-types.js";

export const WORD_ENDING_CONSTRUCTIONS_FORMS = {
  name: "parser.WORD_ENDING_CONSTRUCTIONS",
  members: [
    { job: "concrete", form: "l" },
    { job: "abstract", form: "m" },
    { job: "named", form: "n" },
    { job: "nameInstance", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.concrete", "parser.WORD_ENDING_CONSTRUCTIONS.named"] },
    { job: "resume", form: "r" },
    { job: "standInLocked", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.resume", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "standInOpen", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.resume", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "standInNamed", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.resume", "parser.WORD_ENDING_CONSTRUCTIONS.named"] },
    { job: "standInBack", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.resume", "form.letter.dentalFricative"] },
  ],
} satisfies FormTable;
