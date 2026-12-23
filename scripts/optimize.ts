// Applies a retro's optimization tips in a worktree of its own and lands them on main
// (`optimizations.md#launcher`; the landing mirrors docs/meta/procedures/runs.md#merging-the-run-branch).
//
// Steps: takes tmp/state/optimize.lock in the main checkout (a second launcher waits for it; a lock whose pid is
// gone is taken); finds the tips file; makes the worktree .claude/worktrees/opt-<name> on branch opt/<name> from
// main; runs the optimization-applier agent there; lands the branch, holding the merge lock the runner's merges and
// the cloud landings hold (`withMergeLock`), so nothing lands on main between its rebase and its merge (up to five
// tries of: rebase onto main, record the doc reads of the tests the branch changed, `npm run verify -- --since <old
// base>` when main moved, `git merge --ff-only opt/<name>` in the main checkout, retried while git is busy there);
// folds the worktree's run state into the main checkout's and removes the worktree and the branch. Run in place, in
// a run worktree, it takes the same lock in the main checkout, so no two appliers ever work at once, and the applier
// works on that checkout's branch, with no worktree of its own, landing or cleanup; the run's merge lands the
// commits. Its lines and exit codes are in its help.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.ts";
import { resolveAlias } from "./lib/models/registry.ts";
import { IDEAS_DIR } from "./lib/plan-paths.ts";
import { killActive, makeWorktree, npmRun, pause, resultPath, runAgent, worktreePath, type AgentLaunch, type AgentRun } from "./lib/run-queue-procs.ts";
import { DRIVER_EXIT } from "./lib/launch-requests.ts";
import { git, gitPatient, type GitResult } from "./lib/git-run.ts";
import { TRANSPORTS, type Transport } from "./lib/run-queue-settings.ts";
import { withMergeLock } from "./lib/runner-lock.ts";

/** The folder retros write tips files to. */
export const TIPS_DIR = `${IDEAS_DIR}/optimization`;
/** The ledger the applier keeps. */
export const LEDGER = "docs/meta/optimization-ledger.md";
/** The record of the files each test reads, which `verify --since` wants current for each test file a branch changed. */
const DOC_READS = "scripts/lib/test-doc-reads.json";
/** How many times the landing rebases and merges before it gives up on a main that keeps moving. */
export const LANDING_TRIES = 5;
/** How long a launcher waiting for the lock sleeps between looks. */
export const LOCK_POLL_MS = 5000;

/** Everything the launcher does outside its own logic, so a test can put fakes in its place. */
export type Deps = {
  /** The main checkout: the lock, the tips file and the merge are its. With `inPlace`, the run worktree the launcher was started in. */
  root: string;
  /**
   * The main checkout, whose `tmp/state/optimize.lock` every launcher takes, in place too; `root` when absent. With
   * `inPlace` it is not `root`, so a run worktree's applier waits for the main checkout's and for every other one's.
   */
  main?: string;
  /**
   * Apply in `root` itself, on its branch: no worktree of its own, no landing and no cleanup, but the lock of `main`.
   * The checkout's own merge lands the commits afterwards (the run queue's, before its rebase onto main).
   */
  inPlace?: boolean;
  /** The tier or alias the applier launches on, resolved to its alias before the launch; the tier `deep` when absent. */
  model?: string;
  /** `session` to launch the applier through the driver session (the runner's run key `transport`); absent, a `claude -p` process. */
  transport?: Transport;
  /** This process's pid, written to the lock. */
  pid: number;
  log(line: string): void;
  git(cwd: string, ...args: string[]): GitResult;
  worktree(id: string): string;
  makeWorktree(id: string, branch: string): GitResult;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  npm(cwd: string, script: string, ...args: string[]): Promise<boolean>;
  /** Whether a process with this pid is running. */
  alive(pid: number): boolean;
  sleep(ms: number): Promise<void>;
  /** Blocks for `ms`, between the tries of a merge git reports busy (`gitPatient`). */
  pause(ms: number): void;
};

/** The applier's result file (`docs/meta/procedures/optimizations.md#applier-result`). */
export type ApplierResult = {
  applied: string[];
  reverted: string[];
  needsUser: number;
  /** `line` is `<estimate> <idea file>`. */
  opportunities: { key: string; line: string; notify: boolean }[];
};

const TIPS_NAME = /^tips-from_(.+?)(?:-(\d+))?\.md$/;

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The tips file of retro `name` with the highest `-N` suffix (none counts as 1); null when there is none. */
export function latestTips(root: string, name: string): string | null {
  const dir = join(root, TIPS_DIR);
  if (!existsSync(dir)) return null;
  const pattern = new RegExp(`^tips-from_${escape(name)}(?:-(\\d+))?\\.md$`);
  let best: { file: string; n: number } | null = null;
  for (const file of readdirSync(dir)) {
    const m = pattern.exec(file);
    if (!m) continue;
    const n = m[1] ? Number(m[1]) : 1;
    if (!best || n > best.n) best = { file, n };
  }
  return best ? join(dir, best.file) : null;
}

/** What an argument names: the tips file and its retro name, or what was looked for (`path`: a file the argument named exactly). */
export type TipsLookup = { file: string; name: string } | { missing: string; path: boolean };

/**
 * The tips file an argument names. With a `/` it is a path, repo-relative or absolute. Without one it names a file in
 * the tips folder when it has the tips file's own shape (`tips-from_name.md`, `tips-from_name-2.md`), and otherwise a
 * retro, bare or as its plan's filename (`name`, `name.md`), whose tips file with the highest `-N` suffix it takes.
 */
export function findTips(root: string, arg: string): TipsLookup {
  const named = (file: string, shown: string): TipsLookup => {
    if (!existsSync(file)) return { missing: shown, path: true };
    const name = TIPS_NAME.exec(basename(file))?.[1] ?? basename(file).replace(/\.md$/, "");
    return { file, name };
  };
  if (arg.includes("/")) return named(resolve(root, arg), arg);
  if (TIPS_NAME.test(arg)) return named(join(root, TIPS_DIR, arg), `${TIPS_DIR}/${arg}`);
  const name = arg.replace(/\.md$/, "");
  const file = latestTips(root, name);
  return file ? { file, name } : { missing: `${TIPS_DIR}/tips-from_${name}*.md`, path: false };
}

/**
 * Records the doc reads of each test file the branch in `cwd` changed that has no current record, and commits the
 * record alone; returns why it failed, or null. The applier often leaves this out, and `verify --since` fails on it.
 */
async function recordReads(cwd: string, deps: Deps): Promise<string | null> {
  if (!(await deps.npm(cwd, "test-doc-reads", "--write", "--since", "main"))) return "npm run test-doc-reads -- --write --since main failed";
  const changed = deps.git(cwd, "status", "--porcelain", "--", DOC_READS);
  if (changed.ok && changed.out.trim() === "") return null;
  const commit = changed.ok ? deps.git(cwd, "commit", "-q", "-m", "optimization: record the changed tests' doc reads", "--", DOC_READS) : changed;
  return commit.ok ? null : `the commit of ${DOC_READS} was refused: ${commit.out}`;
}

/** The applier's prompt: it names the tips file, the worktree, the ledger and the result file. */
export function applierPrompt(tips: string, cwd: string, branch: string, result: string): string {
  return [
    `Apply the optimization tips in ${tips}, as your agent file says.`,
    `Worktree: ${cwd}, on branch ${branch}. Work and commit only there; every path below is relative to it.`,
    `Ledger: ${LEDGER}.`,
    `Result: write ${result} as JSON: { "applied": [OPT ids], "reverted": [OPT ids], "needsUser": <count>, "opportunities": [{ "key": "<cause key>", "line": "<estimate> <idea file>", "notify": <true when marked to notify> }] }.`,
  ].join("\n");
}

function readText(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
}

/** Takes the lock: waits while a live process holds it, and takes it from a dead one. */
export async function takeLock(file: string, deps: Pick<Deps, "pid" | "log" | "alive" | "sleep">): Promise<void> {
  mkdirSync(dirname(file), { recursive: true });
  let told = false;
  let unreadable = false;
  for (;;) {
    try {
      writeFileSync(file, `${deps.pid}\n`, { flag: "wx" });
      return;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
    const text = readText(file);
    if (text === null) continue; // released between the two looks
    const holder = Number(text.trim());
    if (Number.isInteger(holder) && holder > 0 && deps.alive(holder)) {
      if (!told) deps.log(`optimize: waiting for the lock, held by pid ${holder}`);
      told = true;
      await deps.sleep(LOCK_POLL_MS);
    } else if (!(Number.isInteger(holder) && holder > 0) && !unreadable) {
      // Empty: its writer may be between creating the file and writing its pid. Look once more before taking it.
      unreadable = true;
      await deps.sleep(LOCK_POLL_MS);
    } else rmSync(file, { force: true });
  }
}

function releaseLock(file: string, pid: number): void {
  if (readText(file)?.trim() === String(pid)) rmSync(file, { force: true });
}

function isResult(value: unknown): value is ApplierResult {
  const r = value as ApplierResult | null;
  return !!r && Array.isArray(r.applied) && Array.isArray(r.reverted) && typeof r.needsUser === "number" && Array.isArray(r.opportunities);
}

/** Runs the launcher's steps after the lock; returns the exit code. */
async function apply(arg: string, deps: Deps): Promise<number> {
  const { root, log } = deps;
  const tips = findTips(root, arg);
  if ("missing" in tips) {
    if (tips.path) {
      log(`optimize: FAIL no file at ${tips.missing}`);
      return 2;
    }
    log(`optimize: nothing to apply (no ${tips.missing})`);
    return 0;
  }
  const tipsRel = relative(root, tips.file);
  if (tipsRel.startsWith("..")) {
    log(`optimize: FAIL ${tips.file} is outside the main checkout`);
    return 1;
  }
  const id = `opt-${tips.name}`;
  const branch = deps.inPlace ? deps.git(root, "symbolic-ref", "--short", "HEAD").out : `opt/${tips.name}`;
  if (!deps.inPlace) {
    const made = deps.makeWorktree(id, branch);
    if (!made.ok) {
      log(`optimize: FAIL git worktree add for ${branch} refused: ${made.out}`);
      return 1;
    }
  }
  const cwd = deps.inPlace ? root : deps.worktree(id);
  const where = `branch ${branch}, worktree ${relative(root, cwd)}`;
  const fail = (reason: string): number => {
    log(`optimize: FAIL ${reason}; left ${where}`);
    return 1;
  };
  if (!existsSync(join(cwd, tipsRel))) return fail(`${tipsRel} is not on main (commit it first)`);

  const launch = { role: "optimization-applier", id, model: resolveAlias(deps.model ?? "deep"), effort: "medium", cwd, ...(deps.transport === "session" ? { transport: "session" as const } : {}) } as const;
  const run = await deps.agent({ ...launch, prompt: applierPrompt(tipsRel, cwd, branch, resultPath(cwd, launch)) });
  // A launch the driver session's side gave up is no fault of the tips: an exit of its own, on which the runner waits
  // for a driver and launches the applier again from its start (queues.md#the-driver-session).
  if (run.driver !== undefined) {
    log(`optimize: FAIL the applier's launch was given up on the driver session's side (${run.driver})${deps.inPlace ? "" : `; left ${where}`}`);
    return DRIVER_EXIT;
  }
  if (!isResult(run.result)) return fail(`the applier wrote no result (exit ${run.exit}, session ${run.session}); see ${run.log}`);
  const result = run.result;
  const report = (): void => {
    log(`optimize: ${tipsRel} applied ${result.applied.length}, reverted ${result.reverted.length}, needs-user ${result.needsUser}, session ${run.session}`);
    for (const o of result.opportunities) if (o.notify) log(`optimize: opportunity ${o.key} ${o.line}`);
  };
  if (deps.inPlace) {
    report();
    return 0;
  }

  const head = deps.git(root, "symbolic-ref", "--short", "HEAD").out;
  if (head !== "main") return fail(`the main checkout is on ${head || "a detached HEAD"}, not main`);
  // The merge lock of the runner's merges and the cloud landings (`withMergeLock`), held from the rebase to the merge:
  // no merge of theirs lands in between, and none of theirs has this landing land during its own rebase or verify.
  // Only a commit made on main by hand can still move it, which the tries below take in.
  const landing = await withMergeLock(deps.main ?? root, async () => {
    for (let attempt = 1; attempt <= LANDING_TRIES; attempt++) {
      const base = deps.git(cwd, "merge-base", "main", "HEAD").out;
      const tip = deps.git(root, "rev-parse", "main").out;
      if (!deps.git(cwd, "rebase", "main").ok) {
        // The abort only leaves the worktree clean for the next try; the stop below says what failed either way.
        void deps.git(cwd, "rebase", "--abort");
        return "the rebase onto main conflicts";
      }
      const unrecorded = await recordReads(cwd, deps);
      if (unrecorded !== null) return unrecorded;
      if (base !== tip && !(await deps.npm(cwd, "verify", "--since", base))) return `npm run verify -- --since ${base} failed after the rebase onto main; see tmp/logs/verify-last.log in the worktree`;
      const merge = gitPatient(() => deps.git(root, "merge", "--ff-only", branch), deps.pause);
      if (merge.ok) return null;
      if (deps.git(root, "merge-base", "--is-ancestor", "main", branch).ok) return `git merge --ff-only ${branch} refused: ${merge.out}`;
      log(`optimize: main moved after the rebase (try ${attempt} of ${LANDING_TRIES})`);
    }
    return `main moved after each of ${LANDING_TRIES} rebases`;
  }, { log: (line) => log(line.replace(/^run-queue: /, "optimize: ")), pid: deps.pid });
  if (landing !== null) return fail(landing);

  let code = 0;
  if (!(await deps.npm(root, "fold-run-state", relative(root, cwd)))) code = fail("npm run fold-run-state failed");
  else {
    for (const args of [
      ["worktree", "remove", cwd],
      ["branch", "-d", branch],
    ]) {
      const r = deps.git(root, ...args);
      if (!r.ok) {
        code = fail(`git ${args[0]} ${args[1]} refused: ${r.out}`);
        break;
      }
    }
  }
  report();
  return code;
}

/**
 * The whole launcher: takes the main checkout's lock (`main`, in place too), runs the steps, frees the lock; returns
 * the exit code.
 */
export async function optimize(arg: string, deps: Deps): Promise<number> {
  const lock = join(deps.main ?? deps.root, tmpRel("state", "optimize.lock"));
  await takeLock(lock, deps);
  try {
    return await apply(arg, deps);
  } finally {
    releaseLock(lock, deps.pid);
  }
}

/** The command line: the spec drives parsing, refusal and `--help`. */
export const cli = defineCli({
  summary:
    "Applies a retro's optimization tips in a worktree of its own and lands them on main. Prints one line\n" +
    "`optimize: <tips file> applied N, reverted N, needs-user N, session <uuid>`, then\n" +
    "`optimize: opportunity <key> <estimate> <idea file>` for each opportunity the applier marked to notify.",
  flags: {
    "in-place": {
      type: "boolean",
      help:
        "run in the checkout the command starts in (a run worktree): it takes the main checkout's lock as any launcher\n" +
        "does, the applier works on the checkout's branch, and there is no worktree of its own, landing or cleanup; the\n" +
        "run's merge lands the commits",
    },
    model: { type: "string", value: "MODEL", default: "deep", help: "the tier or alias the applier agent runs on, resolved to its alias" },
    transport: {
      type: "string",
      value: "KIND",
      choices: TRANSPORTS,
      default: "process",
      help: "how the applier is launched: a `claude -p` process, or through the runner's driver session (queues.md#the-driver-session)",
    },
  },
  args: [
    {
      name: "tips",
      help:
        "a retro's name (also written <name>.md): its tips file tips-from_<name>[-N].md in the ideas folder's\n" +
        "optimization/, the one with the highest -N suffix; or that tips file: a path with a `/`, relative to the main\n" +
        "checkout or absolute, or a bare tips-from_<name>[-N].md in that folder",
    },
  ],
  exits: {
    0: [
      "the tips landed (or, in place, were applied)",
      "a retro name with no tips file: prints `optimize: nothing to apply (no <the file looked for>)`",
    ],
    1: [
      "each prints `optimize: FAIL …`; all but the first two name the branch and the worktree, which it leaves:",
      "the tips file is outside the main checkout",
      "`git worktree add` for opt/<name> refused",
      "the tips file is not on main (commit it first)",
      "the applier wrote no result",
      "the main checkout is not on main",
      "the rebase onto main conflicts",
      "`npm run verify -- --since <old base>` failed after the rebase onto main",
      "`npm run test-doc-reads -- --write --since main` failed, or the commit of its record was refused",
      "`git merge --ff-only opt/<name>` refused, after 3 retries while git reports another process writing",
      "main moved after each of the five rebases",
      "`npm run fold-run-state` failed",
      "`git worktree remove` or `git branch -d` refused",
    ],
    2: ["a bad argument", "a tips file named by path or file name that does not exist: `optimize: FAIL no file at <path>`"],
    3: "under `--transport session`, the applier's launch was given up on the driver session's side: `optimize: FAIL the applier's launch was given up …`, out of place naming the branch and the worktree, which it leaves",
    130: "stopped by Ctrl-C or SIGTERM (the applier's process group too; the lock left names a dead pid, which the next launcher takes)",
  },
});

/** The main checkout, from any checkout of the repository. */
function mainCheckout(): string {
  const common = git(REPO_ROOT, "rev-parse", "--path-format=absolute", "--git-common-dir");
  return common.ok ? dirname(common.out) : REPO_ROOT;
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    // A process this one may not signal (`EPERM`) is alive; one that is gone (`ESRCH`) is not.
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "EPERM") return true;
    if (code !== "ESRCH") throw e;
    return false;
  }
}

async function main(): Promise<void> {
  const { flags, args } = cli.parse(process.argv.slice(2));
  const inPlace = flags["in-place"];
  const model = flags.model;
  const transport = flags.transport as Transport;
  // A Ctrl-C ends the applier's process group too; the lock it leaves names a dead pid, which the next launcher takes.
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
      killActive();
      process.exit(130);
    });
  }
  const main = mainCheckout();
  const root = inPlace ? REPO_ROOT : main;
  const deps: Deps = {
    root,
    main,
    inPlace,
    model,
    transport,
    pid: process.pid,
    log: (line) => console.log(line),
    git,
    worktree: (id) => worktreePath(id, root),
    makeWorktree: (id, branch) => makeWorktree(id, root, branch),
    agent: runAgent,
    npm: npmRun,
    alive,
    sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
    pause,
  };
  process.exit(await optimize(args.tips, deps));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
