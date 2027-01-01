// The series whose shared `/ɡ/` names a kind or domain (list-structure.md#a-word-for-the-whole-list).
import type { JobList } from "../claim-types.js";

export const KIND_SERIES_JOBS = {
  name: "parser.KIND_SERIES",
  of: "parser.JOIN_SERIES",
  jobs: ["everythingBut", "anythingBut"],
} satisfies JobList;
