// The written number markers, each the written form of a spoken marker of `form.numberMarker`
// (number-markers.md#writing-preferred-shorthand): glyphs of the shorthand, longest first.
import type { FormTable } from "../claim-types.js";

export const WRITTEN_MARKER_FORMS = {
  name: "form.writtenMarker",
  written: true,
  members: [
    { job: "negativeLabel", form: "_-" }, // whole: a glyph of the shorthand, which no trade moves
    { job: "errorBound", form: "+-" }, // whole: a glyph of the shorthand, which no trade moves
    { job: "rankFromEnd", form: "#-" }, // whole: a glyph of the shorthand, which no trade moves
    { job: "rank", form: "#" },
    { job: "plus", form: "+" },
    { job: "minus", form: "-" },
    { job: "label", form: "_" },
  ],
} as const satisfies FormTable;
