// The one graceful stop with two slots, a signal, a failure stop and a reload asked mid-take-up.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { RELOAD_EXIT } from "./run-queue-modes.ts";
import { limitsOf, putStory, storyOf, world, type World } from "./run-queue-world.ts";
import { storyId } from "./plan-paths.ts";
import { sendCommand } from "./run-queue-store.ts";
import { MANUAL_RELOAD } from "./runner-settings-commands.ts";
import { sendSettings } from "./runner-settings-store.ts";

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

/**
 * A world with `parallel` 2 whose backlog holds lone stories `one` and `two`, each run in two phases: each has a
 * Definition of Done, so the handoff of its first phase passes the handoff check.
 */
function twoSlots(): World {
  const w = world([], { settings: { parallel: 2 } });
  for (const [i, id] of ["one", "two"].entries()) putStory(w.root, storyOf(id, { epic: null, priority: i + 1, body: `Do ${id}.\n\n**Design authority:** \`docs/meta/${id}.md\`\n\n## Definition of Done\n\n- ${id} is done.\n` }));
  w.usage = [10];
  return w;
}

/** The world's log lines with each slot's `[<id>] ` prefix taken off. */
function plain(w: World): string[] {
  return w.lines.map((l) => l.replace(/^run-queue: \[\w+\] /, "run-queue: "));
}

/** The settings' `stories`, as the world's store holds them. */
function storiesIn(w: World): number | null {
  assert.ok(w.limits, "the store holds settings");
  return w.limits.stories;
}

/** Asserts that neither story has a stop recorded and no stop was committed. */
function noRecord(w: World, ids: string[]): void {
  for (const id of ids) assert.equal(w.story(id).stop, undefined, `${id} has no stop`);
  assert.ok(!w.commits.some((c) => c.includes("stopped")), `no stop committed: ${w.commits.join("\n")}`);
}

describe("the graceful stop with two slots", () => {
  it("stories 0 sets both slots down at their next boundaries with no record, and a plain launch carries both on", async () => {
    const w = twoSlots();
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    w.limits = limitsOf({ ceiling: 98, stories: 0 }, { parallel: 2 });
    releaseTwo();
    const twoEnd = "run-queue: the run was stopped on request (stories 0 in the settings), 0 stories merged; two goes on at phase 2";
    await until(() => plain(w).includes(twoEnd));
    assert.ok(await pending(run), "the run waits for one's running phase");
    assert.deepEqual(w.phases, ["two:1"]);
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(plain(w).includes("run-queue: the run was stopped on request (stories 0 in the settings), 0 stories merged; one goes on at phase 2"), w.lines.join("\n"));
    assert.deepEqual(w.phases, ["two:1", "one:1"]);
    assert.deepEqual(w.merges, []);
    for (const id of ["one", "two"]) assert.equal(w.story(id).phase, "2", `${id} is set down before phase 2`);
    noRecord(w, ["one", "two"]);
    assert.equal(storiesIn(w), 0, "the runner leaves the user's 0 as it is");
    // The next launch, with the 0 taken back as main() does, starts each at phase 2 and runs no phase 1 again.
    w.limits = limitsOf({ ceiling: 98 }, { parallel: 2 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.phases.slice(2).sort(), ["one:2", "two:2"]);
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
  });

  it("stories 1 with two under way: the first merge brings it to 0 and the other slot is set down at its next boundary", async () => {
    const w = twoSlots();
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    w.limits = limitsOf({ ceiling: 98, stories: 1 }, { parallel: 2 });
    releaseOne();
    await until(() => w.merges.includes("one"));
    assert.equal(storiesIn(w), 0, "the merge counts the stored stories down to 0");
    assert.ok(await pending(run), "the run waits for two's running phase");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.merges, ["one"]);
    assert.ok(plain(w).includes("run-queue: 1 story merged, no story left in the stories limit; two goes on at phase 2"), w.lines.join("\n"));
    assert.deepEqual(w.phases.filter((p) => p.startsWith("two:")), ["two:1"]);
    assert.equal(w.story("two").phase, "2");
    assert.equal(w.story("one").status, "done");
    noRecord(w, ["two"]);
  });
});

describe("a signal", () => {
  it("sets both slots down as stories 0 does and leaves the stored stories as they were", async () => {
    const w = twoSlots();
    w.limits = limitsOf({ ceiling: 98, stories: 3 }, { parallel: 2 });
    const before = w.limits;
    const releaseOne = w.gate("one", "1");
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("one:1") && w.started.includes("two:1"));
    // The first phase to end turns the signal on, as the runner's first SIGINT or SIGTERM does.
    w.signalAfterPhase = 1;
    releaseTwo();
    const twoEnd = "run-queue: the run was stopped on request (a signal), 0 stories merged; two goes on at phase 2";
    await until(() => plain(w).includes(twoEnd));
    assert.ok(await pending(run), "the run waits for one's running phase");
    releaseOne();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.ok(plain(w).includes("run-queue: the run was stopped on request (a signal), 0 stories merged; one goes on at phase 2"), w.lines.join("\n"));
    assert.deepEqual(w.phases, ["two:1", "one:1"]);
    for (const id of ["one", "two"]) assert.equal(w.story(id).phase, "2");
    noRecord(w, ["one", "two"]);
    // The signal changes nothing in the settings: their stories reads 0 in this process only.
    assert.deepEqual(w.limits, before, "the settings are not changed");
    assert.equal(storiesIn(w), 3);
    // A fresh launch has had no signal and carries both on under the settings' own limit.
    w.signalAfterPhase = null;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.equal(storiesIn(w), 1, "the two merges count the settings' 3 down");
  });

  it("after the first signal, the run's further checks change nothing in the settings", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.limits = limitsOf({ ceiling: 98, stories: 2 });
    const before = w.limits;
    w.signalAfterPhase = 1;
    const run = new QueueRun(w.deps, { resume: false });
    assert.equal(await run.run(), 0, w.lines.join("\n"));
    assert.equal(w.deps.stopRequested(), true);
    // Each read after the signal sees 0, and none of them changes the settings.
    assert.equal(run.refreshLimits().stories, 0);
    assert.equal(run.refreshLimits().stories, 0);
    assert.deepEqual(w.limits, before);
    assert.equal(w.story("alpha").stop, undefined);
  });
});

describe("a failure stop", () => {
  it("a failed usage reading records a stop, exits 3, and only --resume takes the story up again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const usage = w.deps.usage;
    w.deps.usage = () => null;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.equal(w.story("alpha").stop?.reason, "the usage reading failed before phase 1");
    const sent = w.store.events({ kind: "story", id: storyId("alpha") }).map((e) => [e.by, e.command]);
    assert.deepEqual(sent[sent.length - 1], ["runner", { kind: "stopped", id: "alpha", reason: "the usage reading failed before phase 1" }], "the stop is the last command sent");
    assert.ok(!w.mainGit.some((a) => a[0] === "commit"), `a stop commits nothing on main: ${w.commits.join("\n")}`);
    w.deps.usage = usage;
    // A plain launch leaves the stopped story as it is.
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.includes("alpha is stopped (the usage reading failed before phase 1); settle it, then npm run backlog -- resume alpha")), w.lines.join("\n"));
    assert.deepEqual(w.phases, []);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0, w.lines.join("\n"));
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("alpha").stop, undefined);
  });
});

describe("story stops", () => {
  it("--resume takes up a stop recorded before the launch, but not one the same run records", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomesBy = { alpha: ["no outcome", "no outcome"] };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.match(w.story("alpha").stop!.reason, /has no outcome/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest"], "the second stop is not taken straight back up");
    assert.match(w.story("alpha").stop!.reason, /has no outcome/);
    assert.ok(w.lines.includes("run-queue: alpha is stopped (running): the report of phase 1 has no outcome on its first line"), w.lines.join("\n"));
  });

  it("the second story stop with no merge between stops the runner, and a merge between resets it", async () => {
    const w = world(["alpha", "beta", "gamma"]);
    w.usage = [10];
    w.outcomesBy = { alpha: ["no outcome"], beta: ["no outcome"] };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "beta:1"], "gamma never starts");
    assert.ok(w.lines.includes("run-queue: alpha waits for npm run backlog -- resume alpha; the other stories go on"), w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: the runner stops: a second story stop with no merge since alpha stopped"), w.lines.join("\n"));
    const v = world(["alpha", "beta", "gamma"]);
    v.usage = [10];
    v.outcomesBy = { alpha: ["no outcome"], gamma: ["no outcome"] };
    assert.equal(await new QueueRun(v.deps, { resume: false }).run(), 3, v.lines.join("\n"));
    assert.deepEqual(v.merges, ["beta"]);
    assert.ok(v.lines.includes("run-queue: gamma waits for npm run backlog -- resume gamma; the other stories go on"), v.lines.join("\n"));
    assert.ok(!v.lines.some((l) => l.includes("the runner stops")), v.lines.join("\n"));
    assert.ok(v.lines.includes("run-queue: alpha is stopped (running): the report of phase 1 has no outcome on its first line"), v.lines.join("\n"));
  });

  it("a stop cleared in the store while the runner runs is taken up at its next pick, with no --resume", async () => {
    const w = twoSlots();
    w.outcomesBy = { one: ["no outcome"] };
    const releaseTwo = w.gate("two", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.story("one").stop !== undefined && w.started.includes("two:1"));
    assert.ok(await pending(run), "the run goes on with two");
    // As `npm run backlog -- resume one` sends it.
    sendCommand(w.root, { kind: "stop-cleared", id: "one" }, "user");
    releaseTwo();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([...w.merges].sort(), ["one", "two"]);
    assert.deepEqual(w.phases.filter((p) => p.startsWith("one:")), ["one:1", "one:1:rest", "one:2"], "one runs its stopped phase again");
  });
});

describe("a reload asked mid-take-up", () => {
  it("waits for the next boundary: the take-up is recorded first, and the reloaded run does not take the story up again", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    // The user asks for a reload while the take-up catches the run worktree up with main.
    w.gitHook = (cwd, args) => {
      if (cwd === w.deps.worktree("alpha") && args[0] === "merge" && args[1] === "--ff-only") assert.ok(sendSettings(w.root, { kind: "settings-reload", on: true, reason: MANUAL_RELOAD }, "user").ok);
      return null;
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), RELOAD_EXIT, w.lines.join("\n"));
    assert.ok(w.lines.some((l) => /^run-queue: reload asked by user \(manual\) at .*; starting again before alpha the run$/.test(l)), w.lines.join("\n"));
    // The take-up was recorded before the reload.
    assert.equal(w.story("alpha").status, "planned");
    assert.equal(w.story("alpha").stop, undefined);
    assert.deepEqual(w.phases, []);
    w.gitHook = null;
    w.limits = limitsOf({ ceiling: 98 });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(w.lines.filter((l) => l === "run-queue: alpha taken up; run worktree wt/alpha; phase 1 maps the story").length, 1, "the reloaded run does not take alpha up again");
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(w.story("alpha").status, "done");
  });
});
