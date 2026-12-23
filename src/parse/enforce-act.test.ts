/**
 * The act-word reader of enforce-act.ts (`readActRow`, `actMatches`): a row's `whenAct` over the left edge of a parsed
 * turn, its act word (the outer of two stacked) and the inner one.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ActCondition, ConstructionRow } from "../grammar/types.js";
import { readActRow, stackKind } from "./enforce-act.js";
import { parseWithTables } from "./parse-core.js";
import { parseWord } from "../forms/word.js";
import type { LeftEdge, LexWord } from "./types.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

/** The left edge of a sentence's first turn. */
const leftOf = (text: string): LeftEdge => parseWithTables(text, tables).utterances[0]!.left;

/** A row with one `whenAct`, given whole. */
const row = (whenAct: ActCondition): ConstructionRow => ({ id: "testAct", shape: "predicate", whenAct, status: "allowed", accept: [], reject: [] });

const holds = (whenAct: ActCondition, text: string) => readActRow(row(whenAct), leftOf(text));

describe("whenAct", () => {
  it("holds as each field says over the turn's act words", () => {
    const directive: ActCondition = { act: { set: "parser.DIRECTIVE_ACTS" } };
    const notQuestion: ActCondition = { notAct: { roots: ["orExactlyOne"], endings: ["concrete", "abstract"] } };
    const rhetorical: ActCondition = { act: { roots: ["and"] }, inner: { roots: ["orExactlyOne"] } };
    const cases: [ActCondition, string, boolean][] = [
      // act: the act word is one the slot picks out (the directive acts); no act word is never a directive.
      [directive, "yol vowurol.", true],
      [directive, "yal zazozon vowurol.", false],
      [directive, "zazozon vowurol.", false],
      // Under two stacked act words the outer one is the act (`yol yel`, a request phrased as a question).
      [directive, "yol yel vabuvul dubogal zawan.", true],
      [directive, "yel yol vabuvul dubogal zawan.", false],
      // notAct: the act word is none the slot picks out, and a turn with none matches.
      [notQuestion, "yal zazozon vowurol.", true],
      [notQuestion, "zazozon vowurol.", true],
      [notQuestion, "yel zazozon vowurol.", false],
      // inner: the inner of two stacked act words, and none under one.
      [rhetorical, "yal yel zazozon vowurol.", true],
      [rhetorical, "yel yal zazozon vowurol.", false],
      [{ inner: {} }, "yal zazozon vowurol.", false],
      // agree: the same word twice, or the same series; one act word agrees with nothing.
      [{ agree: "word" }, "yul yul zazozon vowurol.", true],
      [{ agree: "word" }, "yul yum vabuvul dubogal.", false],
      [{ agree: "series" }, "yul yum vabuvul dubogal.", true],
      [{ agree: "series" }, "yol yul vabuvul dubogal.", false],
      [{ agree: "word" }, "yul vozuyul.", false],
    ];
    assert.deepEqual(
      cases.map(([condition, text]) => holds(condition, text)),
      cases.map(([, , expected]) => expected),
    );
  });

  it("refuses a slot the parser cannot read", () => {
    assert.throws(() => holds({ act: { set: "parser.FORCE_CONSTRUCTIONS" } }, "yol vowurol."), /cannot read set parser.FORCE_CONSTRUCTIONS/);
  });
});

it("stackKind reads a statement over a question as rhetorical, a question over a statement as a quiz, a doubled act as emphatic", () => {
  const act = (raw: string) => parseWord(raw) as LexWord;
  const pairs = [
    ["yal", "yel"],
    ["yel", "yal"],
    ["yol", "yol"],
    ["yol", "yel"],
  ];
  assert.deepEqual(
    pairs.map(([outer, inner]) => stackKind(act(outer!), act(inner!))),
    ["rhetorical", "quiz", "emphatic", "stack"],
  );
});
