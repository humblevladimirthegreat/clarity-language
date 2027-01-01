// The marks before a span, each the written form of the ending of its job, `-ln`, `-n` or `-m`
// (spans.md#exact-approximate-proper): glyphs of the shorthand, longest first.
import type { FormTable } from "../claim-types.js";

export const WRITING_MARK_FORMS = {
  name: "form.writingMark",
  written: true,
  members: [
    { job: "nameInstance", form: "^@" },
    { job: "named", form: "@" },
    { job: "abstract", form: "~" },
  ],
} as const satisfies FormTable;
