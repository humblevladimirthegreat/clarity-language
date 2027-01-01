// The letters of the alphabet, each with the sound it names (phonology.md): a part the word grammar's letter
// rules name, the root vowels and onsets among them.
import type { FormTable } from "../claim-types.js";

export const LETTER_FORMS = {
  name: "form.letter",
  members: [
    { job: "openVowel", form: "a" },
    { job: "frontVowel", form: "e" },
    { job: "backVowel", form: "o" },
    { job: "closeVowel", form: "u" },
    { job: "glottalFricative", form: "h" },
    { job: "labialGlide", form: "w" },
    { job: "alveolarStop", form: "d" },
    { job: "palatalGlide", form: "y" },
    { job: "labialStop", form: "b" },
    { job: "velarStop", form: "g" },
    { job: "alveolarFricative", form: "z" },
    { job: "labialNasal", form: "m" },
    { job: "alveolarNasal", form: "n" },
    { job: "labiodentalFricative", form: "v" },
    { job: "lateral", form: "l" },
    { job: "approximant", form: "r" },
    { job: "dentalFricative", form: "th" },
    { job: "postalveolarFricative", form: "x" },
  ],
} satisfies FormTable;
