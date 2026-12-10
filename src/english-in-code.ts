/** The Ageben-shaped English words that no root may spell: one list for the doc lint, retie and root placement. */

/**
 * English that can appear in grammar backticks and also look Ageben-shaped. The doc lint reads these
 * as English in code, so placement never spells a root with one.
 */
export const ENGLISH_IN_CODE: ReadonlySet<string> = new Set([
  "are",
  "bare",
  "vowel",
]);
