// Applies a retro's optimization tips in a worktree of its own and lands them on main
// (`optimizations.md#launcher`; the landing mirrors docs/meta/procedures/runs.md#merging-the-run-branch).
//
// Steps: takes tmp/state/optimize.lock in the main checkout (a second launcher waits for it; a lock whose pid is
// gone is taken); finds the tips file; for a launch through the driver session, installs the main checkout's packages
// when its hooks lack their parser (`syncHooks`); makes the worktree .claude/worktrees/opt-<name> on branch opt/<name>
// from main, with a setup of its own when it needs other packages than the main checkout has (`syncCheckout`);
// runs the optimization-applier agent there; lands the branch, holding the merge lock the runner's merges and the
// cloud landings hold (`withMergeLock`), so nothing lands on main between its rebase and its merge (up to five tries
// of: rebase onto main, the settings' generators for after a rebase, their check of what changed since the old base
// when main moved, `git merge --ff-only opt/<name>` in the main checkout, retried while git is busy there);
// folds the worktree's run state into the main checkout's and removes the worktree and the branch. Run in place, in
// a run worktree, it takes the same lock in the main checkout, so no two appliers ever work at once, and the applier
// works on that checkout's branch, with no worktree of its own, landing or cleanup; the run's merge lands the
// commits. Its lines and exit codes are in its help.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpRel } from "../src/tmp-paths.ts";
import { resolveAlias } from "./lib/models/registry.ts";
import { IDEAS_DIR } from "./lib/plan-paths.ts";
import { childEnv, killActive, makeWorktree, OWN_RUN, ownScript, pause, resultPath, runAgent, track, worktreePath, type AgentLaunch, type AgentRun } from "./lib/run-queue-procs.ts";
import { DRIVER_EXIT } from "./lib/launch-requests.ts";
import { git, gitRaw, type GitResult } from "./lib/git-run.ts";
// @ts-expect-error: a plain .mjs helper with no type declarations
import { parserLoads } from "./hooks/shell-read.mjs";
import { landBranch, type LandingDeps } from "./lib/land-branch.ts";
import { runCheck } from "./lib/project-checks.ts";
import { readProjectSettings, settingsRefusal } from "./lib/project-settings.ts";
import { type Holder, holderOf, type Machine, realMachine } from "./lib/live-process.mjs";
import { launchSync, realSetup, setupLog, syncCheckout } from "./lib/setup-sync.ts";
import { TRANSPORTS, type Transport } from "./lib/run-queue-settings.ts";
import { holderIn, holderLines, textIfThere, tryLockFile } from "./lib/runner-lock.ts";
import { MAIN_BRANCH } from "./lib/this-project.ts";

/** The folder retros write tips files to. */
export const TIPS_DIR = `${IDEAS_DIR}/optimization`;
/** The ledger the applier keeps. */
export const LEDGER = "docs/meta/optimization-ledger.md";
/** How long a launcher waiting for the lock sleeps between looks. */
export const LOCK_POLL_MS = 5000;

/** Everything the launcher does outside its own logic, so a test can put fakes in its place. */
export type Deps = Pick<LandingDeps, "gitRaw" | "project" | "check" | "setup"> & {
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
  /**
   * Installs the main checkout's packages when its hooks cannot load the one they read a command with, which a merge just
   * added: null, or why it failed. The driver session and its subagents run those hooks, which block their Bash calls until then.
   */
  syncHooks(): Promise<string | null>;
  /** Brings worktree `cwd` (`opt-<name>`) in step with the settings' setup: null, or why it failed. */
  sync(id: string, cwd: string): Promise<string | null>;
  agent(launch: AgentLaunch): Promise<AgentRun>;
  /** The machine that says whether the lock's holder is alive; the real one when absent. */
  machine?: Machine;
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

/** The applier's prompt: it names the tips file, the worktree, the ledger and the result file. */
export function applierPrompt(tips: string, cwd: string, branch: string, result: string): string {
  return [
    `Apply the optimization tips in ${tips}, as your agent file says.`,
    `Worktree: ${cwd}, on branch ${branch}. Work and commit only there; every path below is relative to it.`,
    `Ledger: ${LEDGER}.`,
    `Result: write ${result} as JSON: { "applied": [OPT ids], "reverted": [OPT ids], "needsUser": <count>, "opportunities": [{ "key": "<cause key>", "line": "<estimate> <idea file>", "notify": <true when marked to notify> }] }.`,
  ].join("\n");
}

/**
 * Takes the lock: waits while a live process holds it, and takes it over from a dead one (`tryLockFile`). It names the
 * pid, its start and the machine's boot, and no host.
 */
export async function takeLock(file: string, deps: Pick<Deps, "pid" | "log" | "machine" | "sleep">): Promise<void> {
  const { machine = realMachine } = deps;
  const { start, boot }: Holder = holderOf(deps.pid, machine);
  let told = false;
  for (;;) {
    const tried = tryLockFile(file, `${deps.pid}\n${holderLines({ start, boot })}`, { machine });
    if (tried.taken) return;
    if (!told) deps.log(`optimize: waiting for the lock, held by pid ${tried.holder.pid}`);
    told = true;
    await deps.sleep(LOCK_POLL_MS);
  }
}

function releaseLock(file: string, pid: number): void {
  if (holderIn(textIfThere(file) ?? "").pid === pid) rmSync(file, { force: true });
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
  // Before the launch, so that the driver and its applier do not each run the `npm ci` the hooks name, at once.
  const blocked = deps.transport === "session" ? await deps.syncHooks() : null;
  if (blocked !== null) {
    log(`optimize: FAIL ${blocked}`);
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
  if (!existsSync(join(cwd, tipsRel))) return fail(`${tipsRel} is not on ${MAIN_BRANCH} (commit it first)`);
  // The hooks and the tests of a worktree run on its packages, and a merge that adds one leaves the main checkout's, which
  // the worktree links to, without it until the runner's reload.
  const unsynced = deps.inPlace ? null : await deps.sync(id, cwd);
  if (unsynced !== null) return fail(unsynced);

  const launch = { role: "optimization-applier", id, model: resolveAlias(deps.model ?? "deep"), effort: "medium", cwd, ...(deps.transport === "session" ? { transport: "session" as const } : {}) } as const;
  const run = await deps.agent({ ...launch, prompt: applierPrompt(tipsRel, cwd, branch, resultPath(cwd, launch)) });
  // A launch the driver session's side gave up is no fault of the tips: an exit of its own, on which the runner waits
  // for a driver and launches the applier again from its start (driver-session.md#the-driver-session).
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
  const { mainBranch } = deps.project();
  if (head !== mainBranch) return fail(`the main checkout is on ${head || "a detached HEAD"}, not ${mainBranch}`);
  // The tips' branch was checked by its applier, so only a main that moved owes a check: of both sides since the old base.
  const landing = await landBranch({ branch, cwd, name: "optimize", writesMessage: "optimization", since: ({ base, moved }) => (moved ? base : null) }, deps);
  if (landing !== null) return fail(landing);

  let code = 0;
  if ((await deps.check(ownScript("fold-run-state", relative(root, cwd)), OWN_RUN, { cwd: root })) !== 0) code = fail("npm run fold-run-state failed");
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
    `Applies a retro's optimization tips in a worktree of its own and lands them on ${MAIN_BRANCH}. Prints one line\n` +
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
      help: "how the applier is launched: a `claude -p` process, or through the runner's driver session (driver-session.md#the-driver-session)",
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
      "each prints `optimize: FAIL …`; all but the first four name the branch and the worktree, which it leaves:",
      "the project's settings (.runner/project.json) can't be used",
      "the tips file is outside the main checkout",
      "under `--transport session`, `npm ci` failed in the main checkout, whose hooks lack the package they read a command with",
      "`git worktree add` for opt/<name> refused",
      `the tips file is not on ${MAIN_BRANCH} (commit it first)`,
      "`npm ci` failed in the worktree, whose lockfile asks for other packages than are installed",
      "the applier wrote no result",
      `the main checkout is not on ${MAIN_BRANCH}`,
      `the rebase onto ${MAIN_BRANCH} conflicts`,
      `the check of what changed since the old base (\`checks.full.since\` of the project's settings) failed after the rebase onto ${MAIN_BRANCH}`,
      "a generator of the settings (`generators.afterRebase`) failed, or the commit of what it wrote was refused",
      "`git merge --ff-only opt/<name>` refused, after 3 retries while git reports another process writing",
      `${MAIN_BRANCH} moved after each of the five rebases`,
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
  const refusal = settingsRefusal(main);
  if (refusal !== null) {
    console.log(`optimize: FAIL ${refusal}`);
    process.exit(1);
  }
  const project = readProjectSettings(main);
  const io = { log: (line: string) => console.log(line), project: () => project, setup: realSetup };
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
    syncHooks: async () => (parserLoads() ? null : launchSync(io, main)),
    sync: async (id, cwd) => {
      const synced = await syncCheckout(io, `run-queue: ${id}`, cwd, setupLog(root, id));
      return synced.ok ? null : synced.reason;
    },
    agent: runAgent,
    gitRaw,
    project: () => project,
    setup: realSetup,
    check: (command, spec, run) => runCheck(command, spec, { ...run, env: childEnv(), track }),
    sleep: (ms) => new Promise((done) => setTimeout(done, ms)),
    pause,
  };
  process.exit(await optimize(args.tips, deps));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
