// The written exponent glyphs, each the written form of the spoken exponent of its job, `wa` or `wu`
// (digitless-exponents.md#exponents): glyphs of the shorthand.
import type { FormTable } from "../claim-types.js";

export const WRITTEN_EXPONENT_FORMS = {
  name: "form.writtenExponent",
  written: true,
  members: [
    { job: "exponentUp", form: "e" },
    { job: "exponentDown", form: "e-" }, // whole: a glyph of the shorthand, which no trade moves
  ],
} as const satisfies FormTable;
