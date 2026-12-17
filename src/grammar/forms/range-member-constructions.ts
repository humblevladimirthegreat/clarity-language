// The hook forms that on `-r` between same-role words mark a range member (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const RANGE_MEMBER_CONSTRUCTIONS_FORMS = {
  name: "parser.RANGE_MEMBER_CONSTRUCTIONS",
  members: [
    { job: "towardThere", form: "oer" },
    { job: "throughThere", same: "parser.HOOK_EXTRA_NOUN.throughThere" },
    { job: "outOfThere", form: "uar" },
    { job: "againstThere", form: "uor" },
    { job: "withIt", same: "parser.HOOK_EXTRA_NOUN.withIt" },
  ],
} satisfies FormTable;
