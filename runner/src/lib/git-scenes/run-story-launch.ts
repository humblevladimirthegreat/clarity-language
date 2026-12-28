/**
 * The git scenes of `run-story-launch.ts` (`git-scene.ts`): the launch's `git status` of a story file, its pushes to a
 * bare `origin` and its read of a local `run/<id>`. Each repo holds epic `e.md` and the stories' files; the store is in
 * memory (`put` seeds it), so each run puts the stories again. The stories' fixtures live here, so the scene's hash
 * covers them.
 */
import type { spawn } from "node:child_process";
import { rmSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { storyFileText, type StoryFile } from "../backlog-files.ts";
import { seedCloud, seedRoot } from "../backlog-store-seed.ts";
import { loadBacklog, type Story, type StoryState } from "../backlog.ts";
import { type Checkout, mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneSetup, type Vary } from "../git-scene.ts";
import type { GitRun } from "../git-run.ts";
import { storyId, STORIES_DIR, DONE_STORIES_DIR, EPICS_DIR } from "../plan-paths.ts";
import { cloudOf } from "../run-story-cloud.ts";
import type { FireResult } from "../run-story-fire.ts";
import { launch, launchBlock, type LaunchDeps } from "../run-story-launch.ts";
import { watcherPid, writeWatcherPid } from "../run-story-record.ts";

type StorySpec = Partial<Omit<Story, "id" | "body">> & { body?: string };

/** A lone story, ready and cloud-safe by default (todo, priority 1, `cloud: true`, a design authority line). */
export function lone(id: string, spec: StorySpec = {}): Story {
  const { body, ...front } = spec;
  return { status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, cloud: true, ...front, id: storyId(id), body: body ?? "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n" };
}

export const inEpic = (id: string, spec: StorySpec = {}): Story => lone(id, { epic: "e.md", body: "The part.\n\n## Definition of Done\n\n- The part is done.\n", ...spec });

/** The stories a test put under its root so far, each with the state its record was seeded with. */
export type Known = Map<string, { story: Story; state: StoryState }>;

/**
 * Puts `list` among the stories of `root` that a test put before (`known`): each one's file, with no state in it, in
 * the folder its status belongs in, and the store of `root` seeded with a record per story so far, in its state of
 * `states`, else a plan of one phase for a story planned or running, and with each ready epic's file at priority 1.
 */
export function put(root: Checkout, known: Known, list: Story[], states: Record<string, StoryState> = {}): void {
  for (const story of list) {
    const state = states[story.id] ?? (story.status === "planned" || story.status === "running" ? { phases: ["1"], phase: "1" } : {});
    known.set(story.id, { story, state });
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR]) rmSync(join(root, dir, `${story.id}.md`), { force: true });
    const done = story.status === "done";
    const dir = join(root, done ? DONE_STORIES_DIR : STORIES_DIR);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${story.id}.md`), storyFileText({ ...story, done } as unknown as StoryFile));
  }
  const all = [...known.values()];
  const epics = Object.fromEntries(readdirSync(join(root, EPICS_DIR)).map((name) => [name, 1]));
  seedRoot(root, all.map((k) => k.story), Object.fromEntries(all.map((k) => [k.story.id, k.state])), epics);
}

/** The ready epic `e.md`'s file, with no priority in it: the store holds that. */
export const EPIC_TEXT = "# e.md\n\n**Status:** READY\n\n## Problem\n";

/** A repo holding epic `e.md`. */
const REPO = { files: { [join(EPICS_DIR, "e.md")]: EPIC_TEXT } };

/** Each run branch's commit is built in a throwaway worktree (`run-story-branch.ts`), a mkdtemp folder named at random. */
export const RUN_BRANCH_DIR: Vary = { pattern: /run-branch-([a-z0-9-]+)-[A-Za-z0-9]{6}/g, as: "run-branch-$1-XXXXXX", why: "the throwaway worktree of a run branch's commit is a mkdtemp folder, named at random" };

/** `tmp` holds the stories' pid files and logs: a pid file holds the pid of the process the scene runs in. */
const PIDS: Ignore = { path: "tmp", why: "a watcher's pid file holds the pid of the process the scene runs in" };

/**
 * `git`, each call's arguments kept in `calls`, that also deletes the throwaway worktree's folder after `worktree
 * remove`, as git does, so a replay, where git removes nothing, leaves no folder behind.
 */
export function launchGit(git: GitRun, calls: string[][] = []): GitRun {
  return (cwd, ...args) => {
    calls.push(args);
    const r = git(cwd, ...args);
    if (args[0] === "worktree" && args[1] === "remove") rmSync(args.at(-1)!, { recursive: true, force: true });
    return r;
  };
}

/** One launch's deps and what they saw: git's calls, the fires, the spawns and the lines logged. */
type World = { deps: LaunchDeps; calls: string[][]; fires: string[]; spawns: string[][]; lines: string[] };

/**
 * The launch's deps on the scene's `git` (`launchGit`), for its pushes and its story file's `git status`: a fire that
 * succeeds, a spawn with pid 4242, a fixed clock and the routine's keys.
 */
function fakes(git: GitRun): World {
  const calls: string[][] = [];
  const fires: string[] = [];
  const spawns: string[][] = [];
  const lines: string[] = [];
  const run = launchGit(git, calls);
  const fakeSpawn = (_command: string, args: string[]) => {
    spawns.push(args);
    return { pid: 4242, unref: () => undefined, on: () => undefined };
  };
  const fire = async (payload: string): Promise<FireResult> => {
    fires.push(payload);
    return { ok: true, session: "session_new", url: "https://claude.ai/code/session_new" };
  };
  const deps: LaunchDeps = {
    fire,
    git: run,
    status: run,
    spawn: fakeSpawn as unknown as typeof spawn,
    now: () => new Date("2026-12-07T10:00:00Z"),
    log: (line) => void lines.push(line),
    routine: () => ({ id: "trig_1", token: "sk-secret" }),
  };
  return { deps, calls, fires, spawns, lines };
}

export const launchArgs = (id: string) => ({ mode: "launch", id, again: false, ceiling: null }) as const;

/** Puts `list` in the scene's repo and commits their files on `main`, pushed to `origin` when it has one. */
function commitStories(s: SceneSetup, list: Story[]): void {
  put(mainCheckout(s.root), new Map(), list);
  s.git("add", "--all");
  s.git("commit", "-q", "-m", "the stories");
  if (s.origin) s.git("push", "-q", "origin", "main");
}

export const storyFile = (id: string): string => join(STORIES_DIR, `${id}.md`);

const UNCOMMITTED = [lone("edited"), lone("fresh"), lone("clean")];
/** What `edited.md` gets after its commit. */
const EDIT = "An edit since.\n";
/** A released claim's story, past `todo`. */
const RELEASED = lone("x", { status: "running" });
/** Two stories of epic `e.md` and a lone one. */
const PID_STORIES = [inEpic("a"), inEpic("s"), lone("g")];
/** Above the kernel's largest pid (/proc/sys/kernel/pid_max), so no process has it. */
export const DEAD_PID = 2 ** 30;

export const SCENES = defineScenes("run-story-launch", {
  /** Stories `edited` (committed, edited since), `fresh` (never committed) and `clean` (committed), each launched. */
  uncommitted: {
    repo: REPO,
    origin: true,
    vary: [RUN_BRANCH_DIR],
    ignore: [PIDS],
    setup: (s) => {
      put(mainCheckout(s.root), new Map(), UNCOMMITTED);
      s.git("add", storyFile("edited"), storyFile("clean"));
      s.git("commit", "-q", "-m", "the stories");
      s.git("push", "-q", "origin", "main");
      writeFileSync(join(s.root, storyFile("edited")), EDIT, { flag: "a" });
    },
    run: async ({ root, git }) => {
      const checkout = mainCheckout(root);
      put(checkout, new Map(), UNCOMMITTED);
      writeFileSync(join(root, storyFile("edited")), EDIT, { flag: "a" });
      const launched = async (id: string) => {
        const w = fakes(git);
        const code = await launch(checkout, launchArgs(id), w.deps);
        return { code, lines: w.lines, calls: w.calls, fires: w.fires, spawns: w.spawns, cloud: cloudOf(checkout, id) !== null, watcher: watcherPid(checkout, id) };
      };
      return { edited: await launched("edited"), fresh: await launched("fresh"), clean: await launched("clean") };
    },
  },
  /** A released claim's story with no local `run/x`: the launch check only. */
  noBranch: {
    repo: REPO,
    run: ({ root, git }) => {
      const checkout = mainCheckout(root);
      put(checkout, new Map(), [RELEASED]);
      return launchBlock(checkout, loadBacklog(checkout, new Date()), "x", {}, git);
    },
  },
  /**
   * A released claim's story with its local `run/x`, one handoff commit past `main`, and none on `origin`: the
   * launch check, the launch, and the tip the pushed `run/x` was built on.
   */
  released: {
    repo: REPO,
    origin: true,
    vary: [RUN_BRANCH_DIR],
    ignore: [PIDS],
    setup: (s) => {
      commitStories(s, [RELEASED]);
      s.git("checkout", "-q", "-b", "run/x");
      s.commit({ "handoff.md": "the handoff\n" }, "x: the handoff");
      s.git("checkout", "-q", "main");
    },
    run: async ({ root, origin, git }) => {
      const checkout = mainCheckout(root);
      put(checkout, new Map(), [RELEASED]);
      const block = launchBlock(checkout, loadBacklog(checkout, new Date()), "x", {}, git);
      const w = fakes(git);
      const code = await launch(checkout, launchArgs("x"), w.deps);
      return { block, code, fires: w.fires, local: git(root, "rev-parse", "run/x").out, pushedOn: git(origin!, "rev-parse", "run/x^").out };
    },
  },
  /**
   * `a` (beside `s`, in the cloud with a live watcher) launched and held; `g` (in the cloud, stopped, its watcher
   * dead) launched again; then, with `s` and `a` out of the cloud, `a` launched and fired. Each gives whether the
   * story was in the cloud and the pid its pid file named when its watcher was spawned, and the pid file after.
   */
  pidFile: {
    repo: REPO,
    origin: true,
    vary: [RUN_BRANCH_DIR],
    ignore: [PIDS],
    setup: (s) => commitStories(s, PID_STORIES),
    run: async ({ root, git }) => {
      const checkout = mainCheckout(root);
      put(checkout, new Map(), PID_STORIES);
      seedCloud(checkout, "s");
      writeWatcherPid(checkout, "s", process.pid);
      seedCloud(checkout, "g", { stop: "the session was lost" });
      writeWatcherPid(checkout, "g", DEAD_PID);
      const watcherAtSpawn = async (id: string, again: boolean) => {
        const w = fakes(git);
        const seen: [boolean, number | null][] = [];
        const fakeSpawn = w.deps.spawn as unknown as (command: string, args: string[]) => unknown;
        w.deps.spawn = ((command: string, args: string[]) => {
          seen.push([cloudOf(checkout, id) !== null, watcherPid(checkout, id)]);
          return fakeSpawn(command, args);
        }) as unknown as typeof spawn;
        const code = await launch(checkout, { ...launchArgs(id), again }, w.deps);
        return { code, seen, after: watcherPid(checkout, id), held: cloudOf(checkout, id)?.held !== undefined };
      };
      const held = await watcherAtSpawn("a", false);
      const again = await watcherAtSpawn("g", true);
      seedCloud(checkout, "s", null);
      seedCloud(checkout, "a", null);
      return { held, again, fired: await watcherAtSpawn("a", false) };
    },
  },
});
