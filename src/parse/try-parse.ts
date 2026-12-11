/**
 * Parsing where a rejection is an expected answer (code-layout.md#fail-loudly): a rejection becomes `undefined`, and
 * anything else (a bug, a `TypeError` in a stage) still throws. Browser-safe; `index.ts` adds `tryParse` with the
 * default tables.
 */

import type { ClassifyTables } from "./classify.js";
import { UnknownWordError } from "./morph-gloss-tables.js";
import { parseWithTables } from "./parse-core.js";
import { SentenceParseError } from "./sentence-shapes.js";
import type { MorphWord, ParseOptions, ParseResult } from "./types.js";
import { parseWord, WordParseError } from "./word.js";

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

/** {@link parseWord}, or `undefined` when the word grammar rejects it. */
export function tryParseWord(input: string): MorphWord | undefined {
  return unlessRejected(() => parseWord(input));
}

/** {@link parseWithTables}, or `undefined` when the sentence is rejected. */
export function tryParseWithTables(text: string, tables: ClassifyTables, options?: ParseOptions): ParseResult | undefined {
  return unlessRejected(() => parseWithTables(text, tables, options));
}
