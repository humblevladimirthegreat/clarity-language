/**
 * The one reader of `git ls-files`: the tracked paths ({@link trackedFiles}), the untracked ones git does not ignore
 * ({@link untrackedFiles}), both ({@link checkoutFiles}), and the index entries with mode, hash and stage
 * ({@link readIndex}); no other file runs the command. Each asks with `-z`, since without it git quotes a name with an
 * accent (`"caf\303\251.md"`), and takes a name as it stands, blank space at its ends too. The pathspecs given last
 * narrow the answer, and none asks for the whole checkout. An answer git never prints throws: a path misread or dropped
 * fails no check by itself.
 */
import type { GitResult, GitRun } from "./git-run.ts";

type Failure = Extract<GitResult, { ok: false }>;

/** The paths git named, from the folder it ran in, or its failure, for a caller that reports it in words of its own. */
export type PathsResult = { ok: true; paths: string[] } | Failure;

/** One index entry. `stage` is 0, or for a path in conflict 1 (the base), 2 (ours) or 3 (theirs), an entry for each side that has it. */
export type IndexEntry = { mode: string; hash: string; stage: number; path: string };

/** The index entries git named, or its failure. */
export type IndexResult = { ok: true; entries: IndexEntry[] } | Failure;

const TRACKED = ["-z"] as const;
const UNTRACKED = ["-z", "--others", "--exclude-standard"] as const;
const BOTH = ["-z", "--cached", "--others", "--exclude-standard"] as const;
const INDEX = ["-s", "-z"] as const;

const ENTRY = /^(\d{6}) ([0-9a-f]+) ([0-3])\t(.+)$/s;

const lsFiles = (cwd: string, run: GitRun, flags: readonly string[], paths: readonly string[]): GitResult =>
  run(cwd, "ls-files", ...flags, ...(paths.length ? ["--", ...paths] : []));

const LS_FILES = "git ls-files -z";

const unread = (command: string, field: string): Error => new Error(`${command} printed an entry it never prints: ${JSON.stringify(field)}`);

/** The entries of `command`'s answer, each of which ends with a NUL. Throws on an empty one, and on a last one cut short. */
export function nulFields(command: string, out: string): string[] {
  const fields = out.split("\0");
  const rest = fields.pop()!;
  if (rest !== "") throw unread(command, rest);
  if (fields.includes("")) throw unread(command, "");
  return fields;
}

/** The paths of an answer, each once: git lists a path in conflict once for each side. */
function readPaths(cwd: string, run: GitRun, flags: readonly string[], paths: readonly string[]): PathsResult {
  const r = lsFiles(cwd, run, flags, paths);
  return r.ok ? { ok: true, paths: [...new Set(nulFields(LS_FILES, r.out))] } : r;
}

/** The paths of a result. Throws on git's failure. */
function pathsOf(cwd: string, r: PathsResult): string[] {
  if (!r.ok) throw new Error(`git ls-files failed in ${cwd} (${r.reason}): ${r.out}`);
  return r.paths;
}

/** The paths the index of the checkout at `cwd` holds, one whose file is deleted too. */
export const readTracked = (cwd: string, run: GitRun, ...paths: readonly string[]): PathsResult => readPaths(cwd, run, TRACKED, paths);

/** What {@link readTracked} gives. Throws on git's failure. */
export const trackedFiles = (cwd: string, run: GitRun, ...paths: readonly string[]): string[] => pathsOf(cwd, readTracked(cwd, run, ...paths));

/** The files under `cwd` that the index does not hold and git does not ignore. */
export const readUntracked = (cwd: string, run: GitRun, ...paths: readonly string[]): PathsResult => readPaths(cwd, run, UNTRACKED, paths);

/** What {@link readUntracked} gives. Throws on git's failure. */
export const untrackedFiles = (cwd: string, run: GitRun, ...paths: readonly string[]): string[] => pathsOf(cwd, readUntracked(cwd, run, ...paths));

/** The tracked paths and the untracked ones together: every file a checkout holds or will, a deleted one too. Throws on git's failure. */
export const checkoutFiles = (cwd: string, run: GitRun, ...paths: readonly string[]): string[] => pathsOf(cwd, readPaths(cwd, run, BOTH, paths));

/** The index entries of the checkout at `cwd`: one a path, but for a path in conflict ({@link IndexEntry}). */
export function readIndex(cwd: string, run: GitRun, ...paths: readonly string[]): IndexResult {
  const r = lsFiles(cwd, run, INDEX, paths);
  if (!r.ok) return r;
  const entries = nulFields(LS_FILES, r.out).map((field) => {
    const [, mode, hash, stage, path] = ENTRY.exec(field) ?? [];
    if (mode === undefined || hash === undefined || stage === undefined || path === undefined) throw unread(LS_FILES, field);
    return { mode, hash, stage: Number(stage), path };
  });
  return { ok: true, entries };
}

/**
 * Why a caller that commits `paths`, and puts them back when the commit is refused, must leave them alone: the first of
 * them in conflict, or null. Such a path has no entry of its own to put back, so undoing its commit would lose the conflict.
 */
export function conflictAmong(entries: readonly IndexEntry[], paths: readonly string[]): string | null {
  const torn = entries.find((e) => e.stage !== 0 && paths.includes(e.path));
  return torn ? `${torn.path} is in a merge conflict: resolve it first` : null;
}
