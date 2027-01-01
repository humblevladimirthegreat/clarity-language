// The hooks whose free `-r` points back (in-clause-hooks.md#hook-resume).
import type { JobList } from "../claim-types.js";

export const POINT_BACK_HOOKS_JOBS = {
  name: "parser.POINT_BACK_HOOKS",
  of: "parser.HOOK_EXTRA_NOUN",
  where: { ending: "resume" },
} satisfies JobList;
