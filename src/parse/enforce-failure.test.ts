/**
 * The failed-parse reader of enforce-failure.ts (`readFailureRows`, `failureRow`): a row's `onFailure` on the token
 * stream of a sentence that does not parse, the tokens as `diagnoseParseError` reads them.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IToken } from "chevrotain";

import type { ConstructionRow, FailurePattern } from "../grammar/types.js";
import { failureRow, readFailureRows } from "./enforce-failure.js";
import { enforceTones } from "./enforce-word.js";
import { markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { parseSentenceTokensWithCst } from "./sentence-parser.js";
import { tokenizeUtterance } from "../forms/tokenize.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

/** A failed parse as `diagnoseParseError` reads it: the context-marked tokens and the index of the token the parser stopped on (-1: none). */
function failed(text: string): { tokens: IToken[]; at: number } {
  const input = enforceTones(tokenizeUtterance(text, tables)).tokens;
  let error: unknown;
  try {
    parseSentenceTokensWithCst(input, tables);
  } catch (caught) {
    error = caught;
  }
  assert.ok(error instanceof SentenceParseError, `${text} parses`);
  const stopped = (error.parserErrors[0] as { token?: IToken } | undefined)?.token;
  const tokens = markContext(input, tables.inventory);
  return { tokens, at: tokens.findIndex((token) => stopped && token.payload === stopped.payload) };
}

const onFailure = (id: string, pattern: FailurePattern): ConstructionRow =>
  ({ id, shape: "placement", rejection: id, onFailure: pattern, status: "open", note: "a test row", accept: [], reject: [] }) as ConstructionRow;

/** The id the rows name for a failed parse, and the tokens matched, as written. */
function named(rows: ConstructionRow[], text: string): string | undefined {
  const { tokens, at } = failed(text);
  const match = readFailureRows(rows, tokens, at);
  return match && `${match.row.id}: ${match.tokens.map((token) => token.image).join(" ")}`;
}

const TURN = ["Force", "Polar", "Vocative", "Interjection"];

describe("enforce-failure: the failed-parse reader", () => {
  it("names the first row whose pattern matches, in the caller's order, with the tokens it matched", () => {
    const wAt = onFailure("wNoHost", { at: ["WBeforeOther"] });
    const turnNot = onFailure("turnMidSentence", { at: TURN, before: [{ tokens: TURN, not: true }] });
    const anyBefore = onFailure("slotlessHost", { at: ["HostedB", "HostedOdo"], before: [{}] });
    const many = onFailure("checkBackBody", { before: [{ tokens: ["Force"] }, { tokens: ["Polar"], many: true }] });
    const braces = [onFailure("islandStrayClose", { depth: "below" }), onFailure("islandUnclosed", { depth: "open" })];
    const wTurn = onFailure("turnMidSentence", { at: ["WBeforeOther"], before: [{}] });
    const past = onFailure("callAfterAct", { at: ["Vocative", "Interjection"], past: ["W", "GGlTurn"], before: [{ tokens: ["Force"] }] });
    const cases: [ConstructionRow[], string, string | undefined][] = [
      // at: the token the parse stopped on.
      [[wAt], "zodozel welazem vowurol.", "wNoHost: welazem"],
      [[wAt], "zazozon globulol.", undefined],
      // past: the words that describe that token, where the parse stopped on the first of them.
      [[past], "yel welazem glelazem yazozon zahelan vowurol.", "callAfterAct: yel welazem glelazem yazozon"],
      [[past], "yel yazozon zahelan vowurol.", "callAfterAct: yel yazozon"],
      [[past], "yel welazem zazozon vowurol.", undefined],
      // before: the tokens right before it, one of the types or, with not, none of them.
      [[turnNot], "zodozel yel vowurol.", "turnMidSentence: zodozel yel"],
      [[turnNot], "yel yaol zazozon vowurol.", undefined],
      [[anyBefore], "zazozon thevum blugorum grugel blahelan vowurol.", "slotlessHost: grugel blahelan"],
      [[anyBefore], "zodozel yel vowurol.", undefined],
      // A many place: the longest run of one token or more.
      [[many], "yel yaol zazozon vowurol.", "checkBackBody: yel yaol zazozon"],
      [[many], "zodozel yel vowurol.", undefined],
      // depth: the first brace fault, a stray close or a brace left open.
      [braces, "zazozon hogugem zodozel } vayebel.", "islandStrayClose: }"],
      [braces, "zazozon { hogugem dodozel vayebel.", "islandUnclosed: ."],
      [braces, "zodozel welazem vowurol.", undefined],
      // The first row that matches, in the caller's order.
      [[wAt, wTurn], "zodozel welazem vowurol.", "wNoHost: welazem"],
      [[wTurn, wAt], "zodozel welazem vowurol.", "turnMidSentence: zodozel welazem"],
    ];
    assert.deepEqual(
      cases.map(([rows, text]) => named(rows, text)),
      cases.map(([, , expected]) => expected),
    );
  });

  it("refuses a row with no pattern or an unknown token, naming the row, and one the grammar files do not hold", () => {
    const { tokens, at } = failed("zodozel welazem vowurol.");
    const { onFailure: _onFailure, ...noFailure } = onFailure("wNoHost", {});
    assert.throws(() => readFailureRows([noFailure], tokens, at), /grammar row wNoHost: no row with a rejection and onFailure/);
    assert.throws(() => readFailureRows([onFailure("wNoHost", { at: ["Wobble"] })], tokens, at), /grammar row wNoHost: onFailure names no token type Wobble/);
    assert.throws(() => failureRow(["noSuchRow"], tokens, at), /grammar row noSuchRow: no grammar file holds it/);
  });
});
