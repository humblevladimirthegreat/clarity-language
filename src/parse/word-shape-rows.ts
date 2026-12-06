// The failed-word pass (after-the-tables.md#words): a word the word grammar rejects, or that passes it and misses the
// lexicon, is laid over the reservation rows' `wordShape`s, and the first row that matches is reported with its id,
// status, note or decision, and advice. It runs only after a word fails, so a word that parses pays nothing. The rows
// load on the first failure, from module imports only (the browser bundle reaches this file through parse-core.ts).
import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, RowStatus, SlotTemplate } from "../grammar/types.js";
import { wordShapeMatches } from "./word-shape.js";

/** The reservation row a failed word's shape matches: what a reader is told in place of *not a word*. */
export type WordShapeHit = { id: string; status?: RowStatus; note?: string; decision?: string; advice?: string };

/** A row with a shape: its hit fields and the `word` template. */
export type WordShapeRow = WordShapeHit & { wordShape: SlotTemplate };

/** The rows with a `wordShape`, in file order: each file's word rules, then its construction rows (expanded). */
export function wordShapeRowsOf(files: readonly GrammarFile[]): WordShapeRow[] {
  const rows: WordShapeRow[] = [];
  for (const file of expandFiles(files)) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      if (!row.wordShape) continue;
      const { id, status, note, decision, advice, wordShape } = row;
      rows.push({ id, wordShape, ...(status && { status }), ...(note && { note }), ...(decision && { decision }), ...(advice && { advice }) });
    }
  }
  return rows;
}

let loaded: readonly WordShapeRow[] | undefined;
let override: readonly WordShapeRow[] | undefined;

/** The grammar's shape rows, loaded on first use; a test's own rows while `withWordShapeRows` runs. */
function shapeRows(): readonly WordShapeRow[] {
  return override ?? (loaded ??= wordShapeRowsOf(GRAMMAR_FILES));
}

/** Run `run` with `rows` in place of the grammar's shape rows (tests: no grammar row has a shape yet). */
export function withWordShapeRows<T>(rows: readonly WordShapeRow[], run: () => T): T {
  const before = override;
  override = rows;
  try {
    return run();
  } finally {
    override = before;
  }
}

/** The first row, in file order, whose shape lays over `text`; undefined when none does. */
export function wordShapeHit(text: string): WordShapeHit | undefined {
  const row = shapeRows().find((candidate) => wordShapeMatches(text, [candidate]).length > 0);
  if (!row) return undefined;
  const { id, status, note, decision, advice } = row;
  return { id, ...(status && { status }), ...(note && { note }), ...(decision && { decision }), ...(advice && { advice }) };
}
