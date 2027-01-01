// The forms of the evidential live channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { JobList } from "../claim-types.js";

export const LIVE_CHANNELS_JOBS = {
  name: "parser.LIVE_CHANNELS",
  of: "overlay.evidential",
  jobs: ["live", "liveStrong", "liveWeak"],
} satisfies JobList;
