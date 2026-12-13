import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { replayAsync } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-resume.ts";
import { world } from "./run-queue-world.ts";

describe("resume: a stop after a phase's report", () => {
  it("reruns the phase as its rest after a dirty worktree stopped the run, then goes on", async () => {
    const { result: r } = await replayAsync(SCENES, "dirty");
    assert.deepEqual(r.codes, [3, 0]);
    assert.match(r.stopped.stop!, /^the run worktree is dirty after phase 1: src\/stray\.ts/);
    assert.deepEqual(r.stopped.finished, [], "the stop leaves the phase unfinished");
    assert.deepEqual(r.w.phases, ["alpha:1", "alpha:1:rest", "alpha:2", "alpha:3"]);
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("reruns the phase as its rest after its report had no outcome", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    w.outcomes = ["none"];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^the report of phase 1 has no outcome/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2", "alpha:3"]);
  });
});
