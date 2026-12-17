// The single-vowel `/y/` join words' vowels, the `force.*` ids less `soft` (firm-soft.md): a part of FORCE_CONSTRUCTIONS.
import type { FormTable } from "../types.js";

export const FORCE_VOWEL_FORMS = {
  name: "form.forceVowel",
  members: [
    { job: "and", same: "parser.JOIN_SERIES.and" },
    { job: "rankMore", same: "parser.JOIN_SERIES.rank/more" },
    { job: "orExactlyOne", same: "parser.JOIN_SERIES.or-exactly-one" },
    { job: "not", same: "parser.JOIN_SERIES.not" },
  ],
} satisfies FormTable;
