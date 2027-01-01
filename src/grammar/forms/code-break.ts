// The written break before a vowel character of a code, the short break the spoken code makes
// (number-markers.md#letter-codes): a glyph of the shorthand.
import type { FormTable } from "../claim-types.js";

export const CODE_BREAK_FORMS = {
  name: "form.codeBreak",
  written: true,
  members: [{ job: "vowelBreak", form: "'" }],
} as const satisfies FormTable;
