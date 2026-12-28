// The failed-word pass (after-the-tables.md#words): a word the word grammar rejects, or that passes it and misses the
// lexicon, is laid over the reservation rows' `wordShape`s, and the first row that matches is reported with its id,
// status, note or decision, and advice. It runs only after a word fails, so a word that parses pays nothing. The rows
// load on the first failure, from module imports only (the browser bundle reaches this file through parse-core.ts).
import { citesOf, decisionAnchor, expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile, RowStatus, WordShape } from "../grammar/types.js";
import { wordShapeMatches } from "./word-shape.js";
import { ENDING } from "../grammar/jobs.generated.js";

/** The reservation row a failed word's shape matches: what a reader is told in place of *not a word*. */
export type WordShapeHit = {
  id: string;
  status?: RowStatus;
  note?: string;
  decision?: string;
  advice?: string;
  /** The grammar page anchor the row is taught at: its first cite's anchor, else its `site` (the game's error card links it). */
  site?: string;
};

/** A row with a shape: its hit fields, the `word` template, and `wordShapeMiss` when it is laid over a lexicon miss only. */
export type WordShapeRow = WordShapeHit & { wordShape: WordShape; wordShapeMiss?: true };

/** The rows with a `wordShape`, in file order: each file's word rules, then its construction rows (expanded). */
export function wordShapeRowsOf(files: readonly GrammarFile[]): WordShapeRow[] {
  const rows: WordShapeRow[] = [];
  for (const file of expandFiles(files)) {
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
      if (!row.wordShape) continue;
      const { id, status, decision, advice, wordShape, wordShapeMiss } = row;
      // A row that a page rules on has no note; its rejection's one line says why.
      const note = row.note ?? (status === "allowed" ? row.message : undefined);
      const site = citesOf(row.cite)[0]?.anchor ?? row.site;
      rows.push({ id, wordShape, ...(wordShapeMiss && { wordShapeMiss }), ...hitFields({ status, note, decision, advice, site }) });
    }
  }
  return rows;
}

let loaded: readonly WordShapeRow[] | undefined;
let override: readonly WordShapeRow[] | undefined;

/** The grammar's shape rows, loaded on first use; a test's own rows while `withWordShapeRows` runs. */
export function shapeRows(): readonly WordShapeRow[] {
  return override ?? (loaded ??= wordShapeRowsOf(GRAMMAR_FILES));
}

/** Whether `withWordShapeRows` has swapped in a test's rows right now, so a value built from word parsing is not kept. */
export function shapeRowsOverridden(): boolean {
  return override !== undefined;
}

// Hits by `miss` flag and text, a miss kept as `null` so it is not laid again. Cleared past the cap, for the long-lived
// browser game and editor, and whenever `withWordShapeRows` swaps the rows, so a test's rows are never answered from it.
const hitMemo = new Map<string, WordShapeHit | null>();
const HIT_MEMO_CAP = 50_000;

/** Run `run` with `rows` in place of the grammar's shape rows (tests: no grammar row has a shape yet). */
export function withWordShapeRows<T>(rows: readonly WordShapeRow[], run: () => T): T {
  const before = override;
  override = rows;
  hitMemo.clear();
  try {
    return run();
  } finally {
    override = before;
    hitMemo.clear();
  }
}

/** `withWordShapeRows` for an async `run`: the rows stay swapped until its promise settles, not just until it returns. */
export async function withWordShapeRowsAsync<T>(rows: readonly WordShapeRow[], run: () => Promise<T>): Promise<T> {
  const before = override;
  override = rows;
  hitMemo.clear();
  try {
    return await run();
  } finally {
    override = before;
    hitMemo.clear();
  }
}

/** The row of a word on a listed root that has no abstract sense, the one `wordShapeMiss` row its miss may take. */
const NO_ABSTRACT_ROW = "noAbstractSense";

/** How a parsed word misses the lexicon: its root is listed and has no abstract sense (`noAbstract`), or any other way (`true`). */
export type ShapeMiss = true | "noAbstract";

/**
 * The first row, in file order, whose shape lays over `text`; undefined when none does. A row with `wordShapeMiss`
 * is laid only when the caller says how the word misses the lexicon (`miss`, from `shapeMissApplies`); a word error or a
 * sentence error's words never see it. An `-m` word on a listed root with no abstract (`ovemem` on `oveme`) takes the
 * row `noAbstractSense` alone, and any other miss every other row: its letters cannot tell it from a three-letter root +
 * `-m` + a hook (`reserved.hookCompound.threeLetterRoot`), nor from a word on a root the lexicon does not list.
 * The hit is memoized and shared between callers, so a caller must not mutate it.
 */
export function wordShapeHit(text: string, options: { miss?: ShapeMiss } = {}): WordShapeHit | undefined {
  const key = `${options.miss ?? "word"} ${text}`;
  const memo = hitMemo.get(key);
  if (memo !== undefined) return memo ?? undefined;
  const hit = layRows(text, options.miss);
  if (hitMemo.size >= HIT_MEMO_CAP) hitMemo.clear();
  hitMemo.set(key, hit ?? null);
  return hit;
}

/**
 * Which `wordShapeMiss` rows a parsed word that misses the lexicon may take: `noAbstract` for an `-m` word whose stem is
 * one listed root or compound (classify sets `rootGloss` only from the lexicon's row), as `ovemem` on `oveme`.
 */
export function shapeMissApplies(word: { ending?: unknown; family?: { kind?: unknown; roots?: unknown }; rootGloss?: unknown }): ShapeMiss {
  const roots = word.family?.kind === "content" && Array.isArray(word.family.roots) ? word.family.roots : [];
  return word.ending === ENDING.abstract && roots.length === 1 && word.rootGloss !== undefined ? "noAbstract" : true;
}

/** The first row whose shape lays over `text`, as its hit (unmemoized). */
function layRows(text: string, miss: ShapeMiss | undefined): WordShapeHit | undefined {
  const laid = (row: WordShapeRow) => !row.wordShapeMiss || (miss !== undefined && (row.id === NO_ABSTRACT_ROW) === (miss === "noAbstract"));
  const row = shapeRows().find((candidate) => laid(candidate) && wordShapeMatches(text, [candidate]).length > 0);
  if (!row) return undefined;
  const { id, status, note, decision, advice, site } = row;
  return { id, ...hitFields({ status, note, decision, advice, site }) };
}

/** The hit's optional fields, each key absent when the row has no value. */
function hitFields(fields: { [K in keyof Omit<WordShapeHit, "id">]?: WordShapeHit[K] | undefined }): Omit<WordShapeHit, "id"> {
  const { status, note, decision, advice, site } = fields;
  return { ...(status && { status }), ...(note && { note }), ...(decision && { decision }), ...(advice && { advice }), ...(site && { site }) };
}

/**
 * The row a failed word's shape matches, as the one text every surface shows after its own message: the id and
 * status, the note (else the decision's anchor), and `Instead:` with the advice where the row has one, as
 * `reserved shape numeric.reserved.onesBand (open): no reading yet. Instead: Write …`. A row that a page rules on
 * (`allowed`) is no reservation, so it reads `rule noAbstractSense: this root has …`.
 */
export function describeShape(hit: WordShapeHit): string {
  const why = hit.note ?? (hit.decision ? decisionAnchor(hit.decision) : undefined);
  const what = hit.status === "allowed" ? `rule ${hit.id}` : `reserved shape ${hit.id}${hit.status ? ` (${hit.status})` : ""}`;
  const head = `${what}${why ? `: ${why}` : ""}`;
  if (!hit.advice) return head;
  return `${/[.!?]$/.test(head) ? head : `${head}.`} Instead: ${hit.advice}`;
}

/** `text`, then ` — ` and the shape's text when there is a hit; `text` alone when there is none. */
export function withShape(text: string, hit: WordShapeHit | undefined): string {
  return hit ? `${text} — ${describeShape(hit)}` : text;
}
