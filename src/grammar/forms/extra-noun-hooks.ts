// The extra-noun hooks a hook compound fuses, stacked vowels first (hook-compounds.md#hook-compounds).
import type { JobList } from "../claim-types.js";

export const EXTRA_NOUN_HOOKS_JOBS = {
  name: "parser.EXTRA_NOUN_HOOKS",
  of: "parser.HOOK_EXTRA_NOUN",
  where: { ending: ["concrete", "abstract"] },
} satisfies JobList;
