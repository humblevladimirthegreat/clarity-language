/** Tests for scripts/solve-rows.ts: the translation table from fixture rows, as a list and a row whole. */

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../src/grammar/types.ts";
import type { EveryProgramRule, TranslationRow } from "../src/grammar/solver-types.ts";
import { listLines, tableEntries, wholeLines } from "./solve-rows.ts";
import { ab } from "../src/ageben-marks.js";

const one: TranslationRow = { row: 1, title: "Plain claim", keys: "`unit:vp`, `unit:np`", anchors: "`clause.md#who-acts-and-the-action`", program: ab("`holds(T) :- on(Id).` (`zazozon vowurol.`)") };
const two: TranslationRow = { row: 2, title: "Denial on a verb", keys: "`joinSeries:not` (frame:polarity, list reach)", anchors: "`joins.md#negation-u`", program: "`holds(neg(T[item])) :- on(Id).` for each item" };
const three: TranslationRow = { row: 3, title: "A clash: a claim and its denial", keys: "(generic, over rows 1 and 2)", anchors: "`joins.md#negation-u`", program: "`clash(P) :- holds(P), holds(neg(P)).`" };
const four: TranslationRow = { row: 4, title: "Whole-list denial (*not both*)", keys: "`joinSeries:not`", anchors: "[set joins](set-joins.md#and-or)", program: "Row 2" };

const base: ConstructionRow = { id: "unit.vp", shape: "word", status: "allowed", accept: [], reject: [] };
const clash = (id: string, table?: TranslationRow): EveryProgramRule => ({
  id,
  rule: { head: "clash(P)", body: ["holds(P)", "holds(neg(P))"], kind: "clash" },
  cite: { anchor: "solver-encoding.md#the-generic-rules" },
  ...(table ? { table } : {}),
});

const files: GrammarFile[] = [
  {
    file: "src/grammar/fixture.ts",
    constructions: [
      { ...base, solve: { takes: ["unit:vp"], rules: [{ head: "holds(T)", body: ["on(Id)"], kind: "holds" }], table: one } },
      {
        ...base,
        id: "joinSeries.not",
        solve: [
          { fn: "denial", table: four },
          { fn: "denial", takes: ["joinSeries:not"], table: two },
        ],
      },
      { ...base, id: "plain", solve: { takes: ["x"], rules: [], noRule: true } },
    ],
  },
  { file: "src/grammar/every-program.ts", everyProgram: [clash("clash", three), clash("clash.fits", three), clash("widen")] },
];

describe("solve-rows", () => {
  it("lists one line per table row in number order, with its owners and its solve", () => {
    assert.deepEqual(listLines(tableEntries(files)), [
      "1 | Plain claim | unit.vp (src/grammar/fixture.ts) | takes unit:vp | holds(T) :- on(Id).",
      "2 | Denial on a verb | joinSeries.not (src/grammar/fixture.ts) | fn denial | takes joinSeries:not",
      "3 | A clash: a claim and its denial | clash (src/grammar/every-program.ts), clash.fits (src/grammar/every-program.ts) | clash(P) :- holds(P), holds(neg(P)). ; clash(P) :- holds(P), holds(neg(P)).",
      "4 | Whole-list denial (*not both*) | joinSeries.not (src/grammar/fixture.ts) | fn denial",
    ]);
  });

  it("prints a row whole, the program cell included", () => {
    const entry = tableEntries(files).find((e) => e.table.row === 2)!;
    assert.deepEqual(wholeLines(entry), [
      "2 | Denial on a verb",
      "  classification row: `joinSeries:not` (frame:polarity, list reach)",
      "  grammar anchor: `joins.md#negation-u`",
      "  program: `holds(neg(T[item])) :- on(Id).` for each item",
      "  owner: joinSeries.not (src/grammar/fixture.ts)",
      "  solve: fn denial | takes joinSeries:not",
    ]);
  });
});
