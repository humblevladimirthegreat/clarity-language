// The letter names a spoken code spells its letters with (letter-names.md#letter-names): each job is the letter's own
// in `form.letter`, whose spelling the code holds.
import type { FormTable } from "../types.js";

export const LETTER_NAME_FORMS = {
  name: "form.letterName",
  members: [
    { job: "labialStop", form: "bu" },
    { job: "alveolarStop", form: "de" },
    { job: "velarStop", form: "go" },
    { job: "glottalFricative", form: "ha" },
    { job: "alveolarFricative", form: "zu" },
    { job: "labiodentalFricative", form: "ve" },
    { job: "approximant", form: "ro" },
    { job: "lateral", form: "la" },
    { job: "alveolarNasal", form: "nu" },
    { job: "labialNasal", form: "me" },
    { job: "dentalFricative", form: "tho" },
    { job: "labialGlide", form: "wa" },
    { job: "palatalGlide", form: "yu" },
  ],
} satisfies FormTable;
