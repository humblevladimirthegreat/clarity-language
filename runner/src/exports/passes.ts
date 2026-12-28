/** The record of when each slow check last passed, which the status shows and a release reads. No CLI. */

/** The passes in a file's text; throws a {@link PassesFileError} on a text that holds none. */
export { parsePasses } from "../lib/check-passes.ts";
/** A file with no passes in it; the message names the file. */
export { PassesFileError } from "../lib/check-passes.ts";
/** The last pass of each check by its name, null for one that never passed. */
export type { Passes } from "../lib/check-passes.ts";
/** How old the oldest pass is on a day, and which checks never passed; null when none did. */
export { passesAge } from "../lib/check-passes.ts";
/** What {@link passesAge} gives. */
export type { PassesAge } from "../lib/check-passes.ts";
/** Whether that age is past the limit. */
export { passesOverdue } from "../lib/check-passes.ts";
/** The limit, in days. */
export { PASSES_LIMIT_DAYS } from "../lib/check-passes.ts";
/** The age in the words the status shows. */
export { passesWords } from "../lib/check-passes.ts";
