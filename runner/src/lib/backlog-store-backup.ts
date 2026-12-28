/**
 * The backlog store's backup and restore: a store's dump goes to the snapshot ref as one commit on the snapshot
 * before it and is pushed to `origin`, never forced, and a database is built again from the snapshot. A second ref
 * in the clone names the snapshot `origin` is known to hold, so how far `origin` is behind is read with no network.
 * `npm run backlog -- backup` and `restore` call it, as does the runner's push of `main` (`push-main.ts`).
 */
import { existsSync } from "node:fs";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { commitEvents, commitSnapshot, dumpToFiles, fetchSnapshot, filesToDump, pushSnapshot, readSnapshot, type SnapshotEvent, SnapshotGitError, SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { createStore, type Store, STORE_VERSION } from "./backlog-store.ts";
import { gitInput, gitRaw } from "./git-run.ts";

// Where a restore builds the clone's database, for a caller that names no path of its own.
export { storePath } from "./backlog-store.ts";

/**
 * The ref, in the clone only, that names the snapshot commit `origin` held at this clone's last push or fetch of the
 * snapshot. It is never pushed and never fetched into.
 */
export const SNAPSHOT_ORIGIN_REF = "refs/backlog/origin";

/** The real git calls, the default of every function here. */
const REAL_GIT: SnapshotGit = { run: gitRaw, input: gitInput };

/** The part of the backlog's store a backup reads. */
type DumpedStore = Pick<Store<StoryRecord, EpicRecord, Command>, "dump">;

/**
 * What one backup came to. `snapshot` is the commit step: `committed` when this call made a commit, `unchanged` when
 * the ref already held the store's tree, `failed` when the dump or a git command failed. `commit` is the snapshot
 * ref's commit after that step, null when it failed. `push` is the push to `origin`: `pushed`, `not-fast-forward`
 * when `origin` holds a snapshot this clone's is not built on, `failed` for any other failure, and `skipped` when
 * there was no snapshot to push. `out` is the message of what failed, or empty. `ok` is true only when `origin` now
 * holds the snapshot.
 */
export type BackupOutcome = {
  ok: boolean;
  snapshot: "committed" | "unchanged" | "failed";
  commit: string | null;
  push: "pushed" | "not-fast-forward" | "failed" | "skipped";
  out: string;
};

/**
 * What one restore came to: the counts of what the new database holds and whether the snapshot was fetched from
 * `origin` for it, or why nothing was built. `exists` is a file already at the database's path, `no-snapshot` is
 * neither the clone nor `origin` having a snapshot, and `failed` is anything else, such as a fetch that failed or a
 * snapshot at another version than the code; `message` says which.
 */
export type RestoreOutcome =
  | { ok: true; fetched: boolean; stories: number; epics: number; events: number }
  | { ok: false; reason: "exists" | "no-snapshot" | "failed"; message: string };

function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** The commits the two snapshot refs name in `repo`, each null when the clone has no such ref, or git's message when it fails. */
function snapshotRefs(repo: string, git: SnapshotGit): { ok: true; state: string | null; origin: string | null } | { ok: false; out: string } {
  // for-each-ref lists nothing and succeeds when there is no ref, so a missing ref is never read from an error message.
  const r = git.run(repo, "for-each-ref", "--format=%(refname) %(objectname)", SNAPSHOT_REF, SNAPSHOT_ORIGIN_REF);
  if (!r.ok) return { ok: false, out: r.out };
  const lines = r.out.split("\n");
  const commit = (ref: string): string | null => lines.find((l) => l.startsWith(`${ref} `))?.slice(ref.length + 1).trim() || null;
  return { ok: true, state: commit(SNAPSHOT_REF), origin: commit(SNAPSHOT_ORIGIN_REF) };
}

/** Records that `origin` holds the snapshot `commit`. Returns git's message when the ref could not be written, else null. */
function markOrigin(repo: string, commit: string, git: SnapshotGit): string | null {
  const r = git.run(repo, "update-ref", SNAPSHOT_ORIGIN_REF, commit);
  return r.ok ? null : `could not record that origin holds snapshot ${commit}: ${r.out}`;
}

/**
 * Backs `store` up from `repo`: its dump becomes one commit on the snapshot before it (none when nothing changed),
 * and the snapshot ref is pushed to `origin`, never forced. The push is tried even when no commit was made, since an
 * earlier push may have failed. Returns what happened and throws nothing; the working tree, the index and HEAD of
 * `repo` are left as they are.
 */
export function backupStore(repo: string, store: DumpedStore, git: SnapshotGit = REAL_GIT): BackupOutcome {
  const failed = (out: string): BackupOutcome => ({ ok: false, snapshot: "failed", commit: null, push: "skipped", out });
  let committed: ReturnType<typeof commitSnapshot>;
  try {
    const dump = store.dump();
    const message = `backlog snapshot: stories ${Object.keys(dump.stories).length}, epics ${Object.keys(dump.epics).length}, events ${dump.events.length}`;
    committed = commitSnapshot(repo, dumpToFiles(dump), message, git);
    // fallback: a failed snapshot commit is returned as ok: false with its error, which the caller reports
  } catch (e) {
    return failed(messageOf(e));
  }
  if (!committed.ok) return failed(committed.out);
  const { commit } = committed;
  const snapshot = committed.made ? "committed" : "unchanged";
  try {
    const pushed = pushSnapshot(repo, git);
    if (!pushed.ok) return { ok: false, snapshot, commit, push: pushed.reason === "not-fast-forward" ? "not-fast-forward" : "failed", out: pushed.out };
    // The snapshot is on origin whether or not the clone could write that down; a failure to is only reported.
    return { ok: true, snapshot, commit, push: "pushed", out: markOrigin(repo, commit, git) ?? "" };
    // fallback: a failed push is returned as ok: false with its error, which the caller reports
  } catch (e) {
    return { ok: false, snapshot, commit, push: "failed", out: messageOf(e) };
  }
}

/**
 * Builds the database at `file` from the snapshot of `repo`, fetching the snapshot from `origin` when the clone has
 * none, and leaves it closed. Refuses when `file` exists, so it never replaces a database, and when no snapshot is
 * found. A snapshot the store does not accept (another version than `version`, a record the rules refuse) builds nothing. Returns
 * what happened and throws nothing.
 */
export function restoreStore(repo: string, file: string, git: SnapshotGit = REAL_GIT, version = STORE_VERSION): RestoreOutcome {
  if (existsSync(file)) return { ok: false, reason: "exists", message: `there is already a store at ${file}; a restore never replaces one` };
  try {
    let files = readSnapshot(repo, git);
    const fetched = files === null;
    if (files === null) {
      const fetch = fetchSnapshot(repo, git);
      if (!fetch.ok) return { ok: false, reason: "failed", message: `could not fetch the snapshot from origin: ${fetch.out}` };
      const refs = fetch.found ? snapshotRefs(repo, git) : null;
      if (refs && !refs.ok) return { ok: false, reason: "failed", message: refs.out };
      if (refs?.state) {
        const unmarked = markOrigin(repo, refs.state, git);
        if (unmarked !== null) return { ok: false, reason: "failed", message: unmarked };
        files = readSnapshot(repo, git);
      }
    }
    if (files === null) return { ok: false, reason: "no-snapshot", message: `there is no snapshot at ${SNAPSHOT_REF}, in this clone or on origin` };
    const dump = filesToDump(files);
    createStore(file, backlogRules, dump, { version }).close();
    return { ok: true, fetched, stories: Object.keys(dump.stories).length, epics: Object.keys(dump.epics).length, events: dump.events.length };
    // fallback: a failed restore is returned as ok: false with its error, which the caller reports
  } catch (e) {
    return { ok: false, reason: "failed", message: messageOf(e) };
  }
}

/**
 * How far a backup may trail before it is reported: fewer than `BACKUP_EVENTS_BEHIND` events, the oldest of them
 * younger than `BACKUP_HOURS_BEHIND` hours. Each push to main backs the store up, and between pushes a few dozen
 * events are normal (41 at the 99th percentile in December 2026), and so is a night with no push. The doctor holds the
 * store to them against the clone's snapshot, and the runner's status the clone's snapshot against `origin`'s.
 */
export const BACKUP_EVENTS_BEHIND = 50;
export const BACKUP_HOURS_BEHIND = 24;

/** The events a backup lacks: how many, and the time of the oldest. */
export type BackupLag = { events: number; oldest: string };

/** Whether `lag` is past the limits above at `now`. */
export function lagReported(lag: BackupLag, now: Date): boolean {
  return lag.events >= BACKUP_EVENTS_BEHIND || now.getTime() - Date.parse(lag.oldest) >= BACKUP_HOURS_BEHIND * 3_600_000;
}

/**
 * The events of the clone's snapshot that `origin` lacks, as far as the clone's own refs say: those past the last
 * event of the snapshot last pushed to or fetched from `origin`, and all of them when none was. Uses no network, and
 * reads the snapshots only when the two refs differ. Null when `origin` lacks none, when the clone has no snapshot, or
 * when git cannot read the refs or the snapshots.
 */
export function backupBehind(repo: string, git: SnapshotGit = REAL_GIT): BackupLag | null {
  const refs = snapshotRefs(repo, git);
  if (!refs.ok || !refs.state || refs.state === refs.origin) return null;
  let lacking: SnapshotEvent[];
  try {
    const held = refs.origin === null ? 0 : (commitEvents(repo, refs.origin, git).at(-1)?.seq ?? 0);
    lacking = commitEvents(repo, refs.state, git).filter((e) => e.seq > held);
    // fallback: optional data; a snapshot git cannot read reports no lag, as a ref it cannot read does
  } catch (e) {
    if (!(e instanceof SnapshotGitError)) throw e;
    return null;
  }
  const first = lacking[0];
  return first === undefined ? null : { events: lacking.length, oldest: first.at };
}
