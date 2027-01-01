// The hooks an `/h/` hooked join takes (hooked-joins.md#hooked-joins-time).
import type { JobList } from "../claim-types.js";

export const TIME_HOOKS_JOBS = {
  name: "parser.TIME_HOOKS",
  of: "parser.HOOK_EXTRA_NOUN",
  jobs: ["in", "at", "from", "toward", "through", "near", "amid", "inTheDirectionOf", "inThere", "there", "fromThere"],
} satisfies JobList;
