// The forms of the evidential reported channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { JobList } from "../claim-types.js";

export const REPORTED_CHANNELS_JOBS = {
  name: "parser.REPORTED_CHANNELS",
  of: "overlay.evidential",
  jobs: ["reported", "reportedStrong", "reportedWeak"],
} satisfies JobList;
