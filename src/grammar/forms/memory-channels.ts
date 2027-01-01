// The forms of the evidential memory channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { JobList } from "../claim-types.js";

export const MEMORY_CHANNELS_JOBS = {
  name: "parser.MEMORY_CHANNELS",
  of: "overlay.evidential",
  jobs: ["memory", "memoryStrong", "memoryWeak"],
} satisfies JobList;
