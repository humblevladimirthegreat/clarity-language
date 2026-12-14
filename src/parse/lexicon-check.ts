/**
 * Unknown-word lookup against the repo's own lexicon, for callers that hold no lexicon tables of their own (the CLI and
 * the game lint).
 */

import { loadDefaultTables } from "./default-tables.js";
import { unknownWordsWith, type UnknownWord } from "./unknown-words.js";

export type { UnknownWord } from "./unknown-words.js";

/** [unknownWordsWith](./unknown-words.ts) over the repo's lexicon. */
export function unknownWords(result: unknown): UnknownWord[] {
  return unknownWordsWith(result, loadDefaultTables());
}
