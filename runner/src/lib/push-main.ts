/**
 * Pushing `main` to `origin`, as a cloud launch, a cloud landing and the runner's merge do
 * (runner/docs/queues.md). A project whose pushes of `main` deploy turns the merge's off (`push` in its settings).
 * Each push is followed by a backup of the backlog's store, whose failure is logged and stops nothing.
 */
import { assertNever } from "./assert.ts";
import type { SnapshotGit } from "./backlog-snapshot.ts";
import { backupStore, type BackupOutcome } from "./backlog-store-backup.ts";
import { storeFor } from "./backlog-store-for.ts";
import { logStamp } from "./run-queue-args.ts";
import { git as realGit, type GitRun } from "./git-run.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** Why {@link pushMain} pushed nothing in a repository that has no `origin`, as one that was never shared. */
export const NO_ORIGIN = "the repository has no remote `origin`";

/** The backup a push of `main` is followed by: the store of `root` to its snapshot, and the snapshot to `origin`. */
export type MainBackup = (root: string) => BackupOutcome;

/**
 * What {@link pushMain} does after its push. `backup` is the backup to make, null for none; left out, it is the real
 * one when `git` is the real git and none under any other, so a caller with a fake git never commits or pushes a
 * snapshot from the folder it names. `log` takes the line about a backup that did not reach `origin`; left out, the
 * line is printed with the log's time stamp.
 */
export type PushMainOptions = { backup?: MainBackup | null; log?: (line: string) => void };

/** The real backup: the store of `root`, through `git` (the real git when not given). */
export function backupMain(root: string, git?: SnapshotGit): BackupOutcome {
  return backupStore(root, storeFor(root), git);
}

/**
 * The line to log for a backup's outcome, or null when `origin` holds the snapshot and nothing went wrong: a snapshot
 * that could not be made, a push `origin` refused as not a fast-forward (another clone wrote one), any other failed
 * push, and a pushed snapshot the clone could not write down as pushed.
 */
export function backupLine(outcome: BackupOutcome): string | null {
  const out = outcome.out.trim();
  const why = out ? ` (${out})` : "";
  if (outcome.ok) return out ? `backlog backup: pushed, but ${out}` : null;
  if (outcome.snapshot === "failed") return `backlog backup: no snapshot made${why}; the next push of ${MAIN_BRANCH} tries again`;
  switch (outcome.push) {
    case "not-fast-forward":
      return `backlog backup: origin refused the snapshot, which is not built on the one it holds${why}; another clone has written one`;
    case "failed":
    case "skipped":
    case "pushed":
      return `backlog backup: snapshot not pushed${why}; the next push of ${MAIN_BRANCH} tries again`;
    default:
      return assertNever(outcome.push, "backup push");
  }
}

/**
 * Pushes `main` to `origin` when it is ahead of `origin/main`, since the cloud clones `origin`; git's message when the
 * fetch, the count or the push fails, else null. It never pulls, never rebases `main` and never forces. After a push
 * it backs the backlog's store up (`opts`): a backup that fails, or whose push is refused, is logged and changes
 * neither the result nor anything else.
 */
export function pushMain(root: string, git: GitRun, opts: PushMainOptions = {}): string | null {
  const fetched = git(root, "fetch", "origin", MAIN_BRANCH);
  if (!fetched.ok && /'origin' does not appear to be a git repository/.test(fetched.out)) return NO_ORIGIN;
  if (!fetched.ok) return `git fetch origin ${MAIN_BRANCH} failed: ${fetched.out}`;
  const count = git(root, "rev-list", "--count", `origin/${MAIN_BRANCH}..${MAIN_BRANCH}`);
  if (!count.ok) return `git rev-list --count origin/${MAIN_BRANCH}..${MAIN_BRANCH} failed: ${count.out}`;
  if (Number(count.out.trim()) > 0) {
    const pushed = git(root, "push", "origin", MAIN_BRANCH);
    if (!pushed.ok) return `git push origin ${MAIN_BRANCH} refused: ${pushed.out}`;
    const backup = opts.backup === undefined ? (git === realGit ? backupMain : null) : opts.backup;
    if (backup) {
      const log = opts.log ?? ((line: string) => console.log(`${logStamp()} ${line}`));
      let line: string | null;
      try {
        line = backupLine(backup(root));
      } catch (e) { // fallback: best-effort backup after the push, logged; the next push of main tries again.
        // No store to read (none made yet, or one of another version) is a backup not made, never a failed push.
        line = `backlog backup: not made (${e instanceof Error ? e.message : String(e)})`;
      }
      if (line !== null) log(line);
    }
  }
  return null;
}
