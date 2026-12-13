/**
 * The git scenes of the runner's parallel slots (`QueueRun`, `run-queue.ts`; `run-queue-parallel.test.ts`)
 * (`git-scene.ts`): a world of two slots on a clone holding lone stories one, two and three, whose merges move main
 * under the story still running (a footprint hold, then a rebase), change the runner's code (a reload skipped, or a
 * flagged one waiting for the other slot), or whose run branches both change one file (the drift check's holds), or
 * one grammar page only inside its generated blocks on one side.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { QueueRun } from "../../run-queue.ts";
import type { Story } from "../backlog.ts";
import { seedState } from "../backlog-store-seed.ts";
import { STORE_VERSION } from "../backlog-store.ts";
import { mainCheckout } from "../checkouts.ts";
import { defineScenes, type Ignore, type SceneContext, type SceneSetup } from "../git-scene.ts";
import { PLANS_ACTIVE_DIR } from "../plan-paths.ts";
import { STORE_VERSION_FILE } from "../run-queue-reload.ts";
import { handoffWith, pending, putStory, storyOf, until, world, type World, writeStoryFileOf } from "../run-queue-world.ts";

/** Main's files: what git ignores (the world's run worktrees and the runner's `tmp/`), and the store version file at this code's version, which each merge reads. */
const BASE = { files: { ".gitignore": "wt/\ntmp/\n", [STORE_VERSION_FILE]: `{ "version": ${STORE_VERSION} }\n` } };

const IGNORE: Ignore[] = [
  { path: "tmp", why: "the runner's merge lock holds its pid" },
  { path: "wt", why: "the run worktrees git checks out, which a replay holds only as the world makes them" },
];

/** Lone story `id`, with a Design authority line and the one Definition of Done item its handoff check needs. */
export function loneOf(id: string, front: Partial<Story> = {}): Story {
  return storyOf(id, { epic: null, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n\n## Definition of Done\n\n- ${id} is done.\n`, ...front });
}

/** The lone stories of a scene, by id, in priority order, with what each one's file holds besides. */
type Lones = Record<string, Partial<Story>>;

/** The default stories: one and two. */
const TWO: Lones = { one: {}, two: {} };
/** Stories one, two and three. */
const THREE: Lones = { one: {}, two: {}, three: {} };

/** The stories of `lones` as the world adds them: priority i + 1. */
const storiesOf = (lones: Lones): Story[] => Object.entries(lones).map(([id, front], i) => loneOf(id, { priority: i + 1, ...front }));

/** Commits the stories of `lones` and `files` on main and pushes it. */
const onMain =
  (lones: Lones, files: Record<string, string> = {}) =>
  (s: SceneSetup): void => {
    for (const story of storiesOf(lones)) writeStoryFileOf(mainCheckout(s.root), story);
    s.write(files);
    s.git("add", "--all");
    s.git("commit", "-q", "-m", "lone stories");
    s.git("push", "-q", "origin", "main");
  };

/** A world of `parallel` 2 on the scene's repo whose backlog holds the stories of `lones`, with usage 10. */
function parallelWorld(c: SceneContext, lones: Lones): World {
  const w = world([], { settings: { parallel: 2 }, repo: { root: c.root, git: c.git, gitRaw: c.gitRaw } });
  for (const story of storiesOf(lones)) putStory(w.root, story);
  w.usage = [10];
  return w;
}

/** A scene of the stories of `lones`, with `files` on main: `run` gets the world. */
const scene = <T>(lones: Lones, run: (w: World) => Promise<T>, files: Record<string, string> = {}) => ({
  repo: BASE,
  origin: true,
  ignore: IGNORE,
  setup: onMain(lones, files),
  run: (c: SceneContext) => run(parallelWorld(c, lones)),
});

/** What a run gave: its exit code and the world. */
export type Ran = { w: World; exit: number };

/** Story `id`'s handoff of phase `phase` whose work map names `paths`, as `handoffWith` writes it otherwise. */
function handoffMapping(id: string, phase: string, paths: string[]): string {
  const map = paths.length ? paths.map((p) => `- \`${p}\``).join("\n") : "- none";
  return handoffWith(id, phase).replace("## Work map\n\n- none", `## Work map\n\n${map}`);
}

/**
 * Gives each story of `paths` a work map naming its paths: its phase owner writes the handoff with the map as its
 * phase begins, as preflight maps the story first, and again as it hands off. A later slot's footprint check then
 * finds the map in the run worktree of a story whose phase still runs.
 */
export function mapPaths(w: World, paths: Record<string, string[]>): void {
  w.handoffHook = (id, phase) => (paths[id] ? handoffMapping(id, phase, paths[id]) : null);
  const { phase } = w.deps;
  w.deps.phase = async (cwd, id, name, launch) => {
    if (paths[id]) {
      const file = join(cwd, PLANS_ACTIVE_DIR, `${id}.md`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, handoffMapping(id, name, paths[id]));
    }
    return phase(cwd, id, name, launch);
  };
}

/**
 * Each story of `files` commits its files on its run branch as its first phase begins, before a gate holds it: the
 * branch changes them while the phase still runs, as a phase owner's commits do.
 */
function changesAtStart(w: World, files: Record<string, Record<string, string>>): void {
  const { phase } = w.deps;
  w.deps.phase = async (cwd, id, name, launch) => {
    if (name === "1" && !launch.rest && files[id]) w.commitFiles(cwd, files[id], `${id}: begins phase 1`);
    return phase(cwd, id, name, launch);
  };
}

/** The file both run branches change, with the same text, so a rebase onto the other's merge is clean. */
export const SHARED = "scripts/shared.ts";
const shared = { [SHARED]: "export const shared = 1;\n" };
/** One and two both change `SHARED` from their first phase's start. */
const bothShare = (w: World): void => changesAtStart(w, { one: shared, two: shared });

/** The runner's code one's first phase changes. */
export const RUNNER_FILE = "scripts/lib/runner-lock.ts";

/** One, two and three, two's first phase gated; one's first phase changes the runner's code. */
function runnerChange(w: World): () => void {
  w.workHook = (id, phase) => (id === "one" && phase === "1" ? { [RUNNER_FILE]: "// the runner's lock, changed\n" } : null);
  return w.gate("two", "1");
}

/** The grammar page of `generatedOnly`, and its text with read-by block `readBy` and prose `prose`. */
export const PAGE = "docs/grammar/beginner/joins.md";
const pageText = (readBy: string, prose: string): string => ["# Joins", "<!-- read-by (generated: npm run page-readers -- --write; do not edit)", readBy, "-->", prose].join("\n");

/** The runner's git calls, each `<checkout> <args>`: `main` for the main checkout, else its path under the root. */
export const gitLines = (w: World): string[] => w.git.map(({ cwd, args }) => `${cwd === w.root ? "main" : cwd.slice(w.root.length + 1)} ${args.join(" ")}`);

export const SCENES = defineScenes("run-queue-parallel", {
  /**
   * One and two map their own paths, one's first phase gated: two's first phase hands off and the footprint check holds
   * it for one before its second; one merges, main moves under two, and two rebases onto it. Gives what held two.
   */
  footprint: scene(TWO, async (w): Promise<Ran & { held: { held: unknown; status: string; started: string[] } }> => {
    mapPaths(w, { one: ["scripts/a.ts", "scripts/shared.ts", "data/lexicon-published.csv"], two: ["scripts/shared.ts", "data/lexicon-compounds.csv"] });
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("two").held !== undefined);
    const held = { held: w.story("two").held, status: w.story("two").status, started: [...w.started] };
    release();
    return { w, exit: await run, held };
  }),
  /** One's merge changes the runner's code with no reload flag, while two's gated phase runs; three runs and merges too. */
  reloadSkip: scene(THREE, async (w): Promise<Ran & { waits: boolean; twoPhases: string[] }> => {
    const releaseTwo = runnerChange(w);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    await until(() => w.merges.includes("three"));
    const waits = await pending(run);
    const twoPhases = w.phases.filter((p) => p.startsWith("two:"));
    releaseTwo();
    return { w, exit: await run, waits, twoPhases };
  }),
  /** As `reloadSkip`, with one flagged to reload: once it merges, a free slot starts no story while two's phase runs. */
  reloadHold: scene({ one: { reload: true }, two: {}, three: {} }, async (w): Promise<Ran & { waits: boolean }> => {
    const releaseTwo = runnerChange(w);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    await until(() => w.lines.some((l) => l.includes("a slot is free, but no story starts beside two")));
    const waits = await pending(run);
    releaseTwo();
    return { w, exit: await run, waits };
  }),
  /** Both run branches change `SHARED`; two's first phase ends while one's runs, and two waits for one. */
  drift: scene(TWO, async (w): Promise<Ran & { held: unknown; waits: boolean; twoNext: boolean }> => {
    bothShare(w);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.story("two").held !== undefined);
    const held = w.story("two").held;
    const waits = await pending(run);
    const twoNext = w.started.includes("two:2");
    releaseOne();
    return { w, exit: await run, held, waits, twoNext };
  }),
  /**
   * Both run branches change `PAGE`, one only inside its read-by block and two in its prose too; two's first phase
   * ends while one's runs, and goes on to its second.
   */
  generatedOnly: scene(
    TWO,
    async (w): Promise<Ran & { held: unknown }> => {
      changesAtStart(w, { one: { [PAGE]: pageText("new", "Prose.") }, two: { [PAGE]: pageText("new", "Prose, edited.") } });
      const releaseOne = w.gate("one", "1");
      const releaseTwo = w.gate("two", "1");
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
      releaseTwo();
      await until(() => w.started.includes("two:2"));
      const held = w.story("two").held;
      releaseOne();
      return { w, exit: await run, held };
    },
    { [PAGE]: pageText("old", "Prose.") },
  ),
  /** As `drift`, with two taken up before one, as a reload finds them: one waits for two. */
  driftTakenUp: scene(TWO, async (w): Promise<Ran & { held: unknown }> => {
    seedState(w.root, "two", { takenUp: "2026-12-04T00:00:00.000Z" });
    seedState(w.root, "one", { takenUp: "2026-12-04T00:00:01.000Z" });
    bothShare(w);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.story("one").held !== undefined);
    const held = w.story("one").held;
    releaseOne();
    return { w, exit: await run, held };
  }),
  /** Both run branches change `SHARED`; two's one phase is done while one's first runs, so one waits for two. */
  driftDone: scene(TWO, async (w): Promise<Ran> => {
    w.outcomesBy = { two: ["DONE"] };
    bothShare(w);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.merges.includes("two"));
    releaseOne();
    return { w, exit: await run };
  }),
  /**
   * Both run branches change `SHARED`; one's first phase ends while two's one phase runs, so two is held; once two's
   * phase is done the hold lifts and two merges while one's second phase runs.
   */
  driftLifted: scene(TWO, async (w): Promise<Ran & { heldBy: string | undefined; oneMerged: boolean }> => {
    w.outcomesBy = { two: ["DONE"] };
    bothShare(w);
    const releaseOne = w.gate("one", "1");
    const releaseOneP2 = w.gate("one", "2");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseOne();
    await until(() => w.story("two").held !== undefined);
    const heldBy = w.story("two").held?.by;
    releaseTwo();
    await until(() => w.merges.includes("two"));
    const oneMerged = w.merges.includes("one");
    releaseOneP2();
    return { w, exit: await run, heldBy, oneMerged };
  }),
});
