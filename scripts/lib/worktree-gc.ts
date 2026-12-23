/**
 * Finds the clone's stale git worktrees and removes the ones that lose nothing: `unit-worktree gc` (code-layout keeps
 * the CLI there). A worktree is kept while it is in use (a process runs in it, its story is not done, it is locked, it
 * changed lately) and reported, never removed, while it has uncommitted changes.
 *
 * Machines may share the clone at different paths, such as WSL and the dev container. Git records a worktree by its
 * absolute path, so on each side the other's live worktrees look gone. No script here runs `git worktree prune`,
 * which drops every record that looks gone: each drops the one record it means, with `git worktree remove <path>`,
 * which takes a worktree whose folder is gone too.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

import { storeFor } from "./backlog-store-for.ts";
import { processCwds } from "./machine-load-checkouts.ts";
import type { GitResult, GitRun } from "./git-run.ts";

/** The branch a worktree's commits must reach (or have an equivalent on) to count as merged. */
const MAIN_BRANCH = "main";
/** Where a detached HEAD no ref holds is kept before its worktree goes: `<prefix><YYYY-MM-DD>/<slug>`. */
export const ARCHIVE_PREFIX = "refs/archive/worktrees/";
/** Days an archive ref is kept before `gc --write` deletes it. */
export const ARCHIVE_DAYS = 90;
/** Days a worktree must have been idle before gc removes it, unless the caller gives another. */
export const DEFAULT_IDLE_DAYS = 3;
/** A lock reason with `until YYYY-MM-DD` expires after that day: gc then treats the worktree as unlocked. */
const LOCK_UNTIL = /\buntil (\d{4}-\d{2}-\d{2})\b/;
/** The most changed paths whose mtimes count toward a worktree's last activity. */
const MTIME_SAMPLE = 200;
/** Folders of a worktree whose own mtime moves when a tool writes a log or a record there. */
const ACTIVITY_DIRS = ["tmp/logs", "tmp/state", "tmp/scratch"];
const DAY_MS = 24 * 60 * 60 * 1000;

/** One entry of `git worktree list --porcelain`. */
export interface WorktreeEntry {
  path: string;
  head: string;
  branch?: string;
  detached: boolean;
  locked?: string;
  prunable: boolean;
}

/** Parses `git worktree list --porcelain`. */
export function parseWorktrees(porcelain: string): WorktreeEntry[] {
  const entries: WorktreeEntry[] = [];
  for (const line of porcelain.split("\n")) {
    if (line.startsWith("worktree ")) {
      entries.push({ path: line.slice("worktree ".length), head: "", detached: false, prunable: false });
      continue;
    }
    const last = entries.at(-1);
    if (!last) continue;
    if (line.startsWith("HEAD ")) last.head = line.slice("HEAD ".length);
    else if (line.startsWith("branch refs/heads/")) last.branch = line.slice("branch refs/heads/".length);
    else if (line === "detached") last.detached = true;
    else if (line === "locked" || line.startsWith("locked ")) last.locked = line.slice("locked".length).trim();
    else if (line === "prunable" || line.startsWith("prunable ")) last.prunable = true;
  }
  return entries;
}

/** What the store says keeps a worktree: each story not done, with its status, and each session build's worktree path. */
export interface LiveStories {
  status: Map<string, string>;
  claimed: Set<string>;
}

/** The stories of the clone at `main` that are not done, and the worktrees session builds claim, from its backlog store. */
export function liveStories(main: string): LiveStories {
  const live: LiveStories = { status: new Map(), claimed: new Set() };
  for (const [id, record] of Object.entries(storeFor(main, { readOnly: true }).all().stories)) {
    if (record.life.status !== "done") live.status.set(id, record.life.status);
    if (record.sessionBuild) live.claimed.add(resolve(main, record.sessionBuild.worktree));
  }
  return live;
}

/** What gc does with one worktree. */
export type GcAction =
  | { kind: "keep"; why: string }
  | { kind: "report"; why: string; files: string[] }
  | { kind: "prune"; unlock: boolean }
  | { kind: "remove"; why: string; deleteBranch: boolean; archive: string | null; unlock: boolean };

export interface GcEntry {
  path: string;
  branch?: string;
  action: GcAction;
}

export interface GcOptions {
  /** The main checkout. */
  main: string;
  /** The checkout gc runs from, which it never removes. */
  self: string;
  now: Date;
  idleDays: number;
  live: LiveStories;
  /** The working directories of running processes (`processCwds`). */
  cwds: string[];
  gitRun: GitRun;
}

function git(cwd: string, args: string[], gitRun: GitRun): GitResult {
  const run = gitRun(cwd, ...args);
  if (!run.ok && run.reason === "spawn") throw new Error(`git ${args.join(" ")} did not start: ${run.out}`);
  return run;
}

function gitOut(cwd: string, args: string[], gitRun: GitRun): string {
  const run = git(cwd, args, gitRun);
  if (!run.ok) throw new Error(`git ${args.join(" ")} failed in ${cwd}:\n${run.out}`);
  return run.out.trim();
}

const within = (path: string, dir: string) => path === dir || path.startsWith(dir + sep);

/** The live story a worktree belongs to: a run worktree `.claude/worktrees/<id>`, its branch `run/<id>`, or a unit `tmp/worktrees/<id>.<unit>`. */
function storyOf(main: string, entry: WorktreeEntry, live: LiveStories): string | null {
  const rel = relative(main, entry.path);
  const parent = dirname(rel);
  const name = basename(rel);
  for (const id of live.status.keys()) {
    if (parent === join(".claude", "worktrees") && name === id) return id;
    if (parent === join("tmp", "worktrees") && name.startsWith(`${id}.`)) return id;
    if (entry.branch === `run/${id}` || entry.branch?.startsWith(`unit/${id}.`)) return id;
  }
  return null;
}

/** The mtime in ms of `path`, or 0 when it is gone. */
function mtime(path: string): number {
  try {
    return statSync(path).mtimeMs;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return 0; // fallback: optional data, a path that is not there has no activity
    throw error;
  }
}

/**
 * The time in ms of the last entry of the reflog file `file`, 0 when there is none: read from the entry, not the
 * file's mtime, which a `git gc` moves on every worktree at once.
 */
export function reflogTime(file: string): number {
  if (!existsSync(file)) return 0; // fallback: optional data, a worktree with no reflog
  const last = readFileSync(file, "utf8").trimEnd().split("\n").at(-1) ?? "";
  const stamp = /> (\d+) [+-]\d{4}\t/.exec(last)?.[1];
  return stamp === undefined ? 0 : Number(stamp) * 1000;
}

/** The last activity in a worktree, in ms: its HEAD commit, its HEAD reflog, its changed files, and its tmp folders. */
function lastActivity(entry: WorktreeEntry, changed: string[], gitRun: GitRun): number {
  const times = [Number(gitOut(entry.path, ["log", "-1", "--format=%ct", "HEAD"], gitRun)) * 1000];
  times.push(reflogTime(join(gitOut(entry.path, ["rev-parse", "--absolute-git-dir"], gitRun), "logs", "HEAD")));
  for (const file of changed.slice(0, MTIME_SAMPLE)) times.push(mtime(join(entry.path, file)));
  for (const dir of ACTIVITY_DIRS) times.push(mtime(join(entry.path, dir)));
  return Math.max(...times);
}

/** Whether every commit of `head` is on main or has an equivalent there (a cherry-picked unit, a rebased run). */
function merged(main: string, head: string, gitRun: GitRun): boolean {
  if (git(main, ["merge-base", "--is-ancestor", head, MAIN_BRANCH], gitRun).ok) return true;
  const cherry = git(main, ["cherry", MAIN_BRANCH, head], gitRun);
  return cherry.ok && !cherry.out.split("\n").some((line) => line.startsWith("+"));
}

/** Whether any branch, tag or archive ref holds `head`. */
function referenced(main: string, head: string, gitRun: GitRun): boolean {
  return gitOut(main, ["for-each-ref", "--contains", head, "--count=1", "--format=%(refname)"], gitRun) !== "";
}

const day = (date: Date) => date.toISOString().slice(0, 10);

/** The archive ref for a worktree removed on `now`. */
export function archiveRef(main: string, path: string, now: Date): string {
  const slug = relative(main, path).split(sep).join("_").replace(/[^A-Za-z0-9._-]/g, "-");
  return `${ARCHIVE_PREFIX}${day(now)}/${slug}`;
}

/** What gc does with each worktree but the main checkout, in `git worktree list` order. */
export function planGc(opts: GcOptions): GcEntry[] {
  const { main, gitRun, live } = opts;
  const entries = parseWorktrees(gitOut(main, ["worktree", "list", "--porcelain"], gitRun)).slice(1);
  return entries.map((entry) => {
    const at = { path: entry.path, ...(entry.branch ? { branch: entry.branch } : {}) };
    return { ...at, action: decide(entry, opts) };
  });
  function decide(entry: WorktreeEntry, o: GcOptions): GcAction {
    const path = resolve(entry.path);
    const here = existsSync(path);
    if (!here && !within(path, resolve(main))) return { kind: "keep", why: "its folder is not on this machine: it is another's, or gone" };
    if (within(resolve(o.self), path)) return { kind: "keep", why: "gc runs from it" };
    let unlock = false;
    if (entry.locked !== undefined) {
      const until = LOCK_UNTIL.exec(entry.locked)?.[1];
      if (until === undefined || until >= day(o.now)) return { kind: "keep", why: `locked${entry.locked ? `: ${entry.locked}` : ""}` };
      unlock = true;
    }
    if (!here) return { kind: "prune", unlock };
    if (entry.prunable) return { kind: "keep", why: "its .git file is gone: delete the folder, and the next gc drops its record" };
    if (o.cwds.some((cwd) => within(cwd, path))) return { kind: "keep", why: "a process runs in it" };
    if (live.claimed.has(path)) return { kind: "keep", why: "a session build claims it" };
    const story = storyOf(main, entry, live);
    if (story !== null) return { kind: "keep", why: `story ${story} is ${live.status.get(story)}` };
    const status = gitOut(path, ["status", "--porcelain", "--untracked-files=all"], gitRun);
    const changed = status.split("\n").filter(Boolean).map((line) => line.slice(3));
    const idleDays = (o.now.getTime() - lastActivity(entry, changed, gitRun)) / DAY_MS;
    if (idleDays < o.idleDays) return { kind: "keep", why: `active ${idleDays < 1 ? "today" : `${Math.floor(idleDays)} day(s) ago`}` };
    if (changed.length) return { kind: "report", why: `${changed.length} uncommitted file(s), idle ${Math.floor(idleDays)} days`, files: changed };
    if (merged(main, entry.head, gitRun)) {
      return { kind: "remove", why: entry.branch ? "merged into main" : "detached, merged into main", deleteBranch: entry.branch !== undefined, archive: null, unlock };
    }
    if (entry.branch) return { kind: "remove", why: `not merged; branch ${entry.branch} kept`, deleteBranch: false, archive: null, unlock };
    if (referenced(main, entry.head, gitRun)) return { kind: "remove", why: "detached, its commit on a ref", deleteBranch: false, archive: null, unlock };
    const ref = archiveRef(main, path, o.now);
    return { kind: "remove", why: `detached, not merged; kept as ${ref}`, deleteBranch: false, archive: ref, unlock };
  }
}

/** One line per entry: the action, the path relative to main, and why. */
export function gcLines(main: string, entries: GcEntry[]): string[] {
  return entries.map(({ path, action }) => {
    const rel = within(path, main) ? relative(main, path) : path;
    if (action.kind === "prune") return `prune   ${rel} (its folder is gone)`;
    if (action.kind === "keep") return `keep    ${rel} (${action.why})`;
    if (action.kind === "report") return `report  ${rel} (${action.why}; remove it by hand: git worktree remove --force ${rel})`;
    return `remove  ${rel} (${action.why}${action.deleteBranch ? "; branch deleted" : ""})`;
  });
}

/** The outcome of applying one entry: done, or the git error that stopped it. */
export type GcResult = { path: string; ok: true } | { path: string; ok: false; error: string };

/**
 * Applies the `remove` entries: unlocks an expired lock, writes the archive ref, removes the worktree (never with
 * --force, so git refuses one that changed since the plan), and deletes a merged branch. Applies the `prune` entries
 * the same way: git drops the record of a worktree whose folder is gone. Then deletes archive refs older than
 * ARCHIVE_DAYS. A failed entry is reported and the rest go on.
 */
export function applyGc(main: string, entries: GcEntry[], now: Date, gitRun: GitRun): { results: GcResult[]; expired: string[] } {
  const results: GcResult[] = [];
  for (const { path, branch, action } of entries) {
    if (action.kind !== "remove" && action.kind !== "prune") continue;
    const steps: string[][] = [];
    if (action.unlock) steps.push(["worktree", "unlock", path]);
    if (action.kind === "remove" && action.archive) steps.push(["update-ref", action.archive, gitOut(path, ["rev-parse", "HEAD"], gitRun)]);
    steps.push(["worktree", "remove", path]);
    if (action.kind === "remove" && action.deleteBranch && branch) steps.push(["branch", "-D", branch]);
    let failed: string | null = null;
    for (const step of steps) {
      const run = git(main, step, gitRun);
      if (!run.ok) {
        failed = `git ${step.join(" ")}: ${run.out}`;
        break;
      }
    }
    results.push(failed === null ? { path, ok: true } : { path, ok: false, error: failed });
  }
  const cutoff = day(new Date(now.getTime() - ARCHIVE_DAYS * DAY_MS));
  const expired: string[] = [];
  for (const ref of gitOut(main, ["for-each-ref", "--format=%(refname)", ARCHIVE_PREFIX], gitRun).split("\n").filter(Boolean)) {
    const date = ref.slice(ARCHIVE_PREFIX.length, ARCHIVE_PREFIX.length + 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(date) && date < cutoff) {
      gitOut(main, ["update-ref", "-d", ref], gitRun);
      expired.push(ref);
    }
  }
  return { results, expired };
}


/** The branch families the repo's tools make; gc deletes a merged branch of these that no worktree uses, and no other branch. */
export const TOOL_BRANCH_PREFIXES = ["unit/", "run/", "exp/", "opt/"] as const;

/** What gc does with one tool branch no worktree uses. */
export interface BranchEntry {
  branch: string;
  action: { kind: "delete" } | { kind: "keep"; why: string };
}

/**
 * What gc does with each tool branch (TOOL_BRANCH_PREFIXES) no worktree uses: deletes a merged one, and keeps one whose
 * story is not done and one not merged (the branch is then the only record of its work).
 */
export function planBranches(main: string, live: LiveStories, gitRun: GitRun): BranchEntry[] {
  const used = new Set(parseWorktrees(gitOut(main, ["worktree", "list", "--porcelain"], gitRun)).flatMap((entry) => (entry.branch ? [entry.branch] : [])));
  const refs = TOOL_BRANCH_PREFIXES.map((prefix) => `refs/heads/${prefix}`);
  const branches = gitOut(main, ["for-each-ref", "--format=%(refname)", ...refs], gitRun).split("\n").filter(Boolean);
  return branches
    .map((ref) => ref.slice("refs/heads/".length))
    .filter((branch) => !used.has(branch))
    .map((branch): BranchEntry => {
      const story = [...live.status.keys()].find((id) => branch === `run/${id}` || branch.startsWith(`unit/${id}.`));
      if (story !== undefined) return { branch, action: { kind: "keep", why: `story ${story} is ${live.status.get(story)}` } };
      if (merged(main, `refs/heads/${branch}`, gitRun)) return { branch, action: { kind: "delete" } };
      return { branch, action: { kind: "keep", why: "not merged" } };
    });
}

/** One line per branch entry. */
export function branchLines(entries: BranchEntry[]): string[] {
  return entries.map(({ branch, action }) => (action.kind === "delete" ? `delete  branch ${branch} (merged into main, no worktree)` : `keep    branch ${branch} (${action.why})`));
}

/** Deletes the `delete` branches; a failed one is reported and the rest go on. */
export function applyBranches(main: string, entries: BranchEntry[], gitRun: GitRun): GcResult[] {
  return entries
    .filter((entry) => entry.action.kind === "delete")
    .map(({ branch }) => {
      const run = git(main, ["branch", "-D", branch], gitRun);
      return run.ok ? { path: branch, ok: true as const } : { path: branch, ok: false as const, error: `git branch -D ${branch}: ${run.out}` };
    });
}

/**
 * gc with --write from the main checkout `main`, as the runner runs it at each launch: the lines of what it removed,
 * reported, pruned or failed to remove, the branches it deleted, and the archive refs it deleted; what it keeps goes unlogged.
 */
export function gcAtLaunch(main: string, gitRun: GitRun, now = new Date()): string[] {
  const live = liveStories(main);
  const entries = planGc({ main, self: main, now, idleDays: DEFAULT_IDLE_DAYS, live, cwds: processCwds("/proc"), gitRun });
  const shown = entries.filter((entry) => entry.action.kind !== "keep");
  const { results, expired } = applyGc(main, entries, now, gitRun);
  const branches = planBranches(main, live, gitRun);
  const branchResults = applyBranches(main, branches, gitRun);
  const failed = [...results, ...branchResults].flatMap((result) => (result.ok ? [] : [`failed  ${result.path}: ${result.error}`]));
  const deleted = branches.filter((entry) => entry.action.kind === "delete");
  return [...gcLines(main, shown), ...branchLines(deleted), ...failed, ...expired.map((ref) => `deleted ${ref}`)];
}
