// The rows check of the word grammar's shape rows (grammar-tables.md#shape-rows), part of `checkGrammarFiles`
// (check.ts): each row is a word shape whose sets, jobs, shape names and functions exist, a `shape` part naming a rule
// of the rows (check-word-shape.ts); an id is `<rule>.<n>`, a rule's rows stand together and are numbered from 1; the
// priorities a rule's rows state fall in their order; and two rows of one rule that can each be laid from the start of
// one string, a string drawn from either (src/parse/shape-draw.ts), state priorities that differ, since a PEG choice
// commits to the first alternative that matches.
import { invariant } from "../assert.js";
import { type ShapeDraw, drawShapeRows } from "../parse/shape-draw.js";
import { ruleOf, shapeRules, wordShapeEnds } from "../forms/word-shape.js";
import { checkWordShape } from "./check-word-shape.js";
import type { ShapeRow } from "./types.js";

const ROW_ID = /^[A-Za-z_][A-Za-z0-9_]*\.[1-9][0-9]*$/;

/** The shortest of the texts, the first of those as short. */
const shortest = (texts: readonly string[]) => texts.reduce((best, text) => (text.length < best.length ? text : best));

/**
 * Check the shape rows of one grammar file, reporting each problem on its row. `draws` are the strings drawn from each
 * row, by id (`drawShapeRows` when left out); the overlap check runs only once every row's shape passes.
 */
export function checkShapeRows(rows: readonly ShapeRow[], add: (row: string, message: string) => void, draws?: ReadonlyMap<string, readonly ShapeDraw[]>): void {
  if (rows.length === 0) return;
  let problems = 0;
  const problem = (row: string, message: string) => (problems++, add(row, message));
  const well = rows.filter((row) => ROW_ID.test(row.id));
  for (const row of rows) if (!ROW_ID.test(row.id)) problem(row.id, "a shape row's id is <rule>.<n>: the rule of src/forms/word.peggy, then the row's place among its rows from 1");
  const names = new Set(well.map(ruleOf));
  for (const row of rows) checkWordShape(row.shape, (message) => problem(row.id, message), names);
  const byRule = new Map<string, ShapeRow[]>();
  let last: string | undefined;
  for (const row of well) {
    const rule = ruleOf(row);
    const of = byRule.get(rule) ?? [];
    if (of.length > 0 && last !== rule) problem(row.id, `the rows of ${rule} stand apart: a rule's rows stand together, in its order`);
    of.push(row);
    byRule.set(rule, of);
    last = rule;
    if (row.id !== `${rule}.${of.length}`) problem(row.id, `row ${of.length} of ${rule} is ${rule}.${of.length}: a rule's rows are numbered from 1 in their order`);
  }
  for (const of of byRule.values()) {
    let before: ShapeRow | undefined;
    for (const row of of.filter((r) => r.shape.priority !== undefined)) {
      if (before && row.shape.priority! > before.shape.priority!) problem(row.id, `priority ${row.shape.priority} comes after ${before.id}'s ${before.shape.priority}: a rule's rows stand in their priorities' order, the higher first`);
      before = row;
    }
  }
  if (problems > 0) return;
  const drawn = draws ?? drawShapeRows(rows);
  const drawsOf = (row: ShapeRow) => {
    const of = drawn.get(row.id);
    invariant(of, `shape row ${row.id}: no strings drawn from it`);
    return of;
  };
  const shapes = shapeRules(rows);
  for (const of of byRule.values()) {
    for (const [i, a] of of.entries()) {
      for (const b of of.slice(i + 1)) {
        const { priority: pa } = a.shape;
        const { priority: pb } = b.shape;
        if (pa !== undefined && pb !== undefined && pa !== pb) continue;
        const texts = [...drawsOf(a), ...drawsOf(b)].map((draw) => draw.text);
        const both = texts.filter((text) => wordShapeEnds(a.shape, text, { shapes }).length > 0 && wordShapeEnds(b.shape, text, { shapes }).length > 0);
        if (both.length === 0) continue;
        const fix = pa !== undefined && pb !== undefined ? `both state priority ${pa}: give them different priorities` : "give both a priority, the higher on the row that comes first";
        add(b.id, `${a.id} and ${b.id} can each be laid from the start of \`${shortest(both)}\`, and a PEG choice commits to the first that matches: ${fix} (grammar-tables.md#shape-rows)`);
      }
    }
  }
}
