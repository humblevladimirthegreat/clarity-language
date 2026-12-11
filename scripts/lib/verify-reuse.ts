/**
 * Whether `verify --baseline --reuse` may copy the last full run's keys instead of running the build again, and how
 * the jobs that read the backlog and plan folders bring those keys up to date.
 *
 * A full verify records `{ saved, head, keys }` in tmp/state/verify-last-full.json. The keys still
 * describe the tree when the commits since `head` and the tracked changes in the tree touch only the
 * backlog and plan folders (`BACKLOG_ROOT`, `PLANS_ROOT` in plan-paths.ts) and `tmp/`. The site build
 * and most jobs read none of these, but a few do (`READER_JOBS`, and the tests the doc-reads map records
 * as reading them), so a reuse reruns those and takes their keys from the rerun (`reusedKeys`).
 */
import { BACKLOG_ROOT, PLANS_ROOT } from "./plan-paths.ts";
import type { ErrorKey } from "./verify.ts";

/** The record a full verify leaves: when it ran, the commit it checked, and its raw error keys. */
export type LastFull = { saved: string; head: string; keys: ErrorKey[] };

export type ReuseDecision = { reuse: true } | { reuse: false; reason: string };

/** Folders whose changes a reuse can absorb: no job reads `tmp/`, and {@link READER_JOBS} and the doc-reading tests rerun for the other two. */
export const REUSABLE_ROOTS = [BACKLOG_ROOT, PLANS_ROOT, "tmp/"] as const;

/**
 * The repo-wide lint jobs of build.mjs that read the backlog or plan folders, by their build labels: `lint anchors`
 * checks the links in `docs/backlog/` (not `done/`), and `lint meta docs`'s `cite-backlog` rule reads every file name
 * in both. A reuse reruns them on the tree as it is and drops the record's keys of these jobs.
 */
export const READER_JOBS: readonly string[] = ["lint anchors", "lint meta docs"];

export function outsideReusable(path: string): boolean {
  return !REUSABLE_ROOTS.some((root) => path.startsWith(root));
}

/**
 * The reuse decision. `changed` is `git diff --name-only <record.head> HEAD`, or null when that
 * commit no longer exists; `dirty` is the tracked paths `git status` shows as changed now.
 */
export function reuseDecision(record: LastFull | undefined, changed: readonly string[] | null, dirty: readonly string[]): ReuseDecision {
  if (!record) return { reuse: false, reason: "no record of a full run" };
  const sha = record.head.slice(0, 12);
  if (changed === null) return { reuse: false, reason: `the last full run's commit ${sha} no longer exists` };
  const [committed, ...committedRest] = changed.filter(outsideReusable);
  if (committed !== undefined) {
    const reason = committedRest.length === 0 ? `${committed} changed since ${sha}` : `${committed} and ${committedRest.length} more paths changed since ${sha}`;
    return { reuse: false, reason };
  }
  const [local, ...localRest] = dirty.filter(outsideReusable);
  if (local !== undefined) {
    const reason = localRest.length === 0 ? `${local} has uncommitted changes` : `${local} and ${localRest.length} more paths have uncommitted changes`;
    return { reuse: false, reason };
  }
  return { reuse: true };
}

/** The changed paths a reuse's doc-reading tests are chosen by: those under the backlog and plan folders, sorted, each once. */
export function readerPaths(paths: readonly string[]): string[] {
  return [...new Set(paths.filter((p) => p.startsWith(BACKLOG_ROOT) || p.startsWith(PLANS_ROOT)))].sort();
}

/**
 * A reused baseline's keys: the record's, less those of {@link READER_JOBS}, which reran on the whole tree, plus every
 * key of the rerun. The rerun's `test` keys come from a few test files only, so the record's `test` keys stay beside them.
 */
export function reusedKeys(record: readonly ErrorKey[], rerun: readonly ErrorKey[]): ErrorKey[] {
  const reran = (key: ErrorKey) => READER_JOBS.some((job) => key.startsWith(`${job} | `));
  return [...new Set([...record.filter((key) => !reran(key)), ...rerun])];
}

/** Whether a rerun key is a job's catch-all (`job | (failed) | …`): its output named no error, so a reuse cannot trust it. */
export function unkeyedFailure(key: ErrorKey): boolean {
  return key.includes(" | (failed) | ");
}
