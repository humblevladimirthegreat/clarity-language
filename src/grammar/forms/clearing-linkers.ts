// The sentence linkers that clear the topic, *next* and *by the way* (topic.md#topic).
import type { FormTable } from "../types.js";

export const CLEARING_LINKERS_FORMS = {
  name: "parser.CLEARING_LINKERS",
  members: [
    { job: "next", same: "parser.LINKER_ENGLISH.next" },
    { job: "byTheWay", same: "parser.LINKER_ENGLISH.byTheWay" },
  ],
} satisfies FormTable;
