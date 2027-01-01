// The ten vowels and vowel pairs of the reusable vowel series (joins.md#join-type-vowel-series): a part the word grammar
// names where a series sits outside a join word (a hook's vowels, a seam's, a tag's, an urge's). A single vowel names its
// letter, and a trade of the series moves the vowel alone, never the letter (form-tables.md#code-table).
import type { FormTable } from "../claim-types.js";

export const VOWEL_SERIES_FORMS = {
  name: "form.vowelSeries",
  members: [
    { job: "open", same: "form.letter.openVowel" },
    { job: "front", same: "form.letter.frontVowel" },
    { job: "back", same: "form.letter.backVowel" },
    { job: "close", same: "form.letter.closeVowel" },
    { job: "openBack", form: "ao" }, // whole: a vowel of its own, which a trade moves as one
    { job: "openFront", form: "ae" }, // whole: a vowel of its own, which a trade moves as one
    { job: "backFront", form: "oe" }, // whole: a vowel of its own, which a trade moves as one
    { job: "closeOpen", form: "ua" }, // whole: a vowel of its own, which a trade moves as one
    { job: "closeFront", form: "ue" }, // whole: a vowel of its own, which a trade moves as one
    { job: "closeBack", form: "uo" }, // whole: a vowel of its own, which a trade moves as one
  ],
} satisfies FormTable;
