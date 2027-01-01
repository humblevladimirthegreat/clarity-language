// The point-back hooks that between two words of one role mark a range member instead (ranges.md#ranges).
import type { JobList } from "../claim-types.js";

export const RANGE_MEMBER_CONSTRUCTIONS_JOBS = {
  name: "parser.RANGE_MEMBER_CONSTRUCTIONS",
  of: "parser.HOOK_EXTRA_NOUN",
  jobs: ["towardThere", "throughThere", "outOfThere", "againstThere", "withIt"],
} satisfies JobList;
