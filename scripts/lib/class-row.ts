/**
 * The reader's classification keys as rows, for `npm run class-row` (scripts/class-row.ts): each key of `CLASSES`
 * (src/interpret/classes.ts) with its class, anchor and note (`classNotes()`, src/interpret/read-rows.ts), and the
 * grammar file and line of the row or form that states it. A key no grammar row states yet is written by hand, and
 * prints `classes.ts` for its file. Pure; the script reads the files.
 */
import type { GrammarFile } from "../../src/grammar/types.js";

export type ClassKeyRow = {
  /** The grammar file that states the key (`src/grammar/joins/verbs.ts`), or `classes.ts` for a key written by hand. */
  file: string;
  /** The 1-based line of the row or form in `file`; none for a key written by hand. */
  line?: number;
  key: string;
  cls: string;
  anchor: string;
  note: string;
};

/** Where a key is stated: the grammar file and the line of its row or form. */
export type KeySource = { file: string; line: number };

/** What `classRows` needs of a `CLASSES` entry. */
export type ClassEntry = { cls: string; anchor: string };

/** The file a key written by hand prints. */
export const BY_HAND = "classes.ts";

/**
 * The 1-based line of `text` that states `key`: a family form's `key: "…"` when `form`, else a construction row's
 * `classKey: "…"`, or for an `anaphor:<kind>` key the `anaphor: { kind: "<kind>"` of a row whose anaphor trait writes
 * it (grammar-tables.md#rows). Undefined when no line does.
 */
export function statedAt(text: string, key: string, form: boolean): number | undefined {
  const literals = [`${form ? "key" : "classKey"}: ${JSON.stringify(key)}`];
  if (!form && key.startsWith("anaphor:")) literals.push(`anaphor: { kind: ${JSON.stringify(key.slice("anaphor:".length))}`);
  const i = text.split("\n").findIndex((l) => literals.some((literal) => l.includes(literal)));
  return i < 0 ? undefined : i + 1;
}

/**
 * Where each key the grammar files state is written, the first row or form in file order: a frame key (`frame:` class)
 * by a family row's form, which `FRAME_KEYS` reads (scope-rows.ts `frameKeyRows`); any other by a construction row's
 * `reads.classKey`, which `CLASSES` reads (read-rows.ts `rowClasses`). `textOf` gives a file's text; a key whose
 * literal the text does not hold is an error.
 */
export function keySources(files: readonly GrammarFile[], textOf: (file: string) => string): Map<string, KeySource> {
  const out = new Map<string, KeySource>();
  const add = (file: string, key: string, form: boolean): void => {
    if (out.has(key)) return;
    const line = statedAt(textOf(file), key, form);
    if (line === undefined) throw new Error(`${file}: it states the class key ${key}, but no line holds it`);
    out.set(key, { file, line });
  };
  for (const g of files) {
    for (const row of g.families ?? []) for (const form of row.forms) add(g.file, form.key, true);
    for (const row of g.constructions ?? []) if (row.reads?.classKey && !row.reads.class.startsWith("frame:")) add(g.file, row.reads.classKey, false);
  }
  return out;
}

/**
 * Every key of `classes` as a row, in the table's order: its source from `sources` (else written by hand), and its
 * note from `notes` (else empty).
 */
export function classRows(
  classes: Readonly<Record<string, ClassEntry>>,
  sources: ReadonlyMap<string, KeySource>,
  notes: ReadonlyMap<string, string>,
): ClassKeyRow[] {
  return Object.entries(classes).map(([key, { cls, anchor }]) => {
    const source = sources.get(key);
    return { file: source?.file ?? BY_HAND, ...(source && { line: source.line }), key, cls, anchor, note: notes.get(key) ?? "" };
  });
}

/** The rows of one requested key: the exact key, else every row under it (`joinSeries` gives the join series, `overlay:clause_hinge` its rows). */
export function rowsFor(rows: readonly ClassKeyRow[], wanted: string): ClassKeyRow[] {
  const exact = rows.filter((r) => r.key === wanted);
  return exact.length ? exact : rows.filter((r) => r.key.startsWith(`${wanted}:`));
}

/** The construction ids that map to each key, by key, each list in the order of `ids`. */
export function idsByKey(ids: Iterable<string>, keyOf: (id: string) => string | undefined): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const id of ids) {
    const key = keyOf(id);
    if (key !== undefined) out.set(key, [...(out.get(key) ?? []), id]);
  }
  return out;
}

/** One row as a line: `src/grammar/FILE:LINE  key  class  anchor  note`. */
export function formatRow(row: ClassKeyRow): string {
  const where = row.line === undefined ? row.file : `${row.file}:${row.line}`;
  return `${where}  ${row.key}  ${row.cls}  ${row.anchor || "(no anchor)"}  ${row.note || "(no note)"}`;
}
