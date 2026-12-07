/**
 * The reader's classification entries that the grammar files state (executable-grammar-tables pilot): a construction
 * row's `reads` gives the class and its `classAnchor`, else its first cite, the anchor of its `reads.classKey`; its
 * `classNote` and a family form's `note` give the key's note, and `idKey` the key of a row that states none. `classes.ts` keeps each moved entry in
 * place as `FROM_ROWS` and fills it from these (scope-rows.ts `fillFromRows`). Frame rows come from the family rows'
 * `forms` through `FRAME_KEYS` instead. The row files are literals, so nothing here uses a Node API.
 */
import { citesOf, expandFiles, type MemberJobs } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, GrammarFile } from "../grammar/types.js";
import { collect, frameKeyNotes, rowAnchor } from "../parse/scope-rows.js";
import type { ClassName, ClassRow } from "./classes.js";
import { HOOK_JOBS, JOIN_RELATION_JOBS } from "./inventory-jobs.generated.js";

/** Each member's job in the sets whose inventory rows carry one: what a set row's `reads.job: "fromMember"` becomes. */
export const MEMBER_JOBS: MemberJobs = { "closed.discourseHook": HOOK_JOBS, "overlay.joinRelation": JOIN_RELATION_JOBS };

/** A construction row with the grammar file it sits in. */
export type ConstructionRowIn = { row: ConstructionRow; file: GrammarFile };

// A set row comes in as its member rows, each with its member's job (expand.ts).
const ROWS: ConstructionRowIn[] = expandFiles(GRAMMAR_FILES, MEMBER_JOBS).flatMap((file) => (file.constructions ?? []).map((row) => ({ row, file })));

/**
 * The classification entries the non-frame construction rows state, by key. The anchor is the row's `classAnchor`,
 * taken as written (a page alone is one), else its first cite's.
 */
export function rowClasses(rows: readonly ConstructionRowIn[] = ROWS): Map<string, ClassRow[]> {
  const out = new Map<string, ClassRow[]>();
  for (const { row, file } of rows) {
    const reads = row.reads;
    if (!reads?.classKey || reads.class.startsWith("frame:")) continue;
    collect(out, reads.classKey, { cls: reads.class as ClassName, anchor: reads.classAnchor ?? classCite(row, reads.classKey, file) });
  }
  return out;
}

/** The anchor of a row's first cite, for a row that states a class and no `classAnchor`. */
function classCite(row: ConstructionRow, key: string, file: GrammarFile): string {
  const cite = citesOf(row.cite)[0];
  if (!cite) throw new Error(`grammar row ${row.id}: it states the class of ${key}, so it needs a cite or a classAnchor`);
  return rowAnchor(cite.anchor, file);
}

/** The classification key of each construction row by id, a set row as its member rows: its `reads.classKey`, else its `idKey`. */
export function rowIdKeys(rows: readonly ConstructionRowIn[] = ROWS): Map<string, string> {
  const out = new Map<string, string>();
  for (const { row } of rows) {
    const key = row.reads?.classKey ?? row.idKey;
    if (key !== undefined) out.set(row.id, key);
  }
  return out;
}

/**
 * The classification keys whose construction rows say `reads.named: false`: a word read by one of them takes no
 * `(named)` mark from its `-n` / `-ln` ending (`Term.named`). A row's key is its `reads.classKey`, else its `idKey`;
 * two rows of one key that disagree are an error.
 */
export function unnamedKeys(rows: readonly ConstructionRowIn[] = ROWS): Set<string> {
  const marks = new Map<string, boolean>();
  for (const { row } of rows) {
    const key = row.reads?.classKey ?? row.idKey;
    if (key === undefined || !row.reads) continue;
    const named = row.reads.named !== false;
    if (marks.get(key) === !named) throw new Error(`class key ${key}: its grammar rows disagree on reads.named (row ${row.id})`);
    marks.set(key, named);
  }
  return new Set([...marks].filter(([, named]) => !named).map(([key]) => key));
}

let UNNAMED: Set<string> | undefined;

/** Whether a word read by `key` takes no `(named)` mark from its ending: its rows' `reads.named`, indexed on the first call. */
export function namesNothing(key: string): boolean {
  return (UNNAMED ??= unnamedKeys()).has(key);
}

/**
 * The classification note of each key, from the construction rows' `reads.classNote` and the family forms' `note`
 * (scope-rows.ts `frameKeyNotes`). A set row's members repeat its note; two different notes for one key are an error.
 */
export function classNotes(rows: readonly ConstructionRowIn[] = ROWS, forms: Map<string, string[]> = frameKeyNotes()): Map<string, string> {
  const all = new Map<string, string[]>(forms);
  for (const { row } of rows) if (row.reads?.classKey && row.reads.classNote !== undefined) collect(all, row.reads.classKey, row.reads.classNote);
  const out = new Map<string, string>();
  for (const [key, notes] of all) {
    if (notes.some((n) => n !== notes[0])) throw new Error(`class key ${key}: the grammar rows give it two notes`);
    out.set(key, notes[0]!);
  }
  return out;
}
