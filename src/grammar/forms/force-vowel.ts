// The single-vowel `/y/` join words' vowels, the `force.*` ids less `soft` (firm-soft.md): a part of FORCE_CONSTRUCTIONS.
import type { JobList } from "../claim-types.js";

export const FORCE_VOWEL_JOBS = {
  name: "form.forceVowel",
  of: "parser.JOIN_SERIES",
  jobs: ["and", "rankMore", "orExactlyOne", "not"],
} satisfies JobList;
