/**
 * Whether `verify --baseline --reuse` may copy the last full run's keys instead of running the build again, and how
 * the jobs that read the backlog and plan folders bring those keys up to date.
 *
 * A full verify records `{ saved, head, keys }` in tmp/state/verify-last-full.json. The keys still
 * describe the tree when the commits since `head` and the tracked changes in the tree touch only the
 * backlog and plan folders (`BACKLOG_ROOT`, `PLANS_ROOT` in plan-paths.ts) and `tmp/`. The site build
 * and most jobs read none of these, but a few do (`READER_JOBS`, and the tests the doc-reads map records
 * as reading them), so a reuse reruns those and takes their keys from the rerun (`reusedKeys`).
 *
 * Each such record is also filed in the clone's shared store `verify-full/` (shared-store.ts) under its commit's
 * inputs key, a hash of the tree without `REUSABLE_ROOTS`, with the checkout's path added. When the checkout's own
 * record does not serve, a reuse takes the one filed under its commit's key, from any checkout of the clone
 * (`pickRecord`). Error keys name no checkout (`ROOT_TOKEN` in verify.ts), so one checkout's keys match another's.
 */
import { mkdirSync, readFileSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { changedFilesBetween } from "./git-diff.ts";
import type { GitRun } from "./git-run.ts";
import { BACKLOG_ROOT, PLANS_ROOT } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import type { JobRecords } from "./build-job-cache.ts";
import { fileSharedRecord, readSharedRecord, STORE_GIT, treeInputsKey, VERIFY_STORE } from "./shared-store.ts";
import type { ErrorKey } from "./verify.ts";

/**
 * The record a full verify leaves: when it ran, the commit it checked, its raw error keys, and the build jobs it stopped
 * before reaching, when there are any (`missed`); a shared copy adds the checkout it ran in.
 */
export type LastFull = { saved: string; head: string; keys: ErrorKey[]; missed?: string[]; checkout?: string };

/** Where a checkout keeps the record of its last full run. */
export const LAST_FULL_REL = "tmp/state/verify-last-full.json";

export type ReuseDecision = { reuse: true } | { reuse: false; reason: string };

/** Folders whose changes a reuse can absorb: no job reads `tmp/`, and {@link READER_JOBS} and the doc-reading tests rerun for the other two. */
export const REUSABLE_ROOTS = [BACKLOG_ROOT, PLANS_ROOT, "tmp/"] as const;

/**
 * The repo-wide lint jobs of build.mjs that read the backlog or plan folders, by their build labels: `lint anchors`
 * checks the links in `docs/backlog/` (not `done/`), `lint meta docs`'s `cite-backlog` rule reads every file name
 * in both, and `lint workarounds` looks for each marked function in `docs/backlog/`. A reuse reruns them on the tree as it
 * is and drops the record's keys of these jobs; a scoped check of a {@link backlogOnly} change runs no other lint. A build
 * fails on a job that reads them and is not listed ({@link unlistedReaders}).
 */
export const READER_JOBS: readonly string[] = ["lint anchors", "lint meta docs", "lint workarounds"];

/**
 * The jobs whose records say they read a file or a folder under the backlog or plan folders and that
 * {@link READER_JOBS} leaves out, each as the line a build fails with. A glob from a folder above them counts by the
 * files the job went on to read.
 */
export function unlistedReaders(records: JobRecords): string[] {
  return Object.entries(records).flatMap(([label, { reads }]) => {
    const [first, ...rest] = READER_JOBS.includes(label) ? [] : readerPaths(reads);
    if (first === undefined) return [];
    return [`scripts/lib/verify-reuse.ts: READER_JOBS leaves out \`${label}\`, which reads ${first}${rest.length ? ` and ${rest.length} more paths` : ""} of the backlog and plan folders: have the job read less, or list it, so that a change to those folders alone still runs it`];
  });
}

export function outsideReusable(path: string): boolean {
  return !REUSABLE_ROOTS.some((root) => path.startsWith(root));
}

/** Whether a change holds paths and all of them are under {@link REUSABLE_ROOTS}, so that no lint but {@link READER_JOBS} can fail on it. */
export function backlogOnly(paths: readonly string[]): boolean {
  return paths.length > 0 && !paths.some(outsideReusable);
}

/**
 * The reuse decision. `changed` is what {@link changedBetween} gives for the record's commit and HEAD, null when that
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

/**
 * Records a full run in the checkout at `root`: its `verify-last-full.json`, and a copy filed in the shared store
 * under the inputs key of `run.head`, naming `checkout` (a snapshot names the checkout it builds for). A run that
 * crashed, or started with a tracked change outside `REUSABLE_ROOTS`, removes the checkout's record and files nothing.
 */
export function recordFullRun(root: string, run: { head: string; dirty: readonly string[]; keys: ErrorKey[]; missed?: string[]; crashed: boolean }, checkout = root, git: GitRun = STORE_GIT): void {
  const file = join(root, LAST_FULL_REL);
  if (run.crashed || run.dirty.some(outsideReusable)) {
    rmSync(file, { force: true });
    return;
  }
  const record: LastFull = { saved: new Date().toISOString(), head: run.head, keys: run.keys, ...(run.missed?.length ? { missed: run.missed } : {}) };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
  const key = treeInputsKey(root, run.head, REUSABLE_ROOTS, git);
  if (key) fileSharedRecord(root, VERIFY_STORE, key, { ...record, checkout } satisfies LastFull, git);
}

/** A record a reuse may take, and the paths `git diff` names between its commit and the commit judged (null when its commit is gone). */
export type ReuseCandidate = { record: LastFull | undefined; changed: readonly string[] | null };

/** The paths that differ between commits `from` and `to` in the checkout at `root`, or null when `from` no longer exists. */
export function changedBetween(root: string, from: string, to: string, git: GitRun = STORE_GIT): string[] | null {
  if (!git(root, "cat-file", "-e", `${from}^{commit}`).ok) return null;
  return changedFilesBetween(root, git, from, to);
}

/** The checkout's own record, judged against commit `head`. */
export function ownCandidate(root: string, head: string, git: GitRun = STORE_GIT): ReuseCandidate {
  const file = join(root, LAST_FULL_REL);
  const record = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as LastFull) : undefined;
  return { record, changed: record ? changedBetween(root, record.head, head, git) : null };
}

/** The shared store's record for the inputs key of commit `head`, or undefined when none is filed. */
export function sharedCandidate(root: string, head: string, git: GitRun = STORE_GIT): ReuseCandidate | undefined {
  const key = treeInputsKey(root, head, REUSABLE_ROOTS, git);
  const record = key ? readSharedRecord<LastFull>(root, VERIFY_STORE, key, git) : undefined;
  return record ? { record, changed: changedBetween(root, record.head, head, git) } : undefined;
}

export type PickedRecord = { record: LastFull; changed: readonly string[]; from: "own" | "shared" } | { reason: string };

/**
 * The record a `--reuse` takes: the checkout's own when `reuseDecision` passes it, else the shared store's (looked up
 * only then), else none, with the own record's reason. `dirty` is the tracked paths changed now; a `--snapshot` passes
 * none, since it judges the commit and not the tree the session may be editing.
 */
export function pickRecord(own: ReuseCandidate, shared: () => ReuseCandidate | undefined, dirty: readonly string[]): PickedRecord {
  const ownDecision = reuseDecision(own.record, own.changed, dirty);
  if (ownDecision.reuse) return { record: own.record!, changed: own.changed!, from: "own" };
  const found = shared();
  if (found && reuseDecision(found.record, found.changed, dirty).reuse) return { record: found.record!, changed: found.changed!, from: "shared" };
  return { reason: ownDecision.reason };
}

/** A reused baseline's fields: the keys (`reusedKeys`), the commit judged as `head`, and the record's as `reusedFrom`. */
export function reusedBaseline(record: LastFull, head: string, rerun: readonly ErrorKey[]): { keys: ErrorKey[]; head: string; reusedFrom: string } {
  return { keys: reusedKeys(record.keys, rerun), head, reusedFrom: record.head };
}
