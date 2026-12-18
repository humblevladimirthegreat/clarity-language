/** The sentence parser's entry points: the shared parser instance, parsing a token list, and the grammar's productions. */

import type { CstNode, IToken } from "chevrotain";
import { assignHookJobs } from "./hook-jobs.js";
import type { ClassifyTables } from "./classify.js";
import type { ParseResult } from "./types.js";
import { AgebenSentenceParser } from "./sentence-grammar.js";
import { markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { buildUtterances } from "./sentence-build.js";

// Built on first use: construction takes seconds, and many importers never parse a sentence.
let parserInstance: AgebenSentenceParser | undefined;
function sentenceParser(): AgebenSentenceParser {
  return (parserInstance ??= new AgebenSentenceParser());
}
let lastCst: CstNode | undefined;
/**
 * Parse a token stream into utterances: retype tokens by context, run the sentence grammar, build the AST and give
 * each in-clause hook its job. Closed forms read as `tables.inventory` spells them. Throws `SentenceParseError` when the
 * grammar rejects the tokens.
 */
export function parseSentenceTokens(input: IToken[], tables: ClassifyTables): ParseResult {
  const tokens = markContext(input, tables.inventory);
  const parser = sentenceParser();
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
  const result = { utterances };
  assignHookJobs(result, tables);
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
