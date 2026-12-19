import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DRIVER_FIX } from "./lib/launch-requests.ts";
import { DRIVER_WAIT } from "./lib/runner-lock.ts";
import { limitsOf, until, world, type World } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";

const NO_DRIVER = "no driver session has run `npm run launch-driver -- wait` here";

/** A world for stories `ids` under the session transport, the window well below the ceiling. */
function sessionWorld(ids: string[]): World {
  const w = world(ids);
  w.usage = [10];
  w.limits = limitsOf({ transport: "session" });
  return w;
}

describe("run-queue: the driver session", () => {
  it("stops the runner, not the story, before a phase when no driver session is there; the process transport never asks", async () => {
    const w = sessionWorld(["alpha", "beta"]);
    w.driverQuiet = NO_DRIVER;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.deepEqual([w.started, w.story("alpha").stop!.reason, w.story("beta").stop], [[], `no driver session before phase 1: ${NO_DRIVER}; ${DRIVER_FIX}`, undefined]);
    assert.ok(!w.lines.some((l) => l.includes("waits for npm run backlog -- resume")), w.lines.join("\n"));
    const p = world(["alpha"]);
    p.usage = [10];
    p.driverQuiet = NO_DRIVER;
    assert.equal(await new QueueRun(p.deps, { resume: false }).run(), 0, p.lines.join("\n"));
  });

  it("reads the transport once a phase, so a change between the driver check and the owner's launch waits for the next phase", async () => {
    // Process at the check, session by the launch: the owner still starts as a process, with no driver asked for.
    const p = world(["alpha"]);
    p.usage = [10];
    p.driverQuiet = NO_DRIVER;
    p.usageAt = (label) => (label.startsWith("before alpha.md phase") && (p.limits = limitsOf({ transport: "session" })), null);
    await new QueueRun(p.deps, { resume: false }).run();
    assert.deepEqual(p.owners.map((o) => [o.phase, o.transport]), [["alpha:1", undefined]], p.lines.join("\n"));
    // Session at the check, process by the launch: the owner still goes through the driver the check found.
    const s = sessionWorld(["alpha"]);
    s.usageAt = (label) => (label.startsWith("before alpha.md phase") && (s.limits = limitsOf({ transport: "process" })), null);
    await new QueueRun(s.deps, { resume: false }).run();
    assert.deepEqual(s.owners[0] && [s.owners[0].phase, s.owners[0].transport], ["alpha:1", "session"], s.lines.join("\n"));
  });

  it("stops the runner when a phase's launch is given up on the driver's side, so the next story never starts", async () => {
    const w = sessionWorld(["alpha", "beta"]);
    w.driverGone = "launch x was not taken within 10 min: no driver session claimed it";
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3, w.lines.join("\n"));
    assert.deepEqual(w.started, ["alpha:1"]);
    assert.equal(
      w.story("alpha").stop!.reason,
      `phase 1 was not launched: the driver session gave its launch request up (conduct: FAIL report missing tmp/state/full-runs/alpha-phase-1.md exit 3 session x); ${DRIVER_FIX}`,
    );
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
