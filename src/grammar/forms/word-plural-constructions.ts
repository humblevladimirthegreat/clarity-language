// The role letters that take the plural: the members of the `word.plural.*` ids (plurality.md#associative).
import type { JobList } from "../claim-types.js";

export const WORD_PLURAL_CONSTRUCTIONS_JOBS = {
  name: "parser.WORD_PLURAL_CONSTRUCTIONS",
  of: "form.roleLetter",
  jobs: ["subject", "object", "extraNoun", "act", "verb", "adjective", "joiner", "stance"],
} satisfies JobList;
