/**
 * The backlog store's backup in git: a dump of the store as a tree of JSON files, committed on the snapshot before it
 * to one ref that no branch holds, and pushed to and fetched from `origin` as that ref. The tree is `version.json`,
 * `stories/<id>.json`, `epics/<file>.json`, `settings.json` (the runner's settings, when the store holds any) and
 * `events/<YYYY-MM>.json`. A commit is built with git's plumbing, so it
 * never touches the working tree or the index. This module knows the dump only by its shape and imports no store
 * module; no CLI.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { gitInput, gitRaw, type GitResult, type GitRun } from "./git-run.ts";

/** The ref that holds the snapshots, in the clone and on `origin`. */
export const SNAPSHOT_REF = "refs/backlog/state";

/** One event of a dump: the command a writer applied, with its number, its time (ISO) and who applied it. */
export type SnapshotEvent = { seq: number; at: string; by: string; subject: { kind: "story" | "epic" | "settings"; id: string }; command: unknown };

/**
 * A store's whole content: its format version, each story by id, each epic by file name, the runner's settings by key
 * (left out when there are none), and the events in `seq` order.
 */
export type SnapshotDump = { version: number; stories: Record<string, unknown>; epics: Record<string, unknown>; settings?: Record<string, unknown>; events: SnapshotEvent[] };

/** The git calls of this module: one command's result with its stdout untrimmed, and the same with text on git's stdin. */
export type SnapshotGit = { run: GitRun; input: (cwd: string, input: string, ...args: string[]) => GitResult };

/** The real git calls, the default of every function here. */
const REAL_GIT: SnapshotGit = { run: gitRaw, input: gitInput };

/** A push or a fetch that git refused or that failed: `out` is git's message. */
export type SnapshotFailure = { ok: false; reason: "not-fast-forward" | "other"; out: string };

// ── The tree's files ──

const VERSION_FILE = "version.json";
const STORIES = "stories/";
const EPICS = "epics/";
const EVENTS = "events/";
const SETTINGS_FILE = "settings.json";
const JSON_EXT = ".json";

/** `value` as JSON text, an object's keys in code-unit order at every depth, with `indent` before each line after the first. */
function sortedJson(value: unknown, indent = ""): string {
  const inner = `${indent}  `;
  if (Array.isArray(value)) {
    return value.length ? `[\n${value.map((v) => inner + sortedJson(v, inner)).join(",\n")}\n${indent}]` : "[]";
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return keys.length ? `{\n${keys.map((k) => `${inner}${JSON.stringify(k)}: ${sortedJson(obj[k], inner)}`).join(",\n")}\n${indent}}` : "{}";
  }
  return JSON.stringify(value);
}

/** One file's text: `value` as JSON with sorted keys, two spaces and a final newline. Throws on a value JSON cannot hold. */
function fileText(path: string, value: unknown): string {
  const json: string | undefined = JSON.stringify(value);
  if (json === undefined) throw new Error(`backlog snapshot: ${path} has no JSON value`);
  // Through JSON once, so what is written is what a reader parses back: no undefined field, no object with a toJSON.
  return `${sortedJson(JSON.parse(json))}\n`;
}

/**
 * The files of a dump's tree, path to text: `version.json`, one file for each story and each epic, the settings in
 * one file when there are any, and the events
 * in one file for each month of their `at`, in the dump's order. Equal dumps give equal files, whatever order their
 * keys are in. Throws on an event whose `at` does not begin with a year and a month.
 */
export function dumpToFiles(dump: SnapshotDump): Map<string, string> {
  const files = new Map<string, string>();
  const put = (path: string, value: unknown): void => {
    files.set(path, fileText(path, value));
  };
  put(VERSION_FILE, { version: dump.version });
  for (const id of Object.keys(dump.stories).sort()) put(`${STORIES}${id}${JSON_EXT}`, dump.stories[id]);
  for (const file of Object.keys(dump.epics).sort()) put(`${EPICS}${file}${JSON_EXT}`, dump.epics[file]);
  if (dump.settings && Object.keys(dump.settings).length) put(SETTINGS_FILE, dump.settings);
  const months = new Map<string, SnapshotEvent[]>();
  for (const event of dump.events) {
    const month = /^\d{4}-\d{2}(?=-)/.exec(event.at)?.[0];
    if (!month) throw new Error(`backlog snapshot: event ${event.seq} has no month in its time ${JSON.stringify(event.at)}`);
    months.set(month, [...(months.get(month) ?? []), event]);
  }
  for (const month of [...months.keys()].sort()) put(`${EVENTS}${month}${JSON_EXT}`, months.get(month));
  return files;
}

/**
 * The dump a tree's files hold: the inverse of {@link dumpToFiles}, with the events of every month back in `seq`
 * order. Throws on a missing or malformed `version.json`, a file that is not JSON, an events file that is not a list
 * of events, and a path the tree does not have a place for.
 */
export function filesToDump(files: ReadonlyMap<string, string>): SnapshotDump {
  const key = (path: string, folder: string): string | null =>
    path.startsWith(folder) && path.endsWith(JSON_EXT) && path.length > folder.length + JSON_EXT.length ? path.slice(folder.length, -JSON_EXT.length) : null;
  const versionText = files.get(VERSION_FILE);
  if (versionText === undefined) throw new Error(`backlog snapshot: no ${VERSION_FILE}`);
  const version = (parse(VERSION_FILE, versionText) as { version?: unknown } | null)?.version;
  if (typeof version !== "number") throw new Error(`backlog snapshot: ${VERSION_FILE} holds no version number`);
  const dump: SnapshotDump = { version, stories: {}, epics: {}, events: [] };
  for (const [path, text] of files) {
    if (path === VERSION_FILE) continue;
    if (path === SETTINGS_FILE) {
      const settings = parse(path, text);
      if (typeof settings !== "object" || settings === null || Array.isArray(settings)) throw new Error(`backlog snapshot: ${SETTINGS_FILE} is not an object`);
      dump.settings = settings as Record<string, unknown>;
      continue;
    }
    const story = key(path, STORIES);
    const epic = key(path, EPICS);
    if (story !== null) dump.stories[story] = parse(path, text);
    else if (epic !== null) dump.epics[epic] = parse(path, text);
    else if (key(path, EVENTS) !== null) dump.events.push(...eventList(path, text));
    else throw new Error(`backlog snapshot: unexpected file ${path}`);
  }
  dump.events.sort((a, b) => a.seq - b.seq);
  return dump;
}

/** The JSON value of the file at `path`; throws, naming the file, on text that is not JSON. */
function parse(path: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`backlog snapshot: ${path} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/** The events of the events file at `path`, in its order; throws on a file that is not a list of events with numbers. */
function eventList(path: string, text: string): SnapshotEvent[] {
  const events = parse(path, text);
  if (!Array.isArray(events) || events.some((e) => typeof (e as { seq?: unknown } | null)?.seq !== "number")) {
    throw new Error(`backlog snapshot: ${path} is not a list of events`);
  }
  return events as SnapshotEvent[];
}

// ── Git ──

/** A git command of this module that failed: the message names the command and holds git's own. */
export class SnapshotGitError extends Error {}

/** One git command's stdout, with `input` on its stdin when given; throws a {@link SnapshotGitError} when git fails. */
function mustGit(git: SnapshotGit, repo: string, args: string[], input?: string): string {
  const r = input === undefined ? git.run(repo, ...args) : git.input(repo, input, ...args);
  if (!r.ok) throw new SnapshotGitError(`git ${args[0]} failed in ${repo} (${r.reason}): ${r.out}`);
  return r.out;
}

/** The commit the snapshot ref names in `repo`, or null when the clone has no such ref. Throws when git fails. */
function refCommit(repo: string, git: SnapshotGit): string | null {
  // for-each-ref lists nothing and succeeds when there is no ref, so a missing ref is never read from an error message.
  const lines = mustGit(git, repo, ["for-each-ref", "--format=%(refname) %(objectname)", SNAPSHOT_REF]).split("\n");
  const line = lines.find((l) => l.startsWith(`${SNAPSHOT_REF} `));
  return line ? line.slice(SNAPSHOT_REF.length + 1).trim() : null;
}

/** Whether `repo` has a snapshot ref, read from the ref alone, never its tree. Throws when git fails. */
export function hasSnapshot(repo: string, git: SnapshotGit = REAL_GIT): boolean {
  return refCommit(repo, git) !== null;
}

/** One folder of a tree being built: its files by name, each with its whole path, and its folders. */
type Folder = { files: Map<string, string>; folders: Map<string, Folder> };

/** The folders `paths` make. Throws on a path git could not store: an empty, `.`, `..` or `.git` part, or a name that is both a file and a folder. */
function layout(paths: readonly string[]): Folder {
  const root: Folder = { files: new Map(), folders: new Map() };
  for (const path of paths) {
    const parts = path.split("/");
    if (parts.some((p) => !p || p === "." || p === ".." || p.toLowerCase() === ".git" || /[\0\n]/.test(p))) {
      throw new Error(`backlog snapshot: ${JSON.stringify(path)} is not a path a tree can hold`);
    }
    let at = root;
    for (const part of parts.slice(0, -1)) {
      if (at.files.has(part)) throw new Error(`backlog snapshot: ${JSON.stringify(path)} is under a file`);
      let next = at.folders.get(part);
      if (!next) at.folders.set(part, (next = { files: new Map(), folders: new Map() }));
      at = next;
    }
    const name = parts[parts.length - 1]!;
    if (at.folders.has(name) || at.files.has(name)) throw new Error(`backlog snapshot: ${JSON.stringify(path)} is there twice`);
    at.files.set(name, path);
  }
  return root;
}

/** Writes `folder` as a tree object, its folders first, with one `mktree` each, and returns the tree's id. */
function writeTree(repo: string, folder: Folder, blobs: ReadonlyMap<string, string>, git: SnapshotGit): string {
  const entries = [
    ...[...folder.folders].map(([name, sub]) => `040000 tree ${writeTree(repo, sub, blobs, git)}\t${name}\0`),
    ...[...folder.files].map(([name, path]) => `100644 blob ${blobs.get(path)!}\t${name}\0`),
  ];
  return mustGit(git, repo, ["mktree", "-z"], entries.join("")).trim();
}

/** What a snapshot commit came to: the ref's commit and whether this call made it, or git's message when a command failed. */
export type SnapshotCommit = { ok: true; commit: string; made: boolean } | { ok: false; out: string };

/**
 * Commits `files` (path in the tree to text) to the snapshot ref of `repo`, on the ref's commit when it has one, and
 * returns the ref's commit. Makes no commit when the tree is the one the ref already holds (`made: false`). The blobs,
 * trees and commit are written straight to the object store, so the working tree, the index and HEAD stay as they
 * are. The ref moves only if it still names the commit read at the start: when another writer moved it meanwhile, the
 * result is a failure and the ref keeps the other writer's commit. Throws on a path a tree cannot hold.
 */
export function commitSnapshot(repo: string, files: ReadonlyMap<string, string>, message: string, git: SnapshotGit = REAL_GIT): SnapshotCommit {
  const paths = [...files.keys()];
  const root = layout(paths);
  let dir: string | null = null;
  try {
    const parent = refCommit(repo, git);
    const parentTree = parent ? mustGit(git, repo, ["rev-parse", "--verify", `${parent}^{tree}`]).trim() : null;
    // Each file goes to disk under its number, not its path, so no path of the tree is ever a path on this machine.
    const folder = (dir = mkdtempSync(join(tmpdir(), "backlog-snapshot-")));
    const onDisk = paths.map((path, i) => {
      const file = join(folder, String(i));
      writeFileSync(file, files.get(path)!);
      return file;
    });
    // --no-filters: the text is stored byte for byte, whatever line-ending or attribute rule the clone has.
    const ids = paths.length ? mustGit(git, repo, ["hash-object", "-w", "--no-filters", "--stdin-paths"], onDisk.map((f) => `${f}\n`).join("")).split("\n").filter(Boolean) : [];
    if (ids.length !== paths.length || ids.some((id) => !/^[0-9a-f]{40,64}$/.test(id))) {
      throw new SnapshotGitError(`git hash-object failed in ${repo}: ${paths.length} files gave ${ids.length} object ids`);
    }
    const tree = writeTree(repo, root, new Map(paths.map((path, i) => [path, ids[i]!])), git);
    if (parent && tree === parentTree) return { ok: true, commit: parent, made: false };
    const commit = mustGit(git, repo, ["commit-tree", tree, ...(parent ? ["-p", parent] : []), "-m", message]).trim();
    // The old value: the parent, or all zeros for "no such ref yet". update-ref fails when the ref holds anything else.
    mustGit(git, repo, ["update-ref", SNAPSHOT_REF, commit, parent ?? "0".repeat(commit.length)]);
    return { ok: true, commit, made: true };
  } catch (e) {
    if (e instanceof SnapshotGitError) return { ok: false, out: e.message };
    throw e;
  } finally {
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
}

/** What git prints for a ref update it refuses because the new commit is not a descendant of the old one. */
const NOT_FAST_FORWARD = /^\s*! \[rejected\].*\((fetch first|non-fast-forward)\)\s*$/m;

/** A failed push or fetch as a {@link SnapshotFailure}, the reason read from git's message. */
function failure(out: string): SnapshotFailure {
  return { ok: false, reason: NOT_FAST_FORWARD.test(out) ? "not-fast-forward" : "other", out };
}

/**
 * Pushes the snapshot ref of `repo` to the same ref on `origin`, never forced. `not-fast-forward` is `origin` holding
 * a snapshot this clone's is not built on: another clone wrote one. `origin`'s ref is then left as it was.
 */
export function pushSnapshot(repo: string, git: SnapshotGit = REAL_GIT): { ok: true } | SnapshotFailure {
  const r = git.run(repo, "push", "origin", `${SNAPSHOT_REF}:${SNAPSHOT_REF}`);
  return r.ok ? { ok: true } : failure(r.out);
}

/**
 * Fetches `origin`'s snapshot ref into the same ref of `repo`, never forced, and says whether `origin` has one
 * (`found`). The clone's ref only ever moves forward: when it is ahead of `origin`'s or has diverged from it, the
 * fetch is refused as `not-fast-forward` and the clone's ref stays, which also says that `origin` has a snapshot.
 */
export function fetchSnapshot(repo: string, git: SnapshotGit = REAL_GIT): { ok: true; found: boolean } | SnapshotFailure {
  const r = git.run(repo, "fetch", "--no-tags", "origin", `${SNAPSHOT_REF}:${SNAPSHOT_REF}`);
  if (r.ok) return { ok: true, found: true };
  return r.reason === "no-such-ref" ? { ok: true, found: false } : failure(r.out);
}

/**
 * Whether `origin` has a snapshot ref (`found`), asked with `git ls-remote`, which writes no ref in `repo`; `ok: false`
 * with git's message when `origin` could not be asked.
 */
export function originHasSnapshot(repo: string, git: SnapshotGit = REAL_GIT): { ok: true; found: boolean } | { ok: false; out: string } {
  const r = git.run(repo, "ls-remote", "origin", SNAPSHOT_REF);
  if (!r.ok) return { ok: false, out: r.out };
  // `ls-remote` matches its pattern against the end of each ref's name, so only the line that names the ref itself counts.
  return { ok: true, found: r.out.split("\n").some((line) => line.endsWith(`\t${SNAPSHOT_REF}`)) };
}

/**
 * The files of the snapshot ref's tree in `repo`, path to text, or null when the clone has no snapshot ref. Throws
 * when git fails.
 */
export function readSnapshot(repo: string, git: SnapshotGit = REAL_GIT): Map<string, string> | null {
  const commit = refCommit(repo, git);
  return commit ? treeFiles(repo, git, commit) : null;
}

/**
 * The events of the snapshot ref's tree in `repo`, in `seq` order, or null when the clone has no snapshot ref: only
 * the files under `events/` are read. Every events file is read, since a file holds a month of `at` and a later event
 * may have an earlier month. Throws when git fails and on an events file that is not a list of events.
 */
export function readSnapshotEvents(repo: string, git: SnapshotGit = REAL_GIT): SnapshotEvent[] | null {
  const commit = refCommit(repo, git);
  return commit ? commitEvents(repo, commit, git) : null;
}

/**
 * The events of snapshot commit `commit` in `repo`, in `seq` order, read as `readSnapshotEvents` reads the ref's.
 * Throws when git fails and on an events file that is not a list of events.
 */
export function commitEvents(repo: string, commit: string, git: SnapshotGit = REAL_GIT): SnapshotEvent[] {
  const events: SnapshotEvent[] = [];
  for (const [path, text] of treeFiles(repo, git, commit, EVENTS)) {
    if (!path.startsWith(EVENTS) || !path.endsWith(JSON_EXT)) throw new Error(`backlog snapshot: unexpected file ${path}`);
    events.push(...eventList(path, text));
  }
  return events.sort((a, b) => a.seq - b.seq);
}

/** The files of `commit`'s tree in `repo`, path to text, all of them or only those under `folder` (ending in `/`). */
function treeFiles(repo: string, git: SnapshotGit, commit: string, folder?: string): Map<string, string> {
  const entries: { path: string; id: string }[] = [];
  // Each entry: mode, type and id, a tab, then the path; -z ends an entry with a NUL and leaves the path unquoted.
  for (const entry of mustGit(git, repo, ["ls-tree", "-r", "-z", "--full-tree", commit, ...(folder === undefined ? [] : ["--", folder])]).split("\0")) {
    const tab = entry.indexOf("\t");
    if (tab < 0) continue;
    const [, type, id] = entry.slice(0, tab).split(" ");
    if (type !== "blob" || !id) throw new SnapshotGitError(`git ls-tree in ${repo}: unexpected entry ${JSON.stringify(entry)}`);
    entries.push({ path: entry.slice(tab + 1), id });
  }
  const files = new Map<string, string>();
  if (entries.length === 0) return files;
  // One git for every blob, not one each: a spawn costs far more than a blob's read.
  const blobs = batchBlobs(repo, mustGit(git, repo, ["cat-file", "--batch"], entries.map((e) => `${e.id}\n`).join("")), entries.length);
  entries.forEach((e, i) => files.set(e.path, blobs[i]!));
  return files;
}

/**
 * The `count` blobs of `git cat-file --batch` output `out`, in its order: each a header line `<id> blob <size>`, then
 * `size` bytes, then a newline. Sizes count bytes, so the text is walked as UTF-8 bytes. Throws on any other header,
 * such as `<id> missing`.
 */
function batchBlobs(repo: string, out: string, count: number): string[] {
  const bytes = Buffer.from(out, "utf8");
  const blobs: string[] = [];
  let at = 0;
  while (blobs.length < count) {
    const eol = bytes.indexOf(0x0a, at);
    const header = bytes.toString("utf8", at, eol < 0 ? bytes.length : eol);
    const size = /^\S+ blob (\d+)$/.exec(header)?.[1];
    if (eol < 0 || size === undefined) throw new SnapshotGitError(`git cat-file in ${repo}: unexpected header ${JSON.stringify(header)}`);
    const end = eol + 1 + Number(size);
    if (end > bytes.length) throw new SnapshotGitError(`git cat-file in ${repo}: output ends inside a blob`);
    blobs.push(bytes.toString("utf8", eol + 1, end));
    at = end + 1;
  }
  return blobs;
}
