// The forms of the evidential memory channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { FormTable } from "../types.js";

export const MEMORY_CHANNELS_FORMS = {
  name: "parser.MEMORY_CHANNELS",
  members: [
    { job: "memory", same: "overlay.evidential.memory" },
    { job: "memoryStrong", same: "overlay.evidential.memoryStrong" },
    { job: "memoryWeak", same: "overlay.evidential.memoryWeak" },
  ],
} satisfies FormTable;
