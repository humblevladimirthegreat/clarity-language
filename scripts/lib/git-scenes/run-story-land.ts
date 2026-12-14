/**
 * The git scenes of `run-story-land.ts` (`git-scene.ts`): the run-state folder removed from a run branch, then none
 * left to remove, then one whose removal a held index refuses; and a landing by hand of a branch that holds the run's
 * record file and log, on a clone of a bare `origin`.
 *
 * Then the landings of `w` on a clone of a bare `origin` whose `run/w` the run moves between tips a session pushed
 * (`landing`): each tip a commit off `main` holding the branch's record file and log, on `origin` as
 * `refs/tips/<name>`. The run worktree is added for real under `.claude/worktrees/w` from the tip the record copied,
 * and the merge is git's (`--no-ff` of `run/w`); a tip changes nothing outside its run-state folder, which the landing
 * removes before the merge, so the merge changes no file of `main`. A refused push is `origin`'s `pre-receive` hook.
 * The store is in memory, so each run seeds it; its records and events are read in the run.
 */
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import type { StoryState } from "../backlog.ts";
import type { Cloud, StoryRecord } from "../backlog-record.ts";
import { phaseStep } from "../backlog-schemas.ts";
import { branchFileText } from "../backlog-store-branch.ts";
import { storeFor } from "../backlog-store-for.ts";
import { seedCloud, seedSessionBuild, seedState } from "../backlog-store-seed.ts";
import { type MainCheckout, mainCheckout, runCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneContext, type SceneSetup, type Vary } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { phaseName, storyId } from "../plan-paths.ts";
import type { Life } from "../run-queue-life.ts";
import { claimOf } from "../run-story-claim.ts";
import { cloudOf, cloudViews } from "../run-story-cloud.ts";
import { sessionBuildSpentEntry } from "../run-story-cost.ts";
import { landByHand, landStory, removeRunState, type WatchDeps } from "../run-story-land.ts";
import { landingLive, landingLockPath, writeWatcherPid } from "../run-story-record.ts";
import { type Known, lone, PHASES, put, RETRO, watchFakes, type WatchWorld } from "../run-story-watch-fakes.ts";
import { watchStory } from "../run-story-watch.ts";

/** Story `w`'s run-state folder. */
export const RUN_STATE_DIR = "docs/plans/run-state/w";

/** Story `w`'s record as its session's store holds it on the branch: finishing, with the retro recorded. */
export const BRANCH_RECORD: StoryRecord = { life: { ...RETRO, status: "finishing" } as Life, priority: null, skipRetro: false, created: null, staged: {} };

/** The landing's run worktree is under a mkdtemp folder, named at random. */
const SIDE: Vary = { pattern: /run-story-land-side-[A-Za-z0-9]{6}/g, as: "run-story-land-side-XXXXXX", why: "the landing's run worktree is under a mkdtemp folder, named at random" };
/** `tmp` holds the landing lock, which holds the time it was taken. */
const TMP: Ignore = { path: "tmp", why: "the landing lock under tmp holds the time it was taken" };

const RECORD_FILE = `${RUN_STATE_DIR}/record.json`;
const LOG_FILE = `${RUN_STATE_DIR}/cloud.log`;
/** The run worktree of `w`, under the main checkout, as `worktreePath` names it. */
const WT = ".claude/worktrees/w";
/** The run worktree: git adds it and commits in it only when recording. */
const WORKTREES: Ignore = { path: ".claude/worktrees", why: "the run worktree: git adds it and commits in it only when recording" };

/** The text of `w`'s record file as a session's store writes it on the branch: `state` at `status`. */
export const onBranch = (state: StoryState, status: Life["status"] = "finishing"): string =>
  branchFileText("w", { life: { ...state, status } as Life, priority: null, skipRetro: false, created: null, staged: {} });

const P1 = phaseStep(phaseName("1"));
/** `w` running phase P2 of its plan. */
export const RUNNING: StoryState = { phases: PHASES, phase: "P2" };
/** The spent entries a session recorded on the branch: phase P1 and the retro. */
export const BRANCH_SPENT = [{ id: "runner-1", step: P1, points: 2 }, { id: "runner-2", step: "retro" as const, points: 1 }];
/** An entry the session added on the branch after a landing stopped. */
export const RUNNER_3 = { id: "runner-3", step: "retro" as const, points: 2 };
/** The usage a landing's merge records as watcher. */
export const OPTIMIZE = { step: "optimize" as const, points: 1 };
/** `w` at P2 with a skipped retro entry, which has no exit. */
export const SKIPPED: StoryState = { phase: "P2", spent: [{ step: P1, points: 2 }, { step: "retro", points: 0, usd: 0, skipped: "small: $3.10, no incident" }] };
/** The time a watcher copied the tip the record holds. */
const COPIED = "2026-12-07T11:00:00.000Z";
/** The time a landing step begun before was recorded. */
export const BEGUN_AT = "2026-12-07T11:30:00.000Z";
/** A pid no process has. */
export const DEAD_PID = 2 ** 22 + 1;

/** One tip a session pushed: its record file's text (null for none) and its log's (none when left out). */
type Tip = { record: string | null; log?: string };

/**
 * A landing scene: `w`'s story committed on `main` and pushed, and each of `tips` committed on a branch of its own off
 * `main` and pushed to `origin`'s `refs/tips/<name>`. `origin` has no `run/w` until the run moves it.
 */
function landing<T>(tips: Record<string, Tip>, run: (c: SceneContext) => Promise<T>, more: (s: SceneSetup) => void = () => {}) {
  return {
    repo: { files: { "a.txt": "1\n" } },
    origin: true,
    ignore: [TMP, WORKTREES],
    setup: (s: SceneSetup) => {
      put(mainCheckout(s.root), new Map(), [lone("w")]);
      s.git("add", "--all");
      s.git("commit", "-q", "-m", "story w");
      s.git("push", "-q", "origin", "main");
      for (const [name, t] of Object.entries(tips)) {
        s.git("checkout", "-q", "-b", `tip-${name}`, "main");
        s.write({ ...(t.record === null ? {} : { [RECORD_FILE]: t.record }), ...(t.log === undefined ? {} : { [LOG_FILE]: t.log }) });
        s.git("add", "--all");
        s.git("commit", "-q", "--allow-empty", "-m", `tip ${name}`);
        s.git("push", "-q", "origin", `HEAD:refs/tips/${name}`);
        s.git("checkout", "-q", "main");
      }
      more(s);
    },
    run,
  };
}

/** What a landing scene's run works on: the main checkout, its story list, and each tip's commit. */
type Land = { c: SceneContext; root: MainCheckout; known: Known; tips: Record<string, string> };

/** Story `w`, launched and fired: in the cloud, with no tip of its branch copied yet; and each tip's commit, read from `origin`. */
function begin(c: SceneContext, names: string[]): Land {
  const root = mainCheckout(c.root);
  const known: Known = new Map();
  put(root, known, [lone("w")]);
  seedCloud(root, "w");
  return { c, root, known, tips: Object.fromEntries(names.map((n) => [n, c.git(c.origin!, "rev-parse", `refs/tips/${n}`).out])) };
}

/** `w` in the cloud with its record as a watcher's copy of tip `aaa` left it: `state` at `status`. */
function copied(l: Land, state: StoryState = RETRO, status: Life["status"] = "finishing", cloud: Partial<Cloud> = {}): void {
  seedCloud(l.root, "w", { tip: l.tips["aaa"], copied: COPIED, ...cloud });
  seedState(l.root, "w", state, status);
}

/** Moves `origin`'s `run/w` to tip `name`, as a session's push does; null deletes it. */
function moveRun(l: Land, name: string | null): void {
  if (name === null) must(l.c.git(l.c.origin!, "update-ref", "-d", "refs/heads/run/w"));
  else must(l.c.git(l.c.origin!, "update-ref", "refs/heads/run/w", `refs/tips/${name}`));
}

/** Makes `origin` refuse every push, with a `pre-receive` hook that exits 1, or (`refuse` false) take them again. */
function refusePushes(l: Land, refuse: boolean): void {
  const hook = join(l.c.origin!, "hooks", "pre-receive");
  if (!refuse) return rmSync(hook, { force: true });
  mkdirSync(dirname(hook), { recursive: true });
  writeFileSync(hook, "#!/bin/sh\necho 'origin takes no pushes now' >&2\nexit 1\n", { mode: 0o755 });
}

/** Git's merge of `run/w` into `main`, as the runner's merge ends; it changes no file of `main`. */
function mergeRun(l: Land): string | null {
  const merged = l.c.git(l.root, "merge", "-q", "--no-ff", "--no-edit", "-m", "w: merge run/w", "run/w");
  return merged.ok ? null : merged.out;
}

/** A replay adds no worktree, and the snapshot leaves it out: its folder and `.git` file are made as git made them. */
function madeWorktree(l: Land): void {
  const wt = join(l.root, WT);
  mkdirSync(wt, { recursive: true });
  if (!existsSync(join(wt, ".git"))) writeFileSync(join(wt, ".git"), `gitdir: ${join(l.root, ".git", "worktrees", "w")}\n`);
}

type FakeOptions = Omit<Parameters<typeof watchFakes>[0], "tips" | "branches" | "real">;

/**
 * `watchFakes` on the scene's git, with the run worktree added for real from the tip the landing starts from (kept
 * when its folder is there, as `makeWorktree` does) and git's merge after the fake's, unless `mergeFn` stops it.
 */
function world(l: Land, o: FakeOptions = {}): WatchWorld {
  const w = watchFakes({ ...o, tips: [], branches: {}, real: { git: l.c.git, gitRaw: l.c.gitRaw } });
  const { makeWorktree, merge } = w.deps;
  const wt = join(l.root, WT);
  w.deps.makeWorktree = (id, start) => {
    must(makeWorktree(id, start));
    if (existsSync(wt)) return { ok: true, out: `exists: ${wt}` };
    const added = l.c.git(l.root, "worktree", "add", "-q", "--no-track", "-b", `run/${id}`, wt, start);
    madeWorktree(l);
    return added;
  };
  w.deps.worktree = () => runCheckout(wt);
  w.deps.merge = async (run, writer) => (await merge(run, writer)) ?? mergeRun(l);
  return w;
}

/** The store's events from the `from`-th on: who sent each, its kind, and the step of a landing's or a begun one's. */
function events(root: MainCheckout, from = 0): (string | null)[][] {
  return storeFor(root)
    .events()
    .slice(from)
    .map((e) => [e.by, e.command.kind, e.command.kind === "cloud-landing" || e.command.kind === "cloud-landing-begun" ? e.command.step : null]);
}
const count = (root: MainCheckout): number => storeFor(root).events().length;
const statusOf = (root: MainCheckout) => storeFor(root).story(storyId("w"))!.life.status;
const spentOf = (root: MainCheckout) => storeFor(root).story(storyId("w"))!.life.spent;

/** `w`'s landing as the watcher lands it, at the tips `order` names in turn: the first at the first poll, the next after each pause. */
function watched(tips: Record<string, Tip>) {
  return landing(tips, async (c) => {
    const order = Object.keys(tips);
    const l = begin(c, order);
    // seen.step at each pause and at the merge.
    const steps: (string | null | undefined)[] = [];
    const record = () => void steps.push(cloudViews(l.root).find((v) => v.id === "w")?.seen?.step);
    moveRun(l, order[0]!);
    const onPause = (n: number): void => {
      record();
      moveRun(l, order[Math.min(n, order.length - 1)]!);
    };
    const w = world(l, { ends: 5, onPause, mergeFn: async () => record() });
    const code = await watchStory(l.root, "w", w.deps);
    return { code, steps, w, tips: l.tips, cloud: cloudOf(l.root, "w") };
  });
}

/** Story `w` claimed by a session build, running its one phase, in no cloud; its run worktree on `run/w`, one empty commit past `main`. */
function claimed<T>(run: (l: Land) => Promise<T>, more: (s: SceneSetup) => void = () => {}) {
  return landing(
    {},
    async (c) => {
      const l = begin(c, []);
      seedCloud(l.root, "w", null);
      seedState(l.root, "w", { phases: [phaseName("1")], phase: "1" }, "running");
      seedSessionBuild(l.root, "w");
      madeWorktree(l);
      return run(l);
    },
    (s) => {
      s.git("worktree", "add", "-q", "-b", "run/w", WT, "main");
      s.git("-C", join(s.root, WT), "commit", "-q", "--allow-empty", "-m", "the build");
      more(s);
    },
  );
}

/** `watchFakes` for a claimed story, with its session deps and what they did. */
export type Claim = WatchWorld & { costs: number; packs: string[]; backups: number; writers: string[] };
/** The retro pack's path, relative to a checkout. */
export const PACK = join("tmp", "state", "full-runs", "w-retro-pack.md");

/**
 * `world` for a claimed story: its merge does as the runner's would (`done`, sent as `session`, and the retro pack
 * folded to `main` when the worktree has one), `cost` sends the build's `session-spent` entry, `retroPack` writes the
 * pack in the run worktree, and `backup` counts its calls.
 */
function claimWorld(l: Land, o: FakeOptions = {}): Claim {
  const writePack = (file: string): void => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "# pack\n");
  };
  const wt = join(l.root, WT);
  const w = world(l, {
    ...o,
    mergeFn: async (run) => {
      await o.mergeFn?.(run);
      if (existsSync(join(wt, PACK))) writePack(join(l.root, PACK));
      const sent = storeFor(l.root).apply({ kind: "done", id: "w" }, "session");
      if (!sent.ok) throw new Error(sent.refusal);
    },
  });
  const claim: Claim = { ...w, costs: 0, packs: [], backups: 0, writers: [] };
  const merge = w.deps.merge;
  w.deps.merge = (run, writer) => {
    claim.writers.push(writer);
    return merge(run, writer);
  };
  w.deps.session = {
    cost: (at, id) => {
      claim.costs++;
      const spent = sessionBuildSpentEntry(storeFor(at).story(storyId(id))!.life.spent ?? [], { reading: null }, null, 2);
      const sent = storeFor(at).apply({ kind: "session-spent", id, spent }, "session");
      if (!sent.ok) throw new Error(sent.refusal);
    },
    skipRetro: () => false,
    retroPack: async (_id, cwd) => {
      claim.packs.push("w");
      writePack(join(cwd, PACK));
      return PACK;
    },
    backup: () => {
      claim.backups++;
      return null;
    },
  };
  return claim;
}

/** The store's events from the `from`-th on, as `by kind step`. */
function sessionEvents(root: MainCheckout, from = 0): string[] {
  return storeFor(root)
    .events()
    .slice(from)
    .map((e) => `${e.by} ${e.command.kind}${"step" in e.command ? ` ${e.command.step}` : ""}`);
}

export const SCENES = defineScenes("run-story-land", {
  /**
   * `run/w`'s worktree `wt`, whose branch tracks `w`'s record file and log: the folder removed and committed, then
   * nothing to remove; then a record file committed again while another process holds the worktree's index (a real
   * `index.lock` in its git folder).
   */
  removeRunState: {
    repo: { files: { "a.txt": "a\n", [`${RUN_STATE_DIR}/record.json`]: "{}\n", [`${RUN_STATE_DIR}/cloud.log`]: "10:01 phase P1 started\n" } },
    setup: ({ git }) => git("worktree", "add", "-q", "-b", "run/w", "wt", "main"),
    run: (c) => {
      const wt = runCheckout(join(c.root, "wt"));
      const gitDir = join(c.root, ".git/worktrees/wt");
      const calls: string[] = [];
      // A replay runs no `git rm`: the folder goes as git would have taken it.
      const git: GitRun = (cwd, ...args) => {
        calls.push(args.join(" "));
        const r = c.git(cwd, ...args);
        if (args[0] === "rm" && r.ok) rmSync(join(wt, RUN_STATE_DIR), { recursive: true, force: true });
        return r;
      };
      const read = (...args: string[]) => c.git(wt, ...args).out;
      const tracked = { result: removeRunState(wt, "w", git), calls: calls.splice(0), committed: read("show", "--name-status", "--format=%s", "HEAD"), left: read("ls-files", "--", RUN_STATE_DIR) };
      const none = { result: removeRunState(wt, "w", git), calls: calls.splice(0) };
      mkdirSync(join(wt, RUN_STATE_DIR), { recursive: true });
      writeFileSync(join(wt, RUN_STATE_DIR, "record.json"), "{}\n");
      read("add", "--", RUN_STATE_DIR);
      read("commit", "-q", "-m", "the record again");
      // A replay's `.git` is an empty folder: the worktree's git folder is made for the lock.
      mkdirSync(gitDir, { recursive: true });
      writeFileSync(join(gitDir, "index.lock"), "");
      const busy = removeRunState(wt, "w", git);
      rmSync(join(gitDir, "index.lock"), { force: true });
      return { tracked, none, busy };
    },
  },
  /**
   * `--land` of `w`, in the cloud with no tip copied: `origin`'s `run/w` is `main` with `a.txt` changed and the run's
   * record file (finishing, `BRANCH_RECORD`) and log, and `main` has moved since with `b.txt` changed. The run
   * worktree is added for real in a mkdtemp folder and the merge is git's (`--no-ff` of `run/w`); gives the landing's
   * code, lines and merged runs, and `main` and `origin` read back after it.
   */
  lands: {
    repo: { files: { "a.txt": "1\n", "b.txt": "1\n" } },
    origin: true,
    vary: [SIDE],
    ignore: [TMP],
    setup: (s) => {
      put(mainCheckout(s.root), new Map(), [lone("w")]);
      s.git("add", "--all");
      s.git("commit", "-q", "-m", "story w");
      s.git("push", "-q", "origin", "main");
      s.commit({ "a.txt": "2\n", [`${RUN_STATE_DIR}/record.json`]: branchFileText("w", BRANCH_RECORD), [`${RUN_STATE_DIR}/cloud.log`]: "10:01 phase P1 started\n" }, "the session's work, its record and its log");
      s.git("push", "-q", "origin", "main:run/w");
      s.git("reset", "-q", "--hard", "origin/main");
      s.commit({ "b.txt": "2\n" }, "main moves");
    },
    run: async (c) => {
      const root = mainCheckout(c.root);
      put(root, new Map(), [lone("w")]);
      seedCloud(root, "w");
      const side = mkdtempSync(join(tmpdir(), "run-story-land-side-"));
      const wt = join(side, "wt");
      try {
        const w = watchFakes({ tips: [], branches: {}, real: { git: c.git, gitRaw: c.gitRaw } });
        const deps: WatchDeps = {
          ...w.deps,
          makeWorktree: (id, start) => c.git(root, "worktree", "add", "-q", "-b", `run/${id}`, wt, start),
          worktree: () => runCheckout(wt),
          merge: async (story) => {
            w.merged.push(story);
            const merged = c.git(root, "merge", "-q", "--no-ff", "--no-edit", "-m", "w: merge run/w", "run/w");
            // A replay merges nothing: `a.txt` goes as git's merge left it.
            writeFileSync(join(root, "a.txt"), "2\n");
            return merged.ok ? null : merged.out;
          },
        };
        const code = await landByHand(root, "w", deps);
        const read = (cwd: string, ...args: string[]) => c.git(cwd, ...args).out;
        return {
          code,
          lines: w.lines,
          merged: w.merged.map((r) => [r.life.status, r.life.spent]),
          mainFiles: read(root, "ls-tree", "-r", "--name-only", "main").split("\n"),
          shown: [read(root, "show", "main:a.txt"), read(root, "show", "main:b.txt")],
          main: read(root, "rev-parse", "main"),
          originMain: read(c.origin!, "rev-parse", "main"),
          originRun: c.git(c.origin!, "rev-parse", "--verify", "--quiet", "refs/heads/run/w").ok,
          cloud: cloudOf(root, "w"),
        };
      } finally {
        rmSync(side, { recursive: true, force: true });
      }
    },
  },
  /** The watcher's landing: tip `aaa` running, `ccc` finishing with the retro unrecorded, then `bbb` with it recorded. */
  watches: watched({ aaa: { record: onBranch(RUNNING, "running") }, ccc: { record: onBranch({ phase: "P2", spent: [{ step: P1, points: 2 }] }) }, bbb: { record: onBranch(RETRO) } }),
  /** The watcher's landing: tip `aaa` running, then `bbb` finishing with a skipped retro. */
  watchesSkipped: watched({ aaa: { record: onBranch(RUNNING, "running") }, bbb: { record: onBranch(SKIPPED) } }),
  /** `landStory` of the run the record copied at `aaa`, with `origin`'s `run/w` at `bbb`, pushed after the copy. */
  landsCopied: landing({ aaa: { record: onBranch(RETRO) }, bbb: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa", "bbb"]);
    copied(l);
    moveRun(l, "bbb");
    const w = world(l);
    const before = count(l.root);
    const code = await landStory(l.root, "w", w.deps);
    return { code, w, tips: l.tips, events: events(l.root, before), cloud: cloudOf(l.root, "w") };
  }),
  /** `--land` of `w` copied at `aaa` (log `one`, `two`) running, with `origin`'s `run/w` at `bbb` (log `two`, `three`) finishing. */
  logs: landing({ aaa: { record: onBranch(RUNNING, "running"), log: "one\ntwo\n" }, bbb: { record: onBranch({ phase: "P2", spent: BRANCH_SPENT }), log: "two\nthree\n" } }, async (c) => {
    const l = begin(c, ["aaa", "bbb"]);
    copied(l, RUNNING, "running");
    moveRun(l, "bbb");
    const w = world(l);
    return { code: await landByHand(l.root, "w", w.deps), w };
  }),
  /** `landStory` of `w` copied at `aaa`, whose merge stops. */
  mergeStops: landing({ aaa: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa"]);
    copied(l);
    moveRun(l, "aaa");
    const w = world(l, { mergeFn: async () => "the full verify failed after the rebase onto main" });
    const before = count(l.root);
    const code = await landStory(l.root, "w", w.deps);
    return { code, w, events: events(l.root, before), cloud: cloudOf(l.root, "w") };
  }),
  /**
   * `w` copied at `aaa`, under a landing lock of a dead pid: a landing whose push of `main` `origin`'s hook refuses,
   * then one with the hook gone; then, with the store saying `done` and nothing begun, a `--land` with `origin`'s `run/w`
   * at `bbb`; then a landing recorded as pushed before.
   */
  pushRefused: landing({ aaa: { record: onBranch(RETRO) }, bbb: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa", "bbb"]);
    const lock = landingLockPath(l.root, "w");
    copied(l);
    moveRun(l, "aaa");
    mkdirSync(dirname(lock), { recursive: true });
    writeFileSync(lock, `${DEAD_PID}\nsince 2026-12-07T08:00:00.000Z\n`);
    refusePushes(l, true);
    const first = world(l, { pid: process.pid });
    let before = count(l.root);
    const refused = { code: await landStory(l.root, "w", first.deps), w: first, events: events(l.root, before), cloud: cloudOf(l.root, "w"), locked: existsSync(lock) };
    refusePushes(l, false);
    const retry = world(l);
    before = count(l.root);
    const again = { code: await landStory(l.root, "w", retry.deps), w: retry, events: events(l.root, before), cloud: cloudOf(l.root, "w") };
    put(l.root, l.known, [lone("w", { status: "done" })]);
    seedCloud(l.root, "w", { tip: l.tips["aaa"], copied: COPIED });
    moveRun(l, "bbb");
    const d = world(l);
    const died = { code: await landByHand(l.root, "w", d.deps), w: d, status: statusOf(l.root), cloud: cloudOf(l.root, "w") };
    seedCloud(l.root, "w", { tip: l.tips["aaa"], landing: "pushed" });
    moveRun(l, "aaa");
    const p = world(l);
    const pushed = { code: await landStory(l.root, "w", p.deps), w: p, cloud: cloudOf(l.root, "w") };
    return { refused, again, died, pushed };
  }),
  /** `--land` of `w` copied at `aaa`, `origin`'s `run/w` there, while the pid file names this live process, then a dead one. */
  liveWatcher: landing({ aaa: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa"]);
    copied(l);
    moveRun(l, "aaa");
    writeWatcherPid(l.root, "w", process.pid);
    const live = world(l);
    const refused = { code: await landByHand(l.root, "w", live.deps), w: live, stop: cloudOf(l.root, "w")?.stop };
    writeWatcherPid(l.root, "w", DEAD_PID);
    const dead = world(l);
    const before = count(l.root);
    const landed = { code: await landByHand(l.root, "w", dead.deps), w: dead, events: events(l.root, before), cloud: cloudOf(l.root, "w") };
    return { refused, landed };
  }),
  /**
   * `--land` of `w` copied at `aaa` running: with `origin`'s `run/w` at `bbb` (finishing); at `ccc`, whose record file is
   * no branch file; at `ddd`, which holds none; and at `bbb` again with `origin`'s URL a folder that is not there.
   */
  copiesFirst: landing(
    { aaa: { record: onBranch(RUNNING, "running") }, bbb: { record: onBranch({ phase: "P2", spent: BRANCH_SPENT }) }, ccc: { record: "{}" }, ddd: { record: null } },
    async (c) => {
      const l = begin(c, ["aaa", "bbb", "ccc", "ddd"]);
      copied(l, RUNNING, "running");
      moveRun(l, "bbb");
      const w = world(l);
      const before = count(l.root);
      const copy = { code: await landByHand(l.root, "w", w.deps), w, events: events(l.root, before) };
      const bad = async (name: string) => {
        copied(l, RUNNING, "running");
        moveRun(l, name);
        const b = world(l);
        return { code: await landByHand(l.root, "w", b.deps), w: b, stop: cloudOf(l.root, "w")?.stop, status: statusOf(l.root), tip: cloudOf(l.root, "w")?.tip };
      };
      const ccc = await bad("ccc");
      const ddd = await bad("ddd");
      copied(l, RUNNING, "running");
      moveRun(l, "bbb");
      must(c.git(l.root, "remote", "set-url", "origin", join(l.root, "gone")));
      const o = world(l);
      const off = { code: await landByHand(l.root, "w", o.deps), w: o, stop: cloudOf(l.root, "w")?.stop };
      return { copy, ccc, ddd, off, tips: l.tips };
    },
  ),
  /**
   * `landStory` of `w` copied at `aaa`, whose merge records usage as watcher and stops; then `--land` with `origin`'s
   * `run/w` at `bbb`, whose record holds an entry of the session's own.
   */
  keepsSpent: landing({ aaa: { record: onBranch({ phase: "P2", spent: BRANCH_SPENT }) }, bbb: { record: onBranch({ phase: "P2", spent: [...BRANCH_SPENT, RUNNER_3] }) } }, async (c) => {
    const l = begin(c, ["aaa", "bbb"]);
    copied(l, { phase: "P2", spent: BRANCH_SPENT });
    moveRun(l, "aaa");
    const mergeFn = async () => {
      const sent = storeFor(l.root).apply({ kind: "spend-recorded", id: "w", spent: OPTIMIZE }, "watcher");
      if (!sent.ok) throw new Error(sent.refusal);
      return "the full verify failed after the rebase onto main";
    };
    const first = world(l, { mergeFn });
    const stopped = { code: await landStory(l.root, "w", first.deps), spent: spentOf(l.root) };
    moveRun(l, "bbb");
    const again = world(l);
    const landed = { code: await landByHand(l.root, "w", again.deps), merged: again.merged.map((r) => r.life.spent), spent: spentOf(l.root) };
    return { stopped, landed };
  }),
  /** `--land` of `w` copied at `aaa`, whose merge runs the watcher, which meets the landing lock. */
  racing: landing({ aaa: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa"]);
    copied(l);
    moveRun(l, "aaa");
    const watcher = world(l, { mergeFn: async () => "the rebase onto main needs the user", ends: 5, pid: 2 ** 22 + 3 });
    let watchedCode = null as number | null;
    const hand = world(l, { pid: process.pid, mergeFn: async () => void (watchedCode = await watchStory(l.root, "w", watcher.deps)) });
    const code = await landByHand(l.root, "w", hand.deps);
    return { code, watched: watchedCode, hand, watcher, cloud: cloudOf(l.root, "w"), live: landingLive(l.root, "w") };
  }),
  /** `landStory` of `w` copied at `aaa`, killed after git's merge; then a landing run again. */
  resumes: landing({ aaa: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa"]);
    copied(l);
    moveRun(l, "aaa");
    const main = c.git(l.root, "rev-parse", "main").out;
    const first = world(l, {
      mergeFn: async () => {
        mergeRun(l);
        throw new Error("the landing was killed");
      },
    });
    const killed = { code: await landStory(l.root, "w", first.deps), w: first, cloud: cloudOf(l.root, "w") };
    const retry = world(l);
    const before = count(l.root);
    const again = { code: await landStory(l.root, "w", retry.deps), w: retry, events: events(l.root, before), cloud: cloudOf(l.root, "w") };
    return { main, tips: l.tips, killed, again };
  }),
  /** `landStory` of `w` merged, with the push of `main` begun and `origin` holding it; then with the branch's delete begun and done. */
  confirms: landing({ aaa: { record: onBranch(RETRO) } }, async (c) => {
    const l = begin(c, ["aaa"]);
    moveRun(l, "aaa");
    const main = c.git(l.root, "rev-parse", "main").out;
    copied(l, RETRO, "finishing", { landing: "merged", landingBegun: { step: "pushed", main, tip: l.tips["aaa"]!, at: BEGUN_AT } });
    const p = world(l);
    const pushed = { code: await landStory(l.root, "w", p.deps), w: p };
    copied(l, RETRO, "finishing", { landing: "pushed", landingBegun: { step: "branch-deleted", main, tip: l.tips["aaa"]!, at: BEGUN_AT } });
    const d = world(l);
    const deleted = { code: await landStory(l.root, "w", d.deps), w: d, cloud: cloudOf(l.root, "w") };
    return { pushed, deleted };
  }),
  /** `--land` of the claimed `w`, `origin` with no `run/w`. */
  claim: claimed(async (l) => {
    const w = claimWorld(l);
    const before = count(l.root);
    const code = await landByHand(l.root, "w", w.deps);
    return { code, w, events: sessionEvents(l.root, before), status: statusOf(l.root), claim: claimOf(l.root, "w") };
  }),
  /** `--land --no-push` of the claimed `w`, its `run/w` pushed to `origin`, which keeps it. */
  claimNoPush: claimed(
    async (l) => {
      const w = claimWorld(l);
      w.deps.push = false;
      const before = count(l.root);
      const code = await landByHand(l.root, "w", w.deps);
      return { code, w, events: sessionEvents(l.root, before), claim: claimOf(l.root, "w") };
    },
    (s) => s.git("push", "-q", "origin", "run/w"),
  ),
  /** `--land` of the claimed `w`, its `run/w` pushed to `origin`. */
  claimOnOrigin: claimed(
    async (l) => {
      const w = claimWorld(l);
      return { code: await landByHand(l.root, "w", w.deps), w };
    },
    (s) => s.git("push", "-q", "origin", "run/w"),
  ),
  /** `--land` of the claimed `w` whose push of `main` `origin`'s hook refuses; then again with the hook gone. */
  claimPushRefused: claimed(async (l) => {
    refusePushes(l, true);
    const first = claimWorld(l);
    const refused = { code: await landByHand(l.root, "w", first.deps), claim: claimOf(l.root, "w"), status: statusOf(l.root) };
    refusePushes(l, false);
    const again = claimWorld(l);
    return { refused, again: { code: await landByHand(l.root, "w", again.deps), w: again, claim: claimOf(l.root, "w") } };
  }),
  /** `--land` of the claimed `w` whose merge throws; then again. */
  claimMergeFails: claimed(async (l) => {
    const first = claimWorld(l, {
      mergeFn: async () => {
        throw new Error("the verify failed");
      },
    });
    const failed = { code: await landByHand(l.root, "w", first.deps), claim: claimOf(l.root, "w"), status: statusOf(l.root), costs: first.costs };
    const again = claimWorld(l);
    return { failed, again: { code: await landByHand(l.root, "w", again.deps), w: again, spent: spentOf(l.root), claim: claimOf(l.root, "w") } };
  }),
  /** `--land` of the claimed `w` whose build stopped once and recorded its entry: two session-build entries. */
  claimRetro: claimed(async (l) => {
    claimWorld(l).deps.session!.cost(l.root, "w");
    const w = claimWorld(l);
    return { code: await landByHand(l.root, "w", w.deps), w };
  }),
});
