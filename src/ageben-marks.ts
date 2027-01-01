/**
 * The marks that say which text of a test is Ageben. They do nothing when the test runs: each gives its text back. The
 * closed-form retie (src/forms/marks.ts) respells what is marked and no other text of a test, and
 * `npm run lint:ageben-marks` names a text that reads as Ageben and has no mark (docs/meta/testing.md#ageben-marks).
 */

/**
 * A text that is Ageben (`ab("zazozon vowurol.")`): a string, a template or a pattern. In a text that is not Ageben as
 * a whole, `parts` name what is (`ab("marks a join -l as no blank", "-l")`), each wherever it stands as a word of its
 * own. A text with code spans is read as a page is, so its parts name only the Ageben that stands outside them.
 */
export const ab = <const T extends string | RegExp>(text: T, ..._parts: readonly string[]): T => text;

/** A text that reads as Ageben and is none: an English word, or a name in code (`notAgeben("hal")`). */
export const notAgeben = <const T extends string | RegExp>(text: T): T => text;
