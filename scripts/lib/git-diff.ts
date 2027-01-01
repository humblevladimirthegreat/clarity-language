/**
 * The one reader of `git diff --name-only`: the paths that differ between a commit and the work tree
 * ({@link changedFiles}), and between two commits ({@link changedFilesBetween}); no other file runs the command. Each asks
 * with `-z`, since without it git quotes a name with an accent, and with `--no-renames`, so a renamed file gives both its
 * paths: the old one is gone, and a caller that asks what a change touched must see it. A path is from the repo's root,
 * whatever folder git ran in, and an untracked file is in none of the answers (`git-files.ts` lists those). The pathspecs
 * given last narrow the answer.
 */
import { nulFields, type PathsResult } from "./git-files.ts";
import type { GitRun } from "./git-run.ts";

const diffArgs = (commits: readonly string[], paths: readonly string[]): string[] => ["diff", "--name-only", "--no-renames", "-z", ...commits, "--", ...paths];

function readPaths(cwd: string, run: GitRun, commits: readonly string[], paths: readonly string[]): PathsResult {
  const r = run(cwd, ...diffArgs(commits, paths));
  return r.ok ? { ok: true, paths: nulFields("git diff --name-only -z", r.out) } : r;
}

function pathsOf(cwd: string, run: GitRun, commits: readonly string[], paths: readonly string[]): string[] {
  const r = readPaths(cwd, run, commits, paths);
  if (!r.ok) throw new Error(`git ${diffArgs(commits, paths).join(" ")} failed in ${cwd} (${r.reason}): ${r.out}`);
  return r.paths;
}

/** The tracked paths whose content in the work tree at `cwd`, staged or not, differs from `commit`'s, or git's failure. */
export const readChanged = (cwd: string, run: GitRun, commit: string, ...paths: readonly string[]): PathsResult => readPaths(cwd, run, [commit], paths);

/** What {@link readChanged} gives. Throws on git's failure. */
export const changedFiles = (cwd: string, run: GitRun, commit: string, ...paths: readonly string[]): string[] => pathsOf(cwd, run, [commit], paths);

/** The paths whose content differs between the commits `from` and `to`. Throws on git's failure. */
export const changedFilesBetween = (cwd: string, run: GitRun, from: string, to: string, ...paths: readonly string[]): string[] => pathsOf(cwd, run, [from, to], paths);
