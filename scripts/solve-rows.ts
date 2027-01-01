// The translation table (`solver.md#translation-table`) from the grammar rows: each `table` a `solve` entry or an
// every-program rule carries is one row of it, with its number and its four other cells. No page holds the table: the
// rows are its only copy, and this prints it. The rows are read as written, so a set row gives its rows once, not once
// per member.
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { solvesOf } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { ruleString, solveString } from "../src/grammar/render.js";
import type { GrammarFile } from "../src/grammar/types.js";
import type { TranslationRow } from "../src/grammar/solver-types.js";

/**
 * A row that gives a table row: its id, its file, its solve as one line (its template, or its function's name),
 * whether it is an every-program rule, and the cells it gives.
 */
export type Owner = { id: string; file: string; solve: string; everyProgram: boolean; table: TranslationRow };
/** One row of the table, with every row that gives it (two for row 3, the clash rules; more only when the check fails). */
export type TableEntry = { table: TranslationRow; owners: Owner[] };

/** The table's rows from the grammar files, in number order. */
export function tableEntries(files: readonly GrammarFile[]): TableEntry[] {
  const byRow = new Map<number, TableEntry>();
  const give = (owner: Owner) => {
    const entry = byRow.get(owner.table.row);
    if (entry) entry.owners.push(owner);
    else byRow.set(owner.table.row, { table: owner.table, owners: [owner] });
  };
  for (const file of files) {
    for (const row of file.constructions ?? [])
      for (const solve of solvesOf(row)) if (solve.table) give({ id: row.id, file: file.file, solve: solveString(solve), everyProgram: false, table: solve.table });
    for (const rule of file.everyProgram ?? []) if (rule.table) give({ id: rule.id, file: file.file, solve: ruleString(rule.rule), everyProgram: true, table: rule.table });
  }
  return [...byRow.values()].sort((a, b) => a.table.row - b.table.row);
}

const ownersString = (owners: readonly Owner[]): string => owners.map((o) => `${o.id} (${o.file})`).join(", ");

/** One line per row: `number | title | owner (file) | solve`. */
export function listLines(entries: readonly TableEntry[]): string[] {
  return entries.map(({ table, owners }) => `${table.row} | ${table.title} | ${ownersString(owners)} | ${owners.map((o) => o.solve).join(" ; ")}`);
}

/** A row whole: its number and title, then each cell, the owners and the solve, one per line. */
export function wholeLines(entry: TableEntry): string[] {
  const { table, owners } = entry;
  return [
    `${table.row} | ${table.title}`,
    `  classification row: ${table.keys}`,
    `  grammar anchor: ${table.anchors}`,
    `  program: ${table.program}`,
    ...owners.map((o) => `  owner: ${o.id} (${o.file})`),
    ...owners.map((o) => `  solve: ${o.solve}`),
  ];
}

const cli = defineCli({
  summary:
    "Prints the translation table (`solver.md#translation-table`) from the grammar rows: each `table` a `solve` entry or\n" +
    "an every-program rule carries is one row of it. With no row named, one line per row, in number order:\n" +
    "number | title | owner (file) | solve.",
  args: [
    {
      name: "row",
      optional: true,
      variadic: true,
      check: (value: string) => /^\d+$/.test(value) || "a row number",
      help: "print these rows whole, the program cell included",
    },
  ],
  exits: { 0: "the table or the rows printed", 1: "no grammar row gives a row named" },
});

function main(argv: string[]): number {
  const args = cli.parse(argv).args.row;
  const entries = tableEntries(GRAMMAR_FILES);
  if (args.length === 0) {
    for (const line of listLines(entries)) console.log(line);
    console.log(`solve-rows: ${entries.length} rows`);
    return 0;
  }
  let missing = false;
  for (const arg of args) {
    const entry = entries.find((e) => e.table.row === Number(arg));
    if (!entry) {
      console.error(`solve-rows: no grammar row gives row ${arg}`);
      missing = true;
      continue;
    }
    for (const line of wholeLines(entry)) console.log(line);
  }
  return missing ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
