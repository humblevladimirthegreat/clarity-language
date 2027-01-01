// The hook forms: the members of the `hook.*` ids (hooks.md#hooks).
import type { JobList } from "../claim-types.js";

export const HOOK_FORM_CONSTRUCTIONS_JOBS = {
  name: "parser.HOOK_FORM_CONSTRUCTIONS",
  of: "parser.HOOK_EXTRA_NOUN",
  where: { ending: ["concrete", "abstract", "resume"] },
} satisfies JobList;
