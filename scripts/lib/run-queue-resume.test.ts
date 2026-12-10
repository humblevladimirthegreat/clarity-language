import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { world, type World } from "./run-queue-world.ts";

/** Makes the run worktree of `id` dirty at the first `git status --porcelain=v1` after phase `after` of the world. */
function dirtyAfter(w: World, id: string, after: number): void {
  let dirty = false;
  w.afterPhase = (count) => {
    if (count === after) dirty = true;
  };
  w.gitHook = (cwd, args) => {
    if (cwd !== w.deps.worktree(id) || args[0] !== "status" || args[1] !== "--porcelain=v1" || !dirty) return null;
    dirty = false;
    return { ok: true, out: " M src/stray.ts\0" };
  };
}

describe("resume: a stop after a phase's report", () => {
  it("reruns the phase as its rest after a dirty worktree stopped the run, then goes on", async () => {
    const w = world(["alpha"], { phases: 3 });
    w.usage = [10];
    dirtyAfter(w, "alpha", 1);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^the run worktree is dirty after phase 1: src\/stray\.ts/);
    assert.deepEqual(w.story("alpha").finished, [], "the stop leaves the phase unfinished");
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2", "alpha:3"]);
    assert.equal(w.story("alpha").status, "done");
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
