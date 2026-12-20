// The written number markers, each the written form of a spoken marker of `form.numberMarker`
// (number-markers.md#writing-preferred-shorthand): glyphs of the shorthand, longest first.
import type { FormTable } from "../types.js";

export const WRITTEN_MARKER_FORMS = {
  name: "form.writtenMarker",
  written: true,
  members: [
    { job: "negativeLabel", form: "_-" },
    { job: "errorBound", form: "+-" },
    { job: "rankFromEnd", form: "#-" },
    { job: "rank", form: "#" },
    { job: "plus", form: "+" },
    { job: "minus", form: "-" },
    { job: "label", form: "_" },
  ],
} as const satisfies FormTable;
