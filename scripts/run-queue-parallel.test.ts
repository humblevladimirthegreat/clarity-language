import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { loadBacklog, type Story } from "./lib/backlog.ts";
import { refillFileFront } from "./lib/backlog-standing.ts";
import { EPICS_DIR, PLANS_ACTIVE_DIR, phaseName, storyId } from "./lib/plan-paths.ts";
import { hold } from "./lib/run-queue-planning.ts";
import { RunError } from "./lib/run-queue-life.ts";
import { QueueRun } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { handoffWith, limitsOf, pending, putRun, storyOf, until, world, type World, type WorldOptions, putStory } from "./lib/run-queue-world.ts";
import { seedCloud, seedSessionBuild, seedState } from "./lib/backlog-store-seed.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";

/** Lone story `id`, with a Design authority line and the one Definition of Done item its handoff check needs. */
function loneOf(id: string, front: Partial<Story> = {}): Story {
  return storyOf(id, { epic: null, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n\n## Definition of Done\n\n- ${id} is done.\n`, ...front });
}

/** Adds lone story `id` (`loneOf`) to the world's backlog at `priority`. */
function addLone(w: World, id: string, priority: number | null): void {
  putStory(w.root, loneOf(id, { priority }));
}

/** A world with `parallel` 2 whose backlog holds lone stories `ids`, priority i + 1, and no epic story. */
function parallelWorld(ids: string[], opts: WorldOptions = {}): World {
  const w = world([], { ...opts, settings: { parallel: 2, ...opts.settings } });
  ids.forEach((id, i) => addLone(w, id, i + 1));
  w.usage = [10];
  return w;
}

/**
 * Asserts that story `id` merged with none of `others` writing on `main` meanwhile: from its merge to its branch's
 * removal no git call there names another. The merge is the one commit `main` gets: the story file's move is committed
 * on the run branch before it, and the store takes the merge's steps and then *done*.
 */
function mergedAlone(w: World, id: string, others: string[]): void {
  const calls = w.mainGit.map((a) => a.join(" "));
  const merge = `merge --no-ff --no-edit -m ${id}: merge run/${id} run/${id}`;
  const [from, to] = [calls.indexOf(merge), calls.indexOf(`branch -d run/${id}`)];
  assert.ok(from >= 0 && to > from, `${id}'s merge and its branch's removal:\n${calls.join("\n")}`);
  const mention = new RegExp(`\\b(${others.join("|")})\\b`);
  assert.deepEqual(calls.slice(from, to + 1).filter((call) => mention.test(call)), [], `another story wrote on main inside ${id}'s merge`);
  assert.deepEqual(calls.filter((call) => call.startsWith("commit ")), [], "no commit of a story's state on main");
  const moved = w.commits.indexOf(`${id}: done, its story file moved to docs/backlog/done/`);
  assert.ok(moved >= 0 && moved < w.commits.indexOf(merge), `${id}'s file moves on its run branch before the merge: ${JSON.stringify(w.commits)}`);
  const own = w.store.events().flatMap((e) => (e.subject.id === id ? [e.command] : []));
  const from_ = own.findIndex((c) => c.kind === "step-begun" && c.step === "rebase");
  const steps = own.slice(from_).map((c) => (c.kind === "step-begun" ? c.step : c.kind));
  assert.deepEqual(steps, ["rebase", "merge", "fold", "cleanup", "done"]);
}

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
function mapPaths(w: World, paths: Record<string, string[]>): void {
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
 * Runs `one` and `two`, each mapping its own paths, `one`'s first phase gated: `two`'s first phase hands off, and the
 * footprint check holds it for `one` before its second. Returns the world and the hold's reason.
 */
async function heldRun(paths: Record<"one" | "two", string[]>): Promise<{ w: World; why: string | undefined }> {
  const w = parallelWorld(["one", "two"]);
  mapPaths(w, paths);
  const git: string[] = [];
  const merge = "main merge --no-ff --no-edit -m one: merge run/one run/one";
  w.gitHook = (cwd, args) => {
    git.push(`${cwd === w.root ? "main" : cwd.slice(w.root.length + 1)} ${args.join(" ")}`);
    // Main moves under two once one merges, until two's branch is rebased onto it.
    const moved = git.includes(merge) && !git.includes("wt/two rebase main");
    return moved && args.join(" ") === "merge-base --is-ancestor main run/two" ? { ok: false, out: "", reason: "other" } : null;
  };
  const release = w.gate("one", "1");
  const run = new QueueRun(w.deps, { resume: false }).run();
  await until(() => w.story("two").held !== undefined);
  const why = w.story("two").held?.why;
  assert.equal(w.story("two").held?.by, "one");
  assert.equal(w.story("two").status, "running");
  assert.deepEqual(w.started, ["one:1", "two:1"], "two waits for one before its second phase");
  release();
  assert.equal(await run, 0, w.lines.join("\n"));
  assert.deepEqual(w.merges, ["one", "two"]);
  assert.equal(w.story("two").held, undefined, "the hold is cleared");
  const merged = git.indexOf(merge);
  const rebase = git.indexOf("wt/two rebase main");
  assert.ok(merged >= 0 && rebase > merged, git.join("\n"));
  const lines = w.lines.map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: "));
  assert.ok(lines.indexOf("run-queue: one merged into main") < lines.findIndex((l) => l.startsWith("run-queue: two phase 2 (cap 6) starts")), w.lines.join("\n"));
  return { w, why };
}

/** Makes story `id`'s first phase wait until `ready` holds before it runs, so the stories started before it are under way. */
function phaseWhen(w: World, id: string, ready: () => boolean): void {
  const { phase } = w.deps;
  w.deps.phase = async (cwd, story, name, launch) => {
    if (story === id && name === "1" && !launch.rest) await until(ready);
    return phase(cwd, story, name, launch);
  };
}

/**
 * Starts a `parallel` 3 run of `one`, `two` and `three`, each mapping its own paths, with `one`'s and `two`'s first
 * phases gated and `three`'s run once both have started. Returns the world, the run and the releases.
 */
function threeSlots(paths: Record<"one" | "two" | "three", string[]>): { w: World; run: Promise<number>; releaseOne: () => void; releaseTwo: () => void } {
  const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
  mapPaths(w, paths);
  phaseWhen(w, "three", () => w.started.includes("one:1") && w.started.includes("two:1"));
  const releaseOne = w.gate("one", "1");
  const releaseTwo = w.gate("two", "1");
  const run = new QueueRun(w.deps, { resume: false }).run();
  return { w, run, releaseOne, releaseTwo };
}

/** Puts story `id` in the cloud in the world's store, as a launch that fired would. */
function toCloud(w: World, id: string): void {
  seedCloud(w.root, id);
}

/**
 * Puts story `id` in the cloud with a held launch, as one the slot checks held back would be: not fired, waiting for
 * `by`. This is the record's `cloud.held`, not its lifecycle's `held`.
 */
function toHeldCloud(w: World, id: string, by: string[]): void {
  seedCloud(w.root, id, { held: { by, why: `same epic as ${by[0]}`, since: "2026-12-07T00:00:00Z", ceiling: null } });
}

/** A world whose epic `alpha-epic.md` holds `alpha` and, after it in priority, `beta` and `gamma`. */
function heldEpicWorld(): World {
  const w = world(["alpha"]);
  w.usage = [10];
  putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
  putStory(w.root, storyOf("gamma", { epic: "alpha-epic.md", priority: 3 }));
  return w;
}

/** A standing epic, at priority 2 so a world's own stories come first. */
const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 2",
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
].join("\n");

/** The refill story of `opt.md` the writer adds: a lone story with `standing`, kind `refill`, priority 2. */
const REFILL_STORY: Story = { ...refillFileFront("opt.md"), status: "todo", id: storyId("opt-refill-2026-12-05"), priority: 2, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n\n## Definition of Done\n\n- The refill is done.\n" };

describe("run-queue parallel slots", () => {
  it("holds a gated phase until its release, then finishes the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const release = w.gate("alpha", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:1"));
    assert.ok(await pending(run), "the run waits on the gated phase");
    assert.deepEqual(w.started, ["alpha:1"]);
    assert.deepEqual(w.phases, [], "the gated phase has not ended");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.started, ["alpha:1", "alpha:2"]);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("runs two unrelated stories' phases at once, merges them one at a time and prefixes each slot's lines", async () => {
    const w = parallelWorld(["one", "two"]);
    const releases = [w.gate("one", "1"), w.gate("two", "1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    assert.deepEqual(w.phases, [], "neither gated phase has ended");
    for (const release of releases) release();
    assert.equal(await run, 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    mergedAlone(w, "one", ["two"]);
    mergedAlone(w, "two", ["one"]);
    for (const id of ["one", "two"]) {
      assert.ok(w.lines.includes(`run-queue: [${id}] ${id} phase 2 DONE`), w.lines.join("\n"));
      assert.ok(!w.lines.some((l) => l.startsWith(`run-queue: ${id} `)), `a line of ${id}'s slot has no prefix`);
    }
  });

  it("runs three unrelated stories' phases at once with parallel 3 and merges them one at a time", async () => {
    const ids = ["one", "two", "three"];
    const w = parallelWorld(ids, { settings: { parallel: 3 } });
    const releases = ids.map((id) => w.gate(id, "1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => ids.every((id) => w.started.includes(`${id}:1`)));
    assert.deepEqual(w.phases, [], "no gated phase has ended");
    assert.ok(w.storiesMarks.some((m) => m.length === 3), `the three ran at once: ${JSON.stringify(w.storiesMarks)}`);
    for (const release of releases) release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
    for (const id of ids) {
      mergedAlone(
        w,
        id,
        ids.filter((o) => o !== id),
      );
      assert.ok(w.lines.includes(`run-queue: [${id}] ${id} phase 2 DONE`), w.lines.join("\n"));
    }
  });

  it("passes over a second story of the same epic as the one under way", async () => {
    const w = world(["alpha"], { settings: { parallel: 2 } });
    w.usage = [10];
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    const release = w.gate("alpha", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("same epic as alpha")));
    assert.ok(!w.started.some((s) => s.startsWith("beta:")), "beta waits for alpha");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.merges, ["alpha", "beta"]);
  });

  it("passes over a story with an after path to the one under way", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, loneOf("two", { priority: 2, after: ["one"] }));
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("after path to one")));
    assert.ok(!w.started.some((s) => s.startsWith("two:")), "two waits for one");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.merges, ["one", "two"]);
  });

  it("starts a story whose areas are free before a higher-priority one that shares an area with the story under way", async () => {
    const w = parallelWorld([]);
    putStory(w.root, loneOf("one", { priority: 1, areas: ["workflow"] }));
    putStory(w.root, loneOf("two", { priority: 2, areas: ["workflow", "tooling"] }));
    putStory(w.root, loneOf("three", { priority: 3, areas: ["language"] }));
    const release = w.gate("one", "1");
    const releaseThree = w.gate("three", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.some((s) => s.startsWith("three:")));
    assert.ok(!w.started.some((s) => s.startsWith("two:")), "two waits while one holds workflow");
    assert.ok(w.lines.some((l) => /two +blocked area workflow: one under way/.test(l)), w.lines.join("\n"));
    release();
    releaseThree();
    assert.equal(await run, 0);
    assert.equal(w.merges.at(-1), "two");
  });

  it("falls back to the plain pick when every ready story shares an area, and logs the area it shares", async () => {
    const w = parallelWorld([]);
    putStory(w.root, loneOf("one", { priority: 1, areas: ["workflow"] }));
    putStory(w.root, loneOf("two", { priority: 2, areas: ["workflow"] }));
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.some((s) => s.startsWith("two:")));
    assert.ok(w.lines.includes("run-queue: no ready story has its areas free; taking two, which shares area workflow with one under way"), w.lines.join("\n"));
    release();
    assert.equal(await run, 0);
  });

  it("never logs the story under way in a busy slot as passed over", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, loneOf("two", { priority: 2, after: ["one"] }));
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("after path to one")));
    assert.ok(w.lines.some((l) => /story two \(p2\): passed over/.test(l)), w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => /story one \(p1\): passed over|^run-queue: {2}one +under way/.test(l)), w.lines.join("\n"));
    release();
    assert.equal(await run, 0);
  });

  it("starts no story beside a refill story under way", async () => {
    const w = parallelWorld([]);
    const id = REFILL_STORY.id;
    mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
    putStory(w.root, { ...REFILL_STORY, priority: 1 });
    addLone(w, "two", 3);
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (story) => {
      const made = makeWorktree(story);
      mkdirSync(join(w.deps.worktree(story), EPICS_DIR), { recursive: true });
      writeFileSync(join(w.deps.worktree(story), EPICS_DIR, "opt.md"), STANDING_EPIC);
      return made;
    };
    const release = w.gate(id, "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes(`${id} phase 1 (cap 6) starts`)));
    assert.ok(w.started.every((s) => s.startsWith(`${id}:`)), "two waits for the refill");
    // Ends the run once the refill has merged, before two could start.
    w.limits = limitsOf({ ceiling: 98, stories: 1 }, { parallel: 2 });
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, [id]);
  });

  it("holds a refill story while a story is under way", async () => {
    const w = parallelWorld(["one"]);
    mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
    putStory(w.root, REFILL_STORY);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes(`${REFILL_STORY.id}`) && l.includes("a refill")));
    assert.ok(w.started.every((s) => s.startsWith("one:")), "the refill waits for one");
    // Ends the run once one has merged, before the refill could start.
    w.limits = limitsOf({ ceiling: 98, stories: 1 }, { parallel: 2 });
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one"]);
  });

  it("passes over a global story while parallel is above 1, and runs it alone once parallel is 1", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, loneOf("big", { priority: 0.5, global: true }));
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.includes("global story, runs only with parallel 1 (parallel is 2)")), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "big"]);
    for (const mark of w.storiesMarks) if (mark.includes("big")) assert.deepEqual(mark, ["big"], `big ran beside another: ${JSON.stringify(w.storiesMarks)}`);
  });

  it("starts no second story once parallel is lowered to 1 mid-run", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.ok(w.storiesMarks.some((m) => m.length === 2), "one and two ran at once before the change");
    for (const mark of w.storiesMarks) if (mark.includes("three")) assert.deepEqual(mark, ["three"], `three ran beside another: ${JSON.stringify(w.storiesMarks)}`);
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("fills a new slot as soon as parallel is raised, while the story under way still runs", async () => {
    const w = parallelWorld(["one", "two"], { settings: { parallel: 1 } });
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.ticks.length > 0);
    w.tickNow();
    await until(() => w.ticks.length > 1);
    assert.deepEqual(w.started, ["one:1"], "parallel 1 still: no second story");
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 2 });
    w.tickNow();
    await until(() => w.started.includes("two:1"));
    assert.deepEqual(w.phases.filter((p) => p.startsWith("one:")), [], "one's gated phase has not ended");
    release();
    assert.equal(await run, 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
  });

  it("asks for no story again while parallel stays where it is, a slot left free for want of a ready one", async () => {
    const w = parallelWorld(["one"]);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.ticks.length > 0);
    const lines = w.lines.length;
    for (let i = 2; i <= 4; i++) {
      w.tickNow();
      await until(() => w.ticks.length >= i);
    }
    assert.deepEqual(w.lines.slice(lines), [], "no pick logged between the reads");
    release();
    assert.equal(await run, 0);
  });

  it("does not reload on a merge that changes the runner's code at parallel 2, logs the skip and notes the code as stale", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    let diffs = 0;
    w.gitHook = (_cwd, args) =>
      args[0] === "rev-parse" && args[1] === "HEAD"
        ? { ok: true, out: "abc123\n" }
        : args[0] === "diff" && args[1] === "--name-only" && args[3] === "abc123^1"
          ? { ok: true, out: diffs++ === 0 ? "scripts/lib/runner-lock.ts\0docs/x.md\0" : "docs/x.md\0" }
          : null;
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    await until(() => w.merges.includes("three"));
    assert.ok(await pending(run), "the run waits for two's running phase");
    assert.deepEqual(w.phases.filter((p) => p.startsWith("two:")), [], "two's gated phase has not ended");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "three", "two"]);
    const skip = "run-queue: one changed the runner's code (scripts/lib/runner-lock.ts); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)";
    assert.equal(w.lines.filter((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: ") === skip).length, 1, w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => l.includes("reload after")), w.lines.join("\n"));
    assert.deepEqual(w.staleMarks, ["one scripts/lib/runner-lock.ts"]);
  });

  it("logs once why a free slot starts no story while a flagged story's reload waits for the other slot", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    putStory(w.root, loneOf("one", { priority: 1, reload: true }));
    w.gitHook = (_cwd, args) =>
      args[0] === "rev-parse" && args[1] === "HEAD" ? { ok: true, out: "abc123\n" } : args[0] === "diff" && args[1] === "--name-only" && args[3] === "abc123^1" ? { ok: true, out: "scripts/lib/runner-lock.ts\0" } : null;
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    const hold = /^run-queue: a slot is free, but no story starts beside two: reload asked by runner \(story flag: one\) at .*; the runner reloads at their next phase$/;
    await until(() => w.lines.some((l) => hold.test(l)));
    assert.ok(w.lines.some((l) => l.endsWith(" one asks the runner to reload: story flag; the merge changed scripts/lib/runner-lock.ts")), w.lines.join("\n"));
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, RELOAD_EXIT);
    assert.equal(w.lines.filter((l) => hold.test(l)).length, 1, "the hold is logged once");
    assert.ok(!w.phases.includes("two:2"), "two is set down at its next phase boundary");
    assert.equal(w.story("three").status, "todo", "three never started");
  });

  it("a story stop in one slot leaves the other running to its merge, and --resume takes the stopped story up", async () => {
    const w = parallelWorld(["one", "two"]);
    w.outcomesBy = { one: ["no outcome"] };
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseOne();
    await until(() => w.story("one").stop !== undefined);
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, 3, w.lines.join("\n"));
    assert.match(w.story("one").stop!.reason, /has no outcome/);
    assert.equal(w.story("two").stop, undefined, "two records no stop");
    assert.deepEqual(w.phases, ["one:1", "two:1", "two:2"], "two runs on past one's stop");
    assert.deepEqual(w.merges, ["two"]);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.merges, ["two", "one"]);
    assert.ok(w.phases.slice(3).includes("one:1:rest"), "one runs its stopped phase again");
  });

  it("a runner stop in one slot holds the other at its next phase, and --resume carries both on", async () => {
    const w = parallelWorld(["one", "two"]);
    const usage = w.deps.usage;
    // The usage reading before one's second phase fails: a runner stop.
    w.deps.usage = (cwd, label) => (label === "before one.md phase 2" ? null : usage(cwd, label));
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("one").stop !== undefined && w.started.includes("two:1"));
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, 3, w.lines.join("\n"));
    assert.equal(w.story("one").stop!.reason, "the usage reading failed before phase 2");
    assert.equal(w.story("two").stop, undefined, "two records no stop");
    assert.equal(w.story("two").phase, "2", "two is held at its next phase");
    assert.deepEqual(w.merges, []);
    w.deps.usage = usage;
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.ok(!w.phases.slice(2).includes("two:1"), "two goes on at 2");
  });

  it("logs the workers line once at launch", async () => {
    const w = parallelWorld(["one", "two"], { unitCap: 4 });
    const releases = [w.gate("one", "1"), w.gate("two", "1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    for (const release of releases) release();
    assert.equal(await run, 0);
    assert.deepEqual(
      w.lines.filter((l) => l.includes("workers at once")),
      ["run-queue: parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)"],
    );
  });

  it("logs the workers line again when parallel changes to 2 mid-run", async () => {
    const w = world(["alpha", "beta"]);
    w.usage = [10];
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { parallel: 2 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.lines.filter((l) => l.includes("up to 8 workers at once")).length, 1, w.lines.join("\n"));
  });

  it("logs the workers line again when parallel changes to 3 mid-run", async () => {
    const w = parallelWorld(["one", "two", "three"], { unitCap: 4 });
    w.afterPhase = (count) => {
      if (count === 1) w.limits = limitsOf({ ceiling: 98 }, { parallel: 3 });
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(
      w.lines.filter((l) => l.includes("workers at once")).map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: ")),
      ["run-queue: parallel 2: up to 8 workers at once (MAX_WORKERS 4 per slot)", "run-queue: parallel 3: up to 12 workers at once (MAX_WORKERS 4 per slot)"],
    );
  });

  it("holds a second story whose footprint overlaps the first's after its first phase, and runs its next after the first merges and a rebase", async () => {
    const { w, why } = await heldRun({ one: ["scripts/a.ts", "scripts/shared.ts"], two: ["scripts/shared.ts"] });
    assert.equal(why, "footprint");
    assert.ok(w.lines.includes("run-queue: [two] two held for one: scripts/shared.ts"), w.lines.join("\n"));
  });

  it("holds a second story when both touch one hub", async () => {
    const { w } = await heldRun({ one: ["data/lexicon-published.csv"], two: ["data/lexicon-compounds.csv"] });
    assert.ok(w.lines.includes("run-queue: [two] two held for one: data/lexicon-*.csv"), w.lines.join("\n"));
  });

  it("holds a third story for the first when its footprint overlaps the first's alone, while the second runs on", async () => {
    const { w, run, releaseOne, releaseTwo } = threeSlots({ one: ["scripts/a.ts"], two: ["scripts/b.ts"], three: ["scripts/a.ts", "scripts/c.ts"] });
    await until(() => w.story("three").held !== undefined);
    assert.deepEqual(w.story("three").held, { by: "one", paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] three held for one: scripts/a.ts"), w.lines.join("\n"));
    releaseOne();
    await until(() => w.started.includes("three:2"));
    assert.ok(w.lines.includes("run-queue: [three] three no longer held for one; going on with phase 2"), w.lines.join("\n"));
    assert.ok(!w.phases.includes("two:1"), "three goes on while two's phase still runs");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.merges[0], "one");
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("holds a third story again for the second once the first merges, when it overlaps both", async () => {
    const { w, run, releaseOne, releaseTwo } = threeSlots({ one: ["scripts/a.ts"], two: ["scripts/b.ts"], three: ["scripts/a.ts", "scripts/b.ts"] });
    await until(() => w.story("three").held !== undefined);
    assert.equal(w.story("three").held?.by, "one");
    releaseOne();
    await until(() => w.story("three").held?.by === "two");
    assert.deepEqual(w.story("three").held, { by: "two", paths: ["scripts/b.ts"], why: "footprint", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] three no longer held for one; two is still under way"), w.lines.join("\n"));
    assert.ok(await pending(run));
    assert.ok(!w.started.includes("three:2"), "three waits for two");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two", "three"]);
    assert.equal(w.story("three").held, undefined, "the hold is cleared");
  });

  it("frees a held story's slot for the next story, and takes the held one up again once the story it waits for merges", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    mapPaths(w, { one: ["scripts/shared.ts"], two: ["scripts/shared.ts"], three: ["scripts/c.ts"] });
    const releaseOne = w.gate("one", "1");
    const releaseThree = w.gate("three", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("three:1"));
    assert.deepEqual(w.story("two").held, { by: "one", paths: ["scripts/shared.ts"], why: "footprint", at: "2026-12-05" });
    assert.equal(w.story("two").status, "running");
    assert.ok(w.lines.includes("run-queue: [two] two waits off its slot for one to merge, then goes on with phase 2; the slot is free for another story"), w.lines.join("\n"));
    assert.ok(!w.started.includes("two:2"), "two waits while one runs");
    releaseOne();
    await until(() => w.started.includes("two:2"));
    assert.equal(w.story("two").held, undefined, "the hold is cleared");
    assert.ok(!w.phases.includes("three:1"), "two comes back while three's phase still runs");
    releaseThree();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.merges[0], "one");
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("holds a story taken up after a held one for it when their footprints overlap, so the held one keeps its turn", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    mapPaths(w, { one: ["scripts/a.ts"], two: ["scripts/a.ts", "scripts/b.ts"], three: ["scripts/b.ts"] });
    const releaseOne = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("three").held !== undefined);
    assert.equal(w.story("two").held?.by, "one");
    assert.deepEqual(w.story("three").held, { by: "two", paths: ["scripts/b.ts"], why: "footprint", at: "2026-12-05" });
    assert.deepEqual(w.started, ["one:1", "two:1", "three:1"]);
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two", "three"]);
  });

  it("pauses the later story at its next phase when both run branches change one file, until the other merges", async () => {
    const w = parallelWorld(["one", "two"]);
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.story("two").held !== undefined);
    assert.deepEqual(w.story("two").held, { by: "one", paths: ["scripts/shared.ts"], why: "drift", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [two] drift: two and one both change scripts/shared.ts; two waits for one"), w.lines.join("\n"));
    assert.ok(await pending(run));
    assert.ok(!w.started.includes("two:2"), "two pauses before its next phase");
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two"]);
    assert.equal(w.lines.filter((l) => l.includes("drift:")).length, 1, "one's phases find the overlap already recorded");
    const lines = w.lines.map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: "));
    assert.ok(lines.indexOf("run-queue: one merged into main") < lines.findIndex((l) => l.startsWith("run-queue: two phase 2 (cap 6) starts")), w.lines.join("\n"));
  });

  it("does not hold on a grammar page both run branches change only inside its generated blocks", async () => {
    const w = parallelWorld(["one", "two"]);
    const page = "docs/grammar/beginner/joins.md";
    const text = (readBy: string, prose: string): string =>
      ["# Joins", "<!-- read-by (generated: npm run page-readers -- --write; do not edit)", readBy, "-->", prose].join("\n");
    const shown: Record<string, string> = { base: text("old", "Prose."), "run/one": text("new", "Prose."), "run/two": text("new", "Prose, edited.") };
    w.gitHook = (_cwd, args) => {
      if (args[0] === "diff" && args[3]?.startsWith("main...run/")) return { ok: true, out: `${page}\0` };
      if (args[0] === "merge-base" && args[2]?.startsWith("run/")) return { ok: true, out: "base" };
      if (args[0] === "show" && args[1]?.endsWith(`:${page}`)) return { ok: true, out: shown[args[1].split(":")[0]!]! };
      return null;
    };
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.started.includes("two:2"));
    assert.equal(w.story("two").held, undefined);
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => l.includes("drift:")), w.lines.join("\n"));
  });

  it("pauses the later of two overlapping run branches while a third slot runs on", async () => {
    const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
    const changes: Record<string, string> = { one: "scripts/shared.ts\0", two: "scripts/other.ts\0", three: "scripts/shared.ts\0" };
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: changes[args[3].slice("main...run/".length)] ?? "" } : null);
    const releases = Object.fromEntries(["one", "two", "three"].map((id) => [id, w.gate(id, "1")]));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => ["one", "two", "three"].every((id) => w.started.includes(`${id}:1`)));
    releases["three"]!();
    await until(() => w.story("three").held !== undefined);
    assert.deepEqual(w.story("three").held, { by: "one", paths: ["scripts/shared.ts"], why: "drift", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] drift: three and one both change scripts/shared.ts; three waits for one"), w.lines.join("\n"));
    assert.equal(w.story("two").held, undefined, "two overlaps neither");
    releases["two"]!();
    await until(() => w.merges.includes("two"));
    assert.ok(w.started.includes("two:2"), "two runs on to its next phase and merges");
    assert.ok(!w.started.includes("three:2"), "three pauses before its next phase");
    assert.ok(await pending(run));
    releases["one"]!();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one", "three"]);
    assert.equal(w.lines.filter((l) => l.includes("drift:")).length, 1, "the other phases find the overlap already recorded, and two none");
  });

  it("records when each story was first taken up, and orders the drift check by it across runs", async () => {
    const w = parallelWorld(["one", "two"]);
    // As a reload finds them: two was taken up before one, though one comes first in the backlog.
    seedState(w.root, "two", { takenUp: "2026-12-04T00:00:00.000Z" });
    seedState(w.root, "one", { takenUp: "2026-12-04T00:00:01.000Z" });
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.story("one").held !== undefined);
    assert.deepEqual(w.story("one").held, { by: "two", paths: ["scripts/shared.ts"], why: "drift", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [two] drift: two and one both change scripts/shared.ts; one waits for two"), w.lines.join("\n"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one"]);
    assert.equal(w.story("one").takenUp, "2026-12-04T00:00:01.000Z", "a recorded time is kept");
  });

  it("gives each story taken up a time after every other's, even when the clock stands still", async () => {
    const w = parallelWorld(["one", "two"]);
    const releaseOne = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("two:1"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    const [one, two] = [w.story("one").takenUp, w.story("two").takenUp];
    assert.ok(one !== undefined && two !== undefined && one < two, `${one} < ${two}`);
  });

  it("refuses a hold that would close a loop of holds, and logs the loop", () => {
    const w = parallelWorld(["one", "two", "three"]);
    const running = { status: "running" as const, phases: [phaseName("1")], phase: phaseName("1"), rest: false, finished: [] };
    putRun(w.root, "one", { ...running, held: { by: "two", paths: ["a.ts"], why: "drift", at: "2026-12-05" } });
    putRun(w.root, "two", { ...running, held: { by: "three", paths: ["b.ts"], why: "drift", at: "2026-12-05" } });
    const tr = new QueueRun(w.deps, { resume: false });
    // The store refuses the hold that closes the loop, and leaves the record as it was.
    assert.throws(() => tr.apply({ kind: "held", id: "three", for: "one", paths: ["c.ts"], why: "footprint" }), (e) => e instanceof RunError && /a loop of holds: one waits for two waits for three waits for one/.test(e.message));
    assert.equal(hold(tr, "three", "one", ["c.ts"], "footprint"), false);
    assert.equal(w.story("three").held, undefined);
    assert.ok(w.lines.includes("run-queue: three not held for one: one waits for two waits for three, so a hold would wait forever; the merges take turns and a rebase settles c.ts"), w.lines.join("\n"));
  });

  it("holds the story with phases left when the other's are done, whichever was taken up first", async () => {
    const w = parallelWorld(["one", "two"]);
    w.outcomesBy = { two: ["DONE"] };
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseTwo();
    await until(() => w.merges.includes("two"));
    assert.ok(w.lines.includes("run-queue: [two] drift: two and one both change scripts/shared.ts; one waits for two"), w.lines.join("\n"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one"]);
  });

  it("lifts a drift hold once the held story's phases are done, so it merges without waiting", async () => {
    const w = parallelWorld(["one", "two"]);
    w.outcomesBy = { two: ["DONE"] };
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "1");
    const releaseOneP2 = w.gate("one", "2");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    releaseOne();
    await until(() => w.story("two").held !== undefined);
    assert.equal(w.story("two").held?.by, "one", "two still runs its only phase, so it is the one held");
    releaseTwo();
    await until(() => w.merges.includes("two"));
    assert.ok(w.lines.includes("run-queue: [two] two no longer held for one: its phases are done, so it does not wait to merge"), w.lines.join("\n"));
    assert.ok(!w.merges.includes("one"), "two merges while one's last phase still runs");
    releaseOneP2();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one"]);
  });

  it("starts a story's phase while the reading is below the ceiling, counting nothing for another slot's running phase", async () => {
    const w = parallelWorld(["one", "two"], { phases: 1 });
    w.limits = limitsOf({ ceiling: 11 }, { parallel: 2 });
    w.usage = [10.9];
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("two:1"));
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.started].sort(), ["one:1", "two:1"]);
  });

  it("stops the story whose reading is at the ceiling, and lets the phase running in another slot finish", async () => {
    const w = parallelWorld(["one", "two"], { phases: 1 });
    w.limits = limitsOf({ ceiling: 11 }, { parallel: 2 });
    w.usageAt = (label) => (label === "before two.md phase 1" ? { used: 11, resetsAt: 1 } : null);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("two").stop !== undefined);
    release();
    assert.equal(await run, 3, w.lines.join("\n"));
    assert.equal(w.story("two").stop!.reason, "window: the 7-day window is at 11%, ceiling 11%. Resume after the window frees up");
    assert.deepEqual(w.started, ["one:1"]);
    assert.deepEqual(w.phases, ["one:1"], "one's running phase finishes");
  });

  it("records a step taken while both slots are busy as shared, and none with one slot", async () => {
    const w = parallelWorld(["one", "two"]);
    const releases = [w.gate("one", "1"), w.gate("two", "1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    for (const release of releases) release();
    assert.equal(await run, 0);
    // The world's readings stay at 10% and all reset at epoch second 1.
    const reading = { used: 10, resets_at: "1970-01-01T00:00:01.000Z" };
    for (const id of ["one", "two"]) assert.deepEqual(w.story(id).spent!.find((e) => e.step === "phase 1"), { id: "runner-1", step: phaseStep(phaseName("1")), before: reading, after: reading, usd: 0, shared: true, model: "opus" });
    const alone = world(["alpha"]);
    alone.usage = [10];
    assert.equal(await new QueueRun(alone.deps, { resume: false }).run(), 0);
    assert.ok(alone.story("alpha").spent!.length > 0 && alone.story("alpha").spent!.every((e) => e.shared === undefined));
  });

  it("passes over a story in the cloud and runs the next ready one", async () => {
    const w = parallelWorld(["one", "two"]);
    toCloud(w, "one");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two"]);
    assert.ok(!w.started.some((s) => s.startsWith("one:")), "one stays in the cloud");
    assert.ok(w.lines.some((l) => /one +blocked in cloud/.test(l)), w.lines.join("\n"));
  });

  it("holds a story of the same epic as one in the cloud, with no slot busy", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    toCloud(w, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.ok(w.lines.some((l) => /beta +blocked same epic as alpha/.test(l)), w.lines.join("\n"));
  });

  it("holds a story of the same epic as one a session build claimed, and never takes up the claimed one", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    putStory(w.root, storyOf("alpha", { epic: "alpha-epic.md", status: "running", priority: 1 }), { phases: ["1"], phase: "1" });
    seedSessionBuild(w.root, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.ok(w.lines.some((l) => /beta +blocked same epic as alpha/.test(l)), w.lines.join("\n"));
  });

  it("takes up a released claim's story at its phase once the claim is dropped", () => {
    const w = world(["one"]);
    putStory(w.root, storyOf("one", { status: "planned" }), { phases: ["1"], phase: "1" });
    seedSessionBuild(w.root, "one");
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, new Date())), null);
    sendCommand(w.root, { kind: "session-ended", id: storyId("one") }, "session");
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, new Date())), "one");
  });

  it("ends with 0 when the only open story is in the cloud", async () => {
    const w = world(["alpha"]);
    toCloud(w, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.ok(w.lines.some((l) => /alpha +blocked in cloud/.test(l)), w.lines.join("\n"));
  });

  it("does not take up a story past todo that is in the cloud", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, loneOf("one", { status: "planned", priority: 1 }), { phases: ["1"], phase: "1" });
    toCloud(w, "one");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.deepEqual(w.agents, []);
    assert.equal(w.story("one").status, "planned");
  });

  it("adds no event to a story in the cloud that stopped on its branch, with --resume too", async () => {
    for (const resume of [false, true]) {
      const w = parallelWorld(["one", "two"]);
      putStory(w.root, loneOf("one", { status: "running", priority: 1 }), { phases: ["1"], phase: "1" });
      seedCloud(w.root, "one");
      // The lifecycle as the copy of the story's branch left it: stopped in its phase.
      seedState(w.root, "one", { phases: ["1"], phase: "1", stop: { reason: "the window is spent", at: "2026-12-07T00:00:00.000Z" } }, "running");
      const own = () => w.store.events().filter((e) => e.subject.id === "one");
      const [before, record] = [own().length, JSON.stringify(w.store.story(storyId("one")))];
      assert.equal(await new QueueRun(w.deps, { resume }).run(), 0, w.lines.join("\n"));
      assert.deepEqual(w.merges, ["two"], `resume ${resume}: the story beside it runs`);
      assert.ok(!w.started.some((s) => s.startsWith("one:")) && !w.agents.some((a) => a.id === "one"), `resume ${resume}: ${JSON.stringify([w.started, w.agents.map((a) => `${a.id} ${a.role}`)])}`);
      assert.equal(own().length, before, `resume ${resume}: ${JSON.stringify(own().slice(before))}`);
      assert.equal(JSON.stringify(w.store.story(storyId("one"))), record, `resume ${resume}: the record is as it was`);
    }
  });

  it("never takes up a held cloud story, past todo or not", () => {
    const w = world(["alpha"]);
    toHeldCloud(w, "alpha", ["beta"]);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, new Date())), null);
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["1"], phase: "1" });
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, new Date())), null);
  });

  it("starts no other story of a held cloud story's epic", () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "done" }));
    toHeldCloud(w, "beta", ["alpha"]);
    addLone(w, "lone", 4);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, new Date())), "lone");
    assert.ok(w.lines.some((l) => /gamma +blocked same epic as beta/.test(l)), w.lines.join("\n"));
  });

  it("with --resume, resumes a parked blocker a held cloud story waits for, once its decision is answered", () => {
    const w = heldEpicWorld();
    const park = { at: "2026-12-07T00:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text: "Which?", recommendation: null, confidence: null }] };
    sendCommand(w.root, { kind: "parked", subject: { kind: "story", id: "alpha" }, park }, "runner");
    sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id: "alpha" }, n: 1, text: "settled", accepted: true, at: "2026-12-07T01:00:00.000Z" }, "user");
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, new Date())), "alpha");
    // Not a story beside it that the record does not wait for.
    putStory(w.root, storyOf("alpha", { status: "done" }));
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, new Date())), null);
  });

  it("carries on an unparked blocker a held cloud story waits for", () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["1"], phase: "1" });
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, new Date())), "alpha");
  });

  it("ends with 0 when only a held cloud story and the stories it holds back are open", async () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "done" }));
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.ok(w.lines.some((l) => /each is in the cloud or waits on one/.test(l)), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /gamma +blocked same epic as beta/.test(l)), w.lines.join("\n"));
  });

  it("bug P: counts a story held at todo off its slot and a stopped one --resume carries as under way, as the launch does", () => {
    // `alpha` stopped at todo, `beta` beside it in its epic; `gamma` held at todo for `x`, `delta` beside it in its epic.
    const w = world(["alpha", "gamma"], { settings: { parallel: 3 } });
    putStory(w.root, storyOf("x", { epic: null, priority: 3, status: "running" }), { phases: ["1"], phase: "1" });
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    putStory(w.root, storyOf("delta", { epic: "gamma-epic.md", priority: 2 }));
    seedState(w.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00.000Z" } });
    seedState(w.root, "gamma", { held: { by: "x", paths: ["src/a.ts"], why: "footprint", at: "2026-12-07T00:00:00.000Z" } });
    const q = new QueueRun(w.deps, { resume: true });
    const taken: string[] = [];
    // Each story picked takes a slot that never ends, as `fill` would start it.
    for (let s = q.pickNext(loadBacklog(w.root, new Date())); s && taken.length < 5; s = q.pickNext(loadBacklog(w.root, new Date()))) {
      taken.push(s);
      q.busy.push({ id: s, seq: taken.length, done: new Promise(() => {}) });
    }
    assert.deepEqual(taken.sort(), ["alpha", "x"], w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /beta +blocked same epic as alpha/.test(l)), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /delta +blocked same epic as gamma/.test(l)), w.lines.join("\n"));
  });
});
