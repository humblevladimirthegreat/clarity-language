// The syllables of a spoken number that are no digit or marker (digitless-exponents.md, measures-and-percent.md,
// digitless-exponents.md#group-separator): a part the word grammar names.
import type { FormTable } from "../types.js";

export const NUMBER_WORD_FORMS = {
  name: "form.numberWord",
  members: [
    { job: "exponentUp", form: "wa" },
    { job: "exponentDown", form: "wu" },
    { job: "exponentEnd", form: "ya" },
    { job: "decimalPoint", form: "ye" },
    { job: "percentagePoints", form: "yu" },
    { job: "percent", form: "yo" },
    { job: "groupSeparator", form: "the" },
  ],
} satisfies FormTable;
