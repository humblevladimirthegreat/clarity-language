/**
 * One git worktree per proposal unit, so units can run in parallel: `npm run unit-worktree -- <command>`.
 *
 * - `add <ID>…`: a worktree at `tmp/worktrees/<ID>` of the main checkout, on a new branch `unit/<ID>`
 *   from the current HEAD. Refuses while the checkout has uncommitted changes to tracked files (the
 *   worktree would not see them). From the checkout it runs in (the main checkout or a run checkout),
 *   symlinks `node_modules` and `.venv` (to their real directories), copies `tmp/cache/` and the
 *   top-level `tmp/state/*.json`, makes an empty `tmp/scratch/` for the unit's probes and scripts, and
 *   prints each worktree's absolute path.
 * - `merge <ID>…`: cherry-picks each unit branch's commits not yet on the current branch, in the order
 *   given. Stops at the first conflict, names the files, and leaves the cherry-pick to resolve or abort.
 * - `remove [--force] <ID>…`: removes the worktree and deletes `unit/<ID>`. Refuses while the branch
 *   has commits not on the current branch, unless `--force`.
 * - `list`: each unit worktree with its branch, commits ahead, and changed-file count.
 *
 * Works from the main checkout or any worktree: the main checkout is the parent of the git common
 * directory. Every path it prints is absolute.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, realpathSync, statSync, symlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { tmpRel } from "../src/tmp-paths.ts";

const BRANCH_PREFIX = "unit/";
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LINKED = ["node_modules", ".venv"];
const USAGE = "usage: npm run unit-worktree -- add <ID>… | merge <ID>… | remove [--force] <ID>… | list";

export class UnitWorktreeError extends Error {}

interface GitResult {
  status: number;
  stdout: string;
  stderr: string;
}

// Git variables a hook or caller may set would point every command at another repository.
const GIT_ENV_DROPPED = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"];

function gitRaw(cwd: string, args: string[]): GitResult {
  const env = { ...process.env };
  for (const name of GIT_ENV_DROPPED) delete env[name];
  const run = spawnSync("git", args, { cwd, encoding: "utf8", env, maxBuffer: 64 * 1024 * 1024 });
  if (run.error) throw run.error;
  return { status: run.status ?? 1, stdout: run.stdout, stderr: run.stderr };
}

function git(cwd: string, args: string[]): string {
  const run = gitRaw(cwd, args);
  if (run.status !== 0) throw new UnitWorktreeError(`git ${args.join(" ")} failed in ${cwd}:\n${run.stderr.trim()}`);
  return run.stdout.trim();
}

const lines = (text: string): string[] => text.split("\n").filter(Boolean);

/** The top of the checkout `cwd` is in (the main checkout or a worktree). */
export function checkoutRoot(cwd: string): string {
  return git(cwd, ["rev-parse", "--show-toplevel"]);
}

/** The main checkout: the parent of the git common directory. */
export function mainRoot(cwd: string): string {
  return dirname(resolve(cwd, git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"])));
}

export const unitBranch = (id: string): string => BRANCH_PREFIX + id;

/** The absolute worktree path of unit `id`, under the main checkout's `tmp/worktrees/`. */
export function worktreePath(main: string, id: string): string {
  return join(main, tmpRel("worktrees", id));
}

function checkIds(ids: string[]): void {
  if (!ids.length) throw new UnitWorktreeError(`no unit ID given\n${USAGE}`);
  for (const id of ids) {
    if (!ID_PATTERN.test(id)) throw new UnitWorktreeError(`bad unit ID "${id}": use letters, digits, ".", "_" and "-"`);
  }
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) throw new UnitWorktreeError(`unit ID ${dup} given twice`);
}

function branchExists(cwd: string, branch: string): boolean {
  return gitRaw(cwd, ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`]).status === 0;
}

function trackedChanges(checkout: string): string[] {
  return lines(git(checkout, ["status", "--porcelain", "--untracked-files=no"]));
}

/** Commits on `unit/<id>` with no equivalent on the current branch, oldest first. */
export function pendingCommits(checkout: string, id: string): string[] {
  return lines(git(checkout, ["rev-list", "--reverse", "--right-only", "--cherry-pick", "--no-merges", `HEAD...${unitBranch(id)}`]));
}

/**
 * Copy the caches and saved state of `source`, the checkout the unit forks from, into a new worktree,
 * link its installed packages, and make its `tmp/scratch/` (git ignores `tmp/`, so a new worktree has
 * none, and a shell write there would fail). A run checkout saves its own baseline and round-trip snapshot, so
 * they come from there, not from the main checkout. A link points at the real directory, so a unit
 * made from a run checkout whose packages are links still works after that checkout is removed.
 */
function seedWorktree(source: string, path: string): void {
  for (const name of LINKED) {
    const target = join(source, name);
    if (existsSync(target) && !existsSync(join(path, name))) symlinkSync(realpathSync(target), join(path, name), "dir");
  }
  mkdirSync(join(path, tmpRel("scratch")), { recursive: true });
  const cache = join(source, tmpRel("cache"));
  if (existsSync(cache)) cpSync(cache, join(path, tmpRel("cache")), { recursive: true });
  const state = join(source, tmpRel("state"));
  if (!existsSync(state)) return;
  for (const name of readdirSync(state)) {
    const from = join(state, name);
    if (!name.endsWith(".json") || !statSync(from).isFile()) continue;
    mkdirSync(join(path, tmpRel("state")), { recursive: true });
    cpSync(from, join(path, tmpRel("state"), name));
  }
}

/** Make one worktree per ID from the current HEAD of the checkout `cwd` is in. Returns their absolute paths. */
export function addUnits(cwd: string, ids: string[]): string[] {
  checkIds(ids);
  const checkout = checkoutRoot(cwd);
  const main = mainRoot(cwd);
  const dirty = trackedChanges(checkout);
  if (dirty.length) {
    throw new UnitWorktreeError(
      `${checkout} has uncommitted changes to tracked files; a worktree would not see them. Commit or stash first:\n${dirty.join("\n")}`,
    );
  }
  for (const id of ids) {
    if (existsSync(worktreePath(main, id))) throw new UnitWorktreeError(`${worktreePath(main, id)} already exists`);
    if (branchExists(checkout, unitBranch(id))) throw new UnitWorktreeError(`branch ${unitBranch(id)} already exists`);
  }
  const head = git(checkout, ["rev-parse", "HEAD"]);
  return ids.map((id) => {
    const path = worktreePath(main, id);
    mkdirSync(dirname(path), { recursive: true });
    git(checkout, ["worktree", "add", "--quiet", "-b", unitBranch(id), path, head]);
    seedWorktree(checkout, path);
    return path;
  });
}

export type MergeResult =
  | { ok: true; picked: { id: string; commits: number }[] }
  | { ok: false; picked: { id: string; commits: number }[]; id: string; files: string[]; message: string };

/** A `*.generated.ts` file each pending commit touches, as `<sha> <file>`: a unit never commits a generator's output. */
export function generatedFiles(checkout: string, commits: readonly string[]): string[] {
  return commits.flatMap((sha) =>
    lines(git(checkout, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "--root", sha]))
      .filter((file) => file.endsWith(".generated.ts"))
      .map((file) => `${sha.slice(0, 12)} ${file}`),
  );
}

/**
 * Cherry-pick each unit's pending commits onto the current branch of the checkout `cwd` is in, in order. Refuses,
 * before picking any, when a pending commit touches a `*.generated.ts` file: the merged branch regenerates those.
 */
export function mergeUnits(cwd: string, ids: string[]): MergeResult {
  checkIds(ids);
  const checkout = checkoutRoot(cwd);
  for (const id of ids) {
    if (!branchExists(checkout, unitBranch(id))) throw new UnitWorktreeError(`no branch ${unitBranch(id)}`);
  }
  const dirty = trackedChanges(checkout);
  if (dirty.length) throw new UnitWorktreeError(`${checkout} has uncommitted changes to tracked files; commit or stash first:\n${dirty.join("\n")}`);
  const pending = new Map(ids.map((id) => [id, pendingCommits(checkout, id)]));
  const generated = ids.flatMap((id) => generatedFiles(checkout, pending.get(id)!).map((hit) => `${unitBranch(id)} ${hit}`));
  if (generated.length) {
    throw new UnitWorktreeError(
      `a pending unit commit touches a generated file; drop it from the commit (the generator's output stays unstaged) and rerun:\n${generated.join("\n")}`,
    );
  }
  const picked: { id: string; commits: number }[] = [];
  for (const id of ids) {
    const commits = pending.get(id)!;
    if (commits.length) {
      const run = gitRaw(checkout, ["cherry-pick", "--allow-empty", ...commits]);
      if (run.status !== 0) {
        const files = lines(git(checkout, ["diff", "--name-only", "--diff-filter=U"])).map((file) => join(checkout, file));
        return { ok: false, picked, id, files, message: (run.stderr || run.stdout).trim() };
      }
    }
    picked.push({ id, commits: commits.length });
  }
  return { ok: true, picked };
}

/** Remove each unit's worktree and branch. Refuses, before removing any, while a branch has pending commits, unless `force`. */
export function removeUnits(cwd: string, ids: string[], force = false): string[] {
  checkIds(ids);
  const checkout = checkoutRoot(cwd);
  const main = mainRoot(cwd);
  for (const id of ids) {
    if (resolve(checkout) === resolve(worktreePath(main, id))) throw new UnitWorktreeError(`run remove ${id} from another checkout than its own worktree`);
    if (force || !branchExists(checkout, unitBranch(id))) continue;
    const pending = pendingCommits(checkout, id);
    if (pending.length) {
      throw new UnitWorktreeError(
        `${unitBranch(id)} has ${pending.length} commit(s) not on the current branch; run merge ${id} first, or remove --force to drop them`,
      );
    }
  }
  const registered = new Set(listWorktrees(main).map((entry) => resolve(entry.path)));
  return ids.map((id) => {
    const path = worktreePath(main, id);
    if (registered.has(resolve(path))) git(main, ["worktree", "remove", "--force", path]);
    else if (existsSync(path)) throw new UnitWorktreeError(`${path} exists but is not a registered worktree; remove it by hand`);
    git(main, ["worktree", "prune"]);
    if (branchExists(main, unitBranch(id))) git(main, ["branch", "-D", unitBranch(id)]);
    return path;
  });
}

interface WorktreeEntry {
  path: string;
  branch?: string;
}

function listWorktrees(main: string): WorktreeEntry[] {
  const entries: WorktreeEntry[] = [];
  for (const line of git(main, ["worktree", "list", "--porcelain"]).split("\n")) {
    if (line.startsWith("worktree ")) entries.push({ path: line.slice("worktree ".length) });
    else if (line.startsWith("branch refs/heads/")) {
      const last = entries.at(-1);
      if (last) last.branch = line.slice("branch refs/heads/".length);
    }
  }
  return entries;
}

export interface UnitInfo {
  id: string;
  path: string;
  branch: string;
  ahead: number;
  changedFiles: number;
}

/** Each unit worktree: commits ahead of the current branch, and files changed since it forked (committed or not). */
export function listUnits(cwd: string): UnitInfo[] {
  const checkout = checkoutRoot(cwd);
  const main = mainRoot(cwd);
  return listWorktrees(main)
    .filter((entry): entry is Required<WorktreeEntry> => Boolean(entry.branch?.startsWith(BRANCH_PREFIX)))
    .map((entry) => {
      const id = entry.branch.slice(BRANCH_PREFIX.length);
      const files = new Set(lines(git(checkout, ["diff", "--name-only", `HEAD...${entry.branch}`])));
      if (existsSync(entry.path)) {
        for (const line of lines(gitRaw(entry.path, ["status", "--porcelain"]).stdout)) files.add(line.slice(3));
      }
      return { id, path: entry.path, branch: entry.branch, ahead: pendingCommits(checkout, id).length, changedFiles: files.size };
    });
}

function main(argv: string[]): number {
  const [command, ...rest] = argv;
  const force = rest.includes("--force");
  const ids = rest.filter((arg) => arg !== "--force");
  const cwd = process.cwd();
  try {
    if (command === "add") {
      for (const path of addUnits(cwd, ids)) console.log(path);
    } else if (command === "merge") {
      const result = mergeUnits(cwd, ids);
      for (const { id, commits } of result.picked) console.log(`${id}: ${commits} commit(s) picked`);
      if (!result.ok) {
        console.error(`${result.id}: cherry-pick stopped in ${checkoutRoot(cwd)}\n${result.message}`);
        if (result.files.length) console.error(`conflicts:\n${result.files.join("\n")}`);
        console.error("resolve and `git cherry-pick --continue`, or `git cherry-pick --abort`; then rerun merge for the units not yet picked");
        return 1;
      }
    } else if (command === "remove") {
      for (const path of removeUnits(cwd, ids, force)) console.log(`removed ${path}`);
    } else if (command === "list") {
      const units = listUnits(cwd);
      if (!units.length) console.log("no unit worktrees");
      for (const unit of units) console.log(`${unit.id}\t${unit.branch}\t${unit.ahead} ahead\t${unit.changedFiles} files\t${unit.path}`);
    } else {
      console.error(USAGE);
      return 2;
    }
    return 0;
  } catch (error) {
    if (!(error instanceof UnitWorktreeError)) throw error;
    console.error(error.message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
