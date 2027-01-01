// The six degree words on `/w/`, weakest to strongest, then completely and sort of (very-and-slightly.md#grading-a-quality).
import type { FormTable } from "../claim-types.js";

export const DEGREE_WORDS_FORMS = {
  name: "parser.DEGREE_WORDS",
  members: [
    { job: "slightly", parts: ["form.roleLetter.nextDescriber", "'ameze'", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "quite", parts: ["form.roleLetter.nextDescriber", "'adowe'", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "very", parts: ["form.roleLetter.nextDescriber", "'elaze'", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "extremely", parts: ["form.roleLetter.nextDescriber", "'ohala'", "parser.WORD_ENDING_CONSTRUCTIONS.concrete"] },
    { job: "completely", parts: ["form.roleLetter.nextDescriber", "'uhura'", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
    { job: "sortOf", parts: ["form.roleLetter.nextDescriber", "'aburo'", "parser.WORD_ENDING_CONSTRUCTIONS.abstract"] },
  ],
} satisfies FormTable;
