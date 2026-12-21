import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DRIVER_EXIT } from "./lib/launch-requests.ts";
import { storyId } from "./lib/plan-paths.ts";
import { DRIVER_WAIT } from "./lib/runner-lock.ts";
import { setPause } from "./lib/story-cut.ts";
import { limitsOf, until, world, type World } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";

const NO_DRIVER = "no driver session has run `npm run launch-driver -- wait` here";
const NOT_TAKEN = "launch x was not taken within 10 min: no driver session claimed it";
const GIVEN_UP = "conduct: FAIL report missing tmp/state/full-runs/alpha-phase-1.md exit 3 session x";
/** A handoff with none of the sections, which fails the handoff check. */
const BAD_HANDOFF = "# alpha: handoff\n\nPhase 1 handed off.\n";

/** A world for stories `ids` under the session transport, the window well below the ceiling. */
function sessionWorld(ids: string[]): World {
  const w = world(ids);
  w.usage = [10];
  w.limits = limitsOf({ transport: "session" });
  return w;
}

/** The steps of story `id`'s `spent` entries, `!` after each one marked `interrupted`. */
function steps(w: World, id: string): string[] {
  return (w.story(id).spent ?? []).map((e) => `${e.step}${e.interrupted ? "!" : ""}`);
}

describe("run-queue: the driver session", () => {
  it("starts and resumes with no driver session, the story waiting in its slot before its phase with nothing recorded; the process transport never asks", async () => {
    const w = sessionWorld(["alpha", "beta"]);
    w.driverQuiet = NO_DRIVER;
    let reads = 0;
    w.usageAt = (label) => (label === "before alpha.md phase 1" && reads++, null);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    const events = w.store.events({ kind: "story", id: storyId("alpha") }).length;
    // Each poll is a pass of its own, which reads the reading and the driver again and records nothing.
    w.tickNow();
    await until(() => reads > 1);
    assert.equal(w.store.events({ kind: "story", id: storyId("alpha") }).length, events, "a wait records nothing");
    const line = `run-queue: alpha waits in its slot ${DRIVER_WAIT}: ${NO_DRIVER}; phase 1's owner launches once its heartbeat is fresh`;
    assert.deepEqual([w.started, w.waitMarks, w.lines.filter((l) => l === line).length, w.story("alpha").stop], [[], [`alpha ${DRIVER_WAIT}`], 1, undefined], w.lines.join("\n"));
    w.driverQuiet = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.started, w.waitMarks], [["alpha:1", "alpha:2", "beta:1", "beta:2"], [`alpha ${DRIVER_WAIT}`, "alpha -"]]);
    // A resume, and a reload's child (which carries the stories merged before it), wait the same way.
    for (const opts of [{ resume: true }, { resume: false, merged: 1 }]) {
      const r = sessionWorld(["alpha"]);
      r.driverQuiet = NO_DRIVER;
      const resumed = new QueueRun(r.deps, opts).run();
      await until(() => r.waitMarks.length > 0);
      assert.deepEqual(r.started, []);
      r.driverQuiet = null;
      r.tickNow();
      assert.equal(await resumed, 0, r.lines.join("\n"));
    }
    const p = world(["alpha"]);
    p.usage = [10];
    p.driverQuiet = NO_DRIVER;
    assert.equal(await new QueueRun(p.deps, { resume: false }).run(), 0, p.lines.join("\n"));
  });

  it("rebases before a phase with no driver session there: only the owner's launch waits for one", async () => {
    const w = sessionWorld(["alpha"]);
    // main moves while phase 1 runs, and the driver session goes with it.
    let moved = false;
    w.gitHook = (_cwd, args) => (moved && args[0] === "merge-base" && args[1] === "--is-ancestor" && args[2] === "main" ? ((moved = false), { ok: false, out: "", reason: "other" }) : null);
    w.afterPhase = (n) => n === 1 && ((moved = true), (w.driverQuiet = NO_DRIVER));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.started, steps(w, "alpha")], [["alpha:1"], ["phase 1", "rebase before phase 2"]]);
    assert.ok(w.git.some((g) => g.args.join(" ") === "rebase main"), "the rebase ran with no driver");
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: ${NO_DRIVER}; phase 2's owner launches once its heartbeat is fresh`), w.lines.join("\n"));
    w.driverQuiet = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.started, steps(w, "alpha").slice(0, 3)], [["alpha:1", "alpha:2"], ["phase 1", "rebase before phase 2", "phase 2"]]);
  });

  it("reads the transport once a phase, so a change between the driver check and the owner's launch waits for the next phase", async () => {
    // Process at the check, session by the launch: the owner still starts as a process, with no driver asked for.
    const p = world(["alpha"]);
    p.usage = [10];
    p.driverQuiet = NO_DRIVER;
    p.usageAt = (label) => (label === "before alpha.md phase 1" && (p.limits = limitsOf({ transport: "session" })), null);
    // Phase 2 reads the session transport, and its driver is there by then.
    p.afterPhase = () => (p.driverQuiet = null);
    assert.equal(await new QueueRun(p.deps, { resume: false }).run(), 0, p.lines.join("\n"));
    assert.deepEqual(p.owners.map((o) => [o.phase, o.transport]), [["alpha:1", undefined], ["alpha:2", "session"]], p.lines.join("\n"));
    // Session at the check, process by the launch: the owner still goes through the driver the check found.
    const s = sessionWorld(["alpha"]);
    s.usageAt = (label) => (label.startsWith("before alpha.md phase") && (s.limits = limitsOf({ transport: "process" })), null);
    await new QueueRun(s.deps, { resume: false }).run();
    assert.deepEqual(s.owners[0] && [s.owners[0].phase, s.owners[0].transport], ["alpha:1", "session"], s.lines.join("\n"));
  });

  it("records no stop for a phase given up on the driver's side: its spend is marked interrupted, and the phase goes on as its rest under --ended, its worktree untouched, with no rebase", async () => {
    const w = sessionWorld(["alpha", "beta"]);
    w.driverGone = NOT_TAKEN;
    // Between the ended phase and its rest, main moves and the worktree holds the ended phase's edits: neither rebases
    // nor stops the rest.
    const alphaTree = w.deps.worktree("alpha");
    w.gitHook = (cwd, args) => {
      if (w.started.length !== 1 || w.owners.length) return null;
      if (args[0] === "merge-base" && args[1] === "--is-ancestor" && args[2] === "main") return { ok: false, out: "", reason: "other" };
      return cwd === alphaTree && args[0] === "status" ? { ok: true, out: " M src/half-done.ts\0" } : null;
    };
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    const alpha = w.story("alpha");
    assert.deepEqual([w.started, alpha.stop, alpha.stops, steps(w, "alpha"), alpha.phase], [["alpha:1"], undefined, undefined, ["phase 1!"], "1"]);
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: phase 1 was given up on the driver session's side (${GIVEN_UP}); it goes on as its rest once a driver session is there`), w.lines.join("\n"));
    const touched = w.git.filter((g) => g.cwd === alphaTree && ["add", "checkout", "clean", "commit", "reset", "restore", "stash"].includes(g.args[0]!));
    assert.deepEqual(touched, [], "the runner leaves the ended phase's worktree as it is");
    w.driverGone = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.owners.slice(0, 2).map((o) => [o.phase, o.rest, o.ended]), [["alpha:1", true, true], ["alpha:2", false, undefined]]);
    assert.deepEqual([w.phases, steps(w, "alpha").slice(0, 3)], [["alpha:1:rest", "alpha:2", "beta:1", "beta:2"], ["phase 1!", "phase 1", "phase 2"]]);
    assert.ok(!w.git.some((g) => g.cwd === alphaTree && g.args[0] === "rebase") && !w.lines.some((l) => l.includes("main moved, but the run worktree")), w.lines.join("\n"));
  });

  it("waits for a driver before a handoff's fix, and a fix given up on the driver's side leaves the phase to go on as its rest under --ended", async () => {
    const w = sessionWorld(["alpha"]);
    // The first owner's handoff fails the check, and the driver session goes as it ends; the rest's handoff passes.
    w.handoffHook = () => (w.owners.length === 1 ? BAD_HANDOFF : null);
    w.onPhase = () => void (w.owners.length === 1 && (w.driverQuiet = NO_DRIVER));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: ${NO_DRIVER}; phase 1's fix launches once its heartbeat is fresh`), w.lines.join("\n"));
    assert.deepEqual(w.started, ["alpha:1"]);
    // A driver is back, but gives the fix's launch up.
    w.driverQuiet = null;
    w.driverGone = "launch y was claimed, but the driver session's heartbeat is 11 min old: its agent is taken to have ended with it";
    w.tickNow();
    await until(() => w.waitMarks.length > 2);
    const alpha = w.story("alpha");
    assert.deepEqual([w.started, steps(w, "alpha"), alpha.phase, alpha.finished, alpha.stop], [["alpha:1", "alpha:1"], ["phase 1", "phase 1 fix!"], "1", [], undefined]);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: phase 1's fix was given up on the driver session's side (`)), w.lines.join("\n"));
    w.driverGone = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.owners.map((o) => [o.phase, o.rest, o.ended, !!o.fix]), [["alpha:1", false, undefined, false], ["alpha:1", true, true, false], ["alpha:2", false, undefined, false]]);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"]);
  });

  it("waits in the slot, with nothing recorded, for a driver before an agent's launch, and launches it once a heartbeat is fresh", async () => {
    const w = sessionWorld(["alpha"]);
    w.afterPhase = (n) => n === 2 && (w.driverQuiet = NO_DRIVER);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.agents, w.waitMarks, w.story("alpha").stop], [[], [`alpha ${DRIVER_WAIT}`], undefined]);
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: ${NO_DRIVER}; the retro launches once its heartbeat is fresh`), w.lines.join("\n"));
    w.driverQuiet = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.agents.map((a) => a.role), w.merges, w.waitMarks], [["retro"], ["alpha"], [`alpha ${DRIVER_WAIT}`, "alpha -"]]);
  });

  it("ends the retro's wait for a driver within a poll on a pause now, launching no agent, and the retro runs from its start once the pause lifts", async () => {
    const w = sessionWorld(["alpha"]);
    w.afterPhase = (n) => n === 2 && (w.driverQuiet = NO_DRIVER);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    setPause(w.root, "alpha", true, "user", true);
    w.pollNow();
    await until(() => w.ended.length > 0);
    // The driver stays away: the wait's next poll ends it.
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    const held = w.story("alpha");
    assert.deepEqual([w.agents, w.ended, w.waitMarks, held.status, held.stop], [[], ["alpha session"], [`alpha ${DRIVER_WAIT}`, "alpha -"], "finishing", undefined], w.lines.join("\n"));
    assert.ok(w.lines.includes("run-queue: alpha retro does not start: its step has ended"), w.lines.join("\n"));
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha gives up its slot with its retro ended partway: it is paused now")), w.lines.join("\n"));
    setPause(w.root, "alpha", false, "user");
    w.driverQuiet = null;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual([w.agents.map((a) => a.role), w.merges, w.story("alpha").status], [["retro"], ["alpha"], "done"]);
  });

  it("waits for a driver before the optimize step, and runs it again from its start when the applier's launch was given up on the driver's side", async () => {
    const w = sessionWorld(["alpha"]);
    // The driver session goes once the retro has run; then the applier's first launch is given up.
    const { agent, runLogged } = w.deps;
    w.deps.agent = async (launch) => {
      const run = await agent(launch);
      if (launch.role === "retro") w.driverQuiet = NO_DRIVER;
      return run;
    };
    let gone = 1;
    w.deps.runLogged = async (cwd, log, command, args) => {
      await runLogged(cwd, log, command, args);
      return gone-- > 0 ? DRIVER_EXIT : 0;
    };
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.detached, w.waitMarks], [[], [`alpha ${DRIVER_WAIT}`]]);
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: ${NO_DRIVER}; the optimization applier launches once its heartbeat is fresh`), w.lines.join("\n"));
    w.driverQuiet = null;
    w.tickNow();
    await until(() => w.waitMarks.length > 2);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: the optimization applier was given up on the driver session's side (log `)), w.lines.join("\n"));
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.detached.length, w.merges, w.story("alpha").stop], [2, ["alpha"], undefined]);
  });

  it("records no stop for an agent's launch given up on the driver's side: the story waits for a driver, then launches the agent again from its start", async () => {
    const w = sessionWorld(["alpha"]);
    w.afterPhase = (n) => n === 2 && (w.driverGone = "launch y was claimed, but the driver session's heartbeat is 11 min old: its agent is taken to have ended with it");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.agents.map((a) => a.role), w.story("alpha").stop], [["retro"], undefined]);
    assert.ok(w.lines.some((l) => l.startsWith(`run-queue: alpha waits in its slot ${DRIVER_WAIT}: the retro was given up on the driver session's side (launch y was claimed`)), w.lines.join("\n"));
    w.driverGone = null;
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.agents.map((a) => a.role), w.merges], [["retro", "retro"], ["alpha"]]);
  });
});
