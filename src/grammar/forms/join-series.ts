// The join series vowels, each with its job (joins.md#join-type-vowel-series): the part every other series set names.
import type { FormTable } from "../types.js";

export const JOIN_SERIES_FORMS = {
  name: "parser.JOIN_SERIES",
  members: [
    { job: "and", form: "a" },
    { job: "rank/more", form: "o" },
    { job: "in-order", form: "ao" },
    { job: "not", form: "u" },
    { job: "everything-but", form: "ua" },
    { job: "rank/less", form: "uo" },
    { job: "or-exactly-one", form: "e" },
    { job: "and/or", form: "ae" },
    { job: "equal-rank", form: "oe" },
    { job: "anything-but", form: "ue" },
  ],
} satisfies FormTable;
