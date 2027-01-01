// The written percent closers, each the written form of the spoken closer of its job, `yu` or `yo`
// (measures-and-percent.md#percent-and-percentage-points): glyphs of the shorthand, longest first.
import type { FormTable } from "../claim-types.js";

export const WRITTEN_PERCENT_FORMS = {
  name: "form.writtenPercent",
  written: true,
  members: [
    { job: "percentagePoints", form: "%*" },
    { job: "percent", form: "%" },
  ],
} as const satisfies FormTable;
