// The forms of the evidential live channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { FormTable } from "../types.js";

export const LIVE_CHANNELS_FORMS = {
  name: "parser.LIVE_CHANNELS",
  members: [
    { job: "live", same: "overlay.evidential.live" },
    { job: "liveStrong", same: "overlay.evidential.liveStrong" },
    { job: "liveWeak", same: "overlay.evidential.liveWeak" },
  ],
} satisfies FormTable;
