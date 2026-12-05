// The translation table (`solver.md#translation-table`) from the grammar rows: each `table` a `solve` entry or an
// every-program rule carries is one row of it, with its number and its four other cells as the page has them. The rows
// are read as written, so a set row gives its rows once, not once per member.
//
//   tsx scripts/solve-rows.ts                  one line per row, in number order: number | title | owner (file) | solve
//   tsx scripts/solve-rows.ts 17 23            those rows whole, the program cell included
//   tsx scripts/solve-rows.ts --against FILE   each row of FILE's table against the row of that number, cell by cell
//                                              and character for character; exits 1 unless every row agrees
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { solvesOf } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { ruleString, solveString } from "../src/grammar/render.js";
import type { GrammarFile, TranslationRow } from "../src/grammar/types.js";

/** The page table's header, cell by cell. */
export const HEADER = ["#", "Row", "Classification row", "Grammar anchor", "Program"] as const;
/** The four cells after the number, as `TranslationRow` names them, in the page's order. */
export const CELLS = ["title", "keys", "anchors", "program"] as const;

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

/** A Markdown table row's cells: split at each `|` not escaped with a backslash, trimmed, each cell as written. */
export function splitCells(line: string): string[] {
  const inner = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  return inner.split(/(?<!\\)\|/).map((cell) => cell.trim());
}

/** A row of the page's table: its number and four cells, or what is wrong with the line. */
export type PageRow = { line: number; table?: TranslationRow; problem?: string };

/**
 * The rows of the first table in `markdown` whose header is {@link HEADER}, each with its line number (from 1).
 * Undefined: the page has no such table.
 */
export function pageTable(markdown: string): PageRow[] | undefined {
  const lines = markdown.split("\n");
  const at = lines.findIndex((line) => line.trim().startsWith("|") && splitCells(line).join("\u0000") === HEADER.join("\u0000"));
  if (at < 0) return undefined;
  const rows: PageRow[] = [];
  for (let i = at + 2; i < lines.length && lines[i]!.trim().startsWith("|"); i++) {
    const cells = splitCells(lines[i]!);
    if (cells.length !== HEADER.length) {
      rows.push({ line: i + 1, problem: `${cells.length} cells, not ${HEADER.length}` });
      continue;
    }
    const [row, title, keys, anchors, program] = cells as [string, string, string, string, string];
    if (!/^\d+$/.test(row)) rows.push({ line: i + 1, problem: `the # cell ${JSON.stringify(row)} is no number` });
    else rows.push({ line: i + 1, table: { row: Number(row), title, keys, anchors, program } });
  }
  return rows;
}

/** Where two cells part, with a little of each around it. */
function firstDifference(page: string, rows: string): string {
  let i = 0;
  while (i < page.length && i < rows.length && page[i] === rows[i]) i++;
  const from = Math.max(0, i - 20);
  const near = (text: string) => JSON.stringify(text.slice(from, i + 40));
  return `at character ${i + 1}: page ${near(page)}, rows ${near(rows)}`;
}

export type Comparison = { agree: number; total: number; lines: string[] };

/**
 * Each row of the page's table against the row of that number, cell by cell and character for character, for each
 * owner that gives it. A row of the rows that the page lacks is reported too, and so is a number that two owners give
 * where one of them is no every-program rule; none of these agrees.
 */
export function compareTable(entries: readonly TableEntry[], page: readonly PageRow[]): Comparison {
  const byRow = new Map(entries.map((entry) => [entry.table.row, entry]));
  const seen = new Set<number>();
  const lines: string[] = [];
  let agree = 0;
  for (const { line, table, problem } of page) {
    if (!table) {
      lines.push(`line ${line}: ${problem}`);
      continue;
    }
    const entry = byRow.get(table.row);
    if (seen.has(table.row)) lines.push(`row ${table.row} (line ${line}): the page gives the number twice`);
    seen.add(table.row);
    if (!entry) {
      lines.push(`row ${table.row} (line ${line}): no grammar row gives it`);
      continue;
    }
    let agrees = true;
    if (entry.owners.length > 1 && !entry.owners.every((o) => o.everyProgram)) {
      lines.push(`row ${table.row} (line ${line}): given twice, by ${ownersString(entry.owners)}`);
      agrees = false;
    }
    for (const owner of entry.owners) {
      for (const cell of CELLS.filter((c) => owner.table[c] !== table[c])) {
        lines.push(`row ${table.row} (line ${line}): ${cell} of ${owner.id} differs ${firstDifference(table[cell], owner.table[cell])}`);
        agrees = false;
      }
    }
    if (agrees) agree++;
  }
  for (const entry of entries) if (!seen.has(entry.table.row)) lines.push(`row ${entry.table.row}: ${ownersString(entry.owners)} gives it, and the page has no such row`);
  return { agree, total: page.length, lines };
}

function main(args: string[]): number {
  const entries = tableEntries(GRAMMAR_FILES);
  const against = args.indexOf("--against");
  if (against >= 0) {
    const path = args[against + 1];
    if (!path) {
      console.error("solve-rows: --against needs a file");
      return 2;
    }
    const page = pageTable(readFileSync(path, "utf8"));
    if (!page) {
      console.error(`solve-rows: ${path} has no table headed | ${HEADER.join(" | ")} |`);
      return 1;
    }
    const { agree, total, lines } = compareTable(entries, page);
    for (const line of lines) console.log(line);
    console.log(`solve-rows: ${agree} of ${total} rows of ${path} agree with the grammar rows`);
    return agree === total && lines.length === 0 ? 0 : 1;
  }
  if (args.length === 0) {
    for (const line of listLines(entries)) console.log(line);
    console.log(`solve-rows: ${entries.length} rows`);
    return 0;
  }
  let missing = false;
  for (const arg of args) {
    const entry = /^\d+$/.test(arg) ? entries.find((e) => e.table.row === Number(arg)) : undefined;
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
