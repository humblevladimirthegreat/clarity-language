/**
 * The reader's classification entries that the grammar files state (executable-grammar-tables pilot): a construction
 * row's `reads` gives the class and its cite the anchor of its `reads.classKey`. `classes.ts` keeps each moved entry in
 * place as `FROM_ROWS` and fills it from these (scope-rows.ts `fillFromRows`). Frame rows come from the family rows'
 * `forms` through `FRAME_KEYS` instead. The row files are literals, so nothing here uses a Node API.
 */
import { GRAMMAR_FILES } from "../grammar/index.js";
import { collect, rowAnchor } from "../parse/scope-rows.js";
import type { ClassName, ClassRow } from "./classes.js";

const ROWS = GRAMMAR_FILES.flatMap((file) => (file.constructions ?? []).map((row) => ({ row, file })));

/** The classification entries the non-frame construction rows state, by key. */
export function rowClasses(): Map<string, ClassRow[]> {
  const out = new Map<string, ClassRow[]>();
  for (const { row, file } of ROWS) {
    const reads = row.reads;
    if (!reads?.classKey || reads.class.startsWith("frame:")) continue;
    collect(out, reads.classKey, { cls: reads.class as ClassName, anchor: rowAnchor(row.cite.anchor, file) });
  }
  return out;
}

/** The table key of each `token.<tail>` construction row, by tail. */
export function rowTokenKeys(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const { row } of ROWS) {
    if (row.id.startsWith("token.") && row.reads?.classKey) collect(out, row.id.slice("token.".length), row.reads.classKey);
  }
  return out;
}
