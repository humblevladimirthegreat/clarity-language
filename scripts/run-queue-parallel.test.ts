import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { writeStory } from "./lib/backlog.ts";
import { EPICS_READY_DIR, newPlanFile } from "./lib/plan-paths.ts";
import { QueueRun } from "./run-queue.ts";
import { addLone, limitsOf, planWith, storyOf, world, type World, type WorldOptions } from "./lib/run-queue-world.ts";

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

/** A plan of `phases` phases, each a wave of `units` units. */
function planOf(phases: number, units: number): string {
  const letters = "abcdefgh".slice(0, units).split("");
  const bullets = Array.from({ length: phases }, (_, i) => `- **P${i + 1}, part ${i + 1} (wave: ${letters.map((l) => `U${i + 1}${l}`).join(", ")}).** Text.`);
  const unitLines = Array.from({ length: phases }, (_, i) => letters.map((l) => `**U${i + 1}${l} one.** proposal-worker, opus, high.`).join("\n\n"));
  return planWith(1).replace(/### Phases[\s\S]*$/, `### Phases\n\n${bullets.join("\n")}\n\n### Units\n\n${unitLines.join("\n\n")}\n`);
}

/** A standing epic due a refill, at priority 2 so a world's own stories come first. */
const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 2",
  "**Standing:** stories 5, back-off 7",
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
    for (const [id, other] of [
      ["one", "two"],
      ["two", "one"],
    ] as const) {
      const from = w.mainGit.findIndex((a) => a[0] === "merge" && a.some((x) => x.startsWith(`${id}: merge`)));
      const to = w.mainGit.findIndex((a, i) => i > from && a[0] === "commit" && a.some((x) => x.startsWith(`${id}: merged`)));
      assert.ok(from >= 0 && to > from, `${id}'s merge and its merged commit:\n${w.mainGit.map((a) => a.join(" ")).join("\n")}`);
      const mention = new RegExp(`\\b${other}\\b`);
      assert.deepEqual(w.mainGit.slice(from, to + 1).filter((a) => a.some((x) => mention.test(x))), [], `${other} wrote on main inside ${id}'s merge`);
    }
    for (const id of ["one", "two"]) {
      assert.ok(w.lines.includes(`run-queue: [${id}] ${id} phase P1 DONE`), w.lines.join("\n"));
      assert.ok(!w.lines.some((l) => l.startsWith(`run-queue: ${id} `)), `a line of ${id}'s slot has no prefix`);
    }
  });

  it("passes over a second story of the same epic as the one under way", async () => {
    const w = world(["alpha"], { settings: { parallel: 2 } });
    w.usage = [10];
    writeStory(w.root, storyOf("beta", { epic: "alpha-epic.md", priority: 2 }));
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
    writeStory(w.root, storyOf("two", { epic: null, priority: 2, after: ["one"], body: "Do two.\n\n**Design authority:** `docs/meta/two.md`\n" }));
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("after path to one")));
    assert.ok(!w.started.some((s) => s.startsWith("two:")), "two waits for one");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.merges, ["one", "two"]);
  });

  it("passes over a due refill while a story is under way", async () => {
    const w = parallelWorld(["one"]);
    mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("a story is under way")));
    assert.ok(w.started.every((s) => s.startsWith("one:")), "the refill waits for one");
    // Ends the run once one has merged, before the refill could start.
    w.limits = limitsOf({ ceiling: 98, plans: 1 }, { parallel: 2 });
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one"]);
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
});
