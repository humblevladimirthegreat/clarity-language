// The shape rows' checks (grammar-tables.md#shape-rows): the rows check (check-shape-rows.ts) on fixtures and on the
// rows, and the rows laid over the grammar of src/forms/word.peggy generated from them: the strings drawn from the rows
// (src/parse/shape-draw.ts) reach every row, and each string drawn from a row that the rows lay in their priorities'
// order parses with the row's rule as the start rule. A rule of the rows that the grammar writes inline (`PlainRoot`,
// `CitedCompound`) is checked through its parents, which name it, and by the rule its row names.
// shape-rows-corpus.test.ts lays the rows over the grammar's words.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import peggy from "peggy";

import { defaultFormInventory } from "../forms/inventory.js";
import { drawShapeRows, unreachedRows } from "../parse/shape-draw.js";
import { wordGrammarFor } from "../forms/word-grammar.js";
import { matchWordShape, ruleOf } from "../forms/word-shape.js";
import { checkShapeRows } from "./check-shape-rows.js";
import { grammar } from "./shape-rows.js";
import type { ShapePart, ShapeRow, WordShape } from "./types.js";

const rows: readonly ShapeRow[] = grammar.wordShapes;

function findings(of: readonly ShapeRow[], draws?: Parameters<typeof checkShapeRows>[2]): string[] {
  const out: string[] = [];
  checkShapeRows(of, (row, message) => out.push(`${row}: ${message}`), draws);
  return out;
}

describe("the shape rows check", () => {
  const glyphs = (id: string, spellings: string[][], priority?: number): ShapeRow => ({ id, shape: { parts: spellings.map((glyph) => ({ glyph })), ...(priority !== undefined && { priority }) } });

  it("fails two rows of a rule that can be laid from the start of one string, unless both state priorities that differ", () => {
    assert.deepEqual(findings([glyphs("R.1", [["a"]]), glyphs("R.2", [["b"]])]), []);
    // `a` is a prefix of `ab`, so a PEG choice of R.1 first never reads `ab` as R.2.
    for (const [p1, p2] of [[undefined, undefined], [2, undefined], [1, 1]] as const) {
      const [finding, ...rest] = findings([glyphs("R.1", [["a"]], p1), glyphs("R.2", [["a"], ["b"]], p2)]);
      assert.match(finding ?? "", /^R\.2: R\.1 and R\.2 can each be laid from the start of `ab`/);
      assert.match(finding!, p1 === 1 ? /both state priority 1/ : /give both a priority/);
      assert.deepEqual(rest, []);
    }
    assert.deepEqual(findings([glyphs("R.1", [["a"]], 2), glyphs("R.2", [["a"], ["b"]], 1)]), []);
    // Rows of two rules never overlap.
    assert.deepEqual(findings([glyphs("R.1", [["a"]]), glyphs("S.1", [["a"], ["b"]])]), []);
  });

  it("fails an id that is no <rule>.<n>, a rule's rows apart or out of number, and priorities against the rows' order", () => {
    assert.deepEqual(findings([glyphs("R", [["a"]])]), ["R: a shape row's id is <rule>.<n>: the rule of src/forms/word.peggy, then the row's place among its rows from 1"]);
    assert.deepEqual(findings([glyphs("R.1", [["a"]]), glyphs("S.1", [["b"]]), glyphs("R.2", [["c"]])]), ["R.2: the rows of R stand apart: a rule's rows stand together, in its order"]);
    assert.deepEqual(findings([glyphs("R.2", [["a"]])]), ["R.2: row 1 of R is R.1: a rule's rows are numbered from 1 in their order"]);
    assert.deepEqual(findings([glyphs("R.1", [["a"]], 1), glyphs("R.2", [["b"]]), glyphs("R.3", [["c"]], 2)]), ["R.3: priority 2 comes after R.1's 1: a rule's rows stand in their priorities' order, the higher first"]);
    assert.deepEqual(findings([{ id: "R.1", shape: { parts: [{ shape: "Nowhere" }] } }]), ["R.1: wordShape names the shape Nowhere, which is no shape given and no hand-written rule of WORD_SHAPE_FNS"]);
  });
});

describe("the shape rows over the word grammar", () => {
  const draws = drawShapeRows(rows);
  const source = wordGrammarFor(defaultFormInventory());
  const parser = peggy.generate(source, { output: "parser", allowedStartRules: ["*"] });
  const grammarRules = new Set(peggy.parser.parse(source, { reservedWords: [] }).rules.map((rule) => rule.name));

  it("pass the rows check", () => {
    assert.deepEqual(findings(rows, draws), []);
  });

  it("are each reached by the strings drawn from them, alone or inside a row that names their rule", () => {
    assert.deepEqual(unreachedRows(rows, draws), []);
  });

  it("each read every string drawn from them that they lay in their priorities' order, with the row's rule as the start rule", () => {
    // The rows in their priorities' order: a row is taken only where no row of its rule before it, of a higher priority,
    // lays, since a PEG choice commits to that row there (the overlap check holds two rows that overlap to priorities).
    // A string drawn from a row that the ordered rows do not lay is read another way, or not at all: `rebawunx` is the
    // label's code body `reba`, and then no ending.
    const ordered = (row: ShapeRow): WordShape => {
      const before = rows.slice(0, rows.indexOf(row)).filter((r) => ruleOf(r) === ruleOf(row) && row.shape.priority !== undefined && (r.shape.priority ?? 0) > row.shape.priority);
      return { parts: [...before.map((r): ShapePart => ({ notFollowedBy: { seq: r.shape.parts } })), ...row.shape.parts] };
    };
    const byRule = new Map<string, ShapeRow[]>();
    for (const row of rows) byRule.set(ruleOf(row), [...(byRule.get(ruleOf(row)) ?? []), row]);
    const shapes = new Map([...byRule].map(([rule, of]): [string, WordShape] => [rule, { parts: [{ choice: of.map((row) => ({ seq: ordered(row).parts })) }] }]));
    const misses: string[] = [];
    for (const row of rows) {
      const rule = ruleOf(row);
      const [only] = row.shape.parts;
      const start = grammarRules.has(rule) ? rule : row.shape.parts.length === 1 && only && "shape" in only ? only.shape : undefined;
      assert.ok(start && grammarRules.has(start), `${row.id}: ${rule} is no rule of the word grammar, and the row names no one rule that is`);
      for (const { text } of draws.get(row.id)!) {
        const out = parser.parse(text, { startRule: start, peg$library: true } as peggy.ParserOptions) as unknown as { peg$result: unknown; peg$currPos: number; peg$FAILED: unknown };
        if (out.peg$result !== out.peg$FAILED && out.peg$currPos === text.length) continue;
        if (matchWordShape(ordered(row), text, { shapes })) misses.push(`${row.id}: \`${text}\` is drawn from the row, and the rows lay it in their order, but the word grammar's ${start} does not read it`);
      }
    }
    assert.deepEqual(misses, []);
  });
});
