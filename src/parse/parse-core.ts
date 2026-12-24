/**
 * The parse pipeline shared by the Node and browser entries: tokenize, enforce the word and tone rules, parse the
 * sentence grammar, resolve, then enforce the whole result, with optional construction and ambiguity traces.
 */


import { withLexiconClosedRoots } from "../closed-roots.js";
import { collectAmbiguity } from "./ambiguity.js";
import { ConstructionError, diagnoseParseError, enforceAsides, enforceCiteInsides, enforceIslandEdges, enforceResult, enforceSpanClosers, enforceTokens } from "./enforce.js";
import { enforceTones } from "./enforce-word.js";
import type { ClassifyTables } from "./classify.js";
import { resolve } from "./resolve.js";
import { addCstConstructions, addReadingConstructions, addResolveConstructions } from "./construction-trace.js";
import { parseSentenceTokensWithCst } from "./sentence-parser.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { tokenizeUtterance } from "../forms/tokenize.js";
import type { ParseOptions, ParseResult } from "./types.js";
import { WordParseError } from "../forms/word.js";
import { wordShapeHit } from "../forms/word-shape-rows.js";
import { isParseRejection, unlessRejected } from "./try-parse.js";

/** End-to-end parse with caller-supplied lexicon tables (browser-safe). Closed roots read as `tables` spell them. */
export function parseWithTables(
  text: string,
  tables: ClassifyTables,
  options: ParseOptions = {},
): ParseResult {
  return withLexiconClosedRoots(tables.published, () => {
    try {
      return parseIn(text, tables, options);
    } catch (error) {
      // A word the word grammar rejects: the reservation row its shape matches (after-the-tables.md#words). parseWord
      // sets it where it throws; this lays the rows only over an error that reached here without one.
      if (error instanceof WordParseError && error.word !== undefined && !error.shape) {
        const shape = wordShapeHit(error.word);
        if (shape) error.shape = shape;
      }
      throw error;
    }
  });
}

/**
 * A sentence failure with no rejection id (a `SentenceParseError` no row diagnosed) takes the reservation row of its
 * first word whose shape a row states, so the reader is told which shape has no reading yet.
 */
export function shapeSentenceFailure(error: unknown, images: readonly string[]): void {
  if (!(error instanceof SentenceParseError) || error.shape) return;
  for (const image of images) {
    const shape = wordShapeHit(image);
    if (shape) {
      error.shape = shape;
      return;
    }
  }
}

function parseIn(text: string, tables: ClassifyTables, options: ParseOptions): ParseResult {
  enforceSpanClosers(text, tables.inventory);
  enforceCiteInsides(text, tables);
  enforceIslandEdges(text, tables.inventory);
  const toned = enforceTones(tokenizeUtterance(text, tables));
  const tokens = toned.tokens;
  enforceTokens(tokens, tables);

  const constructions = options.constructions ? new Set<string>(toned.constructions) : undefined;
  let utterances: ParseResult["utterances"] = [];
  if (tokens.length > 0) {
    let parsed: ReturnType<typeof parseSentenceTokensWithCst>;
    try {
      parsed = parseSentenceTokensWithCst(tokens, tables);
    } catch (error) {
      diagnoseParseError(tokens, error, tables.inventory);
      shapeSentenceFailure(error, tokens.map((token) => token.image));
      throw error;
    }
    const { result, cst } = parsed;
    if (constructions) addCstConstructions(cst, constructions, tables.inventory);
    utterances = result.utterances;
  }

  let result = resolve({ utterances }, tables, toned.tones, options.speakers, options.aside, options.cite);
  // A cite's or an aside's close ends its last sentence, as a period does (speech-moves.md#turn-y).
  enforceResult(result, tables, options.cite, options.afterSentence, Boolean(options.cite) || options.aside !== undefined);
  // An aside's words, read as the reader reads them: what is no sentence and no fragment fails the sentence around it
  // (spans.md#asides-th). A bare root, the one word the word grammar refuses that gets here (`enforceCiteInsides`), and the
  // wording a `#` marks as faulty are the reader's to report, but a topic word fails the sentence even there.
  enforceAsides(result, (inside, aside, faulty) => {
    try {
      return parseIn(inside, tables, { aside });
    } catch (error) { // fallback: user input, which the reader reports as unread (`quoteParse`)
      if (!isParseRejection(error) || (error instanceof SentenceParseError && !faulty)) throw error;
      if (error instanceof ConstructionError && error.rejection === "asideTopic") throw error;
      return undefined;
    }
  }, tables);
  if (constructions) {
    addResolveConstructions(result.resolve, constructions);
    addReadingConstructions(result, tables, constructions, options.cite);
    result = { ...result, constructions: [...constructions].sort() };
  }
  if (!options.checkAmbiguity) return result;
  return { ...result, ambiguity: collectAmbiguity(text, tables) };
}

/** {@link parseWithTables}, or `undefined` when the sentence is rejected. */
export function tryParseWithTables(text: string, tables: ClassifyTables, options?: ParseOptions): ParseResult | undefined {
  return unlessRejected(() => parseWithTables(text, tables, options));
}
