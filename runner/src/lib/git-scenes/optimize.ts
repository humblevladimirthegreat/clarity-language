/**
 * The git scenes of the optimization launcher (`optimize`, `runner/src/optimize.ts`; `optimize.test.ts`) (`git-scene.ts`):
 * a main checkout whose main holds retro alpha's tips files, the launcher's worktree made by `makeWorktree` on real
 * git, and an applier that commits in it. A clean landing, a run in place, main moving under the landing, a rebase
 * conflict, a failed verify, a merge refused by a local change, and an applier that writes no result.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { TIPS_DIR, optimize, type ApplierResult, type Deps } from "../../optimize.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { makeWorktree, type AgentLaunch, type AgentRun } from "../run-queue-procs.ts";
import { fakeMachine } from "../live-process-fake.ts";
import { holderOf } from "../live-process.mjs";
import { holderLines, mergeLockPath, mergeLockPoll } from "../runner-lock.ts";
import { askedScript, LANDING_PROJECT } from "../run-queue-world.ts";

export const SESSION = "0123abcd-0000-4000-8000-000000000000";
export const RESULT: ApplierResult = {
  applied: ["OPT-004", "OPT-005"],
  reverted: ["OPT-001"],
  needsUser: 2,
  opportunities: [
    { key: "cold-build-cache", line: "900k/run docs/backlog/ideas/cold-build-cache.md", notify: true },
    { key: "slow-sweep", line: "300k/run docs/backlog/ideas/slow-sweep.md", notify: false },
    { key: "long-briefs", line: "2.4M total docs/backlog/ideas/long-briefs.md", notify: true },
  ],
};

/** The launcher's worktree for retro alpha, from the main checkout `root`. */
export const worktreeOf = (root: string): string => join(root, ".claude", "worktrees", "opt-alpha");

/** Not a git answer: the runner for a case that must reach no git, which fails the case on any call. */
const noGit: GitRun = (_cwd, ...args) => {
  throw new Error(`no git call expected, got git ${args.join(" ")}`);
};

/** A launcher run on fakes for all but git: `git` (a scene's, or none) answers git, and `makeWorktree` adds the worktree with it. */
export class Fake {
  readonly lines: string[] = [];
  readonly gitCalls: string[] = [];
  readonly npmCalls: string[] = [];
  readonly launches: AgentLaunch[] = [];
  /** Each worktree whose packages were brought in step, with the launches before it. */
  readonly syncs: { cwd: string; launched: number }[] = [];
  /** Why the worktree's `npm ci` failed, or null when it did not. */
  unsynced: string | null = null;
  /** The syncs and launches before each look at the main checkout's hooks. */
  readonly hookSyncs: number[] = [];
  /** Why the main checkout's `npm ci` failed, or null when it did not. */
  hooksUnsynced: string | null = null;
  sleeps = 0;
  readonly pauses: number[] = [];
  onPause: () => void = () => {};
  npmOk: (args: string[]) => boolean = () => true;
  /** The machine that says whether the lock's holder is alive: this launcher, and what a case adds. */
  machine = fakeMachine({ 777: { start: 700 } });
  onSleep: (n: number) => void = () => {};
  onLog: () => void = () => {};
  /** What the applier does in its worktree before it returns. */
  onAgent: (launch: AgentLaunch) => void = () => {};
  result: unknown = RESULT;
  /** Why the driver session's side gave the applier's launch up (`AgentRun.driver`), or null for a launch it ran. */
  driver: string | null = null;

  constructor(
    readonly root: string,
    readonly gitRun: GitRun = noGit,
  ) {}

  deps(): Deps {
    const git: GitRun = (cwd, ...args) => {
      this.gitCalls.push(`${cwd === this.root ? "root" : "wt"}: ${args.join(" ")}`);
      return this.gitRun(cwd, ...args);
    };
    return {
      root: this.root,
      pid: 777,
      log: (line) => {
        this.onLog();
        this.lines.push(line);
      },
      git,
      worktree: (id) => join(this.root, ".claude", "worktrees", id),
      makeWorktree: (id, branch) => {
        const made = makeWorktree(id, this.root, branch, "main", git);
        // The checkout git made, which replay does not make: the tips file the launcher looks for in it.
        if (made.ok) tipsIn(join(this.root, ".claude", "worktrees", id), "tips-from_alpha-2.md");
        return made;
      },
      syncHooks: async () => {
        this.hookSyncs.push(this.syncs.length + this.launches.length);
        return this.hooksUnsynced;
      },
      sync: async (_id, cwd) => {
        this.syncs.push({ cwd, launched: this.launches.length });
        return this.unsynced;
      },
      agent: async (launch): Promise<AgentRun> => {
        this.launches.push(launch);
        this.onAgent(launch);
        if (this.driver !== null) return { session: SESSION, exit: 1, result: null, log: "tmp/logs/applier.log", driver: this.driver };
        return { session: SESSION, exit: 0, result: this.result, log: "tmp/logs/applier.log" };
      },
      gitRaw: git,
      project: () => LANDING_PROJECT,
      setup: async () => true,
      check: async (command, _spec, run) => {
        const asked = askedScript(command, run);
        this.npmCalls.push(`${run.cwd === this.root ? "root" : "wt"}: ${asked.join(" ")}`);
        return this.npmOk(asked) ? 0 : 1;
      },
      machine: this.machine,
      sleep: async () => {
        this.sleeps++;
        this.onSleep(this.sleeps);
      },
      pause: (ms) => {
        this.pauses.push(ms);
        this.onPause();
      },
    };
  }
}

/** Writes tips files `names` under `root`. */
export function tipsIn(root: string, ...names: string[]): void {
  mkdirSync(join(root, TIPS_DIR), { recursive: true });
  for (const name of names) writeFileSync(join(root, TIPS_DIR, name), "tips\n");
}

/** Main's files: what git ignores (the runner's `tmp/`, the launcher's worktrees), retro alpha's tips files, and a page the applier may edit. */
const BASE = {
  files: {
    ".gitignore": "tmp/\n.claude/worktrees/\n",
    [`${TIPS_DIR}/tips-from_alpha.md`]: "tips\n",
    [`${TIPS_DIR}/tips-from_alpha-2.md`]: "tips\n",
    "page.md": "main's page\n",
    "scripts/lib/test-doc-reads.json": "{ }\n",
  },
};

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the launcher's lock, which holds its pid while it runs" },
  { path: "scripts/lib/test-doc-reads.json", why: "the record a landing's merge brings to main's checkout, which replay does not merge" },
  { path: ".claude", why: "the launcher's worktree, which git checks out, rebases and removes when recording and replay neither makes nor removes" },
];

/** Runs `c`'s git and throws on a failure. */
function must(c: SceneContext, cwd: string, ...args: string[]): string {
  const r = c.git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** Commits on main in the main checkout: `page.md` as `text`, or nothing. */
function commitMain(c: SceneContext, message: string, text?: string): string {
  if (text !== undefined) writeFileSync(join(c.root, "page.md"), text);
  must(c, c.root, "commit", "-q", "--all", "--allow-empty", "-m", message);
  return must(c, c.root, "rev-parse", "HEAD");
}

/** The applier's commit in its worktree: `page.md` as `text`, or nothing (so the landing leaves main's files as they were). */
function commitApplied(c: SceneContext, cwd: string, text?: string): void {
  if (text !== undefined) writeFileSync(join(cwd, "page.md"), text);
  must(c, cwd, "commit", "-q", "--all", "--allow-empty", "-m", "the applier's tips");
}

/** The launcher on retro alpha, on a fake set up by `arrange`; its exit code and the fake. */
async function launch(c: SceneContext, arrange: (fake: Fake) => void = () => {}, extra: Partial<Deps> = {}): Promise<{ code: number; fake: Fake }> {
  const fake = new Fake(c.root, c.git);
  arrange(fake);
  const code = await optimize("alpha", { ...fake.deps(), ...extra });
  return { code, fake };
}

const scene = <T>(run: (c: SceneContext) => Promise<T>, setup?: (s: SceneSetup) => void) => ({ repo: BASE, ignore: IGNORE, ...(setup ? { setup } : {}), run });

export const SCENES = defineScenes("optimize", {
  /** A clean landing: the applier commits, the rebase has nothing to move, main fast-forwards, and the worktree and branch go. */
  lands: scene((c) => launch(c, (f) => (f.onAgent = (l) => commitApplied(c, l.cwd)))),
  /**
   * The merge lock names a live pid (`process.ppid`, as a runner's merge would) when the applier returns: the landing
   * waits, with no git call, until the lock is removed 50 ms on, then lands; what git was asked while it waited.
   */
  lockHeld: scene(async (c) => {
    const poll = mergeLockPoll.ms;
    mergeLockPoll.ms = 5;
    try {
      const file = mergeLockPath(c.root);
      let fake: Fake | null = null;
      const landing = launch(c, (f) => {
        fake = f;
        f.onAgent = (l) => {
          commitApplied(c, l.cwd);
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, `${process.ppid}\nsince 2026-12-05T00:00:00.000Z\n${holderLines(holderOf(process.ppid))}`);
        };
      });
      await sleep(50);
      const waited = [...fake!.gitCalls];
      rmSync(file);
      const landed = await landing;
      return { ...landed, waited, lockLeft: existsSync(file) };
    } finally {
      mergeLockPoll.ms = poll;
    }
  }),
  /** In place, in a run worktree on `run/alpha`: only the branch is asked. */
  inPlace: scene(
    (c) => launch(c, undefined, { inPlace: true, model: "fable" }),
    (s) => void s.git("checkout", "-q", "-b", "run/alpha"),
  ),
  /**
   * Main moves while the applier runs and again during the first verify: the first fast-forward is refused, the
   * landing rebases again and verifies since each old base. Main's commits are empty, so the landing leaves its files.
   */
  mainMoves: scene(async (c) => {
    const bases = [must(c, c.root, "rev-parse", "main")];
    const landed = await launch(c, (f) => {
      f.onAgent = (l) => {
        commitApplied(c, l.cwd);
        bases.push(commitMain(c, "main moves during the applier"));
      };
      f.npmOk = (args) => {
        if (args[0] === "verify" && bases.length === 2) bases.push(commitMain(c, "main moves during the verify"));
        return true;
      };
    });
    return { ...landed, bases };
  }),
  /** The applier and main both change `page.md`: the rebase conflicts and is aborted. */
  conflict: scene((c) =>
    launch(c, (f) => {
      f.onAgent = (l) => {
        commitApplied(c, l.cwd, "the applier's page\n");
        commitMain(c, "main's own change", "main's changed page\n");
      };
    }),
  ),
  /** Main moves while the applier runs, and the verify after the rebase fails. */
  verifyFails: scene(async (c) => {
    const base = must(c, c.root, "rev-parse", "main");
    const landed = await launch(c, (f) => {
      f.onAgent = (l) => {
        commitApplied(c, l.cwd);
        commitMain(c, "main moves during the applier");
      };
      f.npmOk = (args) => args[0] !== "verify";
    });
    return { ...landed, base };
  }),
  /** The applier changes `page.md`, which the main checkout holds edited: the fast-forward is refused. */
  dirty: scene(
    (c) => launch(c, (f) => (f.onAgent = (l) => commitApplied(c, l.cwd, "the applier's page\n"))),
    (s) => s.write({ "page.md": "an edit in the main checkout\n" }),
  ),
  /** Another process holds the main checkout's index.lock at the merge, and lets it go at the first pause. */
  indexLock: scene((c) =>
    launch(c, (f) => {
      const lock = join(c.root, ".git", "index.lock");
      f.onAgent = (l) => {
        commitApplied(c, l.cwd);
        mkdirSync(dirname(lock), { recursive: true });
        writeFileSync(lock, "");
      };
      f.onPause = () => rmSync(lock, { force: true });
    }),
  ),
  /** The applier changed a test with no doc-reads record: the launcher's recording changes the record, which it commits. */
  recordsReads: scene((c) =>
    launch(c, (f) => {
      f.onAgent = (l) => commitApplied(c, l.cwd);
      f.npmOk = (args) => {
        if (args[0] === "test-doc-reads") {
          mkdirSync(join(worktreeOf(c.root), "scripts", "lib"), { recursive: true });
          writeFileSync(join(worktreeOf(c.root), "scripts", "lib", "test-doc-reads.json"), "{}\n");
        }
        return true;
      };
    }),
  ),
  /** The applier writes no result: the worktree and the branch stay. */
  noResult: scene((c) => launch(c, (f) => (f.result = null))),
  /** In place, the driver session's side gives the applier's launch up: the launcher says so in an exit of its own. */
  driverGone: scene(
    (c) => launch(c, (f) => (f.driver = "launch y was not taken within 10 min: no driver session claimed it"), { inPlace: true, transport: "session" }),
    (s) => void s.git("checkout", "-q", "-b", "run/alpha"),
  ),
});
