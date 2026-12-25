/**
 * Parsing where a rejection is an expected answer (code-layout.md#fail-loudly): a rejection becomes `undefined`, and
 * anything else (a bug, a `TypeError` in a stage) still throws. Browser-safe, and free of the sentence parser:
 * `parse-core.ts` adds `tryParseWithTables`, and `index.ts` adds `tryParse` with the default tables.
 */

import { UnknownWordError } from "./morph-gloss-tables.js";
import { SentenceParseError } from "./sentence-shapes.js";
import type { MorphWord } from "./types.js";
import { parseWord, type WordParser, WordParseError } from "../forms/word.js";

/** A parse rejection: a word the word grammar refuses, a sentence (or construction) the parser refuses, or a word the lexicon cannot gloss. */
export function isParseRejection(error: unknown): error is WordParseError | SentenceParseError | UnknownWordError {
  return error instanceof WordParseError || error instanceof SentenceParseError || error instanceof UnknownWordError;
}

/** Runs `run`; a parse rejection becomes `undefined`, and any other throw is rethrown. */
export function unlessRejected<T>(run: () => T): T | undefined {
  try {
    return run();
  } catch (error) {
    if (isParseRejection(error)) return undefined;
    throw error;
  }
}

/** {@link parseWord} under `parser` (the default inventory's when none is given), or `undefined` when its word grammar rejects the word. */
export function tryParseWord(input: string, parser?: WordParser): MorphWord | undefined {
  return unlessRejected(() => parseWord(input, parser));
}
