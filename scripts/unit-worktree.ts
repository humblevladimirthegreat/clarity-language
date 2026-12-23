/**
 * One git worktree per proposal unit, so units can run in parallel: a command makes a unit's worktree and
 * branch, says where it goes, cherry-picks its commits back, lists the units, or removes them.
 *
 * A unit's key is its ID for a unit of the main checkout, and `<run>.<ID>` for a unit of a run checkout,
 * `<run>` being that checkout's folder name, so two runs can both have a `U1` (unitKey). Its worktree is
 * `tmp/worktrees/<key>` of the main checkout, on the branch `unit/<key>`. A new worktree records in its git
 * directory which checkout it belongs to and so which heavy lock it shares (scripts/lib/heavy-lock.mjs);
 * from the checkout it forks from it links `node_modules` and `.venv` (to their real directories), copies
 * `tmp/cache/` and the top-level `tmp/state/*.json` but for the start baseline and the `engine-diff` record
 * (PARENT_RECORDS), which may still be running and which a unit reads from its parent checkout when its
 * first check needs them, makes an empty `tmp/scratch/`, and gets `tmp/state/unit-fork.json`,
 * `{"head": "<sha>"}`: the commit it forked from, which `verify` and `engine-diff` read (the executor
 * commits in the worktree, so its HEAD is not the fork).
 *
 * Every command takes plain IDs and finds the key from the checkout it runs in. Works from the main
 * checkout or any worktree: the main checkout is the parent of the git common directory. Every path
 * it prints is absolute.
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli, type CliIo } from "../src/define-cli.mjs";
import { tmpRel } from "../src/tmp-paths.ts";
import { clip } from "./lib/build-output.ts";
import { cleanGit, type GitResult, type GitRun } from "./lib/git-run.ts";
import { holdRecallLock, recordUnitOwner, unitOwner } from "./lib/heavy-lock.mjs";
import { processCwds } from "./lib/machine-load-checkouts.ts";
import { applyBranches, applyGc, branchLines, DEFAULT_IDLE_DAYS, gcLines, liveStories, planBranches, planGc } from "./lib/worktree-gc.ts";

const BRANCH_PREFIX = "unit/";
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LINKED = ["node_modules", ".venv"];
/** The file in a unit worktree's `tmp/state/` that names the commit it forked from, as `{"head": "<sha>"}`. */
export const UNIT_FORK_FILE = "unit-fork.json";
/**
 * The `tmp/state/` records `add` does not copy: the phase's start baseline and `engine-diff` save may still be running,
 * so a unit reads them from its parent checkout when its first check needs them.
 */
const PARENT_RECORDS = new Set(["verify-baseline.json", "engine-diff.json"]);

export class UnitWorktreeError extends Error {}

/** The git every function runs by default: the location variables a hook or caller may set are dropped. */
const realGit: GitRun = cleanGit.gitRaw;

/** One git command in `cwd` through `gitRun`, its stdout untrimmed; a git that did not start throws. */
function gitRaw(cwd: string, args: string[], gitRun: GitRun): GitResult {
  const run = gitRun(cwd, ...args);
  if (!run.ok && run.reason === "spawn") throw new Error(`git ${args.join(" ")} did not start: ${run.out}`);
  return run;
}

function git(cwd: string, args: string[], gitRun: GitRun): string {
  const run = gitRaw(cwd, args, gitRun);
  if (!run.ok) throw new UnitWorktreeError(`git ${args.join(" ")} failed in ${cwd}:\n${run.out}`);
  return run.out.trim();
}

const lines = (text: string): string[] => text.split("\n").filter(Boolean);

/** `gitRun` with a success's stdout trimmed: the runner heavy-lock's readers take (`cleanGit.git`, for the default one). */
const trimmed =
  (gitRun: GitRun): GitRun =>
  (cwd, ...args) => {
    const run = gitRun(cwd, ...args);
    return run.ok ? { ok: true, out: run.out.trim() } : run;
  };

/** The top of the checkout `cwd` is in (the main checkout or a worktree). */
export function checkoutRoot(cwd: string, gitRun: GitRun = realGit): string {
  return git(cwd, ["rev-parse", "--show-toplevel"], gitRun);
}

/** The main checkout: the parent of the git common directory. */
export function mainRoot(cwd: string, gitRun: GitRun = realGit): string {
  return dirname(resolve(cwd, git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"], gitRun)));
}

export const unitBranch = (key: string): string => BRANCH_PREFIX + key;

/** The absolute worktree path of the unit with `key`, under the main checkout's `tmp/worktrees/`. */
export function worktreePath(main: string, key: string): string {
  return join(main, tmpRel("worktrees", key));
}

/** The checkout whose units `checkout` makes and merges: itself, or the owner its unit record names. */
function ownerRoot(checkout: string, gitRun: GitRun): string {
  return resolve(unitOwner(checkout, trimmed(gitRun))?.owner ?? checkout);
}

/**
 * What a unit ID gets in front of it in the checkout `cwd` is in: nothing for the main checkout's
 * units, `<run>.` for a run checkout's, where `<run>` is the folder name of the run checkout.
 */
function keyPrefix(cwd: string, gitRun: GitRun): string {
  const owner = ownerRoot(checkoutRoot(cwd, gitRun), gitRun);
  return owner === resolve(mainRoot(cwd, gitRun)) ? "" : `${basename(owner)}.`;
}

/** The worktree and branch key of unit `id` made from the checkout `cwd` is in (see keyPrefix). */
export function unitKey(cwd: string, id: string, gitRun: GitRun = realGit): string {
  return keyPrefix(cwd, gitRun) + id;
}

function checkIds(ids: string[]): void {
  if (!ids.length) throw new UnitWorktreeError("no unit ID given");
  for (const id of ids) {
    if (!ID_PATTERN.test(id)) throw new UnitWorktreeError(`bad unit ID "${id}": use letters, digits, ".", "_" and "-"`);
  }
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) throw new UnitWorktreeError(`unit ID ${dup} given twice`);
}

/** The absolute worktree path each unit ID gets (or has) from the checkout `cwd` is in; the worktree need not exist. */
export function unitPaths(cwd: string, ids: string[], gitRun: GitRun = realGit): string[] {
  checkIds(ids);
  const main = mainRoot(cwd, gitRun);
  const prefix = keyPrefix(cwd, gitRun);
  return ids.map((id) => worktreePath(main, prefix + id));
}

function branchExists(cwd: string, branch: string, gitRun: GitRun): boolean {
  return gitRaw(cwd, ["rev-parse", "--verify", "--quiet", `refs/heads/${branch}`], gitRun).ok;
}

/** `git status --porcelain` lines for the uncommitted changes to tracked files. */
function trackedChanges(checkout: string, gitRun: GitRun): string[] {
  const args = ["status", "--porcelain", "--untracked-files=no"];
  const run = gitRaw(checkout, args, gitRun);
  if (!run.ok) throw new UnitWorktreeError(`git ${args.join(" ")} failed in ${checkout}:\n${run.out}`);
  // Untrimmed, unlike git(), so each line keeps its two-letter status and the path starts at column 3.
  return lines(run.out);
}

/** The commit the worktree of unit `key` forked from, as its `unit-fork.json` names it; undefined when the file is gone. */
function forkOf(main: string, key: string): string | undefined {
  const file = join(worktreePath(main, key), tmpRel("state", UNIT_FORK_FILE));
  // fallback: a unit whose worktree was removed keeps its branch, and is picked by patch alone (pendingOn)
  if (!existsSync(file)) return undefined;
  return (JSON.parse(readFileSync(file, "utf8")) as { head: string }).head;
}

/**
 * The commits of `branch` to pick onto HEAD, oldest first: those made since `fork`, the commit the unit forked from,
 * less any whose change HEAD already holds. Counting from the fork, not from the merge base, means a commit of the
 * checkout's own that a rebase changed, so that its patch no longer matches the unit's old copy, is not picked again.
 * With no fork, every commit of the branch whose change HEAD does not hold. A commit whose every changed file HEAD
 * already holds as the commit left it (the same blob, or both missing) is not pending, however HEAD came by it.
 */
function pendingOn(checkout: string, branch: string, fork: string | undefined, gitRun: GitRun): string[] {
  const unheld = lines(git(checkout, ["rev-list", "--reverse", "--right-only", "--cherry-pick", "--no-merges", `HEAD...${branch}`], gitRun));
  if (fork === undefined) return unheld.filter((sha) => !headHolds(checkout, sha, gitRun));
  const own = new Set(lines(git(checkout, ["rev-list", "--no-merges", `${fork}..${branch}`], gitRun)));
  return unheld.filter((sha) => own.has(sha) && !headHolds(checkout, sha, gitRun));
}

/** Whether HEAD holds every file commit `sha` changed as it left it: the same blob at HEAD as at `sha`, or missing from both. */
function headHolds(checkout: string, sha: string, gitRun: GitRun): boolean {
  const blob = (rev: string, path: string): string | undefined => {
    const run = gitRaw(checkout, ["rev-parse", `${rev}:${path}`], gitRun);
    return run.ok ? run.out.trim() : undefined;
  };
  const paths = lines(git(checkout, ["diff-tree", "--no-commit-id", "-r", "--name-only", sha], gitRun));
  return paths.every((path) => blob("HEAD", path) === blob(sha, path));
}

/** Commits on unit `id`'s branch since it forked, with no equivalent on the current branch, oldest first. */
export function pendingCommits(checkout: string, id: string, gitRun: GitRun = realGit): string[] {
  const key = unitKey(checkout, id, gitRun);
  return pendingOn(checkout, unitBranch(key), forkOf(mainRoot(checkout, gitRun), key), gitRun);
}

/**
 * Copy the caches and saved state of `source`, the checkout the unit forks from, into a new worktree,
 * link its installed packages, and make its `tmp/scratch/` (git ignores `tmp/`, so a new worktree has
 * none, and a shell write there would fail). A run checkout saves its own state (a round-trip snapshot), so
 * it comes from there, not from the main checkout; PARENT_RECORDS are not copied. A link points at the real directory, so a unit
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
    if (!name.endsWith(".json") || PARENT_RECORDS.has(name) || !statSync(from).isFile()) continue;
    mkdirSync(join(path, tmpRel("state")), { recursive: true });
    cpSync(from, join(path, tmpRel("state"), name));
  }
}

/** Paths no unit reads or changes, so an uncommitted change to one does not refuse `add`: the user's own `TODO.md`. */
export const UNIT_IGNORED_PATHS: ReadonlySet<string> = new Set(["TODO.md"]);

/** The lines of `git status --porcelain` (path from column 3) that refuse `add`: every one but a path in `UNIT_IGNORED_PATHS`. */
export function blockingChanges(status: readonly string[]): string[] {
  return status.filter((line) => !UNIT_IGNORED_PATHS.has(line.slice(3)));
}

/** Make one worktree per ID from the current HEAD of the checkout `cwd` is in. Returns their absolute paths. */
export function addUnits(cwd: string, ids: string[], gitRun: GitRun = realGit): string[] {
  checkIds(ids);
  const checkout = checkoutRoot(cwd, gitRun);
  const main = mainRoot(cwd, gitRun);
  const dirty = blockingChanges(trackedChanges(checkout, gitRun));
  if (dirty.length) {
    throw new UnitWorktreeError(
      `${checkout} has uncommitted changes to tracked files; a worktree would not see them. Commit or stash first:\n${dirty.join("\n")}`,
    );
  }
  const prefix = keyPrefix(cwd, gitRun);
  const keys = ids.map((id) => prefix + id);
  for (const key of keys) {
    if (existsSync(worktreePath(main, key))) throw new UnitWorktreeError(`${worktreePath(main, key)} already exists`);
    if (branchExists(checkout, unitBranch(key), gitRun)) throw new UnitWorktreeError(`branch ${unitBranch(key)} already exists`);
  }
  const head = git(checkout, ["rev-parse", "HEAD"], gitRun);
  return keys.map((key) => {
    const path = worktreePath(main, key);
    mkdirSync(dirname(path), { recursive: true });
    git(checkout, ["worktree", "add", "--quiet", "-b", unitBranch(key), path, head], gitRun);
    recordUnitOwner(path, checkout, trimmed(gitRun));
    seedWorktree(checkout, path);
    mkdirSync(join(path, tmpRel("state")), { recursive: true });
    writeFileSync(join(path, tmpRel("state", UNIT_FORK_FILE)), JSON.stringify({ head }) + "\n");
    return path;
  });
}

export type MergeResult =
  | { ok: true; picked: { id: string; commits: number }[] }
  | { ok: false; picked: { id: string; commits: number }[]; id: string; files: string[]; message: string };

/** A `*.generated.ts` file each pending commit touches, as `<sha> <file>`: a unit never commits a generator's output. */
export function generatedFiles(checkout: string, commits: readonly string[], gitRun: GitRun = realGit): string[] {
  return commits.flatMap((sha) =>
    touchedFiles(checkout, sha, gitRun)
      .filter((file) => file.endsWith(".generated.ts"))
      .map((file) => `${sha.slice(0, 12)} ${file}`),
  );
}

/** The files commit `sha` adds, changes or deletes, relative to the checkout's top. */
function touchedFiles(checkout: string, sha: string, gitRun: GitRun): string[] {
  return lines(git(checkout, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "--root", sha], gitRun));
}

/**
 * Cherry-pick each unit's pending commits onto the current branch of the checkout `cwd` is in, in order. Refuses,
 * before picking any, when a pending commit touches a `*.generated.ts` file: the merged branch regenerates those.
 */
export function mergeUnits(cwd: string, ids: string[], gitRun: GitRun = realGit): MergeResult {
  checkIds(ids);
  const checkout = checkoutRoot(cwd, gitRun);
  const main = mainRoot(cwd, gitRun);
  const prefix = keyPrefix(cwd, gitRun);
  const key = new Map(ids.map((id) => [id, prefix + id]));
  const branch = new Map(ids.map((id) => [id, unitBranch(key.get(id)!)]));
  for (const id of ids) {
    if (!branchExists(checkout, branch.get(id)!, gitRun)) throw new UnitWorktreeError(`no branch ${branch.get(id)}`);
  }
  const dirty = trackedChanges(checkout, gitRun);
  if (dirty.length) throw new UnitWorktreeError(`${checkout} has uncommitted changes to tracked files; commit or stash first:\n${dirty.join("\n")}`);
  const pending = new Map(ids.map((id) => [id, pendingOn(checkout, branch.get(id)!, forkOf(main, key.get(id)!), gitRun)]));
  const generated = ids.flatMap((id) => generatedFiles(checkout, pending.get(id)!, gitRun).map((hit) => `${branch.get(id)} ${hit}`));
  if (generated.length) {
    throw new UnitWorktreeError(
      `a pending unit commit touches a generated file; drop it from the commit (the generator's output stays unstaged) and rerun:\n${generated.join("\n")}`,
    );
  }
  const picked: { id: string; commits: number }[] = [];
  for (const id of ids) {
    const commits = pending.get(id)!;
    if (commits.length) {
      const run = gitRaw(checkout, ["cherry-pick", "--allow-empty", ...commits], gitRun);
      if (!run.ok) {
        const files = lines(git(checkout, ["diff", "--name-only", "--diff-filter=U"], gitRun)).map((file) => join(checkout, file));
        return { ok: false, picked, id, files, message: run.out };
      }
    }
    picked.push({ id, commits: commits.length });
  }
  return { ok: true, picked };
}

/**
 * A generator a merge runs (`npm run <script> -- <args>`); with `onlyIfTouched`, only when a picked commit or an
 * earlier generator wrote one of those files.
 */
export interface PostMergeGenerator {
  script: string;
  args: readonly string[];
  onlyIfTouched?: readonly string[];
}

/**
 * The generators `merge --generate` runs after a clean merge, in this order. `generate:word` follows
 * `grammar-sets`, which writes the generated blocks of `word.peggy`. `english-helper-wordnet` and `taxonomy-pack` fetch
 * WordNet when `tmp/cache/` lacks it, so each runs only after a change to the lexicon files it reads.
 */
export const POST_MERGE_GENERATORS: readonly PostMergeGenerator[] = [
  { script: "grammar-sets", args: ["--write"] },
  { script: "generate:word", args: [], onlyIfTouched: ["src/forms/word.peggy"] },
  { script: "grammar-rows", args: ["--render", "--write"] },
  { script: "grammar-exceptions", args: ["--write"] },
  { script: "unassigned-rows", args: ["--write"] },
  { script: "page-readers", args: ["--write"] },
  { script: "cheat-sheet-blocks", args: ["--write"] },
  { script: "realizer-tables", args: ["--write"] },
  {
    script: "english-helper-wordnet",
    args: [],
    onlyIfTouched: ["data/lexicon-published.csv", "data/lexicon-compounds.csv", "data/lexicon-overlays.csv"],
  },
  { script: "taxonomy-pack", args: ["--write"], onlyIfTouched: ["data/lexicon-published.csv"] },
  { script: "pack-hashes", args: ["--write"], onlyIfTouched: ["data/packs/", "data/lexicon-published.csv", "data/lexicon-compounds.csv"] },
];

/** The command line a generator runs as: `npm run <script>`, then `-- <args>` when it has any. */
export function generatorCommand(generator: PostMergeGenerator): string {
  return ["npm", "run", generator.script, ...(generator.args.length ? ["--", ...generator.args] : [])].join(" ");
}

/** Runs one generator in `checkout`; `output` is its stdout and stderr. */
export type GeneratorRunner = (checkout: string, generator: PostMergeGenerator) => { status: number; output: string };

const runNpmScript: GeneratorRunner = (checkout, generator) => {
  const [command, ...args] = generatorCommand(generator).split(" ");
  const run = spawnSync(command!, args, { cwd: checkout, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (run.error) return { status: 1, output: String(run.error) };
  return { status: run.status ?? 1, output: `${run.stdout}${run.stderr}` };
};

export type GeneratorStep =
  | { script: string; result: "committed"; sha: string }
  | { script: string; result: "nothing" | "skipped" }
  | { script: string; result: "failed"; status: number; output: string };

/** Untracked files git does not ignore, outside `tmp/`. */
function untrackedFiles(checkout: string, gitRun: GitRun): string[] {
  return lines(git(checkout, ["ls-files", "--others", "--exclude-standard"], gitRun)).filter((file) => !file.startsWith("tmp/"));
}

/**
 * Run POST_MERGE_GENERATORS in `checkout` after a merge that picked `picked` (commit shas), and commit
 * each one's writes alone as `<name>: <command>`, `<name>` being the file name of `plan` (so a path and a bare
 * file name give the same subject), with `trailer` after a blank line. A commit holds the changes to tracked
 * files, and the new untracked files outside `tmp/` (an untracked file that was there
 * before the generator ran stays out). `onlyIfTouched` counts the files the picked commits touch and those an
 * earlier generator wrote. Stops at the first generator that exits non-zero, leaving its
 * writes uncommitted; the last step then says so.
 */
export function runGenerators(
  checkout: string,
  plan: string,
  trailer: string | undefined,
  picked: readonly string[],
  run: GeneratorRunner = runNpmScript,
  gitRun: GitRun = realGit,
): GeneratorStep[] {
  const touched = new Set(picked.flatMap((sha) => touchedFiles(checkout, sha, gitRun)));
  const steps: GeneratorStep[] = [];
  for (const generator of POST_MERGE_GENERATORS) {
    const { script } = generator;
    if (generator.onlyIfTouched && !generator.onlyIfTouched.some((file) => (file.endsWith("/") ? [...touched].some((path) => path.startsWith(file)) : touched.has(file)))) {
      steps.push({ script, result: "skipped" });
      continue;
    }
    const before = new Set(untrackedFiles(checkout, gitRun));
    const { status, output } = run(checkout, generator);
    if (status !== 0) {
      steps.push({ script, result: "failed", status, output });
      break;
    }
    const changed = lines(git(checkout, ["diff", "--name-only", "--no-renames"], gitRun));
    if (changed.length) git(checkout, ["add", "-u", "--", ...changed], gitRun);
    const created = untrackedFiles(checkout, gitRun).filter((file) => !before.has(file));
    if (created.length) git(checkout, ["add", "--", ...created], gitRun);
    for (const file of [...changed, ...created]) touched.add(file);
    if (gitRaw(checkout, ["diff", "--cached", "--quiet"], gitRun).ok) {
      steps.push({ script, result: "nothing" });
      continue;
    }
    const message = `${basename(plan)}: ${generatorCommand(generator)}${trailer ? `\n\n${trailer}` : ""}`;
    git(checkout, ["commit", "--quiet", "-m", message], gitRun);
    steps.push({ script, result: "committed", sha: git(checkout, ["rev-parse", "--short", "HEAD"], gitRun) });
  }
  return steps;
}

/** The last lines of a failed generator's output, each clipped. */
function outputTail(output: string, count = 30): string {
  return lines(output).slice(-count).map(clip).join("\n");
}

/** Remove each unit's worktree and branch. Refuses, before removing any, while a branch has pending commits, unless `force`. */
export function removeUnits(cwd: string, ids: string[], force = false, gitRun: GitRun = realGit): string[] {
  checkIds(ids);
  const checkout = checkoutRoot(cwd, gitRun);
  const main = mainRoot(cwd, gitRun);
  const prefix = keyPrefix(cwd, gitRun);
  const key = new Map(ids.map((id) => [id, prefix + id]));
  for (const id of ids) {
    const branch = unitBranch(key.get(id)!);
    if (resolve(checkout) === resolve(worktreePath(main, key.get(id)!))) throw new UnitWorktreeError(`run remove ${id} from another checkout than its own worktree`);
    if (force || !branchExists(checkout, branch, gitRun)) continue;
    const pending = pendingOn(checkout, branch, forkOf(main, key.get(id)!), gitRun);
    if (pending.length) {
      throw new UnitWorktreeError(`${branch} has ${pending.length} commit(s) not on the current branch; run merge ${id} first, or remove --force to drop them`);
    }
  }
  const registered = new Set(listWorktrees(main, gitRun).map((entry) => resolve(entry.path)));
  return ids.map((id) => {
    const path = worktreePath(main, key.get(id)!);
    const branch = unitBranch(key.get(id)!);
    if (registered.has(resolve(path))) git(main, ["worktree", "remove", "--force", path], gitRun);
    else if (existsSync(path)) throw new UnitWorktreeError(`${path} exists but is not a registered worktree; remove it by hand`);
    if (branchExists(main, branch, gitRun)) git(main, ["branch", "-D", branch], gitRun);
    return path;
  });
}

interface WorktreeEntry {
  path: string;
  branch?: string;
}

function listWorktrees(main: string, gitRun: GitRun): WorktreeEntry[] {
  const entries: WorktreeEntry[] = [];
  for (const line of git(main, ["worktree", "list", "--porcelain"], gitRun).split("\n")) {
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
  /** With `overlap`: the current branch's commits since the unit forked, which a rebase of the unit would take. */
  behind?: number;
  /** With `overlap`: the files both the current branch (since the fork point) and the unit (committed or not) change, sorted. */
  overlap?: string[];
}

/**
 * Each unit worktree of this checkout's run (made from it or from one of its units): commits ahead
 * of the current branch, and files changed since it forked (committed or not). Another run's units
 * are left out; a unit with no record counts as the main checkout's. With `overlap`, also its commits behind the
 * current branch and the files both change since its fork point, so an owner knows which units a rebase would conflict.
 */
export function listUnits(cwd: string, gitRun: GitRun = realGit, overlap = false): UnitInfo[] {
  const checkout = checkoutRoot(cwd, gitRun);
  const main = mainRoot(cwd, gitRun);
  const owner = ownerRoot(checkout, gitRun);
  const prefix = keyPrefix(cwd, gitRun);
  return listWorktrees(main, gitRun)
    .filter((entry): entry is Required<WorktreeEntry> => Boolean(entry.branch?.startsWith(BRANCH_PREFIX)))
    .filter((entry) => resolve(unitOwner(entry.path, trimmed(gitRun))?.owner ?? main) === owner)
    .map((entry) => {
      const key = entry.branch.slice(BRANCH_PREFIX.length);
      const id = key.startsWith(prefix) ? key.slice(prefix.length) : key;
      const files = new Set(lines(git(checkout, ["diff", "--name-only", `HEAD...${entry.branch}`], gitRun)));
      if (existsSync(entry.path)) {
        const status = gitRaw(entry.path, ["status", "--porcelain"], gitRun);
        // fallback: a worktree git cannot read counts no uncommitted files, as its empty stdout did
        for (const line of lines(status.ok ? status.out : "")) files.add(line.slice(3));
      }
      const info: UnitInfo = { id, path: entry.path, branch: entry.branch, ahead: pendingOn(checkout, entry.branch, forkOf(main, key), gitRun).length, changedFiles: files.size };
      if (!overlap) return info;
      const behind = Number(git(checkout, ["rev-list", "--count", `${entry.branch}..HEAD`], gitRun));
      const moved = lines(git(checkout, ["diff", "--name-only", `${entry.branch}...HEAD`], gitRun));
      return { ...info, behind, overlap: moved.filter((file) => files.has(file)).sort() };
    });
}

const unitId = (id: string) => ID_PATTERN.test(id) || 'a unit ID of letters, digits, ".", "_" and "-"';
const ids = (help: string) => [{ name: "ID", variadic: true, check: unitId, help }] as const;
const gitFailed = "a git command failed";

export const cli = defineCli({
  summary:
    "One git worktree per proposal unit, so units can run in parallel.\n" +
    "A unit's worktree is `tmp/worktrees/<key>` of the main checkout, on the branch `unit/<key>`; the key is the ID\n" +
    "for a unit of the main checkout, and `<run>.<ID>` for a unit of a run checkout, `<run>` being that checkout's\n" +
    "folder name. Every command takes plain IDs and prints absolute paths.",
  commands: {
    add: {
      summary:
        "Makes a worktree and a branch for each ID from the current HEAD, and prints each one's path.\n" +
        "Refuses while the checkout has uncommitted changes to tracked files (the worktree would not see them). Takes no\n" +
        "lock and waits for nothing.",
      args: ids("the units to make"),
      exits: {
        0: "each worktree made, its path printed",
        1: ["the checkout has uncommitted changes to tracked files", "a worktree or branch already exists", "an ID given twice", gitFailed],
      },
    },
    merge: {
      summary:
        "Cherry-picks each unit branch's commits not yet on the current branch, in the order given: those made since\n" +
        "its worktree forked (unit-fork.json), so a commit of the current branch that a rebase changed is not picked again.\n" +
        "Refuses uncommitted changes to tracked files and, before picking any commit, a pending commit that touches a\n" +
        "`*.generated.ts` file (the merged branch regenerates those). Stops at the first conflict, names the files, and\n" +
        "leaves the cherry-pick to resolve or abort. First it takes the recall lock (shared), so it waits for a running\n" +
        "`english-helper-recall --check` and never changes the files that check reads.",
      flags: {
        generate: {
          type: "string",
          value: "PLAN",
          check: (plan) => plan.trim() !== "" || "a plan id or file name",
          help:
            "after a clean merge, run the post-merge generators in order (`generate:word` only when a picked commit or an\n" +
            "earlier generator wrote `src/forms/word.peggy`, `english-helper-wordnet` only when one wrote a lexicon file it\n" +
            "reads) and commit each one that wrote anything alone, as `<PLAN's file name>: npm run <script> [-- args]`;\n" +
            "prints `<script>: committed <sha>` or `<script>: nothing` for each, and stops at a failing one, leaving its\n" +
            "writes uncommitted. Give it on the last merge call of a phase only",
        },
        trailer: {
          type: "string",
          value: "TEXT",
          check: (text) => text.trim() !== "" || "a trailer line",
          help: "with --generate, the trailer those commits carry after a blank line (default none)",
        },
      },
      args: ids("the units to merge, in order"),
      exits: {
        0: "every unit picked (and with --generate, every generator run)",
        1: [
          "a unit has no branch",
          "the checkout has uncommitted changes to tracked files",
          "a pending commit touches a generated file",
          "a cherry-pick stopped at a conflict",
          "a generator failed",
          "an ID given twice",
          gitFailed,
        ],
      },
    },
    remove: {
      summary:
        "Removes each unit's worktree and deletes its branch.\n" +
        "Refuses, before removing any, a branch with commits not on the current branch;\n" +
        "a commit whose files the current branch already holds as the commit left them is not counted.",
      flags: { force: { type: "boolean", help: "remove even a branch with commits not on the current branch, dropping them" } },
      args: ids("the units to remove"),
      exits: {
        0: "each unit removed",
        1: [
          "a branch has commits not on the current branch (without --force)",
          "run from the unit's own worktree",
          "a path is there that is not a registered worktree",
          "an ID given twice",
          gitFailed,
        ],
      },
    },
    list: {
      summary: "Lists each unit worktree of this checkout's run with its branch, commits ahead, and changed-file count.",
      flags: {
        overlap: {
          type: "boolean",
          help:
            "also give each unit's commits behind the current branch (since its fork point) and how many files both change,\n" +
            "the unit's committed or not, then each such file on its own indented line: the units a rebase would conflict",
        },
      },
      exits: { 0: "the units listed", 1: gitFailed },
    },
    gc: {
      summary:
        "Lists every worktree of the clone (unit, run, experiment or scratch) with what gc does with it, and with --write\n" +
        "does it. Keeps one a process runs in, one whose story is not done or a session build claims, one locked (a lock\n" +
        "reason with `until YYYY-MM-DD` expires after that day), and one active in the last --days. Reports, never removes,\n" +
        "one with uncommitted changes. Removes the rest: a merged one with its branch, an unmerged one keeping its branch,\n" +
        "and a detached one no ref holds after saving its commit as `refs/archive/worktrees/<date>/<name>`. Then deletes each\n" +
        "merged `unit/`, `run/`, `exp/` or `opt/` branch no worktree uses, keeping one whose story is not done; no other\n" +
        "branch. With --write it also drops the record of a worktree under this checkout whose folder is gone, and deletes\n" +
        "archive refs older than 90 days. One elsewhere whose folder is not here is kept, since another machine may share\n" +
        "the clone at a path of its own. Run by the runner at each launch.",
      flags: {
        write: { type: "boolean", help: "remove what the list says; without it, only list" },
        days: {
          type: "string",
          value: "N",
          check: (n) => /^\d+$/.test(n) || "a whole number of days",
          help: `keep a worktree active in the last N days (default ${DEFAULT_IDLE_DAYS})`,
        },
      },
      exits: { 0: "listed (and with --write, every removal done)", 1: ["a removal or a branch deletion failed (the rest still ran)", gitFailed] },
    },
    path: {
      summary:
        "Prints the absolute worktree path each ID gets (or has) from this checkout, one per line.\n" +
        "The worktree need not exist yet; a brief, or a script that builds briefs, takes its path from here.",
      args: ids("the units"),
      exits: { 0: "the paths printed", 1: ["an ID given twice", gitFailed] },
    },
  },
});

/** `gc`: prints the plan for every worktree, and with `write` carries it out; the exit code (1 when a removal failed). */
export function runGc(cwd: string, write: boolean, idleDays: number, gitRun: GitRun = realGit, now = new Date()): number {
  const main = mainRoot(cwd, gitRun);
  const self = checkoutRoot(cwd, gitRun);
  const live = liveStories(main);
  const entries = planGc({ main, self, now, idleDays, live, cwds: processCwds("/proc"), gitRun });
  for (const line of gcLines(main, entries)) console.log(line);
  if (!write) {
    const branches = planBranches(main, live, gitRun);
    for (const line of branchLines(branches)) console.log(line);
    const acts = entries.some((entry) => entry.action.kind === "remove" || entry.action.kind === "prune") || branches.some((entry) => entry.action.kind === "delete");
    if (acts) console.log("dry run: --write to remove");
    return 0;
  }
  const { results, expired } = applyGc(main, entries, now, gitRun);
  // Planned after the removals, so a branch whose worktree just went is judged as a branch with none.
  const branches = planBranches(main, live, gitRun);
  for (const line of branchLines(branches)) console.log(line);
  const branchResults = applyBranches(main, branches, gitRun);
  for (const ref of expired) console.log(`deleted ${ref}`);
  const failed = [...results, ...branchResults].filter((result) => !result.ok);
  for (const result of failed) if (!result.ok) console.error(`failed ${result.path}: ${result.error}`);
  console.log(`removed ${results.filter((r) => r.ok).length} worktree(s), deleted ${branchResults.filter((r) => r.ok).length} branch(es)`);
  return failed.length ? 1 : 0;
}

/**
 * The CLI: reads `argv` through `cli` (help and a bad argument end the run through `io`), runs the command from
 * the checkout `cwd` is in, printing to the console; resolves to the exit code.
 */
export async function main(argv: readonly string[], cwd = process.cwd(), io: CliIo = {}, gitRun: GitRun = realGit): Promise<number> {
  const parsed = cli.parse(argv, io);
  try {
    if (parsed.command === "add") {
      for (const path of addUnits(cwd, parsed.args.ID, gitRun)) console.log(path);
    } else if (parsed.command === "merge") {
      const { generate, trailer } = parsed.flags;
      if (trailer !== undefined && generate === undefined) cli.refuse("--trailer goes with --generate", io);
      const checkout = checkoutRoot(cwd, gitRun);
      await holdRecallLock(checkout, { shared: true });
      const before = git(checkout, ["rev-parse", "HEAD"], gitRun);
      const result = mergeUnits(cwd, parsed.args.ID, gitRun);
      for (const { id, commits } of result.picked) console.log(`${id}: ${commits} commit(s) picked`);
      if (!result.ok) {
        console.error(`${result.id}: cherry-pick stopped in ${checkout}\n${result.message}`);
        if (result.files.length) console.error(`conflicts:\n${result.files.join("\n")}`);
        console.error("resolve and `git cherry-pick --continue`, or `git cherry-pick --abort`; then rerun merge for the units not yet picked");
        return 1;
      }
      if (generate !== undefined) {
        const picked = lines(git(checkout, ["rev-list", "--reverse", `${before}..HEAD`], gitRun));
        for (const step of runGenerators(checkout, generate, trailer, picked, undefined, gitRun)) {
          if (step.result === "committed") console.log(`${step.script}: committed ${step.sha}`);
          else if (step.result === "failed") {
            console.error(`${step.script}: failed (exit ${step.status}); its writes are left uncommitted\n${outputTail(step.output)}`);
            return 1;
          } else console.log(`${step.script}: ${step.result}`);
        }
      }
    } else if (parsed.command === "remove") {
      for (const path of removeUnits(cwd, parsed.args.ID, parsed.flags.force, gitRun)) console.log(`removed ${path}`);
    } else if (parsed.command === "list") {
      const units = listUnits(cwd, gitRun, parsed.flags.overlap);
      if (!units.length) console.log("no unit worktrees");
      for (const unit of units) {
        const row = `${unit.id}\t${unit.branch}\t${unit.ahead} ahead\t${unit.changedFiles} files\t${unit.path}`;
        if (!unit.overlap) console.log(row);
        else console.log([`${row}\t${unit.behind} behind\t${unit.overlap.length} overlapping`, ...unit.overlap.map((file) => `  ${file}`)].join("\n"));
      }
    } else if (parsed.command === "gc") {
      return runGc(cwd, parsed.flags.write, parsed.flags.days === undefined ? DEFAULT_IDLE_DAYS : Number(parsed.flags.days), gitRun);
    } else {
      for (const path of unitPaths(cwd, parsed.args.ID, gitRun)) console.log(path);
    }
    return 0;
  } catch (error) {
    if (!(error instanceof UnitWorktreeError)) throw error;
    console.error(error.message);
    return 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
