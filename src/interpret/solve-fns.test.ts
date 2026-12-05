import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { solvesOf } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, TranslationRow } from "../grammar/types.js";
import { SOLVE_FNS } from "./solve-fns.js";

/** The translation table's rows, 1 to this. */
const TABLE_ROWS = 60;

/** Every `fn` a row's `solve` names, with the file and row that name it. */
function fnNames(files: readonly GrammarFile[]): { file: string; row: string; fn: string }[] {
  return files.flatMap((file) =>
    (file.constructions ?? []).flatMap((row) => solvesOf(row).flatMap((s) => ("fn" in s ? [{ file: file.file, row: row.id, fn: s.fn }] : []))),
  );
}

/** The table numbers the rows carry: a `solve` entry's `table` and an every-program rule's `table`. */
function tableNumbers(files: readonly GrammarFile[]): Set<number> {
  const out = new Set<number>();
  for (const file of files) {
    for (const row of file.constructions ?? []) for (const s of solvesOf(row)) if (s.table) out.add(s.table.row);
    for (const rule of file.everyProgram ?? []) if (rule.table) out.add(rule.table.row);
  }
  return out;
}

/**
 * What is wrong with the numbers the rows carry against a table of rows 1 to `last`: each number missing, and each
 * number outside it. None when no row carries a `table` (the rows have not taken the table yet).
 */
function tableGaps(files: readonly GrammarFile[], last: number): { missing: number[]; outside: number[] } {
  const given = tableNumbers(files);
  if (!given.size) return { missing: [], outside: [] };
  const missing = Array.from({ length: last }, (_, i) => i + 1).filter((n) => !given.has(n));
  const outside = [...given].filter((n) => !Number.isInteger(n) || n < 1 || n > last).sort((a, b) => a - b);
  return { missing, outside };
}

const table = (row: number): TranslationRow => ({ row, title: "t", keys: "k", anchors: "a", program: "p" });
const rule = { head: "holds(T)", body: [], kind: "holds" as const };

describe("solve-fns", () => {
  it("registers every fn a grammar row's solve names", () => {
    const unknown = fnNames(GRAMMAR_FILES).filter((n) => !Object.hasOwn(SOLVE_FNS, n.fn));
    assert.deepEqual(unknown, [], unknown.map((n) => `${n.file} ${n.row}: fn ${n.fn} is not a key of SOLVE_FNS`).join("\n"));
  });

  it("holds a function under every name", () => {
    const notFns = Object.entries(SOLVE_FNS).filter(([, f]) => typeof f !== "function").map(([name]) => name);
    assert.deepEqual(notFns, []);
  });

  it("gives the translation table's rows 1 to 60 with none missing, once a row carries a table", () => {
    assert.deepEqual(tableGaps(GRAMMAR_FILES, TABLE_ROWS), { missing: [], outside: [] });
  });

  it("finds a gap only when some row carries a table", () => {
    const row = (id: string, ...rows: number[]) => ({ id, solve: rows.length ? rows.map((n) => ({ fn: "hinge", table: table(n) })) : { fn: "hinge" } });
    const file = (constructions: unknown[], everyProgram: unknown[] = []) => ({ file: "f.ts", constructions, everyProgram }) as unknown as GrammarFile;
    assert.deepEqual(tableGaps([file([row("a")])], 4), { missing: [], outside: [] });
    assert.deepEqual(tableGaps([file([row("a", 1, 2), row("b", 4)], [{ id: "clash", rule, table: table(3) }, { id: "clash.fits", rule, table: table(3) }])], 4), { missing: [], outside: [] });
    assert.deepEqual(tableGaps([file([row("a", 1), row("b", 4)], [{ id: "widen", rule }])], 4), { missing: [2, 3], outside: [] });
    assert.deepEqual(tableGaps([file([row("a", 1, 2)]), file([], [{ id: "clash", rule, table: table(3) }])], 4), { missing: [4], outside: [] });
    assert.deepEqual(tableGaps([file([row("a", 1, 2, 3, 4, 5)])], 4), { missing: [], outside: [5] });
  });
});
