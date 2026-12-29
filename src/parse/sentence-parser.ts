/** The sentence parser's entry points: the shared parser instance, parsing a token list, and the grammar's productions. */

import type { CstNode, IToken, TokenType } from "chevrotain";
import type { LLStarLookaheadStrategy } from "./allstar/all-star-lookahead.js";
import { assignHookJobs } from "./hook-jobs.js";
import type { ClassifyTables } from "./classify.js";
import type { ParseResult } from "./types.js";
import { AgebenSentenceParser } from "./sentence-grammar.js";
import { markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { accountTokens } from "./tree-words.js";
import { buildUtterances } from "./sentence-build.js";
import { takeTopicAdjs } from "./topic-adjs.js";

// Built on first use: construction takes seconds, and many importers never parse a sentence.
let parserInstance: AgebenSentenceParser | undefined;
function sentenceParser(): AgebenSentenceParser {
  if (!parserInstance) {
    parserInstance = new AgebenSentenceParser();
    builtHook?.(lookaheadHost(parserInstance));
  }
  return parserInstance;
}

/** What the Node-only lookahead cache (`lookahead-cache.ts`) reads off a built parser: its ALL(*) strategy and its token vocabulary. */
export type LookaheadHost = { strategy: LLStarLookaheadStrategy; tokens: TokenType[] };

/** A parser's {@link LookaheadHost}, from the fields chevrotain sets on it (`lookaheadStrategy`, `tokensMap`). */
export function lookaheadHost(parser: AgebenSentenceParser): LookaheadHost {
  const { lookaheadStrategy, tokensMap } = parser as unknown as { lookaheadStrategy: LLStarLookaheadStrategy; tokensMap: Record<string, TokenType> };
  return { strategy: lookaheadStrategy, tokens: Object.values(tokensMap) };
}

let builtHook: ((host: LookaheadHost) => void) | undefined;
/**
 * Runs `hook` on the shared parser once it is built, or at once when it already is (the lookahead cache seeds its DFAs
 * here). One hook: a later call replaces it.
 */
export function whenSentenceParserBuilt(hook: (host: LookaheadHost) => void): void {
  builtHook = hook;
  if (parserInstance) hook(lookaheadHost(parserInstance));
}
let lastCst: CstNode | undefined;
/**
 * Parse a token stream into utterances: retype tokens by context, run the sentence grammar, build the AST and give
 * each in-clause hook its job, with the shared parser unless given another (a test's). Closed forms read as
 * `tables.inventory` spells them. Throws `SentenceParseError` when the grammar rejects the tokens.
 */
export function parseSentenceTokens(
  input: IToken[],
  tables: ClassifyTables,
  parser: AgebenSentenceParser = sentenceParser(),
): ParseResult {
  const tokens = markContext(input, tables.inventory);
  parser.input = tokens;
  const cst = parser.document();
  lastCst = cst;

  if (parser.errors.length > 0) {
    throw new SentenceParseError(
      parser.errors.map((e) => e.message).join("; "),
      parser.errors,
    );
  }

  const utterances = buildUtterances(cst, tokens, tables);
  accountTokens(tokens, utterances);
  const result = { utterances };
  assignHookJobs(result, tables);
  if (takeTopicAdjs(utterances, tables)) assignHookJobs(result, tables);
  return result;
}

/** Parse and also return the CST (construction tracing reads rule / child keys off it). */
export function parseSentenceTokensWithCst(tokens: IToken[], tables: ClassifyTables): { result: ParseResult; cst: CstNode } {
  const result = parseSentenceTokens(tokens, tables);
  return { result, cst: lastCst! };
}

/** Grammar productions keyed by rule name (the sentence-layer construction inventory). */
export function sentenceGrammar(): ReturnType<AgebenSentenceParser["getGAstProductions"]> {
  return sentenceParser().getGAstProductions();
}
