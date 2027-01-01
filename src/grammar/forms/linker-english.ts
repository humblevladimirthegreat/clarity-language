// The sentence linkers, each the root and the ending of its closed word, which follow its role letter
// (sentence-linkers.md#sentence-linkers).
import type { FormTable } from "../claim-types.js";

export const LINKER_ENGLISH_FORMS = {
  name: "parser.LINKER_ENGLISH",
  members: [
    { job: "therefore", same: "closed.linker.therefore", part: "rootEnding" },
    { job: "itFollows", same: "closed.linker.itFollows", part: "rootEnding" },
    { job: "however", same: "closed.linker.however", part: "rootEnding" },
    { job: "nevertheless", same: "closed.linker.nevertheless", part: "rootEnding" },
    { job: "meanwhile", same: "closed.linker.meanwhile", part: "rootEnding" },
    { job: "next", same: "closed.linker.next", part: "rootEnding" },
    { job: "but", same: "closed.linker.but", part: "rootEnding" },
    { job: "onTheContrary", same: "closed.linker.onTheContrary", part: "rootEnding" },
    { job: "byTheWay", same: "closed.linker.byTheWay", part: "rootEnding" },
  ],
} satisfies FormTable;
