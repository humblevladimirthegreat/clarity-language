// The sentence linkers, each less its leading `x`: root and ending (sentence-linkers.md#sentence-linkers).
import type { FormTable } from "../types.js";

export const LINKER_ENGLISH_FORMS = {
  name: "parser.LINKER_ENGLISH",
  members: [
    { job: "therefore", form: "ahom" },
    { job: "itFollows", form: "ahol" },
    { job: "however", form: "ezem" },
    { job: "nevertheless", form: "ezel" },
    { job: "meanwhile", form: "ugorom" },
    { job: "next", form: "evewom" },
    { job: "but", form: "ugohum" },
    { job: "onTheContrary", form: "ugohul" },
    { job: "byTheWay", form: "avedam" },
  ],
} satisfies FormTable;
