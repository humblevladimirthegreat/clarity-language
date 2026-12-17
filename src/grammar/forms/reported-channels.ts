// The forms of the evidential reported channel, plain, strong and weak (evidentiality.md#evidence-strength).
import type { FormTable } from "../types.js";

export const REPORTED_CHANNELS_FORMS = {
  name: "parser.REPORTED_CHANNELS",
  members: [
    { job: "reported", same: "overlay.evidential.reported" },
    { job: "reportedStrong", same: "overlay.evidential.reportedStrong" },
    { job: "reportedWeak", same: "overlay.evidential.reportedWeak" },
  ],
} satisfies FormTable;
