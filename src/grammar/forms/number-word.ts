// The syllables of a spoken number that are no digit or marker (digitless-exponents.md, measures-and-percent.md,
// digitless-exponents.md#group-separator): a part the word grammar names.
import type { FormTable } from "../types.js";

export const NUMBER_WORD_FORMS = {
  name: "form.numberWord",
  members: [
    { job: "exponentUp", form: "wa" }, // whole: a number word's own syllable
    { job: "exponentDown", form: "wu" }, // whole: a number word's own syllable
    { job: "exponentEnd", form: "ya" }, // whole: a number word's own syllable
    { job: "decimalPoint", form: "ye" }, // whole: a number word's own syllable
    { job: "percentagePoints", form: "yu" }, // whole: a number word's own syllable
    { job: "percent", form: "yo" }, // whole: a number word's own syllable
    { job: "groupSeparator", form: "the", cue: "order, by its vowel" }, // whole: a number word's own syllable
  ],
} satisfies FormTable;
