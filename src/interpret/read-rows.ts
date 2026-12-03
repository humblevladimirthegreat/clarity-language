/**
 * The reader's classification entries that the grammar files state (executable-grammar-tables pilot): a construction
 * row's `reads` gives the class and its cite the anchor of its `reads.classKey`. `classes.ts` keeps each moved entry in
 * place as `FROM_ROWS` and fills it from these (scope-rows.ts `fillFromRows`). Frame rows come from the family rows'
 * `forms` through `FRAME_KEYS` instead. The row files are literals, so nothing here uses a Node API.
 */
import { citesOf, expandFiles, type MemberJobs } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { collect, rowAnchor } from "../parse/scope-rows.js";
import type { ClassName, ClassRow } from "./classes.js";
import { HOOK_JOBS, JOIN_RELATION_JOBS } from "./inventory-jobs.generated.js";

/** Each member's job in the sets whose inventory rows carry one: what a set row's `reads.job: "fromMember"` becomes. */
export const MEMBER_JOBS: MemberJobs = { "closed.discourseHook": HOOK_JOBS, "overlay.joinRelation": JOIN_RELATION_JOBS };

// A set row comes in as its member rows, each with its member's job (expand.ts).
const ROWS = expandFiles(GRAMMAR_FILES, MEMBER_JOBS).flatMap((file) => (file.constructions ?? []).map((row) => ({ row, file })));

/** The classification entries the non-frame construction rows state, by key. */
export function rowClasses(): Map<string, ClassRow[]> {
  const out = new Map<string, ClassRow[]>();
  for (const { row, file } of ROWS) {
    const reads = row.reads;
    if (!reads?.classKey || reads.class.startsWith("frame:")) continue;
    // The class row's anchor is the row's first cite.
    const cite = citesOf(row.cite)[0];
    if (!cite) throw new Error(`grammar row ${row.id}: it states the class of ${reads.classKey}, so it needs a cite`);
    collect(out, reads.classKey, { cls: reads.class as ClassName, anchor: rowAnchor(cite.anchor, file) });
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
