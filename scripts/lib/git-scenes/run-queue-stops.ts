/**
 * The git scenes of `stories` 0 at each step boundary (`run-queue-stops.test.ts`) (`git-scene.ts`): a world on a clone
 * whose main moves past story alpha's run branch once its last phase has run, so its merge rebases and verifies, or
 * whose main holds a standing epic's refill story, whose phase commits the story it writes. Each scene's run is the
 * test's: a first run stopped at a boundary and a plain launch that carries the story on, or a verify that fails after
 * the rebase. The settings helpers the fake world's tests share live here too.
 */
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import type { Story } from "../backlog.ts";
import { refillFileFront } from "../backlog-standing.ts";
import { seedPriority } from "../backlog-store-seed.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { epicFile, EPICS_DIR, storyFile, storyId } from "../plan-paths.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { launchSettings, type RunnerSettings } from "../run-queue-settings.ts";
import { limitsOf, putStory, storyOf, world, type World, writeStoryFileOf, writeWorldFiles } from "../run-queue-world.ts";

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

/** Standing epic `opt.md` at priority 1, with a one-phase `## Refill` section. */
const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 1",
  "**Standing:** stories 5",
  "",
  "## Charter",
  "",
  "Make the tools faster.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
  "- **1, the scout and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "",
  "### Definition of Done",
  "",
  "- The stories are written.",
  "",
].join("\n");

/** The refill story of `opt.md`, written on main at priority 1. */
export const REFILL = storyId("opt-refill-2026-12-05");
const REFILL_STORY: Story = { ...refillFileFront("opt.md"), status: "todo", id: REFILL, priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" };
/** The story the refill writes, labelled `auto`. */
const ADDED: Story = storyOf("opt-a", { epic: "opt.md", priority: null, kind: "dead-code", audit: "auto" });

/** Standing epic `opt.md` and its refill story, committed on main and pushed. */
function refillOnMain(s: SceneSetup): void {
  const root = mainCheckout(s.root);
  mkdirSync(join(root, EPICS_DIR), { recursive: true });
  writeFileSync(join(root, EPICS_DIR, "opt.md"), STANDING_EPIC);
  writeStoryFileOf(root, REFILL_STORY);
  pushMain(s, "standing epic opt.md and its refill");
}

/**
 * A world on the scene's repo whose backlog holds standing epic `opt.md` at priority 1 and its refill story, as main does; the
 * refill's one phase writes story `opt-a` and commits it on the run branch, so the refill's audit runs. The auditor
 * writes a log ending in its result line and gives opt-a a priority, as a passing auditor does
 * (`.claude/agents/auditor.md`), so that once the refill's merge brings opt-a to main it is ready. The refill's merge
 * writes `stories` 0, so a run with no cap ends there, with opt-a next.
 */
function refillWorld(c: SceneContext): World {
  const w = world([], { phases: 1, repo: repoOf(c) });
  const { merged } = w.deps;
  w.deps.merged = (id) => {
    merged(id);
    stopNow(w);
  };
  mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
  seedPriority(w.root, { kind: "epic", id: epicFile("opt.md") }, 1, "user");
  putStory(w.root, REFILL_STORY);
  w.usage = [10];
  const { phase, agent } = w.deps;
  w.deps.phase = async (cwd, id, name, launch) => {
    writeStoryFileOf(cwd, ADDED);
    return phase(cwd, id, name, launch);
  };
  w.workHook = (id) => {
    const file = storyFile(w.deps.worktree(id), ADDED.id);
    return { [relative(w.deps.worktree(id), file)]: readFileSync(file, "utf8") };
  };
  w.deps.agent = async (launch) => {
    const run = await agent(launch);
    if (launch.role !== "auditor") return run;
    const log = join(w.root, "tmp", "logs", "queue", `auditor-${launch.id}.log`);
    mkdirSync(dirname(log), { recursive: true });
    writeFileSync(log, "checked opt-a\naudit: passed 1, moved to review 0\n");
    seedPriority(w.root, { kind: "story", id: ADDED.id }, 2, "auditor");
    return { ...run, log };
  };
  return w;
}

/** A scene of the refill: `run` gets its world. */
const refillScene = <T>(run: (w: World) => Promise<T>) => ({ repo: BASE, origin: true, ignore: IGNORE, setup: refillOnMain, run: (c: SceneContext) => run(refillWorld(c)) });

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
  /** stories 0 written during the refill's phase, before its audit. */
  refillPhase: refillScene(async (w) => {
    const { snap } = counted(w, REFILL);
    w.afterPhase = () => stopNow(w);
    return stopThenCarry(w, snap);
  }),
  /** stories 0 written during the refill's audit, before its retro. */
  refillAudit: refillScene(async (w) => {
    const { snap } = counted(w, REFILL);
    onAgent(w, "auditor", () => stopNow(w));
    return stopThenCarry(w, snap);
  }),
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
