/**
 * The failed-parse reader of enforce-failure.ts (`readFailureRows`, `failureRow`): a row's `onFailure` on the token
 * stream of a sentence that does not parse, the tokens as `diagnoseParseError` reads them.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IToken } from "chevrotain";

import type { ConstructionRow, FailurePattern } from "../grammar/types.js";
import { failureRow, readFailureRows, segmentBraceFault } from "./enforce-failure.js";
import { enforceTones } from "./enforce-word.js";
import { markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { parseSentenceTokensWithCst } from "./sentence-parser.js";
import { segmentUtterance, tokenizeUtterance } from "../forms/tokenize.js";
import { loadDefaultTables } from "./default-tables.js";
import { ab } from "../ageben-marks.js";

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
      [[wAt], ab("zodozel welazem vowurol."), ab("wNoHost: welazem", "welazem")],
      [[wAt], ab("zazozon globulol."), undefined],
      // past: the words that describe that token, where the parse stopped on the first of them.
      [[past], ab("yel welazem glelazem yazozon zahelan vowurol."), ab("callAfterAct: yel welazem glelazem yazozon", "yel welazem glelazem yazozon")],
      [[past], ab("yel yazozon zahelan vowurol."), ab("callAfterAct: yel yazozon", "yel yazozon")],
      [[past], ab("yel welazem zazozon vowurol."), undefined],
      // before: the tokens right before it, one of the types or, with not, none of them.
      [[turnNot], ab("zodozel yel vowurol."), ab("turnMidSentence: zodozel yel", "zodozel yel")],
      [[turnNot], ab("yel yaol zazozon vowurol."), undefined],
      [[anyBefore], ab("zazozon thevum blugorum grugel blahelan vowurol."), ab("slotlessHost: grugel blahelan", "grugel blahelan")],
      [[anyBefore], ab("zodozel yel vowurol."), undefined],
      // A many place: the longest run of one token or more.
      [[many], ab("yel yaol zazozon vowurol."), ab("checkBackBody: yel yaol zazozon", "yel yaol zazozon")],
      [[many], ab("zodozel yel vowurol."), undefined],
      // depth: the first brace fault, a stray close or a brace left open.
      [braces, ab("zazozon hogugem zodozel } vayebel."), "islandStrayClose: }"],
      [braces, ab("zazozon { hogugem dodozel vayebel."), "islandUnclosed: ."],
      [braces, ab("zodozel welazem vowurol."), undefined],
      // The first row that matches, in the caller's order.
      [[wAt, wTurn], ab("zodozel welazem vowurol."), ab("wNoHost: welazem", "welazem")],
      [[wTurn, wAt], ab("zodozel welazem vowurol."), ab("turnMidSentence: zodozel welazem", "zodozel welazem")],
    ];
    assert.deepEqual(
      cases.map(([rows, text]) => named(rows, text)),
      cases.map(([, , expected]) => expected),
    );
  });

  it("finds the same first brace fault in a text's segments", () => {
    const cases: [string, string | undefined][] = [
      [ab("zalazun vayebel { hogugem dodozel }."), undefined],
      [ab("zalazun vayebel { hogugem dodozel"), "open at the end"],
      [ab("zalazun vayebel { hogugem dodozel. zahelan } vowurol."), "open at punct"],
      [ab("zalazun vayebel } hogugem dodozel {"), "below at islandEdge"],
      ["<a { b>", undefined],
    ];
    assert.deepEqual(
      cases.map(([text]) => {
        const fault = segmentBraceFault(segmentUtterance(text, tables.inventory));
        return fault && `${fault.depth} at ${fault.item?.kind ?? "the end"}`;
      }),
      cases.map(([, expected]) => expected),
    );
  });

  it("refuses a row with no pattern or an unknown token, naming the row, and one the grammar files do not hold", () => {
    const { tokens, at } = failed(ab("zodozel welazem vowurol."));
    const { onFailure: _onFailure, ...noFailure } = onFailure("wNoHost", {});
    assert.throws(() => readFailureRows([noFailure], tokens, at), /grammar row wNoHost: no row with a rejection and onFailure/);
    assert.throws(() => readFailureRows([onFailure("wNoHost", { at: ["Wobble"] })], tokens, at), /grammar row wNoHost: onFailure names no token type Wobble/);
    assert.throws(() => failureRow(["noSuchRow"], tokens, at), /grammar row noSuchRow: no grammar file holds it/);
  });
});
