/**
 * The parser's Node entry: re-exports the parse, classify, inspect and gloss API, and parses with the lexicon tables
 * read from `data/`. The site uses `browser.ts` instead, which reads no files.
 */

import type { ClassifyTables } from "./classify.js";
import { parseWithTables } from "./parse-core.js";
import { unlessRejected } from "./try-parse.js";
import type { ParseOptions, ParseResult } from "./types.js";
import { loadDefaultTables } from "./default-tables.js";

export {
  classify,
  classifyAll,
  classifyHits,
  createClassifyTables,
  joinFenceGloss,
  knownLexiconRoots,
  lexiconContentRoots,
  unknownLexiconContentRoots,
} from "./classify.js";
export { parseSentenceTokens } from "./sentence-parser.js";
export { SentenceParseError } from "./sentence-shapes.js";
export { numberMarkerIdentity, resolve } from "./resolve.js";
export { wholeStem } from "../forms/word-reads.js";
export { classifyToTokenType } from "./tokens.js";
export { segmentUtterance, tokenizeUtterance } from "../forms/tokenize.js";
export { parseWord, parseWords, parseWordStream, probeMorphWord, WordParseError } from "../forms/word.js";
export { isParseRejection, tryParseWord, unlessRejected } from "./try-parse.js";
export { collectAmbiguity } from "./ambiguity.js";
export { parseWithTables } from "./parse-core.js";
// The barrel keeps it: a find --diff bundle of a past revision imports it from here (src/find/rev-parser.ts).
export { loadDefaultTables } from "./default-tables.js";
export { inspectText, glossFor, chipsFor, morphDetails, endingSense } from "./inspect.js";
export { compareMorphGloss, extractExampleBlocks, extractTeachBlocks, morphRedundantWithLoose, normalizeAgeben, normalizeLooseEnglish, normalizeMorphLine } from "./morph-gloss-blocks.js";
export { morphGlossFor, morphGlossLine } from "./morph-gloss.js";
export { senseLabel } from "./morph-gloss-labels.js";
export type { CompareMorphGlossResult, ExampleBlockPair, MorphGlossContext, TeachBlock } from "./morph-gloss-tables.js";
export type {
  InspectConstruction,
  InspectError,
  InspectRelated,
  InspectResult,
  InspectToken,
  InspectWhy,
} from "./inspect.js";
export type * from "./types.js";

/** End-to-end parse: surface text → sentence AST. */
export function parse(text: string, tables?: ClassifyTables, options?: ParseOptions): ParseResult {
  return parseWithTables(text, tables ?? loadDefaultTables(), options);
}

/** {@link parse}, or `undefined` when the sentence is rejected; any other throw is rethrown. */
export function tryParse(text: string, tables?: ClassifyTables, options?: ParseOptions): ParseResult | undefined {
  return unlessRejected(() => parse(text, tables, options));
}
