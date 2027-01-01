// The digit syllables, zero to nine (numbers.md#counts): a part of the number words.
import type { FormTable } from "../claim-types.js";

export const DIGIT_FORMS = {
  name: "form.digit",
  members: [
    { job: "zero", form: "mo" }, // whole: a digit's own syllable
    { job: "one", form: "ba" }, // whole: a digit's own syllable
    { job: "two", form: "do" }, // whole: a digit's own syllable
    { job: "three", form: "ge" }, // whole: a digit's own syllable
    { job: "four", form: "hu" }, // whole: a digit's own syllable
    { job: "five", form: "za" }, // whole: a digit's own syllable
    { job: "six", form: "vo" }, // whole: a digit's own syllable
    { job: "seven", form: "re" }, // whole: a digit's own syllable
    { job: "eight", form: "lu" }, // whole: a digit's own syllable
    { job: "nine", form: "na" }, // whole: a digit's own syllable
  ],
} satisfies FormTable;
