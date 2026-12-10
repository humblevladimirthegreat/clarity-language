import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { loadBacklog, type Story } from "./lib/backlog.ts";
import { refillFront } from "./lib/backlog-standing.ts";
import { EPICS_READY_DIR, newPlanFile } from "./lib/plan-paths.ts";
import { hold } from "./lib/run-queue-planning.ts";
import { RunError } from "./lib/run-queue-life.ts";
import { QueueRun } from "./run-queue.ts";
import { RELOAD_EXIT } from "./lib/run-queue-modes.ts";
import { addLone, limitsOf, planWith, putRun, storyOf, world, type World, type WorldOptions, putStory } from "./lib/run-queue-world.ts";
import { seedCloud, seedState } from "./lib/backlog-store-seed.ts";
import { sendCommand } from "./lib/run-queue-store.ts";

/** Yields to the event loop until `done` holds, failing after many turns. */
async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/** Whether `p` is still pending once every queued task has had its turn. */
async function pending(p: Promise<unknown>): Promise<boolean> {
  const mark = Symbol("pending");
  await new Promise((resolve) => setImmediate(resolve));
  return (await Promise.race([p, Promise.resolve(mark)])) === mark;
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

/** A plan of `phases` phases, each a wave of `units` units. */
function planOf(phases: number, units: number): string {
  const letters = "abcdefgh".slice(0, units).split("");
  const bullets = Array.from({ length: phases }, (_, i) => `- **P${i + 1}, part ${i + 1} (wave: ${letters.map((l) => `U${i + 1}${l}`).join(", ")}).** Text.`);
  const unitLines = Array.from({ length: phases }, (_, i) => letters.map((l) => `**U${i + 1}${l} one.** proposal-worker, opus, high.`).join("\n\n"));
  return planWith(1).replace(/### Phases[\s\S]*$/, `### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${unitLines.join("\n\n")}\n`);
}

/** A plan of `phases` phases whose every unit may edit `paths`. */
function planEditing(phases: number, paths: string[]): string {
  return planWith(phases).replace(/^(\*\*U\d+[ab] .*)$/gm, `$1\n**May edit:** ${paths.map((p) => `\`${p}\``).join(", ")}`);
}

/**
 * Runs `one` and `two`, each planning one phase that may edit its own paths, with `two`'s planner result given
 * `result`; `one`'s phase waits until `two` is held. Returns the world and the git calls in order, `<where> <args>`.
 */
async function heldRun(paths: Record<"one" | "two", string[]>, result: Record<string, unknown> = {}): Promise<{ w: World; why: string | undefined }> {
  const w = parallelWorld(["one", "two"]);
  w.planHook = (launch) => ({ plan: planEditing(1, paths[launch.id as "one" | "two"]), result: launch.id === "two" ? result : {} });
  const git: string[] = [];
  w.gitHook = (cwd, args) => {
    git.push(`${cwd === w.root ? "main" : cwd.slice(w.root.length + 1)} ${args.join(" ")}`);
    return null;
  };
  const release = w.gate("one", "P1");
  const run = new QueueRun(w.deps, { resume: false }).run();
  await until(() => w.story("two").held !== undefined);
  const why = w.story("two").held?.why;
  assert.equal(w.story("two").held?.by, "one");
  assert.equal(w.story("two").status, "planned");
  assert.deepEqual(w.started, ["one:P1"], "two waits for one");
  release();
  assert.equal(await run, 0, w.lines.join("\n"));
  assert.deepEqual(w.merges, ["one", "two"]);
  assert.equal(w.story("two").held, undefined, "the hold is cleared");
  const merged = git.indexOf("main merge --no-ff --no-edit -m one: merge run/one run/one");
  const rebase = git.indexOf("wt/two rebase main");
  assert.ok(merged >= 0 && rebase > merged, git.join("\n"));
  const lines = w.lines.map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: "));
  assert.ok(lines.indexOf("run-queue: one merged into main") < lines.findIndex((l) => l.startsWith("run-queue: two phase P1 of 1 starts")), w.lines.join("\n"));
  return { w, why };
}

/**
 * Makes story `id`'s first planner launch wait until `ready` holds, so the plans of the stories started before it are
 * written and their phases under way when it plans.
 */
function planWhen(w: World, id: string, ready: () => boolean): void {
  const { agent } = w.deps;
  w.deps.agent = async (launch) => {
    if (launch.id === id && launch.role === "planner" && !launch.tag) await until(ready);
    return agent(launch);
  };
}

/**
 * Starts a `parallel` 3 run of `one`, `two` and `three`, each planning one phase that may edit its own paths, with
 * `one`'s and `two`'s phases gated and `three` planning once both run. Returns the world, the run and the releases.
 */
function threeSlots(paths: Record<"one" | "two" | "three", string[]>): { w: World; run: Promise<number>; releaseOne: () => void; releaseTwo: () => void } {
  const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
  w.planHook = (launch) => ({ plan: planEditing(1, paths[launch.id as "one" | "two" | "three"]) });
  planWhen(w, "three", () => w.started.includes("one:P1") && w.started.includes("two:P1"));
  const releaseOne = w.gate("one", "P1");
  const releaseTwo = w.gate("two", "P1");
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
  "- **P1, the scout and the writer.** Units: R1, R2.",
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
const REFILL_STORY: Story = { ...refillFront("opt.md"), id: "opt-refill-2026-12-05", priority: 2, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" };

describe("run-queue parallel slots", () => {
  it("holds a gated phase until its release, then finishes the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const release = w.gate("alpha", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:P1"));
    assert.ok(await pending(run), "the run waits on the gated phase");
    assert.deepEqual(w.started, ["alpha:P1"]);
    assert.deepEqual(w.phases, [], "the gated phase has not ended");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.started, ["alpha:P1", "alpha:P2"]);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("runs two unrelated stories' phases at once, merges them one at a time and prefixes each slot's lines", async () => {
    const w = parallelWorld(["one", "two"]);
    const releases = [w.gate("one", "P1"), w.gate("two", "P1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    assert.deepEqual(w.phases, [], "neither gated phase has ended");
    for (const release of releases) release();
    assert.equal(await run, 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    mergedAlone(w, "one", ["two"]);
    mergedAlone(w, "two", ["one"]);
    for (const id of ["one", "two"]) {
      assert.ok(w.lines.includes(`run-queue: [${id}] ${id} phase P1 DONE`), w.lines.join("\n"));
      assert.ok(!w.lines.some((l) => l.startsWith(`run-queue: ${id} `)), `a line of ${id}'s slot has no prefix`);
    }
  });

  it("runs three unrelated stories' phases at once with parallel 3 and merges them one at a time", async () => {
    const ids = ["one", "two", "three"];
    const w = parallelWorld(ids, { settings: { parallel: 3 } });
    const releases = ids.map((id) => w.gate(id, "P1"));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => ids.every((id) => w.started.includes(`${id}:P1`)));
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
      assert.ok(w.lines.includes(`run-queue: [${id}] ${id} phase P1 DONE`), w.lines.join("\n"));
    }
  });

  it("passes over a second story of the same epic as the one under way", async () => {
    const w = world(["alpha"], { settings: { parallel: 2 } });
    w.usage = [10];
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    const release = w.gate("alpha", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("same epic as alpha")));
    assert.ok(!w.started.some((s) => s.startsWith("beta:")), "beta waits for alpha");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.merges, ["alpha", "beta"]);
  });

  it("passes over a story with an after path to the one under way", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, storyOf("two", { epic: null, priority: 2, after: ["one"], body: "Do two.\n\n**Design authority:** `docs/meta/two.md`\n" }));
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("after path to one")));
    assert.ok(!w.started.some((s) => s.startsWith("two:")), "two waits for one");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.merges, ["one", "two"]);
  });

  it("never logs the story under way in a busy slot as passed over", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, storyOf("two", { epic: null, priority: 2, after: ["one"], body: "Do two.\n\n**Design authority:** `docs/meta/two.md`\n" }));
    const release = w.gate("one", "P1");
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
    mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    putStory(w.root, { ...REFILL_STORY, priority: 1 });
    addLone(w, "two", 3);
    const { makeWorktree } = w.deps;
    w.deps.makeWorktree = (story) => {
      const made = makeWorktree(story);
      mkdirSync(join(w.deps.worktree(story), EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(w.deps.worktree(story), EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
      return made;
    };
    const release = w.gate(id, "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes(`${id} phase P1 of 1 starts`)));
    assert.ok(w.started.every((s) => s.startsWith(`${id}:`)), "two waits for the refill");
    // Ends the run once the refill has merged, before two could start.
    w.limits = limitsOf({ ceiling: 98, stories: 1 }, { parallel: 2 });
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, [id]);
  });

  it("holds a refill story while a story is under way", async () => {
    const w = parallelWorld(["one"]);
    mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    putStory(w.root, REFILL_STORY);
    const release = w.gate("one", "P1");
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
    putStory(w.root, storyOf("big", { epic: null, priority: 0.5, global: true, body: "Do big.\n\n**Design authority:** `docs/meta/big.md`\n" }));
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

  it("does not reload on a merge that changes the runner's code at parallel 2, logs the skip and notes the code as stale", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    let diffs = 0;
    w.gitHook = (_cwd, args) =>
      args[0] === "rev-parse" && args[1] === "HEAD"
        ? { ok: true, out: "abc123\n" }
        : args[0] === "diff" && args[1] === "--name-only" && args[3] === "abc123^1"
          ? { ok: true, out: diffs++ === 0 ? "scripts/lib/runner-lock.ts\0docs/x.md\0" : "docs/x.md\0" }
          : null;
    const releaseTwo = w.gate("two", "P1");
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
    putStory(w.root, storyOf("one", { epic: null, priority: 1, reload: true, body: "Do one.\n\n**Design authority:** `docs/meta/one.md`\n" }));
    w.gitHook = (_cwd, args) =>
      args[0] === "rev-parse" && args[1] === "HEAD" ? { ok: true, out: "abc123\n" } : args[0] === "diff" && args[1] === "--name-only" && args[3] === "abc123^1" ? { ok: true, out: "scripts/lib/runner-lock.ts\0" } : null;
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.merges.includes("one"));
    const hold = "run-queue: a slot is free, but no story starts beside two: reload after one (story flag; the merge changed scripts/lib/runner-lock.ts); the runner reloads at their next phase";
    await until(() => w.lines.includes(hold));
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, RELOAD_EXIT);
    assert.equal(w.lines.filter((l) => l === hold).length, 1, "the hold is logged once");
    assert.equal(w.story("three").status, "todo", "three never started");
  });

  it("stops the runner on a stop in one slot, holds the other at its next phase, and resumes both", async () => {
    const w = parallelWorld(["one", "two"]);
    w.outcomesBy = { one: ["no outcome"] };
    const releaseOne = w.gate("one", "P1");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    releaseOne();
    await until(() => w.story("one").stop !== undefined);
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, 3);
    assert.match(w.story("one").stop!.reason, /has no Outcome/);
    assert.equal(w.story("two").stop, undefined, "two records no stop");
    assert.equal(w.story("two").phase, "P2", "two is held at its next phase");
    assert.deepEqual(w.phases, ["one:P1", "two:P1"]);
    assert.deepEqual(w.merges, []);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.ok(!w.phases.slice(2).includes("two:P1"), "two goes on at P2");
    assert.ok(w.phases.slice(2).includes("one:P1:rest"), "one runs its stopped phase again");
  });

  it("gives each slot the whole unit cap and logs the workers line once at launch", async () => {
    const w = parallelWorld(["one", "two"], { unitCap: 4 });
    const { agent } = w.deps;
    w.deps.agent = async (launch) => {
      const done = await agent(launch);
      if (launch.role === "planner") writeFileSync(newPlanFile(launch.cwd, launch.id), planOf(2, 4));
      return done;
    };
    const releases = [w.gate("one", "P1"), w.gate("two", "P1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    for (const id of ["one", "two"]) assert.match(readFileSync(newPlanFile(w.deps.worktree(id), id), "utf8"), /wave: U1a, U1b, U1c, U1d\)/);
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

  it("holds a second plan whose footprint overlaps the first's, and starts it after the first merges and a rebase", async () => {
    const { w, why } = await heldRun({ one: ["scripts/a.ts", "scripts/shared.ts"], two: ["scripts/shared.ts"] });
    assert.equal(why, "footprint");
    assert.ok(w.lines.includes("run-queue: [two] two held for one: scripts/shared.ts"), w.lines.join("\n"));
    assert.ok(w.agents.some((a) => a.id === "two" && a.role === "planner" && a.prompt.includes("`scripts/shared.ts`")), "two's planner sees one's footprint");
  });

  it("holds a second plan when both touch one hub", async () => {
    const { w } = await heldRun({ one: ["data/lexicon-published.csv"], two: ["data/lexicon-compounds.csv"] });
    assert.ok(w.lines.includes("run-queue: [two] two held for one: data/lexicon-*.csv"), w.lines.join("\n"));
  });

  it("holds a plan whose planner reports overlaps, with no comparison", async () => {
    const { w, why } = await heldRun({ one: ["scripts/a.ts"], two: ["scripts/b.ts"] }, { overlaps: true, paths: ["scripts/a.ts"] });
    assert.equal(why, "overlaps");
    assert.ok(w.lines.includes("run-queue: [two] two held for one: scripts/a.ts"), w.lines.join("\n"));
  });

  it("holds a third plan for the first story when its footprint overlaps the first's alone, while the second runs on", async () => {
    const { w, run, releaseOne, releaseTwo } = threeSlots({ one: ["scripts/a.ts"], two: ["scripts/b.ts"], three: ["scripts/a.ts", "scripts/c.ts"] });
    await until(() => w.story("three").held !== undefined);
    assert.deepEqual(w.story("three").held, { by: "one", paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] three held for one: scripts/a.ts"), w.lines.join("\n"));
    assert.ok(w.agents.some((a) => a.id === "three" && a.role === "planner" && a.prompt.includes("`scripts/a.ts`") && a.prompt.includes("`scripts/b.ts`")), "three's planner sees both earlier footprints");
    releaseOne();
    await until(() => w.started.includes("three:P1"));
    assert.ok(w.lines.includes("run-queue: [three] three no longer held for one; going on with the plan budget check"), w.lines.join("\n"));
    assert.ok(!w.phases.includes("two:P1"), "three starts while two's phase still runs");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.merges[0], "one");
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("holds a third plan again for the second story once the first merges, when it overlaps both", async () => {
    const { w, run, releaseOne, releaseTwo } = threeSlots({ one: ["scripts/a.ts"], two: ["scripts/b.ts"], three: ["scripts/a.ts", "scripts/b.ts"] });
    await until(() => w.story("three").held !== undefined);
    assert.equal(w.story("three").held?.by, "one");
    releaseOne();
    await until(() => w.story("three").held?.by === "two");
    assert.deepEqual(w.story("three").held, { by: "two", paths: ["scripts/b.ts"], why: "footprint", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] three no longer held for one; two is still under way"), w.lines.join("\n"));
    assert.ok(await pending(run));
    assert.ok(!w.started.includes("three:P1"), "three waits for two");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two", "three"]);
    assert.equal(w.story("three").held, undefined, "the hold is cleared");
  });

  it("frees a held story's slot for the next story, and takes the held one up again once the story it waits for merges", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    const paths: Record<string, string[]> = { one: ["scripts/shared.ts"], two: ["scripts/shared.ts"], three: ["scripts/c.ts"] };
    w.planHook = (launch) => ({ plan: planEditing(1, paths[launch.id]!) });
    const releaseOne = w.gate("one", "P1");
    const releaseThree = w.gate("three", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("three:P1"));
    assert.deepEqual(w.story("two").held, { by: "one", paths: ["scripts/shared.ts"], why: "footprint", at: "2026-12-05" });
    assert.equal(w.story("two").status, "planned");
    assert.ok(w.lines.includes("run-queue: [two] two waits off its slot for one to merge, then goes on with the plan budget check; the slot is free for another story"), w.lines.join("\n"));
    assert.ok(!w.started.includes("two:P1"), "two waits while one runs");
    releaseOne();
    await until(() => w.started.includes("two:P1"));
    assert.equal(w.story("two").held, undefined, "the hold is cleared");
    assert.ok(!w.phases.includes("three:P1"), "two comes back while three's phase still runs");
    releaseThree();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.equal(w.merges[0], "one");
    assert.deepEqual([...w.merges].sort(), ["one", "three", "two"]);
  });

  it("holds a story taken up after a held one for it when their plans overlap, so the held one keeps its turn", async () => {
    const w = parallelWorld(["one", "two", "three"]);
    const paths: Record<string, string[]> = { one: ["scripts/a.ts"], two: ["scripts/a.ts", "scripts/b.ts"], three: ["scripts/b.ts"] };
    w.planHook = (launch) => ({ plan: planEditing(1, paths[launch.id]!) });
    const releaseOne = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("three").held !== undefined);
    assert.equal(w.story("two").held?.by, "one");
    assert.deepEqual(w.story("three").held, { by: "two", paths: ["scripts/b.ts"], why: "footprint", at: "2026-12-05" });
    assert.ok(w.agents.some((a) => a.id === "three" && a.role === "planner" && a.prompt.includes("`scripts/b.ts`")), "three's planner sees the held plan's footprint");
    assert.deepEqual(w.started, ["one:P1"]);
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two", "three"]);
  });

  it("pauses the later story at its next phase when both run branches change one file, until the other merges", async () => {
    const w = parallelWorld(["one", "two"]);
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "P1");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    releaseTwo();
    await until(() => w.story("two").held !== undefined);
    assert.deepEqual(w.story("two").held, { by: "one", paths: ["scripts/shared.ts"], why: "drift", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [two] drift: two and one both change scripts/shared.ts; two waits for one"), w.lines.join("\n"));
    assert.ok(await pending(run));
    assert.ok(!w.started.includes("two:P2"), "two pauses before its next phase");
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one", "two"]);
    assert.equal(w.lines.filter((l) => l.includes("drift:")).length, 1, "one's phases find the overlap already recorded");
    const lines = w.lines.map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: "));
    assert.ok(lines.indexOf("run-queue: one merged into main") < lines.findIndex((l) => l.startsWith("run-queue: two phase P2 of 2 starts")), w.lines.join("\n"));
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
    const releaseOne = w.gate("one", "P1");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    releaseTwo();
    await until(() => w.started.includes("two:P2"));
    assert.equal(w.story("two").held, undefined);
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(!w.lines.some((l) => l.includes("drift:")), w.lines.join("\n"));
  });

  it("pauses the later of two overlapping run branches while a third slot runs on", async () => {
    const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
    const changes: Record<string, string> = { one: "scripts/shared.ts\0", two: "scripts/other.ts\0", three: "scripts/shared.ts\0" };
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: changes[args[3].slice("main...run/".length)] ?? "" } : null);
    const releases = Object.fromEntries(["one", "two", "three"].map((id) => [id, w.gate(id, "P1")]));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => ["one", "two", "three"].every((id) => w.started.includes(`${id}:P1`)));
    releases.three!();
    await until(() => w.story("three").held !== undefined);
    assert.deepEqual(w.story("three").held, { by: "one", paths: ["scripts/shared.ts"], why: "drift", at: "2026-12-05" });
    assert.ok(w.lines.includes("run-queue: [three] drift: three and one both change scripts/shared.ts; three waits for one"), w.lines.join("\n"));
    assert.equal(w.story("two").held, undefined, "two overlaps neither");
    releases.two!();
    await until(() => w.merges.includes("two"));
    assert.ok(w.started.includes("two:P2"), "two runs on to its next phase and merges");
    assert.ok(!w.started.includes("three:P2"), "three pauses before its next phase");
    assert.ok(await pending(run));
    releases.one!();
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
    const releaseOne = w.gate("one", "P1");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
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
    const releaseOne = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("two:P1"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    const [one, two] = [w.story("one").takenUp, w.story("two").takenUp];
    assert.ok(one !== undefined && two !== undefined && one < two, `${one} < ${two}`);
  });

  it("refuses a hold that would close a loop of holds, and logs the loop", () => {
    const w = parallelWorld(["one", "two", "three"]);
    const running = { status: "running" as const, phases: ["P1"], phase: "P1", rest: false, finished: [] };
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
    w.planHook = (launch) => ({ plan: planWith(launch.id === "one" ? 2 : 1) });
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "P1");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    releaseTwo();
    await until(() => w.merges.includes("two"));
    assert.ok(w.lines.includes("run-queue: [two] drift: two and one both change scripts/shared.ts; one waits for two"), w.lines.join("\n"));
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["two", "one"]);
  });

  it("lifts a drift hold once the held story's phases are done, so it merges without waiting", async () => {
    const w = parallelWorld(["one", "two"]);
    w.planHook = (launch) => ({ plan: planWith(launch.id === "one" ? 2 : 1) });
    w.gitHook = (_cwd, args) => (args[0] === "diff" && args[3]?.startsWith("main...run/") ? { ok: true, out: "scripts/shared.ts\0" } : null);
    const releaseOne = w.gate("one", "P1");
    const releaseOneP2 = w.gate("one", "P2");
    const releaseTwo = w.gate("two", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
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

  it("adds another slot's remaining phases to the plan budget check, and trims where the plan alone would fit", async () => {
    const w = parallelWorld(["one", "two"]);
    w.limits = limitsOf({ ceiling: 13 }, { parallel: 2 });
    const { agent } = w.deps;
    let go!: () => void;
    const later = new Promise<void>((resolve) => (go = resolve));
    w.deps.agent = async (launch) => {
      if (launch.id === "two" && launch.role === "planner" && !launch.tag) await later;
      return agent(launch);
    };
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1"));
    go();
    await until(() => w.lines.some((l) => l.includes("two plan over budget")));
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: [one] one plan budget ok: 2 phase(s) forecast at 1.72 pts (conductor opus, 4 unit(s): opus×4); 7d 10%, ceiling 13%"), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: [two] two plan over budget (2 phase(s) forecast at 1.72 pts (conductor opus, 4 unit(s): opus×4); the 7-day window is at 10% plus 1.72 pts left in one's plan (conductor opus, 4 unit(s): opus×4), ceiling 13%); trimming to the 1 phase(s) that fit the room of 1.28 pts"), w.lines.join("\n"));
    assert.equal(w.story("two").trimmed, true);
  });

  it("adds both other slots' remaining phases to the third story's plan budget check", async () => {
    const w = parallelWorld(["one", "two", "three"], { settings: { parallel: 3 } });
    w.limits = limitsOf({ ceiling: 15 }, { parallel: 3 });
    planWhen(w, "two", () => w.started.includes("one:P1"));
    planWhen(w, "three", () => w.started.includes("one:P1") && w.started.includes("two:P1"));
    const releases = [w.gate("one", "P1"), w.gate("two", "P1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("three plan over budget")));
    for (const release of releases) release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: [two] two plan budget ok: 2 phase(s) forecast at 1.72 pts (conductor opus, 4 unit(s): opus×4); 7d 10% plus 1.72 pts left in one's plan (conductor opus, 4 unit(s): opus×4), ceiling 15%"), w.lines.join("\n"));
    assert.ok(
      w.lines.includes("run-queue: [three] three plan over budget (2 phase(s) forecast at 1.72 pts (conductor opus, 4 unit(s): opus×4); the 7-day window is at 10% plus 1.72 pts left in one's plan (conductor opus, 4 unit(s): opus×4) plus 1.72 pts left in two's plan (conductor opus, 4 unit(s): opus×4), ceiling 15%); trimming to the 1 phase(s) that fit the room of 1.56 pts"),
      w.lines.join("\n"),
    );
    assert.equal(w.story("three").trimmed, true);
    assert.equal(w.story("three").spent!.find((e) => e.step === "trim")?.model, "opus", "the trim records the planner's model");
    assert.equal(w.story("two").trimmed, undefined);
  });

  it("adds a phase running in another slot to the phase budget check", async () => {
    const w = parallelWorld(["one", "two"], { planPhases: 1, small: true });
    w.limits = limitsOf({ ceiling: 11 }, { parallel: 2 });
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("two").stop !== undefined);
    release();
    assert.equal(await run, 3);
    assert.equal(w.story("two").stop!.reason, "phase budget check: the 7-day window is at 10%, plus 0.86 pts forecast for one's running phase, and phase P1 is forecast at 0.86 pts (conductor opus 0.28 (default) + 2 unit(s): opus×2 0.41 (default)); ceiling 11%");
    assert.deepEqual(w.started, ["one:P1"]);
  });

  it("records a step taken while both slots are busy as shared, and none with one slot", async () => {
    const w = parallelWorld(["one", "two"]);
    const releases = [w.gate("one", "P1"), w.gate("two", "P1")];
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:P1") && w.started.includes("two:P1"));
    for (const release of releases) release();
    assert.equal(await run, 0);
    // The world's readings stay at 10% and all reset at epoch second 1.
    const reading = { used: 10, resets_at: "1970-01-01T00:00:01.000Z" };
    for (const id of ["one", "two"]) assert.deepEqual(w.story(id).spent!.find((e) => e.step === "phase P1"), { id: "runner-2", step: "phase P1", points: 0, before: reading, after: reading, usd: 0, shared: true, model: "opus" });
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

  it("ends with 0 when the only open story is in the cloud", async () => {
    const w = world(["alpha"]);
    toCloud(w, "alpha");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.ok(w.lines.some((l) => /alpha +blocked in cloud/.test(l)), w.lines.join("\n"));
  });

  it("does not take up a story past todo that is in the cloud", async () => {
    const w = parallelWorld(["one"]);
    putStory(w.root, storyOf("one", { epic: null, status: "planned", priority: 1, body: "Do one.\n\n**Design authority:** `docs/meta/one.md`\n" }), { phases: ["P1"], phase: "P1" });
    toCloud(w, "one");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.started, []);
    assert.deepEqual(w.agents, []);
    assert.equal(w.story("one").status, "planned");
  });

  it("adds no event to a story in the cloud that stopped on its branch, with --resume too", async () => {
    for (const resume of [false, true]) {
      const w = parallelWorld(["one", "two"]);
      putStory(w.root, storyOf("one", { epic: null, status: "running", priority: 1, body: "Do one.\n\n**Design authority:** `docs/meta/one.md`\n" }), { phases: ["P1"], phase: "P1" });
      seedCloud(w.root, "one");
      // The lifecycle as the copy of the story's branch left it: stopped in its phase.
      seedState(w.root, "one", { phases: ["P1"], phase: "P1", stop: { reason: "the window is spent", at: "2026-12-07T00:00:00.000Z" } }, "running");
      const own = () => w.store.events().filter((e) => e.subject.id === "one");
      const [before, record] = [own().length, JSON.stringify(w.store.story("one"))];
      assert.equal(await new QueueRun(w.deps, { resume }).run(), 0, w.lines.join("\n"));
      assert.deepEqual(w.merges, ["two"], `resume ${resume}: the story beside it runs`);
      assert.ok(!w.started.some((s) => s.startsWith("one:")) && !w.agents.some((a) => a.id === "one"), `resume ${resume}: ${JSON.stringify([w.started, w.agents.map((a) => `${a.id} ${a.role}`)])}`);
      assert.equal(own().length, before, `resume ${resume}: ${JSON.stringify(own().slice(before))}`);
      assert.equal(JSON.stringify(w.store.story("one")), record, `resume ${resume}: the record is as it was`);
    }
  });

  it("never takes up a held cloud story, past todo or not", () => {
    const w = world(["alpha"]);
    toHeldCloud(w, "alpha", ["beta"]);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root)), null);
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["P1"], phase: "P1" });
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root)), null);
  });

  it("starts no other story of a held cloud story's epic", () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "done" }));
    toHeldCloud(w, "beta", ["alpha"]);
    addLone(w, "lone", 4);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root)), "lone");
    assert.ok(w.lines.some((l) => /gamma +blocked same epic as beta/.test(l)), w.lines.join("\n"));
  });

  it("with --resume, resumes a parked blocker a held cloud story waits for, once its decision is answered", () => {
    const w = heldEpicWorld();
    const park = { at: "2026-12-07T00:00:00.000Z", by: "planner" as const, decisions: [{ n: 1, text: "Which?", recommendation: null, confidence: null }] };
    sendCommand(w.root, { kind: "parked", subject: { kind: "story", id: "alpha" }, park }, "runner");
    sendCommand(w.root, { kind: "decision-answered", subject: { kind: "story", id: "alpha" }, n: 1, text: "settled", accepted: true, at: "2026-12-07T01:00:00.000Z" }, "user");
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root)), "alpha");
    // Not a story beside it that the record does not wait for.
    putStory(w.root, storyOf("alpha", { status: "done" }));
    assert.equal(new QueueRun(w.deps, { resume: true }).pickNext(loadBacklog(w.root)), null);
  });

  it("carries on an unparked blocker a held cloud story waits for", () => {
    const w = heldEpicWorld();
    putStory(w.root, storyOf("alpha", { status: "planned" }), { phases: ["P1"], phase: "P1" });
    toHeldCloud(w, "beta", ["alpha"]);
    assert.equal(new QueueRun(w.deps, { resume: false }).pickNext(loadBacklog(w.root)), "alpha");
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
    putStory(w.root, storyOf("x", { epic: null, priority: 3, status: "running" }), { phases: ["P1"], phase: "P1" });
    putStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
    putStory(w.root, storyOf("delta", { epic: "gamma-epic.md", priority: 2 }));
    seedState(w.root, "alpha", { stop: { reason: "window", at: "2026-12-05T00:00:00.000Z" } });
    seedState(w.root, "gamma", { held: { by: "x", paths: ["src/a.ts"], why: "footprint", at: "2026-12-07T00:00:00.000Z" } });
    const q = new QueueRun(w.deps, { resume: true });
    const taken: string[] = [];
    // Each story picked takes a slot that never ends, as `fill` would start it.
    for (let s = q.pickNext(loadBacklog(w.root)); s && taken.length < 5; s = q.pickNext(loadBacklog(w.root))) {
      taken.push(s);
      q.busy.push({ id: s, seq: taken.length, done: new Promise(() => {}) });
    }
    assert.deepEqual(taken.sort(), ["alpha", "x"], w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /beta +blocked same epic as alpha/.test(l)), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /delta +blocked same epic as gamma/.test(l)), w.lines.join("\n"));
  });
});
