// The hook forms that on `-r` between same-role words mark a range member (ranges.md#ranges).
import type { FormTable } from "../types.js";

export const RANGE_MEMBER_CONSTRUCTIONS_FORMS = {
  name: "parser.RANGE_MEMBER_CONSTRUCTIONS",
  members: [
    { job: "towardThere", parts: ["form.vowelSeries.backFront", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "throughThere", same: "parser.HOOK_EXTRA_NOUN.throughThere" },
    { job: "outOfThere", parts: ["form.vowelSeries.closeOpen", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "againstThere", parts: ["form.vowelSeries.closeBack", "parser.WORD_ENDING_CONSTRUCTIONS.resume"] },
    { job: "withIt", same: "parser.HOOK_EXTRA_NOUN.withIt" },
  ],
} satisfies FormTable;
