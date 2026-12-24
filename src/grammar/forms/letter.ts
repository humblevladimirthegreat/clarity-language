// The letters of the alphabet, each with the sound it names (phonology.md): a part the word grammar's letter
// rules name, the root vowels and onsets among them.
import type { FormTable } from "../types.js";

export const LETTER_FORMS = {
  name: "form.letter",
  members: [
    { job: "openVowel", form: "a", cue: "add another (the other one)" },
    { job: "frontVowel", form: "e", cue: "pick the one (the latest)" },
    { job: "backVowel", form: "o", cue: "own (this sentence)" },
    { job: "closeVowel", form: "u", cue: "not said (unsaid)" },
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
