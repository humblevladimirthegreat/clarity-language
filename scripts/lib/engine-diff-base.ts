/**
 * The base `engine-diff --diff` compares against: the record of one commit, the base commit, which `--diff` finds or
 * computes itself, so it never refuses for want of a base. The base commit is `--base REF`; else, in a unit worktree,
 * the commit it forked from; else the commit of the record the checkout holds, when it is the fork of HEAD from `main`
 * or after it, or the checkout is on `main` (`heldCommitServes`); else (an older record, none, or one that names no
 * commit) that fork itself (`engineStartCommit`), as the start save uses. The first record that serves is taken
 * (`chooseBase`):
 *
 * 1. the record the checkout holds (in a unit with none of its own, its parent's: `unitRecord`), when it holds every
 *    kind the diff runs and ran on the base commit, or ran clean on the base commit's engine-inputs key; a parent's is
 *    written as the unit's own, so the diff reads it even if the parent saves meanwhile;
 * 2. the clone's shared store's record for that key (ENGINE_DIFF_STORE), when `reusable`, written as the checkout's own;
 * 3. one computed: holding the store's compute lock (`underFlock` on LOCK_NAME), it reads the store again, and on a
 *    miss runs `engine-diff --save` with the base commit's own code in a snapshot of it (`computeBase`: the save-only
 *    path of `snapshotBaseline` with BASE_SUFFIX, which takes the checkout lock and a slot itself, writes the record as
 *    the checkout's own and removes the snapshot), and files the record in the store, so checkouts that diff at once
 *    against one base compute it once.
 *
 * The compute lock is let go before the diff takes its own heavy lock, and is never taken under one (the lock order of
 * heavy-lock.mjs). `baseLine` is the line the diff prints last: the base commit and where its record came from.
 */
import { spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { reusable, type RecordKind, type SavedRecords } from "./engine-diff-record.ts";
import { SNAPSHOT_HEAD_ENV, SNAPSHOT_NEEDS_ENV, type SnapshotNeeds } from "./verify-snapshot.ts";

/** The suffix of the snapshot a base is computed in; it ends in `.baseline`, so it is no unit worktree. */
export const BASE_SUFFIX = ".engine-diff.baseline";
/** Where the compute's output goes, in the checkout that diffs; its stderr (the lock and slot waits) stays the diff's. */
export const BASE_LOG_REL = "tmp/logs/engine-diff-base.log";
/** The settled base (`{ sha, line }` as JSON), for the re-runs of `--diff` under the heavy lock. */
export const BASE_ENV = "ENGINE_DIFF_BASE";
const RECORD_REL = "tmp/state/engine-diff.json";

/** Where the base's record came from. */
export type BaseSource = "own record" | "parent record" | "stored" | "filed meanwhile" | "computed";

/** The base's record: where it came from, and the commit it ran on (undefined when it names none). */
export type BaseChoice = { source: BaseSource; ranOn: string | undefined };

/** A base compute that failed: `--diff` exits 2 with its message. */
export class BaseComputeError extends Error {}

/** What `chooseBase` reaches outside itself; a test swaps all of it. */
export interface BaseDeps {
  /** The record the checkout holds (`unitRecord`): its own, or in a unit with none of its own, its parent's (`parent`). */
  held: { saved: SavedRecords | undefined; parent: boolean };
  /** The base commit's engine-inputs key, asked at most once and only when the held record's commit is not the base; null when git cannot list it. */
  key: () => string | null;
  readStore: (key: string) => SavedRecords | undefined;
  fileStore: (key: string, record: SavedRecords) => void;
  /** Writes the checkout's own record. */
  write: (record: SavedRecords) => void;
  /** Runs `body` holding the clone-wide compute lock, and resolves to what it resolves to. */
  locked: <T>(body: () => Promise<T>) => Promise<T>;
  /** Computes the record of commit `sha`, written as the checkout's own; resolves to it, and throws when the compute fails. */
  compute: (sha: string) => Promise<SavedRecords>;
}

/**
 * Whether `held`, the commit of the checkout's record, serves as the base outside a unit worktree: on the branch `main`
 * always (the fork there is HEAD, so a diff against it would lose the commits since the record), else only when it is
 * `fork`, the branch's fork from `main`, or a descendant of it. A record behind the fork would count `main`'s own
 * changes as the branch's. `isAncestor(a, b)` is whether commit `a` is an ancestor of `b`.
 */
export function heldCommitServes({ held, fork, onMain, isAncestor }: { held: string; fork: string; onMain: boolean; isAncestor: (a: string, b: string) => boolean }): boolean {
  return onMain || held === fork || isAncestor(fork, held);
}

/**
 * The record `--diff` compares with, for base commit `sha` and the kinds it runs: the held record, the store's, or one
 * computed under the lock (the module's header). Each but the checkout's own is written as the checkout's own.
 */
export async function chooseBase(sha: string, kinds: readonly RecordKind[], deps: BaseDeps): Promise<BaseChoice> {
  let asked: { key: string | null } | undefined;
  const keyOf = (): string | null => (asked ??= { key: deps.key() }).key;
  const holdsKinds = (record: SavedRecords): boolean => kinds.every((kind) => record.kinds[kind] !== undefined);
  const { saved, parent } = deps.held;
  if (saved && holdsKinds(saved)) {
    const onCommit = saved.head === sha;
    if (onCommit || (saved.clean === true && saved.inputs !== undefined && saved.inputs === keyOf())) {
      if (parent) deps.write(onCommit ? saved : { ...saved, head: sha, clean: true, inputs: saved.inputs });
      return { source: parent ? "parent record" : "own record", ranOn: saved.head };
    }
  }
  const key = keyOf();
  const fromStore = (): SavedRecords | undefined => {
    const stored = key === null ? undefined : deps.readStore(key);
    if (key === null || !reusable(stored, { head: sha, clean: true, inputs: key }, kinds)) return undefined;
    deps.write({ ...stored!, head: sha, clean: true, inputs: key });
    return stored;
  };
  const stored = fromStore();
  if (stored) return { source: "stored", ranOn: stored.head };
  return deps.locked(async () => {
    const filed = fromStore();
    if (filed) return { source: "filed meanwhile" as const, ranOn: filed.head };
    const computed = await deps.compute(sha);
    const missing = kinds.filter((kind) => computed.kinds[kind] === undefined);
    if (missing.length) throw new BaseComputeError(`engine-diff: the base compute of ${sha.slice(0, 12)} recorded no ${missing.join(", ")}`);
    if (key !== null) deps.fileStore(key, { ...computed, head: sha, clean: true, inputs: key });
    return { source: "computed" as const, ranOn: sha };
  });
}

const short = (sha: string): string => sha.slice(0, 8);

/** How far a record's commit is behind HEAD, as the base's description outside a unit: `commitsSince`'s counts, or null when it is no ancestor of HEAD. */
export function behindHead(since: { behind: number; touching: number } | null | "on HEAD"): string {
  if (since === "on HEAD") return "HEAD";
  if (!since) return "not an ancestor of HEAD";
  const { behind, touching } = since;
  return `${behind} commit${behind === 1 ? "" : "s"} behind HEAD, ${touching} touching the grammar pages, src or data`;
}

/** The line `--diff` prints last: base commit `sha`, `what` it is (`this unit's fork`, `--base REF`, …), and where its record came from. */
export function baseLine(sha: string, what: string, choice: BaseChoice): string {
  const ran = choice.ranOn && choice.ranOn !== sha ? ` (ran on ${short(choice.ranOn)})` : "";
  const where: Record<BaseSource, string> = {
    "own record": `this checkout's record${ran}`,
    "parent record": `the parent checkout's record${ran}, copied`,
    stored: `the clone's store${ran}`,
    "filed meanwhile": "computed by another checkout",
    computed: "computed now",
  };
  return `engine-diff: base ${short(sha)} (${what}), ${where[choice.source]}`;
}

/**
 * Computes the record of commit `sha` for the checkout at `root`: re-runs this script (`engine-diff --save`) as a
 * compute's child, with `sha` and save-only needs of BASE_SUFFIX in its environment, which `main` hands to
 * `snapshotBaseline`; its stdout goes to BASE_LOG_REL. Resolves to the record it wrote as the checkout's own; throws a
 * BaseComputeError on a non-zero exit or a record of another commit. SIGTERM and SIGHUP sent to this process reach it.
 */
export async function computeBase(root: string, sha: string): Promise<SavedRecords> {
  const log = join(root, BASE_LOG_REL);
  mkdirSync(dirname(log), { recursive: true });
  const needs: SnapshotNeeds = { build: false, save: true, suffix: BASE_SUFFIX };
  console.error(`engine-diff --diff: computing the base record of ${sha.slice(0, 12)} in a snapshot of it, about 2 min after a slot frees; log ${BASE_LOG_REL}`);
  const out = openSync(log, "w");
  let code: number;
  try {
    const command = [process.execPath, ...process.execArgv, process.argv[1]!, "--save"];
    const env = { ...process.env, [SNAPSHOT_HEAD_ENV]: sha, [SNAPSHOT_NEEDS_ENV]: JSON.stringify(needs) };
    const child = spawn(command[0]!, command.slice(1), { cwd: root, env, stdio: ["ignore", out, "inherit"] });
    // A stop sent to this process alone reaches the compute too; Ctrl-C reaches the whole group already.
    const forward = (signal: NodeJS.Signals) => void child.kill(signal);
    for (const signal of ["SIGTERM", "SIGHUP"] as const) process.on(signal, forward);
    code = await new Promise<number>((resolve) => {
      child.once("error", () => resolve(127));
      child.once("close", (exit, signal) => resolve(exit ?? (signal ? 128 : 1)));
    });
    for (const signal of ["SIGTERM", "SIGHUP"] as const) process.off(signal, forward);
  } finally {
    closeSync(out);
  }
  const file = join(root, RECORD_REL);
  const record = code === 0 && existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as SavedRecords) : undefined;
  if (record?.head !== sha) throw new BaseComputeError(`engine-diff: the base compute of ${sha.slice(0, 12)} exited ${code}${code === 0 ? " and wrote no record of it" : ""}; see ${BASE_LOG_REL}`);
  return record;
}
