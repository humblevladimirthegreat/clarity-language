// The endings a content root is glossed under when building the gloss index (glosses.md#round-trip).
import type { JobList } from "../claim-types.js";

export const ENDINGS_JOBS = {
  name: "parser.ENDINGS",
  of: "parser.WORD_ENDING_CONSTRUCTIONS",
  jobs: ["concrete", "abstract", "named"],
} satisfies JobList;
