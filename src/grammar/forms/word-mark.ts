// The marks inside a word that are no role letter, ending or series (clause.md#extra-nouns, compounds.md,
// label-seams.md#label-reach, numeric-derivation.md): a part the word grammar names. The approximate seam is the seam after
// the open ending **-m**.
import type { FormTable } from "../types.js";

export const WORD_MARK_FORMS = {
  name: "form.wordMark",
  members: [
    { job: "hosted", same: "form.letter.lateral" },
    { job: "roleMarker", same: "form.letter.labialGlide", cue: "*we call it*" },
    { job: "compoundSeam", same: "form.letter.postalveolarFricative", cue: "plus" },
    { job: "reachSeam", same: "form.letter.dentalFricative" },
    { job: "approximateSeam", parts: ["parser.WORD_ENDING_CONSTRUCTIONS.abstract", "form.wordMark.compoundSeam"] },
  ],
} satisfies FormTable;
