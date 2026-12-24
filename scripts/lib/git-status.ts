/**
 * The one reader of `git status`: a script that needs a checkout's changed paths takes them from {@link statusEntries},
 * one that asks whether anything changed calls {@link treeIsClean}, and no other file runs the command. Git's columns carry meaning (` M` is an edit nobody staged, `M ` a staged one), so an
 * entry this module does not know throws: a misread path names another file, and the changed one then passes as unchanged.
 */
import { gitRaw, type GitResult, type GitRun } from "./git-run.ts";

/** One entry: its two-letter code (`" M"`, `"??"`, `"R "`), its path from the repo's root, and a rename's or copy's old path. */
export type StatusEntry = { code: string; path: string; from?: string };

/** The codes of the v1 format: the index's letter and the work tree's, an untracked path, an ignored one. */
const CODE = /^(?:[ MTADRCU]{2}|\?\?|!!)$/;

/** The arguments of a status {@link parseStatus} reads, with any more: an `--untracked-files`, a `--` and its paths. */
const statusArgs = (...more: readonly string[]): string[] => ["status", "--porcelain=v1", "-z", ...more];

/** The entries of `git status --porcelain=v1 -z` output. Throws on an entry git never prints, such as one cut short. */
export function parseStatus(out: string): StatusEntry[] {
  const unread = (entry: string): Error => new Error(`git status --porcelain=v1 -z printed an entry it never prints: ${JSON.stringify(entry)}`);
  const fields = out.split("\0");
  // Every entry ends with a NUL, so nothing follows the last one.
  const rest = fields.pop()!;
  if (rest !== "") throw unread(rest);
  const entries: StatusEntry[] = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i]!;
    const [code, path] = [field.slice(0, 2), field.slice(3)];
    if (!CODE.test(code) || code === "  " || field[2] !== " " || path === "") throw unread(field);
    if (!/[RC]/.test(code)) {
      entries.push({ code, path });
      continue;
    }
    // A rename's or a copy's old path is a field of its own, whichever of the two columns names it.
    const from = fields[++i];
    if (!from) throw unread(field);
    entries.push({ code, path, from });
  }
  return entries;
}

/** The status entries of a checkout, or git's own failure, for a caller that reports it in words of its own. */
export type StatusResult = { ok: true; entries: StatusEntry[] } | Extract<GitResult, { ok: false }>;

/** The status of the checkout at `cwd`, asked with `more` arguments ({@link statusArgs}). Throws on an entry git never prints. */
export function readStatus(cwd: string, run: GitRun = gitRaw, ...more: readonly string[]): StatusResult {
  const r = run(cwd, ...statusArgs(...more));
  return r.ok ? { ok: true, entries: parseStatus(r.out) } : r;
}

/** The status entries of the checkout at `cwd`, as {@link readStatus} asks for them. Throws when git fails too. */
export function statusEntries(cwd: string, run: GitRun = gitRaw, ...more: readonly string[]): StatusEntry[] {
  const status = readStatus(cwd, run, ...more);
  if (!status.ok) throw new Error(`git ${statusArgs(...more).join(" ")} failed${cwd ? ` in ${cwd}` : ""} (${status.reason}): ${status.out}`);
  return status.entries;
}

/** Whether `git status` names no change in the checkout at `cwd`, asked and failing as {@link statusEntries} is. */
export const treeIsClean = (cwd: string, run: GitRun = gitRaw, ...more: readonly string[]): boolean => statusEntries(cwd, run, ...more).length === 0;

/** Entries as `git status --short` lists them, one a line, for a message. */
export const statusLines = (entries: readonly StatusEntry[]): string =>
  entries.map((e) => `${e.code} ${e.from === undefined ? "" : `${e.from} -> `}${e.path}`).join("\n");

/** Every path the entries name, once each: a rename counts both its paths, since the old one is gone. */
export function changedPaths(entries: readonly StatusEntry[]): string[] {
  return [...new Set(entries.flatMap((e) => (e.from === undefined ? [e.path] : [e.path, e.from])))];
}
