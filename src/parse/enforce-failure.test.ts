/**
 * The failed-parse reader of enforce-failure.ts (`readFailureRows`, `failureRow`): a row's `onFailure` on the token
 * stream of a sentence that does not parse, the tokens as `diagnoseParseError` reads them.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import type { IToken } from "chevrotain";

import type { ConstructionRow, FailurePattern } from "../grammar/types.js";
import { createClassifyTables } from "./classify.js";
import { failureRow, readFailureRows } from "./enforce-failure.js";
import { enforceTones } from "./enforce-word.js";
import { markContext } from "./mark-context.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { parseSentenceTokensWithCst } from "./sentence-parser.js";
import { tokenizeUtterance } from "./tokenize.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** A failed parse as `diagnoseParseError` reads it: the context-marked tokens and the index of the token the parser stopped on (-1: none). */
function failed(text: string): { tokens: IToken[]; at: number } {
  const input = enforceTones(tokenizeUtterance(text, tables)).tokens;
  let error: unknown;
  try {
    parseSentenceTokensWithCst(input);
  } catch (caught) {
    error = caught;
  }
  assert.ok(error instanceof SentenceParseError, `${text} parses`);
  const stopped = (error.parserErrors[0] as { token?: IToken } | undefined)?.token;
  const tokens = markContext(input);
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
  it("reads at: the token the parse stopped on", () => {
    const row = onFailure("wNoHost", { at: ["WBeforeOther"] });
    assert.equal(named([row], "zodozel welazem vowurol."), "wNoHost: welazem");
    assert.equal(named([row], "zazozon globulol."), undefined);
  });

  it("reads before: the tokens right before it, one of the types or, with not, none of them", () => {
    const row = onFailure("turnMidSentence", { at: TURN, before: [{ tokens: TURN, not: true }] });
    assert.equal(named([row], "zodozel yel vowurol."), "turnMidSentence: zodozel yel");
    assert.equal(named([row], "yel yaol zazozon vowurol."), undefined);
    const any = onFailure("slotlessHost", { at: ["HostedB", "HostedOdo"], before: [{}] });
    assert.equal(named([any], "zazozon thevum blugorum grugel blahelan vowurol."), "slotlessHost: grugel blahelan");
    assert.equal(named([any], "zodozel yel vowurol."), undefined);
  });

  it("reads a many place: the longest run of one token or more", () => {
    const row = onFailure("checkBackBody", { before: [{ tokens: ["Force"] }, { tokens: ["Polar"], many: true }] });
    assert.equal(named([row], "yel yaol zazozon vowurol."), "checkBackBody: yel yaol zazozon");
    assert.equal(named([row], "zodozel yel vowurol."), undefined);
  });

  it("reads depth: the first brace fault, a stray close or a brace left open", () => {
    const stray = onFailure("islandStrayClose", { depth: "below" });
    const open = onFailure("islandUnclosed", { depth: "open" });
    assert.equal(named([stray, open], "zazozon hogugem zodozel } vayebel."), "islandStrayClose: }");
    assert.equal(named([stray, open], "zazozon { hogugem dodozel vayebel."), "islandUnclosed: .");
    assert.equal(named([stray, open], "zodozel welazem vowurol."), undefined);
  });

  it("returns the first row that matches, in the caller's order", () => {
    const w = onFailure("wNoHost", { at: ["WBeforeOther"] });
    const turn = onFailure("turnMidSentence", { at: ["WBeforeOther"], before: [{}] });
    assert.equal(named([w, turn], "zodozel welazem vowurol."), "wNoHost: welazem");
    assert.equal(named([turn, w], "zodozel welazem vowurol."), "turnMidSentence: zodozel welazem");
  });

  it("refuses a row with no pattern or an unknown token, naming the row, and one the grammar files do not hold", () => {
    const { tokens, at } = failed("zodozel welazem vowurol.");
    assert.throws(() => readFailureRows([{ ...onFailure("wNoHost", {}), onFailure: undefined }], tokens, at), /grammar row wNoHost: no row with a rejection and onFailure/);
    assert.throws(() => readFailureRows([onFailure("wNoHost", { at: ["Wobble"] })], tokens, at), /grammar row wNoHost: onFailure names no token type Wobble/);
    assert.throws(() => failureRow(["noSuchRow"], tokens, at), /grammar row noSuchRow: no grammar file holds it/);
  });
});
