// The sentence linkers, each less its leading `x`: root and ending (sentence-linkers.md#sentence-linkers).
import type { FormTable } from "../types.js";

export const LINKER_ENGLISH_FORMS = {
  name: "parser.LINKER_ENGLISH",
  members: [
    { job: "therefore", same: "closed.linker.therefore", dropStart: "form.roleLetter.joiner" },
    { job: "itFollows", same: "closed.linker.itFollows", dropStart: "form.roleLetter.joiner" },
    { job: "however", same: "closed.linker.however", dropStart: "form.roleLetter.joiner" },
    { job: "nevertheless", same: "closed.linker.nevertheless", dropStart: "form.roleLetter.joiner" },
    { job: "meanwhile", same: "closed.linker.meanwhile", dropStart: "form.roleLetter.joiner" },
    { job: "next", same: "closed.linker.next", dropStart: "form.roleLetter.joiner" },
    { job: "but", same: "closed.linker.but", dropStart: "form.roleLetter.joiner" },
    { job: "onTheContrary", same: "closed.linker.onTheContrary", dropStart: "form.roleLetter.joiner" },
    { job: "byTheWay", same: "closed.linker.byTheWay", dropStart: "form.roleLetter.joiner" },
  ],
} satisfies FormTable;
