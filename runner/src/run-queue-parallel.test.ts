import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { loadBacklog, type Story } from "./lib/backlog.ts";
import { PARALLEL_ZERO } from "./lib/backlog-queue.ts";
import { refillFileFront } from "./lib/backlog-standing.ts";
import { EPICS_DIR, phaseName, storyId } from "./lib/plan-paths.ts";
import { QueueRun } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { limitsOf, pending, storyOf, until, world, type World, type WorldOptions, putStory } from "./lib/run-queue-world.ts";
import { seedCloud, seedSessionBuild, seedState } from "./lib/backlog-store-seed.ts";
import { sendCommand } from "./lib/run-queue-store.ts";
import { phaseStep } from "./lib/backlog-schemas.ts";
import { readPause } from "./lib/story-cut.ts";
import { replayAsync } from "./lib/git-replay.ts";
import { gitLines, loneOf, RUNNER_FILE, SCENES } from "./lib/git-scenes/run-queue-parallel.ts";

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
 * on the run branch before it, and the store takes the merge's steps and then *done*, with a wait for the merge lock
 * (`merge-waited`) when another slot's merge held it, and then the spend of the optimize that follows the merge.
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
  assert.deepEqual(steps.filter((s) => s !== "merge-waited" && s !== "moved"), ["rebase", "merge", "fold", "cleanup", "done", "spend-recorded"]);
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
    // The story under way in the busy slot is never logged as passed over.
    assert.ok(w.lines.some((l) => /story two \(p2\): passed over/.test(l)), w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => /story one \(p1\): passed over|^run-queue: {2}one +under way/.test(l)), w.lines.join("\n"));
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

  it("falls back to the story sharing the fewest areas when every ready story shares one, and logs the areas it shares", async () => {
    const w = parallelWorld([]);
    putStory(w.root, loneOf("one", { priority: 1, areas: ["workflow"] }));
    putStory(w.root, loneOf("two", { priority: 2, areas: ["workflow"] }));
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.some((s) => s.startsWith("two:")));
    assert.ok(w.lines.includes("run-queue: no ready story has its areas free; taking two, which shares the fewest: area workflow with one under way"), w.lines.join("\n"));
    release();
    assert.equal(await run, 0);
  });

  it("starts a story beside a refill story under way, and a refill beside a story", async () => {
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
    await until(() => w.started.includes("two:1"));
    assert.ok(w.started.includes(`${id}:1`), "the refill and two run side by side");
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), [id, "two"].sort());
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

  it("a lowered parallel takes a slot at its story's next phase, and that story goes on before a new one once a slot frees", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 1 });
    releaseTwo();
    const line = "run-queue: two gives up its slot before phase 2: parallel is 1 and 2 stories are under way; it goes on before any new story once a slot frees";
    await until(() => w.lines.includes(line));
    assert.equal(w.story("two").status, "running", "two stays under way off its slot");
    assert.equal(w.story("two").held, undefined, "no hold is recorded");
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two", "three"]);
    assert.deepEqual(w.started, ["one:1", "two:1", "one:2", "two:2", "three:1", "three:2"]);
  });

  it("lowered with now, ends at once the step of the story it owes whose step began latest, with no pause mark, and a raise carries it on as its rest under --ended", async () => {
    const w = parallelWorld(["one", "two"]);
    const releaseOne = w.gate("one", "1");
    w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    w.limits = limitsOf({ ceiling: 98, parallelNow: true }, { parallel: 1 });
    w.pollNow();
    await until(() => w.lines.some((l) => l.includes("two gives up its slot at phase 1 (rest): parallel 1 was lowered with now")));
    assert.deepEqual(w.ended, ["two process"], "one, whose step began first, runs on");
    assert.equal(w.limits!.parallelNow, false, "the runner clears the key");
    assert.equal(readPause(w.root, "two"), null, "no pause mark");
    assert.equal(w.story("two").spent?.at(-1)?.interrupted, true);
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 2 });
    w.tickNow();
    await until(() => w.started.filter((s) => s === "two:1").length === 2);
    assert.equal(w.owners.find((o) => o.phase === "two:1" && o.rest)?.ended, true, "the rest goes out under --ended");
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
  });

  it("gives up only the slots over a lowered parallel when the stories reach their next phase together", async () => {
    const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
    const releases = ["one", "two", "three"].map((id) => w.gate(id, "1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.length === 3);
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 1 });
    releases.forEach((release) => release());
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.lines.filter((l) => l.includes("gives up its slot before phase 2")).length, 2, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("asks for no story again while parallel stays where it is and none is ready, logging nothing", async () => {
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

  it("fills a free slot at the next read once a story gets a priority, while the story under way still runs", async () => {
    const w = parallelWorld(["one"]);
    addLone(w, "two", null);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.ticks.length > 0);
    w.tickNow();
    await until(() => w.ticks.length > 1);
    assert.deepEqual(w.started, ["one:1"], "two has no priority yet");
    addLone(w, "two", 2);
    w.tickNow();
    await until(() => w.started.includes("two:1"));
    assert.deepEqual(w.phases.filter((p) => p.startsWith("one:")), [], "one's gated phase has not ended");
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
  });

  it("fills a free slot at the next read once a global story a session build claimed beside a story lands, while the story still runs", async () => {
    const w = parallelWorld(["one"]);
    const refill = { ...loneOf("g", { priority: 2 }), global: true, status: "running" as const };
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.ticks.length > 0);
    // A session build forced beside one claims global story g, and two becomes ready while it is under way.
    putStory(w.root, refill, { phases: ["1"], phase: "1" });
    seedSessionBuild(w.root, refill.id);
    addLone(w, "two", 3);
    const lines = w.lines.length;
    for (let i = 2; i <= 3; i++) {
      w.tickNow();
      await until(() => w.ticks.length >= i);
    }
    assert.deepEqual(w.started, ["one:1"], "two waits for g");
    assert.deepEqual(w.lines.slice(lines), [], "no pick logged while g is under way");
    // The session build lands g: its claim goes and the story is done.
    seedSessionBuild(w.root, refill.id, null);
    putStory(w.root, { ...refill, status: "done" });
    w.tickNow();
    await until(() => w.started.includes("two:1"));
    assert.deepEqual(w.phases.filter((p) => p.startsWith("one:")), [], "one's gated phase has not ended");
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
  });

  it("asks for no story again while a stop after holds every start, logging the hold once", async () => {
    const w = parallelWorld(["one", "two"]);
    const release = w.gate("one", "1");
    w.limits = limitsOf({ ceiling: 98, stopAfter: "one" }, { parallel: 2 });
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.ticks.length > 0);
    const lines = w.lines.length;
    for (let i = 2; i <= 4; i++) {
      w.tickNow();
      await until(() => w.ticks.length >= i);
    }
    assert.deepEqual(w.lines.slice(lines), [], "no pick logged between the reads");
    assert.deepEqual(w.started, ["one:1"]);
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one"]);
  });

  it("does not reload on a merge that changes the runner's code at parallel 2, logs the skip and notes the code as stale", async () => {
    const { result: r } = await replayAsync(SCENES, "reloadSkip");
    const { w } = r;
    assert.ok(r.waits, "the run waits for two's running phase");
    assert.deepEqual(r.twoPhases, [], "two's gated phase has not ended");
    assert.equal(r.exit, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "three", "two"]);
    const skip = `run-queue: one changed the runner's code (${RUNNER_FILE}); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)`;
    assert.equal(w.lines.filter((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: ") === skip).length, 1, w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => l.includes("reload after")), w.lines.join("\n"));
    assert.deepEqual(w.staleMarks, [`one ${RUNNER_FILE}`]);
  });

  it("logs once why a free slot starts no story while a flagged story's reload waits for the other slot", async () => {
    const { result: r } = await replayAsync(SCENES, "reloadHold");
    const { w } = r;
    const hold = /^run-queue: a slot is free, but no story starts beside two: reload asked by runner \(story flag: one\) at .*; the runner reloads at their next phase$/;
    assert.ok(w.lines.some((l) => l.endsWith(` one asks the runner to reload: story flag; the merge changed ${RUNNER_FILE}`)), w.lines.join("\n"));
    assert.ok(r.waits, "the run waits for two's running phase");
    assert.equal(r.exit, RELOAD_EXIT);
    assert.equal(w.lines.filter((l) => hold.test(l)).length, 1, "the hold is logged once");
    assert.ok(!w.phases.includes("two:2"), "two is set down at its next phase boundary");
    assert.equal(w.story("three").status, "todo", "three never started");
  });

  it("with autoReload on, a code change on main starts a story's next phase while another story runs, and reloads before a new story starts", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 2, autoReload: true });
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    w.mainChanges = [RUNNER_FILE];
    releaseTwo();
    // Two goes on with its second phase, then merges, while one's first phase runs.
    await until(() => w.merges.includes("two"));
    await until(() => w.lines.some((l) => l.includes("a slot is free, but no story starts beside one: autoReload is on")));
    assert.deepEqual(w.phases.filter((p) => p.startsWith("one:")), [], "one's gated phase has not ended");
    assert.ok(await pending(run));
    releaseOne();
    assert.equal(await run, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "two:2"], "one is set down at its next phase, and three never started");
    assert.deepEqual([w.story("one").status, w.story("three").status], ["running", "todo"]);
  });

  it("an automatic reload leaves a story waiting in its slot while another runs, and comes at the other's next phase, which the waiting one does not hold up", async () => {
    const w = parallelWorld(["one", "two"]);
    w.limits = limitsOf({ ceiling: 11 }, { parallel: 2, autoReload: true });
    w.usageAt = (label) => (label === "before two.md phase 1" ? { used: 11, resetsAt: 1 } : null);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0 && w.started.includes("one:1"));
    w.mainChanges = [RUNNER_FILE];
    const ticks = w.ticks.length;
    w.tickNow();
    await until(() => w.ticks.length > ticks + 1);
    const setDown = (id: string): boolean => w.lines.some((l) => l.includes(`starting again before ${id} phase`));
    assert.equal(setDown("two"), false, "two waits on while one's phase runs");
    release();
    await until(() => setDown("one"));
    w.tickNow();
    assert.equal(await run, RELOAD_EXIT, w.lines.join("\n"));
    assert.deepEqual([w.started, setDown("two")], [["one:1"], true]);
  });

  it("a reload somebody asked for ends each slot at its next phase, another story running or not, and an automatic one the last slot's", async () => {
    for (const asked of [true, false]) {
      const w = parallelWorld(["one", "two"]);
      const releaseOne = w.gate("one", "1");
      const releaseTwo = w.gate("two", "1");
      const run = new QueueRun(w.deps, { resume: false }).run();
      await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
      w.mainChanges = [RUNNER_FILE];
      w.limits = limitsOf({ ceiling: 98, reload: asked }, { parallel: 2, autoReload: true });
      releaseTwo();
      const setDown = "starting again before two phase 2";
      await until(() => (asked ? w.lines.some((l) => l.includes(setDown)) : w.started.includes("two:2")));
      releaseOne();
      assert.equal(await run, RELOAD_EXIT, w.lines.join("\n"));
      assert.equal(w.lines.some((l) => l.includes(setDown)), asked, w.lines.join("\n"));
      assert.equal(w.started.includes("two:2"), !asked);
    }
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
    assert.equal(await run, 0, w.lines.join("\n"));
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
    // one's merge is refused, a runner stop, while two's first phase still runs.
    let refuse = true;
    w.gitHook = (cwd, args) => (refuse && cwd === w.root && args[0] === "merge" && args[1] === "--no-ff" ? { ok: false, out: "fatal: You have not concluded your merge (MERGE_HEAD exists).", reason: "other" } : null);
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("one").stop !== undefined && w.started.includes("two:1"));
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, 3, w.lines.join("\n"));
    assert.match(w.story("one").stop!.reason, /^git merge --no-ff run\/one refused: /);
    assert.equal(w.story("two").stop, undefined, "two records no stop");
    assert.equal(w.story("two").phase, "2", "two is held at its next phase");
    assert.deepEqual(w.merges, []);
    refuse = false;
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.ok(!w.phases.slice(3).includes("two:1"), "two goes on at 2");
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

  it("holds no story when two stories' maps and run branches overlap: each goes on with its next phase, and a rebase takes the other's merge in", async () => {
    const { result: r } = await replayAsync(SCENES, "overlap");
    const { w } = r;
    assert.equal(r.held, undefined, "no hold is recorded");
    assert.ok(!r.oneMerged, "two's second phase starts while one's first still runs");
    assert.equal(r.exit, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one"]);
    assert.ok(!w.lines.some((l) => / held for |drift:/.test(l)), w.lines.join("\n"));
    const git = gitLines(w);
    const merged = git.indexOf("main merge --no-ff --no-edit -m two: merge run/two run/two");
    assert.ok(merged >= 0 && git.indexOf("wt/one rebase main") > merged, git.join("\n"));
  });

  it("lifts a hold an older runner recorded, logs it, and runs the story on", async () => {
    const w = parallelWorld(["one", "two"]);
    seedState(w.root, "two", { held: { by: "one", paths: ["a.ts"], why: "footprint", at: "2026-12-05" } });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: [two] two: lifted its hold for one, recorded by an older runner; a rebase takes the other story in"), w.lines.join("\n"));
    assert.equal(w.story("two").held, undefined);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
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

  it("holds the story whose reading is at the ceiling in its slot, with nothing recorded, and lets the phase running in another slot finish", async () => {
    const w = parallelWorld(["one", "two"], { phases: 1 });
    w.limits = limitsOf({ ceiling: 11 }, { parallel: 2 });
    let full = true;
    w.usageAt = (label) => (full && label === "before two.md phase 1" ? { used: 11, resetsAt: 1 } : null);
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0 && w.started.includes("one:1"));
    assert.deepEqual([w.waitMarks, w.started, w.story("two").stop], [["two for the ceiling: the 7-day window is at 11%, ceiling 11%"], ["one:1"], undefined]);
    release();
    await until(() => w.merges.includes("one"));
    assert.deepEqual(w.phases, ["one:1"], "one's running phase finishes, and two still waits");
    full = false;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.phases, [...w.merges].sort()], [["one:1", "two:1"], ["one", "two"]]);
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
    const w = world(["alpha"], { settings: { parallel: 2 } });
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
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, w.deps.now())), null);
    sendCommand(w.root, { kind: "session-ended", id: storyId("one") }, "session");
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, w.deps.now())), "one");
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
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, w.deps.now())), null);
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["1"], phase: "1" });
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, w.deps.now())), null);
  });

  it("with --resume, resumes a parked blocker a held cloud story waits for, once its decision is answered", () => {
    const w = heldEpicWorld();
    const park = { at: "2026-12-07T00:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text: "Which?", recommendation: null, confidence: null }] };
    sendCommand(w.root, { kind: "parked", subject: { kind: "story", id: "alpha" }, park }, "runner");
    sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id: "alpha" }, n: 1, text: "settled", accepted: true, at: "2026-12-07T01:00:00.000Z" }, "user");
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, w.deps.now())), "alpha");
    // Not a story beside it that the record does not wait for.
    putStory(w.root, storyOf("alpha", { status: "done" }));
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root, w.deps.now())), null);
  });

  it("carries on an unparked blocker a held cloud story waits for", () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["1"], phase: "1" });
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root, w.deps.now())), "alpha");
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

  it("bug P: counts a stopped story --resume carries as under way, as the launch does", () => {
    // `alpha` stopped at todo, `beta` beside it in its epic; `gamma` ready at todo, `delta` beside it in its epic.
    const w = world(["alpha", "gamma"], { settings: { parallel: 3 } });
    putStory(w.root, storyOf("x", { epic: null, priority: 3, status: "running" }), { phases: ["1"], phase: "1" });
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    putStory(w.root, storyOf("delta", { epic: "gamma-epic.md", priority: 2 }));
    seedState(w.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00.000Z" } });
    const q = new QueueRun(w.deps, { resume: true });
    const taken: string[] = [];
    // Each story picked takes a slot that never ends, as `fill` would start it.
    for (let s = q.pickNext(loadBacklog(w.root, w.deps.now())); s && taken.length < 5; s = q.pickNext(loadBacklog(w.root, w.deps.now()))) {
      taken.push(s);
      q.busy.push({ id: s, seq: taken.length, done: new Promise(() => {}) });
    }
    assert.deepEqual(taken.sort(), ["alpha", "gamma", "x"], w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /beta +blocked same epic as alpha/.test(l)), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /delta +blocked same epic as gamma/.test(l)), w.lines.join("\n"));
  });
});

/** Story `id`, lone at priority 9 and under way, claimed by a session build in the world's store: it counts against `parallel`. */
function claim(w: World, id: string): Story {
  const story = { ...loneOf(id, { priority: 9 }), status: "running" as const };
  putStory(w.root, story, { phases: ["1"], phase: "1" });
  seedSessionBuild(w.root, story.id);
  return story;
}

/** Drops the session build's claim on `story` as its landing does: the claim goes, and the story is done. */
function land(w: World, story: Story): void {
  seedSessionBuild(w.root, story.id, null);
  putStory(w.root, { ...story, status: "done" });
}

describe("run-queue parallel 0 and the room", () => {
  it("lowered to 0, each story gives its slot up at its next phase; at 0 none starts, nor one carried on, the runner idling alive; a raise carries them on first within a poll", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    w.endIdle = false;
    const releases = ["one", "two"].map((id) => w.gate(id, "1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.length === 2);
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 0 });
    releases.forEach((release) => release());
    await until(() => w.idleMarks.length > 0);
    assert.deepEqual(w.idleMarks, [PARALLEL_ZERO]);
    assert.equal(w.lines.filter((l) => / gives up its slot before phase 2: parallel is 0 and /.test(l)).length, 2, w.lines.join("\n"));
    assert.deepEqual([w.story("one").status, w.story("two").status, w.story("three").status], ["running", "running", "todo"]);
    for (let i = 0; i < 3; i++) {
      const ticks = w.ticks.length;
      w.tickNow();
      await until(() => w.ticks.length > ticks);
    }
    assert.ok(await pending(run), "the runner stays alive with its slots empty");
    assert.deepEqual(w.started, ["one:1", "two:1"], "no story starts, nor one carried on");
    assert.equal(w.lines.filter((l) => l === `run-queue: idle: ${PARALLEL_ZERO}`).length, 1, "the reason is logged once");
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 1 });
    w.endIdle = true;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.started, ["one:1", "two:1", "one:2", "two:2", "three:1", "three:2"], "the stories carried on go first");
  });

  it("lowered to 0, a story whose phases are all done keeps its slot through its merge, and the runner then idles", async () => {
    const w = parallelWorld(["one", "two"], { phases: 1 });
    const releases = ["one", "two"].map((id) => w.gate(id, "1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.length === 2);
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 0 });
    releases.forEach((release) => release());
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.ok(!w.lines.some((l) => l.includes("gives up its slot")), w.lines.join("\n"));
    assert.deepEqual(w.idleMarks, [PARALLEL_ZERO, "-"]);
  });

  it("counts a session build's claim against parallel: a claim that leaves no room ends no slot, and no story starts until it is released", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.length === 2);
    const c = claim(w, "c");
    releaseTwo();
    await until(() => w.merges.includes("two"));
    await until(() => w.lines.some((l) => l.endsWith("no story starts beside one: the stories in slots and the session builds (c) fill parallel 2")));
    assert.ok(!w.lines.some((l) => l.includes("gives up its slot")), "the claim ends no slot");
    assert.deepEqual(w.started, ["one:1", "two:1", "two:2"]);
    land(w, c);
    w.tickNow();
    await until(() => w.started.includes("three:1"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("a lowered parallel owes the slots it is below the stories in slots and the claims; a claim released meanwhile lowers what is owed, and a later one adds nothing", async () => {
    const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
    const releases = ["one", "two", "three"].map((id) => w.gate(id, "1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.length === 3);
    const c = claim(w, "c");
    // Three in slots and one claim over parallel 2: two slots owed.
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 2 });
    releases[0]!();
    await until(() => w.lines.some((l) => l.includes("one gives up its slot before phase 2: parallel is 2 and 3 stories are under way beside 1 session build;")));
    // The claim released, two in slots fill parallel 2: the next poll owes none; a claim made then adds nothing.
    land(w, c);
    const ticks = w.ticks.length;
    w.tickNow();
    await until(() => w.ticks.length > ticks);
    claim(w, "d");
    releases[1]!();
    releases[2]!();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.lines.filter((l) => l.includes("gives up its slot")).length, 1, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });
});
