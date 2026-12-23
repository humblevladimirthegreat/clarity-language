// The ten vowels and vowel pairs of the reusable vowel series (joins.md#join-type-vowel-series): a part the word grammar
// names where a series sits outside a join word (a hook's vowels, a seam's, a tag's, an urge's). A single vowel names its
// letter, and a trade of the series moves the vowel alone, never the letter (grammar-tables.md#code-table).
import type { FormTable } from "../types.js";

export const VOWEL_SERIES_FORMS = {
  name: "form.vowelSeries",
  members: [
    { job: "open", same: "form.letter.openVowel" },
    { job: "front", same: "form.letter.frontVowel" },
    { job: "back", same: "form.letter.backVowel" },
    { job: "close", same: "form.letter.closeVowel" },
    { job: "openBack", form: "ao" },
    { job: "openFront", form: "ae" },
    { job: "backFront", form: "oe" },
    { job: "closeOpen", form: "ua" },
    { job: "closeFront", form: "ue" },
    { job: "closeBack", form: "uo" },
  ],
} satisfies FormTable;
