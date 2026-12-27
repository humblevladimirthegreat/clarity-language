/**
 * The git scenes of the launch's flow (`launch`, `fireStory` of `run-story-launch.ts`): its `git status` of the story
 * file, its push of `main` when `main` is ahead of `origin/main`, and the commit of `run/<id>` it builds and pushes,
 * each on a repo whose bare `origin` holds the stories' commit. Each scene is one test of
 * `run-story-launch-flow.test.ts`; its run gives what the test asserts, since the store is in memory and a test sees it
 * only as the run left it. `main` is put ahead of `origin/main` by an empty commit in the run.
 */
import type { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Story, StoryState } from "../backlog.ts";
import { storeFor } from "../backlog-store-for.ts";
import { seedCloud, seedState } from "../backlog-store-seed.ts";
import { mainCheckout, type MainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, must, type SceneSetup } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { EPICS_DIR, RUN_STATE_DIR, storyId } from "../plan-paths.ts";
import { stopOf } from "../run-queue-life.ts";
import { cloudOf } from "../run-story-cloud.ts";
import type { FireResult, Routine } from "../run-story-fire.ts";
import { cancel, fireStory, launch, type LaunchDeps } from "../run-story-launch.ts";
import { cloudLogPath, removeWatcherPid, watcherPid, writeWatcherPid } from "../run-story-record.ts";
import { holderOf } from "../live-process.mjs";
import { writeLock } from "../runner-lock.ts";
import { EPIC_TEXT, inEpic, launchArgs, launchGit, lone, put, RUN_BRANCH_DIR, type Known } from "./run-story-launch.ts";

/** One launch's world: its deps, and what they saw. */
export type Flow = {
  deps: LaunchDeps;
  fires: string[];
  /** The arguments of each call of the launch's `git` (its pushes'; `status` is apart). */
  gitCalls: string[][];
  /** Each such call with the folder it ran in. */
  gitIn: { cwd: string; args: string[] }[];
  /** Each commit `git commit-tree` made, in order. */
  made: string[];
  /** Each file a commit for `run/<id>` held: the commit's parent, the file's path and its text. */
  seeds: { base: string; path: string; text: string }[];
  spawns: { command: string; args: string[]; options: Record<string, unknown> }[];
  unrefs: () => number;
  lines: string[];
};

/** A launch that fired: the `cloud` part `cloud-fired` leaves with the fakes' session and clock. */
export const FIRED = { session: "session_new", url: "https://claude.ai/code/session_new", fired: "2026-12-07T10:00:00.000Z" };

/** A hold on `by`, since a day before the fakes' clock. */
export const held = (by: string[], ceiling: number | null = null) => ({ by, why: `same epic as ${by[0]}`, since: "2026-12-06T09:00:00.000Z", ceiling });

/** The launch's `launchArgs` with `--again` and a ceiling. */
export const args = (id: string, extra: { again?: boolean; ceiling?: number | null } = {}) => ({ ...launchArgs(id), again: extra.again ?? false, ceiling: extra.ceiling ?? null });

/**
 * The launch's deps on `git` (`launchGit`, which drops the throwaway worktree's folder), whose `status` is `git`
 * itself, apart from the call lists: a fire that succeeds unless `fire` says otherwise, a spawn with pid 4242, a fixed
 * clock and the routine's keys.
 */
export function flowFakes(git: GitRun, fire?: (payload: string, routine: Routine) => Promise<FireResult>): Flow {
  const fires: string[] = [];
  const gitCalls: string[][] = [];
  const gitIn: Flow["gitIn"] = [];
  const made: string[] = [];
  const seeds: Flow["seeds"] = [];
  const staged: { path: string; text: string }[] = [];
  const spawns: Flow["spawns"] = [];
  const lines: string[] = [];
  let unrefs = 0;
  const inner = launchGit(git, gitCalls);
  const run: GitRun = (cwd, ...a) => {
    gitIn.push({ cwd, args: a });
    const [cmd, ...rest] = a;
    if (cmd === "add") staged.push(...rest.slice(rest.indexOf("--") + 1).map((path) => ({ path, text: readFileSync(join(cwd, path), "utf8") })));
    const r = inner(cwd, ...a);
    if (cmd === "commit-tree" && r.ok) {
      made.push(r.out.trim());
      seeds.push(...staged.splice(0).map((file) => ({ base: rest[rest.indexOf("-p") + 1]!, ...file })));
    }
    return r;
  };
  const fakeSpawn = (command: string, a: string[], options: Record<string, unknown>) => {
    spawns.push({ command, args: a, options });
    return { pid: 4242, unref: () => void unrefs++ };
  };
  const deps: LaunchDeps = {
    fire: async (payload, routine) => {
      fires.push(payload);
      return fire ? fire(payload, routine) : { ok: true, session: "session_new", url: FIRED.url };
    },
    git: run,
    status: git,
    spawn: fakeSpawn as unknown as typeof spawn,
    now: () => new Date("2026-12-07T10:00:00Z"),
    log: (line) => void lines.push(line),
    routine: () => ({ id: "trig_1", token: "sk-secret" }),
  };
  return { deps, fires, gitCalls, gitIn, made, seeds, spawns, unrefs: () => unrefs, lines };
}

/** What `flowFakes`' world saw, without its deps. */
const seen = ({ deps: _deps, unrefs, ...w }: Flow) => ({ ...w, unrefs: unrefs() });

/** A repo holding epic `e.md`. */
const REPO = { files: { [join(EPICS_DIR, "e.md")]: EPIC_TEXT } };

/** `tmp` holds the stories' pid files, logs and the runner's lock: a pid file holds the pid of the process the scene runs in. */
const PIDS: Ignore = { path: "tmp", why: "a watcher's pid file holds the pid of the process the scene runs in" };

/** The record file of story `id` on its run branch, as git names it. */
export const recordPath = (id: string): string => `${RUN_STATE_DIR}/${id}/record.json`;

/** Puts `list` in the scene's repo, commits their files on `main` and pushes it to `origin`. */
function commitStories(s: SceneSetup, list: Story[]): void {
  put(mainCheckout(s.root), new Map(), list);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "the stories");
  s.git("push", "-q", "origin", "main");
}

/** Pushes `run/<id>` to `origin`, one commit past `main` that holds the story's record file, with no local branch. */
function originBranch(s: SceneSetup, id: string): void {
  s.git("checkout", "-q", "-b", `run/${id}`);
  s.commit({ [recordPath(id)]: "{}\n" }, `${id}: the record`);
  s.git("push", "-q", "origin", `run/${id}`);
  s.git("checkout", "-q", "main");
  s.git("branch", "-q", "-D", `run/${id}`);
}

/** A scene on stories `list`, committed and pushed, with `more` set up after. */
const scene = <T>(list: Story[], run: (c: { root: MainCheckout; git: GitRun; known: Known }) => Promise<T>, more?: (s: SceneSetup) => void) => ({
  repo: REPO,
  origin: true,
  vary: [RUN_BRANCH_DIR],
  ignore: [PIDS],
  setup: (s: SceneSetup) => {
    commitStories(s, list);
    more?.(s);
  },
  run: ({ root, git }: { root: string; git: GitRun }) => {
    const checkout = mainCheckout(root);
    const known: Known = new Map();
    put(checkout, known, list);
    return run({ root: checkout, git, known });
  },
});

/** Puts `main` one empty commit ahead of `origin/main`. */
const ahead = (git: GitRun, root: string): void => void git(root, "commit", "-q", "--allow-empty", "-m", "ahead");

/** Its pre-receive hook refuses `run/a` and `run/h`. */
const REFUSING_HOOK = '#!/bin/sh\nwhile read old new ref; do\n  case "$ref" in refs/heads/run/a|refs/heads/run/h) echo "run branches a and h are closed" >&2; exit 1;; esac\ndone\n';

const UNRANKED = [lone("unranked", { priority: null }), inEpic("loose", { priority: null })];
const HELD = [inEpic("a"), inEpic("b"), inEpic("c", { status: "running" }), lone("d")];
const WAITING = [inEpic("a"), inEpic("b")];
const NO_KEY = [inEpic("a"), inEpic("b"), inEpic("n", { after: ["ghost"] })];
const AGAIN_HELD = [lone("a"), inEpic("e"), inEpic("o")];
const PUSHES = [lone("a"), lone("h"), lone("g"), lone("e")];
const LONE_A = [lone("a")];
const REFUSED = [lone("a"), lone("h"), lone("g")];

/** The stop the last copy of `a`'s branch left. */
const USAGE_STOP: Record<string, StoryState> = { a: { stop: { reason: "the usage window", at: "2026-12-06T09:30:00.000Z" } } };
/** When the watcher last copied `a`'s branch. */
const COPIED = "2026-12-06T09:31:00.000Z";

export const SCENES = defineScenes("run-story-launch-flow", {
  /** `unranked` (lone) and `loose` (in an epic), neither with a priority, each launched. */
  unranked: scene(UNRANKED, async ({ root, git }) => {
    const out: Record<string, { code: number; fires: string[] }> = {};
    for (const id of ["unranked", "loose"]) {
      const w = flowFakes(git);
      out[id] = { code: await launch(root, args(id), w.deps), fires: w.fires };
    }
    return out;
  }),
  /**
   * `a` held beside `b` in the cloud and `c` running, with ceiling 30 (`first`, with `a`'s cloud part and watcher);
   * then, with `c` back to todo and the runner's lock holding it, `a` held again and lone `d` launched (`then`).
   */
  held: scene(HELD, async ({ root, git, known }) => {
    seedCloud(root, "b");
    const w = flowFakes(git);
    const code = await launch(root, args("a", { ceiling: 30 }), w.deps);
    const first = { code, ...seen(w), cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a") };
    put(root, known, [inEpic("c")]);
    for (const id of ["a", "b"]) seedCloud(root, id, null);
    writeLock(root, { ...holderOf(process.pid), started: null, merged: [], stories: ["c"] });
    const v = flowFakes(git);
    const a = await launch(root, args("a"), v.deps);
    const afterA = { lines: [...v.lines], fires: [...v.fires] };
    const d = await launch(root, args("d"), v.deps);
    return { first, then: { a, afterA, d, fires: v.fires } };
  }),
  /** `a` launched while `b`, held, waits for it. */
  waiting: scene(WAITING, async ({ root, git }) => {
    seedCloud(root, "b", { held: held(["a"]) });
    const w = flowFakes(git);
    return { code: await launch(root, args("a"), w.deps), fires: w.fires };
  }),
  /** `a`, held back by `b` in the cloud, launched with the routine's key missing; `n`, blocked, launched. */
  noKey: scene(NO_KEY, async ({ root, git }) => {
    seedCloud(root, "b");
    const w = flowFakes(git);
    w.deps.routine = () => "ROUTINE_TOKEN is missing from .env";
    const a = { code: await launch(root, args("a"), w.deps), ...seen(w), cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a") };
    const v = flowFakes(git);
    const n = { code: await launch(root, args("n"), v.deps), ...seen(v), cloud: cloudOf(root, "n") };
    return { a, n };
  }),
  /**
   * `--again` on `a`, held with no stop (`still`), then held with a stop (`stopped`); then `e`, held with a stop beside
   * `o` in the cloud (`holdsAgain`). Each with the story's cloud part and watcher after.
   */
  againHeld: scene(AGAIN_HELD, async ({ root, git }) => {
    const step = async (id: string) => {
      const w = flowFakes(git);
      const code = await launch(root, args(id, { again: true }), w.deps);
      return { code, lines: w.lines, fires: w.fires, cloud: cloudOf(root, id), watcher: watcherPid(root, id) };
    };
    seedCloud(root, "a", { held: held(["x"], 20) });
    const still = await step("a");
    seedCloud(root, "a", { held: held(["x"], 20), stop: "the fire failed: HTTP 500" });
    const stopped = await step("a");
    seedCloud(root, "o");
    seedCloud(root, "e", { held: held(["x"], 20), stop: "the fire failed: HTTP 500" });
    return { still, stopped, holdsAgain: await step("e") };
  }),
  /**
   * With `main` one commit ahead each time: `a` launched (`first`), held `h` fired with ceiling 20 (`released`), and
   * stopped `g`, whose `run/g` is on `origin`, launched `--again`; then `e` launched with `main` even with `origin`.
   * Each with `main`'s tip before it, and `g`'s tip on `origin`.
   */
  pushes: scene(
    PUSHES,
    async ({ root, git }) => {
      const tip = (ref: string) => git(root, "rev-parse", ref).out;
      ahead(git, root);
      const mainFirst = tip("main");
      const first = flowFakes(git);
      const firstCode = await launch(root, args("a"), first.deps);
      seedCloud(root, "h", { held: held(["x"], 20) });
      ahead(git, root);
      const mainReleased = tip("main");
      const released = flowFakes(git);
      const outcome = await fireStory(root, "h", 20, released.deps);
      const h = { cloud: cloudOf(root, "h"), watcher: watcherPid(root, "h") };
      seedCloud(root, "g", { stop: "the session was lost" });
      ahead(git, root);
      const gTip = tip("origin/run/g");
      const again = flowFakes(git);
      const againCode = await launch(root, args("g", { again: true }), again.deps);
      const even = flowFakes(git);
      const evenCode = await launch(root, args("e"), even.deps);
      return {
        codes: [firstCode, againCode, evenCode],
        outcome,
        h,
        bases: { a: mainFirst, h: mainReleased, g: gTip },
        first: seen(first),
        released: seen(released),
        again: seen(again),
        even: seen(even),
      };
    },
    (s) => originBranch(s, "g"),
  ),
  /**
   * `--again` on `a`, stopped as the last copy of `run/a` left it, the stop cleared in the store since (`first`); then,
   * the store's record in its second phase and `origin`'s `run/a` moved to a commit with no record file (`bare`),
   * `a` fired.
   */
  againTip: scene(
    LONE_A,
    async ({ root, git, known }) => {
      put(root, known, LONE_A, USAGE_STOP);
      const copied = { tip: git(root, "rev-parse", "origin/run/a").out, copied: COPIED };
      seedCloud(root, "a", copied);
      const stopBefore = stopOf(storeFor(root).story(storyId("a"))!.life)?.reason;
      seedState(root, "a", {});
      const w = flowFakes(git);
      const code = await launch(root, args("a", { again: true }), w.deps);
      const first = { code, ...seen(w), cloud: cloudOf(root, "a"), copied, stopBefore };
      seedState(root, "a", { phases: ["P1", "P2"], phase: "P2" }, "running");
      must(git(root, "push", "-q", "-f", "origin", "bare-a:refs/heads/run/a"));
      const bareTip = git(root, "rev-parse", "bare-a").out;
      const v = flowFakes(git);
      const outcome = await fireStory(root, "a", null, v.deps);
      return { first, bare: { outcome, ...seen(v), tip: bareTip } };
    },
    (s) => {
      originBranch(s, "a");
      s.git("checkout", "-q", "-b", "bare-a");
      s.git("commit", "-q", "--allow-empty", "-m", "a: no record file");
      s.git("checkout", "-q", "main");
    },
  ),
  /** `a` launched with `main` ahead of `origin/main` and behind it too: `origin` holds a commit `main` lacks. */
  mainRefused: scene(
    LONE_A,
    async ({ root, git }) => {
      const w = flowFakes(git);
      const code = await launch(root, args("a"), w.deps);
      return { code, ...seen(w), cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a") };
    },
    (s) => {
      s.git("commit", "-q", "--allow-empty", "-m", "elsewhere");
      s.git("push", "-q", "origin", "main");
      s.git("reset", "-q", "--hard", "HEAD~1");
      s.git("commit", "-q", "--allow-empty", "-m", "here");
    },
  ),
  /**
   * `origin` refuses `run/a` and `run/h` (a pre-receive hook): `a` launched (`a`); held `h` fired with ceiling 20, with
   * its cloud part before and after (`h`); `g`, stopped in the cloud, launched `--again` on a fire that fails (`g`).
   * `main` is one commit ahead before `a` and `h`.
   */
  branchRefused: scene(
    REFUSED,
    async ({ root, git }) => {
      ahead(git, root);
      const w = flowFakes(git);
      const a = { code: await launch(root, args("a"), w.deps), ...seen(w), cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a") };
      const hold = { session: null, url: null, fired: null, held: held(["x"], 20) };
      seedCloud(root, "h", hold);
      ahead(git, root);
      const h = { outcome: await fireStory(root, "h", 20, flowFakes(git).deps), before: hold, cloud: cloudOf(root, "h") };
      seedCloud(root, "g", { stop: "the session was lost" });
      const before = cloudOf(root, "g");
      const v = flowFakes(git, async () => ({ ok: false, message: "routine fire refused: HTTP 500" }));
      const g = { code: await launch(root, args("g", { again: true }), v.deps), before, cloud: cloudOf(root, "g") };
      return { a, h, g };
    },
    (s) => {
      const hook = join(s.origin!, "hooks", "pre-receive");
      mkdirSync(join(hook, ".."), { recursive: true });
      writeFileSync(hook, REFUSING_HOOK);
      chmodSync(hook, 0o755);
    },
  ),
  /** `a` launched on a fire that fails. */
  fireFails: scene(LONE_A, async ({ root, git }) => {
    const w = flowFakes(git, async () => ({ ok: false, message: "routine fire refused: HTTP 500; reason api_error" }));
    const code = await launch(root, args("a"), w.deps);
    return { code, ...seen(w), cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a") };
  }),
  /** `a` launched, cancelled while its fire was out (`cancelled`, the cancel's code). */
  cancelled: scene(LONE_A, async ({ root, git }) => {
    let cancelled: number | null = null;
    const w = flowFakes(git, async () => {
      cancelled = cancel(root, "a", { kill: () => undefined, log: () => undefined });
      return { ok: true, session: "session_new", url: FIRED.url };
    });
    const code = await launch(root, args("a"), w.deps);
    return { code, cancelled, cloud: cloudOf(root, "a") };
  }),
  /**
   * `a` launched with ceiling 40, `main` one commit ahead (its tip `main`): the steps in order (the story's cloud part
   * and watcher at the first git call and at the fire, each push), and what the launch left in the checkout.
   */
  order: scene(LONE_A, async ({ root, git }) => {
    ahead(git, root);
    const main = git(root, "rev-parse", "main").out;
    const w = flowFakes(git);
    const steps: string[] = [];
    const { git: run, fire } = w.deps;
    w.deps.git = (cwd, ...a) => {
      if (steps.length === 0) steps.push(`first git call: ${JSON.stringify(cloudOf(root, "a"))}, watcher ${watcherPid(root, "a") === process.pid ? "the launch" : "none"}`);
      if (a[0] === "push") steps.push(`push ${a[2]}`);
      return run(cwd, ...a);
    };
    w.deps.fire = (payload, routine) => {
      steps.push(`fire: ${JSON.stringify(cloudOf(root, "a"))}`);
      return fire(payload, routine);
    };
    const code = await launch(root, args("a", { ceiling: 40 }), w.deps);
    return {
      code,
      main,
      steps,
      ...seen(w),
      cloud: cloudOf(root, "a"),
      watcher: watcherPid(root, "a"),
      logOpened: existsSync(cloudLogPath(root, "a")),
      recordInCheckout: existsSync(join(root, RUN_STATE_DIR)),
    };
  }),
  /**
   * `--again` on `a` with no cloud part (`none`); then with one copied from `run/a` on `origin` and a live watcher
   * (`live`); then, the watcher gone, again (`dead`).
   */
  againCloud: scene(
    LONE_A,
    async ({ root, git }) => {
      const none = flowFakes(git);
      const noneCode = await launch(root, args("a", { again: true }), none.deps);
      const copied = { tip: git(root, "rev-parse", "origin/run/a").out, copied: "2026-12-06T10:00:00.000Z" };
      seedCloud(root, "a", { ...copied, stop: "session ended", landing: "merged" });
      writeWatcherPid(root, "a", process.pid);
      const w = flowFakes(git);
      const liveCode = await launch(root, args("a", { again: true }), w.deps);
      const live = { code: liveCode, cloud: cloudOf(root, "a"), watcher: watcherPid(root, "a"), spawns: w.spawns };
      removeWatcherPid(root, "a");
      seedCloud(root, "a");
      const v = flowFakes(git);
      const deadCode = await launch(root, args("a", { again: true }), v.deps);
      return { none: { code: noneCode, lines: none.lines, fires: none.fires }, copied, live, dead: { code: deadCode, spawns: v.spawns.length, watcher: watcherPid(root, "a") } };
    },
    (s) => originBranch(s, "a"),
  ),
});
