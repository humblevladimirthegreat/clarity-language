/** Tests for scripts/solve-rows.ts: the translation table from fixture rows, a fixture page's table, and the compare. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, EveryProgramRule, GrammarFile, TranslationRow } from "../src/grammar/types.ts";
import { compareTable, listLines, pageTable, splitCells, tableEntries, wholeLines } from "./solve-rows.ts";

const one: TranslationRow = { row: 1, title: "Plain claim", keys: "`unit:vp`, `unit:np`", anchors: "`clause.md#who-acts-and-the-action`", program: "`holds(T) :- on(Id).` (`zazozon vowurol.`)" };
const two: TranslationRow = { row: 2, title: "Denial on a verb", keys: "`joinSeries:u` (frame:polarity, list reach)", anchors: "`joins.md#negation-u`", program: "`holds(neg(T[item])) :- on(Id).` for each item" };
const three: TranslationRow = { row: 3, title: "A clash: a claim and its denial", keys: "(generic, over rows 1 and 2)", anchors: "`joins.md#negation-u`", program: "`clash(P) :- holds(P), holds(neg(P)).`" };
const four: TranslationRow = { row: 4, title: "Whole-list denial (*not both*)", keys: "`joinSeries:u`", anchors: "[set joins](set-joins.md#and-or)", program: "Row 2" };

const base: ConstructionRow = { id: "unit.vp", shape: "word", status: "allowed", accept: [], reject: [] };
const clash = (id: string, table?: TranslationRow): EveryProgramRule => ({
  id,
  rule: { head: "clash(P)", body: ["holds(P)", "holds(neg(P))"], kind: "clash" },
  cite: { anchor: "solver.md#encoding" },
  ...(table ? { table } : {}),
});

const files: GrammarFile[] = [
  {
    file: "src/grammar/fixture.ts",
    constructions: [
      { ...base, solve: { takes: ["unit:vp"], rules: [{ head: "holds(T)", body: ["on(Id)"], kind: "holds" }], table: one } },
      {
        ...base,
        id: "joinSeries.u",
        solve: [
          { fn: "denial", table: four },
          { fn: "denial", takes: ["joinSeries:u"], table: two },
        ],
      },
      { ...base, id: "plain", solve: { takes: ["x"], rules: [], noRule: true } },
    ],
  },
  { file: "src/grammar/every-program.ts", everyProgram: [clash("clash", three), clash("clash.fits", three), clash("widen")] },
];

const row = (t: TranslationRow) => `| ${t.row} | ${t.title} | ${t.keys} | ${t.anchors} | ${t.program} |`;
const PAGE = [
  "# Solver",
  "",
  "| ID | Other |",
  "|----|-------|",
  "| 9 | not this table |",
  "",
  "| # | Row | Classification row | Grammar anchor | Program |",
  "|---|-----|--------------------|----------------|---------|",
  row(one),
  row(two),
  row(three),
  row(four),
  "",
  "Notes on the rows: row 4 is row 2 over a closed list.",
].join("\n");

describe("solve-rows", () => {
  it("lists one line per table row in number order, with its owners and its solve", () => {
    assert.deepEqual(listLines(tableEntries(files)), [
      "1 | Plain claim | unit.vp (src/grammar/fixture.ts) | takes unit:vp | holds(T) :- on(Id).",
      "2 | Denial on a verb | joinSeries.u (src/grammar/fixture.ts) | fn denial | takes joinSeries:u",
      "3 | A clash: a claim and its denial | clash (src/grammar/every-program.ts), clash.fits (src/grammar/every-program.ts) | clash(P) :- holds(P), holds(neg(P)). ; clash(P) :- holds(P), holds(neg(P)).",
      "4 | Whole-list denial (*not both*) | joinSeries.u (src/grammar/fixture.ts) | fn denial",
    ]);
  });

  it("prints a row whole, the program cell included", () => {
    const entry = tableEntries(files).find((e) => e.table.row === 2)!;
    assert.deepEqual(wholeLines(entry), [
      "2 | Denial on a verb",
      "  classification row: `joinSeries:u` (frame:polarity, list reach)",
      "  grammar anchor: `joins.md#negation-u`",
      "  program: `holds(neg(T[item])) :- on(Id).` for each item",
      "  owner: joinSeries.u (src/grammar/fixture.ts)",
      "  solve: fn denial | takes joinSeries:u",
    ]);
  });

  it("reads the table under the page's header, each cell as written, and splits only at an unescaped bar", () => {
    assert.deepEqual(splitCells("| 5 | a \\| b | `x` |"), ["5", "a \\| b", "`x`"]);
    const page = pageTable(PAGE)!;
    assert.deepEqual(page.map((r) => r.line), [9, 10, 11, 12]);
    assert.deepEqual(page.map((r) => r.table), [one, two, three, four]);
    assert.equal(pageTable("| # | Row |\n|---|---|\n| 1 | a |"), undefined);
    assert.deepEqual(pageTable(PAGE.replace(row(two), "| two | Denial | k | a | p |").replace(row(three), "| 3 | too few |"))!.map((r) => r.problem), [
      undefined,
      'the # cell "two" is no number',
      "2 cells, not 5",
      undefined,
    ]);
  });

  it("agrees on every row when the cells match character for character", () => {
    assert.deepEqual(compareTable(tableEntries(files), pageTable(PAGE)!), { agree: 4, total: 4, lines: [] });
  });

  it("reports a cell that differs, a row no grammar row gives, and a row the page lacks", () => {
    const edited = PAGE.replace(row(four), row({ ...four, program: "Row 2." })).replace(row(one), "| 7 | Seven | k | a | p |");
    const { agree, total, lines } = compareTable(tableEntries(files), pageTable(edited)!);
    assert.deepEqual([agree, total], [2, 4]);
    assert.deepEqual(lines, [
      "row 7 (line 9): no grammar row gives it",
      'row 4 (line 12): program of joinSeries.u differs at character 6: page "Row 2.", rows "Row 2"',
      "row 1: unit.vp (src/grammar/fixture.ts) gives it, and the page has no such row",
    ]);
  });

  it("does not agree on a number two rows give, but for every-program rules", () => {
    const twice: GrammarFile[] = [...files, { file: "src/grammar/other.ts", constructions: [{ ...base, id: "other", solve: { fn: "rank", table: one } }] }];
    const { agree, lines } = compareTable(tableEntries(twice), pageTable(PAGE)!);
    assert.equal(agree, 3);
    assert.deepEqual(lines, ["row 1 (line 9): given twice, by unit.vp (src/grammar/fixture.ts), other (src/grammar/other.ts)"]);
  });
});
