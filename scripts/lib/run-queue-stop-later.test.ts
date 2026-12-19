// The start check: `stopAt` (a time) and `stopAfter` (a story) hold every story not in a slot, one carried on included,
// and end no slot;
// `forceNext` (a story) is the story the next start takes first, and `focusEpic` (an epic) the epic it takes a story of first.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { refillFileFront } from "./backlog-standing.ts";
import { EPICS_DIR, storyId } from "./plan-paths.ts";
import type { RunnerSettings } from "./run-queue-settings.ts";
import { parkOf } from "./run-queue-life.ts";
import { addLone, limitsOf, world, type World, putStory } from "./run-queue-world.ts";

/** A moment an hour after the world's clock at launch. */
const LATER = "2026-12-05T01:00:00.000Z";

/** The settings as the world's store holds them. */
function settingsIn(w: World): RunnerSettings {
  assert.ok(w.limits, "the store holds settings");
  return w.limits;
}

/** The world's log lines with each slot's `[<id>] ` prefix taken off. */
function plain(w: World): string[] {
  return w.lines.map((l) => l.replace(/^run-queue: \[[\w-]+\] /, "run-queue: "));
}

/** Asserts that no story has a stop recorded and no stop was committed. */
function noRecord(w: World): void {
  for (const s of w.stories()) assert.ok(s.stop === undefined, `${s.id} has no stop`);
  assert.ok(!w.commits.some((c) => c.includes("stopped")), `no stop committed: ${w.commits.join("\n")}`);
}

/** Whether story `id` never started: no phase and no agent of it ran. */
const neverStarted = (w: World, id: string): boolean => !w.started.some((s) => s.startsWith(`${id}:`)) && !w.agents.some((a) => a.id === id);

/**
 * A world with `parallel` 2 whose backlog holds lone stories `one`, `two` and `three`, in that order, each done in one
 * phase: a lone story has no Definition of Done for a handoff to pass the check against.
 */
function threeSlots(): World {
  const w = world([], { phases: 1, settings: { parallel: 2 } });
  for (const [i, id] of ["one", "two", "three"].entries()) addLone(w, id, i + 1);
  w.usage = [10];
  return w;
}

/** A standing epic due a refill. */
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
  "### Definition of Done",
  "",
  "- The stories are written.",
  "",
].join("\n");

describe("stop at a time", () => {
  it("a stopAt that passes mid-story lets the story merge, starts no other, and exits 0 with no stop", async () => {
    const w = world(["alpha", "beta"]);
    w.limits = limitsOf({ ceiling: 98, stopAt: LATER });
    // The run copies its deps at launch, so the clock it reads moves through `now`, not a new `w.deps.now`.
    let now = new Date("2026-12-05T00:00:00Z");
    w.deps.now = () => now;
    w.afterPhase = () => (now = new Date("2026-12-05T02:00:00Z"));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
    assert.ok(neverStarted(w, "beta"));
    assert.ok(plain(w).includes(`run-queue: stop at ${LATER} passed; beta is next`), w.lines.join("\n"));
    noRecord(w);
  });

  it("a story carried with no slot is held under a passed stopAt, and the next launch carries it on", async () => {
    const w = world(["alpha", "beta"]);
    // A graceful stop after alpha's first phase leaves it running with no slot.
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98, stories: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "running");
    w.afterPhase = null;
    w.limits = limitsOf({ ceiling: 98, stopAt: "2026-12-04T23:00:00.000Z" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, []);
    assert.equal(w.story("alpha").status, "running");
    assert.ok(plain(w).includes("run-queue: stop at 2026-12-04T23:00:00.000Z passed; alpha is next"), w.lines.join("\n"));
    w.limits = limitsOf({ ceiling: 98, stories: 1 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
    assert.ok(neverStarted(w, "beta"));
    noRecord(w);
  });

  it("a refill counts as a start", async () => {
    const w = world([]);
    mkdirSync(join(w.root, EPICS_DIR), { recursive: true });
    writeFileSync(join(w.root, EPICS_DIR, "opt.md"), STANDING_EPIC);
    putStory(w.root, { ...refillFileFront("opt.md"), status: "todo", id: storyId("opt-refill-2026-12-05"), priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" });
    w.limits = limitsOf({ ceiling: 98, stopAt: "2026-12-04T23:00:00.000Z" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.agents, []);
    assert.deepEqual(w.started, []);
    assert.ok(plain(w).some((l) => /^run-queue: stop at \S+ passed; \S+ is next$/.test(l)), w.lines.join("\n"));
  });
});

describe("stop after a story", () => {
  it("with parallel 2, the marked story under way holds the other slot's next start; both finish, exit 0, mark cleared", async () => {
    const w = threeSlots();
    w.limits = limitsOf({ ceiling: 98, stopAfter: "two" }, { parallel: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.ok(neverStarted(w, "three"));
    assert.equal(settingsIn(w).stopAfter, null);
    assert.deepEqual(w.firedMarks, ["two"]);
    const lines = plain(w);
    assert.ok(lines.includes("run-queue: two is under way; stop after two: no new story starts"), lines.join("\n"));
    assert.ok(lines.includes("run-queue: stop after two; three is next"), lines.join("\n"));
    assert.ok(lines.some((l) => l.startsWith("run-queue: stop after two is done with")), lines.join("\n"));
    noRecord(w);
  });

  it("a mark on a story not ready keeps the run going, and stays set", async () => {
    const w = world(["alpha", "beta"]);
    addLone(w, "zeta", null);
    w.limits = limitsOf({ ceiling: 98, stopAfter: "zeta" });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.merges, ["alpha", "beta"]);
    assert.equal(settingsIn(w).stopAfter, "zeta");
    assert.deepEqual(w.firedMarks, []);
  });

  it("a park of the marked story ends the run with 0 once the other slot ends", async () => {
    const w = threeSlots();
    w.outcomesBy = { two: ["PARKED"] };
    w.limits = limitsOf({ ceiling: 98, stopAfter: "two" }, { parallel: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one"]);
    assert.equal(parkOf(w.run("two").life)?.phase, "1");
    assert.ok(neverStarted(w, "three"));
    assert.equal(settingsIn(w).stopAfter, null);
  });

  it("a fired mark holds a story carried with no slot too, and is cleared as the run ends", async () => {
    const w = world(["alpha", "beta"]);
    // A graceful stop after alpha's first phase leaves it running with no slot.
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98, stories: 0 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "running");
    w.afterPhase = null;
    addLone(w, "gamma", null);
    w.limits = limitsOf({ ceiling: 98, stopAfter: "gamma" });
    assert.equal(await new QueueRun(w.deps, { resume: false, fired: "gamma" }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, []);
    assert.equal(w.story("alpha").status, "running");
    assert.ok(plain(w).includes("run-queue: stop after gamma; alpha is next"), w.lines.join("\n"));
    assert.equal(settingsIn(w).stopAfter, null);
  });

  it("a fired mark is cleared when the stories limit ends the run first", async () => {
    const w = world(["alpha", "beta"]);
    w.limits = limitsOf({ ceiling: 98, stories: 1, stopAfter: "alpha" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal(settingsIn(w).stopAfter, null);
    assert.ok(plain(w).includes("run-queue: stop after alpha is done with; cleared it in the settings"), w.lines.join("\n"));
  });

  it("a mark on a story done elsewhere is cleared at the next pick, and the run goes on", async () => {
    const w = world(["alpha"]);
    putStory(w.root, { ...w.run("alpha").spec, status: "done", id: storyId("omega") });
    w.limits = limitsOf({ ceiling: 98, stopAfter: "omega" });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.equal(settingsIn(w).stopAfter, null);
    assert.ok(w.lines.includes("run-queue: stop after omega names a done story; cleared it"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
  });

  it("a reload's child reads the fired mark back and starts no new story", async () => {
    const w = world(["alpha", "beta"]);
    w.limits = limitsOf({ ceiling: 98, stopAfter: "gamma" });
    addLone(w, "gamma", null);
    assert.equal(await new QueueRun(w.deps, { resume: false, fired: "gamma" }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, []);
    assert.ok(w.lines.includes("run-queue: stop after gamma; alpha is next"), w.lines.join("\n"));
    assert.equal(settingsIn(w).stopAfter, null);
  });
});

describe("force next", () => {
  it("starts the marked story first, ahead of priority order, and clears the mark once it is taken up", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    w.limits = limitsOf({ ceiling: 98, forceNext: "gamma" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["gamma", "alpha", "beta"]);
    assert.equal(settingsIn(w).forceNext, null);
    assert.ok(w.lines.includes("run-queue: force next: taking gamma before alpha"), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: force next gamma is taken up; cleared it in the settings"), w.lines.join("\n"));
  });

  it("a marked story with no priority is started first all the same, through its take-up's readiness check", async () => {
    const w = world(["alpha", "beta"]);
    addLone(w, "zeta", null);
    w.limits = limitsOf({ ceiling: 98, forceNext: "zeta" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["zeta", "alpha", "beta"]);
    assert.equal(settingsIn(w).forceNext, null);
  });

  it("a mark on a story not ready keeps priority order, and stays set", async () => {
    const w = world(["alpha", "beta"]);
    putStory(w.root, { ...w.run("beta").spec, status: "todo", id: storyId("zeta"), after: [storyId("beta")] });
    w.limits = limitsOf({ ceiling: 98, forceNext: "zeta", stories: 1 });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.merges, ["alpha"]);
    assert.equal(settingsIn(w).forceNext, "zeta");
  });

  it("a forceNext or a stopAfter naming no story is cleared at the next pick", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98, forceNext: "ghost", stopAfter: "spook" });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual([settingsIn(w).forceNext, settingsIn(w).stopAfter], [null, null]);
    assert.ok(w.lines.includes("run-queue: force next ghost names no story; cleared it"), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: stop after spook names no story; cleared it"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
  });
});

describe("focus epic", () => {
  it("starts the focus epic's story first, ahead of priority order, and clears the mark once the epic's last story has landed", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    w.limits = limitsOf({ ceiling: 98 }, { focusEpic: "gamma-epic.md" });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["gamma", "alpha", "beta"]);
    assert.ok(w.lines.includes("run-queue: focus gamma-epic.md: taking gamma before alpha"), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: focus gamma-epic.md names no epic file; cleared it"), w.lines.join("\n"));
    assert.equal(settingsIn(w).focusEpic, null);
  });

  it("a focusEpic naming no epic file is cleared at the next pick", async () => {
    const w = world(["alpha"]);
    w.limits = limitsOf({ ceiling: 98 }, { focusEpic: "ghost.md" });
    await new QueueRun(w.deps, { resume: false }).run();
    assert.equal(settingsIn(w).focusEpic, null);
    assert.ok(w.lines.includes("run-queue: focus ghost.md names no epic file; cleared it"), w.lines.join("\n"));
    assert.deepEqual(w.merges, ["alpha"]);
  });
});
