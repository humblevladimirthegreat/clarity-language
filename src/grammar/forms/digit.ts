// The digit syllables, zero to nine (numbers.md#counts): a part of the number words.
import type { FormTable } from "../types.js";

export const DIGIT_FORMS = {
  name: "form.digit",
  members: [
    { job: "zero", form: "mo" },
    { job: "one", form: "ba" },
    { job: "two", form: "do" },
    { job: "three", form: "ge" },
    { job: "four", form: "hu" },
    { job: "five", form: "za" },
    { job: "six", form: "vo" },
    { job: "seven", form: "re" },
    { job: "eight", form: "lu" },
    { job: "nine", form: "na" },
  ],
} satisfies FormTable;
