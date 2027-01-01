// The letter names a spoken code spells its letters with (letter-names.md#letter-names): each job is the letter's own
// in `form.letter`, whose spelling the code holds.
import type { FormTable } from "../claim-types.js";

export const LETTER_NAME_FORMS = {
  name: "form.letterName",
  members: [
    { job: "labialStop", form: "bu" }, // whole: a letter's own name
    { job: "alveolarStop", form: "de" }, // whole: a letter's own name
    { job: "velarStop", form: "go" }, // whole: a letter's own name
    { job: "glottalFricative", form: "ha" }, // whole: a letter's own name
    { job: "alveolarFricative", form: "zu" }, // whole: a letter's own name
    { job: "labiodentalFricative", form: "ve" }, // whole: a letter's own name
    { job: "approximant", form: "ro" }, // whole: a letter's own name
    { job: "lateral", form: "la" }, // whole: a letter's own name
    { job: "alveolarNasal", form: "nu" }, // whole: a letter's own name
    { job: "labialNasal", form: "me" }, // whole: a letter's own name
    { job: "dentalFricative", form: "tho" }, // whole: a letter's own name
    { job: "labialGlide", form: "wa" }, // whole: a letter's own name
    { job: "palatalGlide", form: "yu" }, // whole: a letter's own name
  ],
} satisfies FormTable;
