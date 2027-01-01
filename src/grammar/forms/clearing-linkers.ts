// The sentence linkers that clear the topic, *next* and *by the way* (topic.md#topic).
import type { JobList } from "../claim-types.js";

export const CLEARING_LINKERS_JOBS = {
  name: "parser.CLEARING_LINKERS",
  of: "parser.LINKER_ENGLISH",
  jobs: ["next", "byTheWay"],
} satisfies JobList;
