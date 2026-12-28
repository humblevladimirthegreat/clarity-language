/**
 * The check before the runner's merge in the main checkout: the checkout's dirty and untracked paths that the branch
 * changes, which would make `git merge` refuse, and a wait for them to clear.
 */
import { statusEntries } from "./git-status.ts";
import { changedFiles } from "./run-queue-procs.ts";
import { type GitRun } from "./git-run.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** The overlap of the main checkout's changed paths with the branch's: the paths, or git's failure to list either side. */
export type Overlap = { ok: true; paths: string[] } | { ok: false; reason: string };

/** What `awaitClean` found: no overlap (with git's message when it could not read one), or the paths still dirty after the last try. */
export type CleanResult = { ok: true; unread?: string } | { ok: false; paths: string[] };

/**
 * The paths of `root`'s `git status` (modified, staged, untracked) that `main...<branch>` changes, sorted; a status
 * entry for a folder git lists whole (an untracked folder) counts when the branch changes a file under it. A file the
 * branch moves counts at both of its paths, since git refuses a merge that would remove a dirty old path.
 */
export function mergeOverlap(git: GitRun, root: string, branch: string): Overlap {
  try {
    const dirty = statusEntries(root, git).map((e) => e.path);
    if (!dirty.length) return { ok: true, paths: [] };
    const changed = changedFiles(root, ["--no-renames", `${MAIN_BRANCH}...${branch}`], git);
    const hits = dirty.filter((path) => (path.endsWith("/") ? changed.some((c) => c.startsWith(path)) : changed.includes(path)));
    return { ok: true, paths: [...new Set(hits)].sort() };
    // fallback: git's failure is handed back as `reason`, which the caller logs
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}

/**
 * Waits for `mergeOverlap` to come up empty: one read, then up to `tries` more, each after a `pauseMs` wait through
 * `sleep`. A read git fails ends the wait with `ok: true` and git's message, so the merge's own refusal speaks for itself.
 */
export function awaitClean(git: GitRun, root: string, branch: string, opts: { tries: number; pauseMs: number; sleep: (ms: number) => void }): CleanResult {
  let paths: string[] = [];
  for (let i = 0; i <= opts.tries; i++) {
    if (i > 0) opts.sleep(opts.pauseMs);
    const overlap = mergeOverlap(git, root, branch);
    if (!overlap.ok) return { ok: true, unread: overlap.reason };
    if (!overlap.paths.length) return { ok: true };
    paths = overlap.paths;
  }
  return { ok: false, paths };
}
