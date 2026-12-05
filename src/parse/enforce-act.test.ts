/**
 * The act-word reader of enforce-act.ts (`readActRow`, `actMatches`): a row's `whenAct` over the left edge of a parsed
 * turn, its act word (the outer of two stacked) and the inner one.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import type { ActCondition, ConstructionRow } from "../grammar/types.js";
import { createClassifyTables } from "./classify.js";
import { readActRow } from "./enforce-act.js";
import { parseWithTables } from "./parse-core.js";
import type { LeftEdge } from "./types.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);

/** The left edge of a sentence's first turn. */
const leftOf = (text: string): LeftEdge => parseWithTables(text, tables).utterances[0]!.left;

/** A row with one `whenAct`, given whole. */
const row = (whenAct: ActCondition): ConstructionRow => ({ id: "testAct", shape: "predicate", whenAct, status: "allowed", accept: [], reject: [] });

const holds = (whenAct: ActCondition, text: string) => readActRow(row(whenAct), leftOf(text));

describe("whenAct", () => {
  it("act: the act word is one the slot picks out (the directive acts)", () => {
    const directive: ActCondition = { act: { set: "parser.DIRECTIVE_ACTS" } };
    assert.equal(holds(directive, "yol vowurol."), true);
    assert.equal(holds(directive, "yal zazozon vowurol."), false);
    // No act word: never a directive.
    assert.equal(holds(directive, "zazozon vowurol."), false);
    // Under two stacked act words the outer one is the act (`yol yel`, a request phrased as a question).
    assert.equal(holds(directive, "yol yel vabuvul dubogal zawan."), true);
    assert.equal(holds(directive, "yel yol vabuvul dubogal zawan."), false);
  });

  it("act by series: a slot's root reads the act word's join series", () => {
    const citable: ActCondition = { act: { letters: ["y"] }, notAct: { roots: ["a", "e", "u"] } };
    assert.equal(holds(citable, "yol vowurol."), true);
    assert.equal(holds(citable, "yel zazozon vowurol."), false);
    assert.equal(holds(citable, "zazozon vowurol."), false);
  });

  it("notAct: the act word is none the slot picks out, and a turn with none matches", () => {
    const notQuestion: ActCondition = { notAct: { roots: ["e"], endings: ["l", "m"] } };
    assert.equal(holds(notQuestion, "yal zazozon vowurol."), true);
    assert.equal(holds(notQuestion, "zazozon vowurol."), true);
    assert.equal(holds(notQuestion, "yel zazozon vowurol."), false);
  });

  it("inner: the inner of two stacked act words, and none under one", () => {
    const rhetorical: ActCondition = { act: { roots: ["a"] }, inner: { roots: ["e"] } };
    assert.equal(holds(rhetorical, "yal yel zazozon vowurol."), true);
    assert.equal(holds(rhetorical, "yel yal zazozon vowurol."), false);
    assert.equal(holds({ inner: {} }, "yal zazozon vowurol."), false);
  });

  it("agree: the same word twice, or the same series", () => {
    assert.equal(holds({ agree: "word" }, "yul yul zazozon vowurol."), true);
    assert.equal(holds({ agree: "word" }, "yul yum vabuvul dubogal."), false);
    assert.equal(holds({ agree: "series" }, "yul yum vabuvul dubogal."), true);
    assert.equal(holds({ agree: "series" }, "yol yul vabuvul dubogal."), false);
    assert.equal(holds({ agree: "word" }, "yul vozuyul."), false);
  });

  it("refuses a slot the parser cannot read", () => {
    assert.throws(() => holds({ act: { set: "parser.FORCE_CONSTRUCTIONS" } }, "yol vowurol."), /cannot read set parser.FORCE_CONSTRUCTIONS/);
  });
});
