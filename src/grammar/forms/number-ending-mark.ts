// The marks before a written number's body, each the written form of the ending of its job, `-m`, `-n` or `-r`
// (number-markers.md#ending-marks-second-slot-after-pos): glyphs of the shorthand.
import type { FormTable } from "../claim-types.js";

export const NUMBER_ENDING_MARK_FORMS = {
  name: "form.numberEndingMark",
  written: true,
  members: [
    { job: "abstract", same: "form.writingMark.abstract" },
    { job: "named", same: "form.writingMark.named" },
    { job: "resume", form: "=" },
  ],
} as const satisfies FormTable;
