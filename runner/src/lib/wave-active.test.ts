import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/wave-active.ts";
import { fullRunRefusal, inUnitWorktree } from "./wave-active.ts";

// On recorded git (git-scenes/wave-active.ts): run checkouts `run-a` and `run-b` each with a unit, `run-c` with only a
// snapshot, and a worktree outside tmp/worktrees/.
describe("waveActive", () => {
  it("names each worktree under tmp/worktrees/ but a checkout's snapshot, and counts only the units of this checkout's run", () => {
    const { result, root } = replay(SCENES, "wave");
    assert.deepEqual(result.units, [join(root, "tmp/worktrees/run-a.U1"), join(root, "tmp/worktrees/run-b.U1")]);
    assert.deepEqual(result.active, { "run-a": true, "tmp/worktrees/run-a.U1": true, "run-b": true, "run-c": false, review: false, "": false });
    // The snapshot is no unit, so its lock is never read.
    assert.ok(!result.folders.some((folder) => folder.endsWith(".baseline")), result.folders.join("\n"));
  });

  it("is false outside git, without reading a lock", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.deepEqual(result, { active: false, folders: [root] });
  });

  it("inUnitWorktree: a unit's folder, not a snapshot's nor a run's checkout", () => {
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/run-a.baseline"), false);
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/run-a.U1"), true);
    // A run's checkout is the owner's, and a sweep's snapshot builds a baseline: neither is a unit worktree.
    assert.equal(inUnitWorktree("/repo/.claude/worktrees/run-a"), false);
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/run-a.sweep.baseline"), false);
  });
});

describe("fullRunRefusal", () => {
  it("refuses a full run inside a unit worktree, naming the scoped check", () => {
    assert.match(fullRunRefusal("/repo/tmp/worktrees/B1", "A full build", {})!, /^A full build does not run in a unit worktree .*verify -- --changed/);
  });

  it("allows it in the main checkout, and with the override", () => {
    assert.equal(fullRunRefusal("/repo", "A full build", {}), null);
    assert.equal(fullRunRefusal("/repo/tmp/worktrees/B1", "A full build", { FULL_RUN_IN_WORKTREE: "1" }), null);
  });
});
