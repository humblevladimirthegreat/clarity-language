// The reader of a row's `onFailure` (src/grammar/types.ts, `FailurePattern`): a pattern on the token stream of a parse
// that failed, as `markContext` retyped it. The caller (`diagnoseParseError`, enforce.ts) gives the rows by id in its
// order, and the first row whose pattern matches names the failure. `diagnoseParseError` (`enforce.ts`) calls it.
import { tokenMatcher, type IToken } from "chevrotain";
import type { ConstructionRow, FailurePattern, FailureToken } from "../grammar/types.js";
import type { RejectionId } from "../grammar/ids.generated.js";
import type { TokenizeSegment } from "../forms/tokenize.js";
import { grammarRow } from "./enforce-rows.js";
import { allTokens, Bang, IslandClose, IslandOpen, Period, QMark, type AgebenTokenType } from "./tokens.js";

/** A row that matched, with the tokens it matched: the run before the failed token and the token, or the brace fault's token (none at the text's end). */
export type FailureMatch = { row: ConstructionRow & { rejection: RejectionId }; tokens: IToken[] };

/** Every token type by its name, the names a pattern gives. */
const TOKEN_TYPES = new Map<string, AgebenTokenType>(allTokens.map((token) => [token.name, token]));

/** The token types a pattern names: an unknown name is a build error that names the row. */
function typesOf(id: string, names: readonly string[]): AgebenTokenType[] {
  return names.map((name) => {
    const type = TOKEN_TYPES.get(name);
    if (!type) throw new Error(`grammar row ${id}: onFailure names no token type ${name}`);
    return type;
  });
}

/** Whether a token is one a place of the pattern takes: of one of its types (none of them with `not`), any token with no `tokens`. */
function takes(id: string, place: FailureToken, token: IToken): boolean {
  if (place.tokens === undefined) return true;
  const of = typesOf(id, place.tokens).some((type) => tokenMatcher(token, type));
  return place.not ? !of : of;
}

/** What an item of a text is to the island braces: it opens one, closes one, or ends the sentence; any other item is none. */
export type BraceStep = "open" | "close" | "end" | undefined;

/** A brace fault (`FailurePattern.depth`) and the item it stands at: none when a `{` is still open at the text's end. */
export type BraceFault<T> = { depth: "below" | "open"; item?: T };

/**
 * The first brace fault in text order (`FailurePattern.depth`): `below` at a `}` with no `{` open, `open` at a
 * sentence's end mark with a `{` open, or at the text's end (no item). None: the braces pair up. The items are a
 * sentence's tokens, or the segments of a cite's or an aside's inside ({@link segmentBraceFault}).
 */
function braceFault<T>(items: readonly T[], stepOf: (item: T) => BraceStep): BraceFault<T> | undefined {
  let depth = 0;
  for (const item of items) {
    const step = stepOf(item);
    if (step === "open") depth += 1;
    else if (step === "close" && --depth < 0) return { depth: "below", item };
    else if (step === "end" && depth > 0) return { depth: "open", item };
  }
  return depth > 0 ? { depth: "open" } : undefined;
}

/** A token's {@link BraceStep}. */
function tokenStep(token: IToken): BraceStep {
  if (tokenMatcher(token, IslandOpen)) return "open";
  if (tokenMatcher(token, IslandClose)) return "close";
  return [Period, QMark, Bang].some((type) => tokenMatcher(token, type)) ? "end" : undefined;
}

/** The first brace fault of a text split into segments, as a cite's inside is, which the outer parse reads as one word. */
export function segmentBraceFault(segments: readonly TokenizeSegment[]): BraceFault<TokenizeSegment> | undefined {
  return braceFault(segments, (segment) => {
    if (segment.kind === "islandEdge") return segment.open ? "open" : "close";
    return segment.kind === "punct" ? "end" : undefined;
  });
}

/**
 * The tokens a pattern matches, or none: the failed token (index `at`, -1 where the parser named none), or the one after
 * a run of `past`'s types that starts there, is of a type `at` names, and the tokens before the failed one take
 * `before`'s places, read back from the nearest; a `many` place takes the longest run it can, one token at least.
 */
function matchTokens(id: string, pattern: FailurePattern, tokens: readonly IToken[], at: number): IToken[] | undefined {
  if (pattern.depth !== undefined) {
    const fault = braceFault(tokens, tokenStep);
    return fault?.depth === pattern.depth ? (fault.item ? [fault.item] : []) : undefined;
  }
  let named = at;
  const past = typesOf(id, pattern.past ?? []);
  while (tokens[named] && past.some((type) => tokenMatcher(tokens[named]!, type))) named += 1;
  const failed = tokens[named];
  if (!failed) return undefined;
  if (pattern.at && !typesOf(id, pattern.at).some((type) => tokenMatcher(failed, type))) return undefined;
  let from = at;
  for (const place of [...(pattern.before ?? [])].reverse()) {
    if (!tokens[from - 1] || !takes(id, place, tokens[from - 1]!)) return undefined;
    from -= 1;
    while (place.many && tokens[from - 1] && takes(id, place, tokens[from - 1]!)) from -= 1;
  }
  return tokens.slice(from, named + 1);
}

/** The first of `rows` whose `onFailure` matches, in the order given. A row with no pattern or rejection is a build error. */
export function readFailureRows(rows: readonly ConstructionRow[], tokens: readonly IToken[], at: number): FailureMatch | undefined {
  for (const row of rows) {
    if (!row.onFailure || !row.rejection) throw new Error(`grammar row ${row.id}: no row with a rejection and onFailure`);
    const matched = matchTokens(row.id, row.onFailure, tokens, at);
    if (matched) return { row: row as FailureMatch["row"], tokens: matched };
  }
  return undefined;
}

/**
 * The first of the rows the grammar files hold under `ids` whose `onFailure` matches the failed parse's tokens, at the
 * failed token's index `at` (-1: none). The order is the caller's; a missing row is a build error.
 */
export function failureRow(ids: readonly string[], tokens: readonly IToken[], at: number): FailureMatch | undefined {
  const rows = ids.map((id) => {
    const row = grammarRow(id);
    if (!row) throw new Error(`grammar row ${id}: no grammar file holds it`);
    return row;
  });
  return readFailureRows(rows, tokens, at);
}
