/**
 * The git scenes of `stories` 0 at each step boundary (`run-queue-stops.test.ts`) (`git-scene.ts`): a world on a clone
 * whose main moves past story alpha's run branch once its last phase has run, so its merge rebases and verifies. Each scene's run is the
 * test's: a first run stopped at a boundary and a plain launch that carries the story on, or a verify that fails after
 * the rebase. The settings helpers the fake world's tests share live here too.
 */
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { launchSettings, type RunnerSettings } from "../run-queue-settings.ts";
import { limitsOf, world, type World, writeWorldFiles } from "../run-queue-world.ts";

export const STOP_LIMITS = limitsOf({ ceiling: 98, stories: 0 });

/** The settings read back from the world's store. */
export function settings(w: World): RunnerSettings {
  assert.ok(w.limits, "the store holds settings");
  return w.limits;
}

/** Sets `stories` 0 in the settings, as the user's `--stop now` does mid-step. */
export function stopNow(w: World): void {
  w.limits = STOP_LIMITS;
}

/** A run with no flags: the launch writes its settings (`launchSettings`), with no cap, then the runner runs. */
export function plainLaunch(w: World): Promise<number> {
  w.limits = launchSettings(settings(w), {})!;
  assert.equal(settings(w).stories, null, "a plain launch sets the stored stories 0 to null");
  return new QueueRun(w.deps, { resume: false }).run();
}

/** The first agent launch with `role` first runs `before`, as the user setting it while that agent runs. */
export function onAgent(w: World, role: string, before: () => void): void {
  const { agent } = w.deps;
  let first = true;
  w.deps.agent = async (launch) => {
    if (launch.role === role && first) [first] = [false, before()];
    return agent(launch);
  };
}

export const roles = (w: World, role: string): number => w.agents.filter((a) => a.role === role).length;

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), the store version file at this code's version, which each merge reads, and `scripts/x.ts`. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n`, "scripts/x.ts": "x\n" } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Commits on main and pushes it. */
function pushMain(s: SceneSetup, message: string): void {
  s.git("add", "--all");
  s.git("commit", "-q", "-m", message);
  s.git("push", "-q", "origin", "main");
}

/** Story alpha in its epic, committed on main and pushed. */
function alphaOnMain(s: SceneSetup): void {
  writeWorldFiles(mainCheckout(s.root), ["alpha"]);
  pushMain(s, "story alpha");
}

const repoOf = (c: SceneContext) => ({ root: c.root, git: c.git, gitRaw: c.gitRaw });

/** A story's run so far, as a run left it: its exit code, and what the test reads of the world. */
export type Snap = { code: number; stop: string | undefined; status: string; lines: string[]; merges: string[]; phases: string[]; rebases: number; verified: number; retro: number; auditor: number };

/** Counts the git rebases onto main in story `id`'s run worktree, and the merge's verify runs there (not the gate's `--since main`), running `during` inside each, passing as `passes` says. */
function counted(w: World, id: string, during: (n: number) => void = () => {}, passes: (n: number) => boolean = () => true) {
  const wt = w.deps.worktree(id);
  let verified = 0;
  w.npmHook = (_cwd, script, args) => {
    if (script !== "verify" || args.length) return null;
    during(++verified);
    return passes(verified);
  };
  const snap = (code: number): Snap => ({
    code,
    stop: w.story(id).stop?.reason,
    status: w.story(id).status,
    lines: [...w.lines],
    merges: [...w.merges],
    phases: [...w.phases],
    rebases: w.git.filter((call) => call.cwd === wt && call.args.join(" ") === "rebase main").length,
    verified,
    retro: roles(w, "retro"),
    auditor: roles(w, "auditor"),
  });
  return { snap, verified: () => verified };
}

/**
 * Story alpha of a world on the scene's repo, its main moved past alpha's run branch once alpha's last phase has run:
 * main changes `scripts/x.ts`, so the rebase reads it as changed and a verify follows. `move()` moves main again, as
 * a commit landing during the verify does; `onRebase` runs after each rebase onto main in the run worktree.
 */
function mainMoves(c: SceneContext): { w: World; move: () => void; onRebase: (f: () => void) => void } {
  const w = world(["alpha"], { repo: repoOf(c) });
  w.usage = [10];
  let moves = 0;
  const move = (): void => {
    writeFileSync(join(c.root, "scripts/x.ts"), `x moved ${++moves}\n`);
    for (const r of [c.git(c.root, "add", "scripts/x.ts"), c.git(c.root, "commit", "-q", "-m", `main moves ${moves}`)]) if (!r.ok) throw new Error(r.out);
  };
  const { phase, git } = w.deps;
  w.deps.phase = async (cwd, story, name, launch) => {
    const run = await phase(cwd, story, name, launch);
    if (w.phases.length === 2) move();
    return run;
  };
  let hook: () => void = () => {};
  const wt = w.deps.worktree("alpha");
  w.deps.git = (cwd, ...args) => {
    const r = git(cwd, ...args);
    if (cwd === wt && args.join(" ") === "rebase main") hook();
    return r;
  };
  return { w, move, onRebase: (f) => (hook = f) };
}

/** The first run, then the plain launch after it (no `afterPhase`), each as a snap. */
async function stopThenCarry(w: World, snap: (code: number) => Snap, between: () => void = () => {}): Promise<{ w: World; first: Snap; second: Snap }> {
  const first = snap(await new QueueRun(w.deps, { resume: false }).run());
  between();
  w.afterPhase = null;
  return { w, first, second: snap(await plainLaunch(w)) };
}

/** A scene of story alpha whose main moves: `run` gets the world and its helpers. */
const movesScene = <T>(run: (m: ReturnType<typeof mainMoves>) => Promise<T>) => ({ repo: BASE, origin: true, ignore: IGNORE, setup: alphaOnMain, run: (c: SceneContext) => run(mainMoves(c)) });

/** A verify that fails after the merge's rebase until the run merger's fix, which answers `fix` and leaves the verify passing when `heals`: one run. */
const failingVerify = (fix: unknown, heals: boolean) =>
  movesScene(async ({ w }) => {
    let fixed = false;
    const { snap } = counted(w, "alpha", () => {}, () => fixed && heals);
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      const run = await agent(launch);
      if (launch.role !== "run-merger" || launch.tag !== "verify") return run;
      fixed = true;
      return { ...run, result: fix };
    };
    return { w, run: snap(await new QueueRun(w.deps, { resume: false }).run()) };
  });

export const SCENES = defineScenes("run-queue-stops", {
  /** stories 0 written during the retro. */
  retro: movesScene(async ({ w }) => {
    const { snap } = counted(w, "alpha");
    onAgent(w, "retro", () => stopNow(w));
    return stopThenCarry(w, snap);
  }),
  /** stories 0 written during the first verify, while main moves again. */
  verifyMoved: movesScene(async ({ w, move }) => {
    const { snap } = counted(w, "alpha", (n) => {
      if (n > 1) return;
      move();
      stopNow(w);
    });
    return stopThenCarry(w, snap);
  }),
  /** stories 0 written during the rebase. */
  rebase: movesScene(async ({ w, onRebase }) => {
    const { snap } = counted(w, "alpha");
    onRebase(() => stopNow(w));
    return stopThenCarry(w, snap, () => onRebase(() => {}));
  }),
  /** The verify after the rebase fails; it passes on the `--resume` run after. */
  verifyFails: movesScene(async ({ w }) => {
    let passes = false;
    const { snap } = counted(w, "alpha", () => {}, () => passes);
    const first = snap(await new QueueRun(w.deps, { resume: false }).run());
    passes = true;
    return { w, first, second: snap(await new QueueRun(w.deps, { resume: true }).run()) };
  }),
  /** The run merger's fix, which heals the verify. */
  fixHeals: failingVerify({ outcome: "fixed" }, true),
  /** The run merger's fix, after which the verify still fails. */
  fixStill: failingVerify({ outcome: "fixed" }, false),
  /** The run merger's fix stops with a note. */
  fixStops: failingVerify({ outcome: "stopped", note: "a.ts: both rules hold" }, true),
});
