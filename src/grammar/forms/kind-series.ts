// The series whose shared `/ɡ/` names a kind or domain (list-structure.md#a-word-for-the-whole-list).
import type { FormTable } from "../types.js";

export const KIND_SERIES_FORMS = {
  name: "parser.KIND_SERIES",
  members: [
    { job: "everythingBut", same: "parser.JOIN_SERIES.everythingBut" },
    { job: "anythingBut", same: "parser.JOIN_SERIES.anythingBut" },
  ],
} satisfies FormTable;
