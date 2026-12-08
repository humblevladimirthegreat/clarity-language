import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { newPlanFile } from "./plan-paths.ts";
import { planWith, world, type World } from "./run-queue-world.ts";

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

describe("resume: a stop after a phase's DONE report", () => {
  it("bug A: does not rerun a DONE phase the conductor folded into a Done bullet of the same name, after a dirty worktree stopped the run", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    dirtyAfter(w, "alpha", 1);
    const fold = w.afterPhase!;
    // Like a conductor that folds its finished phase into a `Done` bullet of the same name, which reads as a phase with no units.
    w.afterPhase = (count) => {
      fold(count);
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 1) writeFileSync(file, readFileSync(file, "utf8").replace(/^- \*\*P2,/m, "- **P1 Surveys.** Done 2026-12-05.\n$&"));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^the run worktree is dirty after phase P1: src\/stray\.ts/);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("bug A: does not rerun a DONE phase the plan still lists with its units, after a dirty worktree stopped the run", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    dirtyAfter(w, "alpha", 1);
    const fold = w.afterPhase!;
    // Like a conductor that stopped before its consolidation dropped the phase's bullet.
    w.afterPhase = (count) => {
      fold(count);
      if (count === 1) writeFileSync(newPlanFile(w.deps.worktree("alpha"), "alpha"), planWith(3));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.deepEqual(w.story("alpha").finished, ["P1"]);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("bug A: does not rerun a phase whose report had no Outcome once the conductor folded it into a Done bullet of the same name", async () => {
    const w = world(["alpha"], { planPhases: 3 });
    w.usage = [10];
    w.outcomes = ["none"];
    w.afterPhase = (count) => {
      const file = newPlanFile(w.deps.worktree("alpha"), "alpha");
      if (count === 1) writeFileSync(file, readFileSync(file, "utf8").replace(/^- \*\*P1,.*\n/m, "- **P1 Surveys.** Done 2026-12-05.\n"));
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, /^the report of phase P1 has no Outcome/);
    w.outcomes = [];
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 0);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2", "alpha:P3"]);
  });
});
