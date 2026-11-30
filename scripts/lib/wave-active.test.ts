import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fullRunRefusal, hasUnitWorktree, inUnitWorktree } from "./wave-active.ts";

describe("hasUnitWorktree", () => {
  it("is false for the main checkout alone", () => {
    assert.equal(hasUnitWorktree("worktree /repo\nHEAD abc\nbranch refs/heads/main\n"), false);
  });

  it("is true when a worktree sits under tmp/worktrees/", () => {
    assert.equal(hasUnitWorktree("worktree /repo\nHEAD abc\n\nworktree /repo/tmp/worktrees/B1\nHEAD def\nbranch refs/heads/unit/B1\n"), true);
  });

  it("ignores a worktree somewhere else", () => {
    assert.equal(hasUnitWorktree("worktree /repo\n\nworktree /elsewhere/review\nHEAD def\n"), false);
  });
});

describe("fullRunRefusal", () => {
  it("refuses a full run inside a unit worktree, naming the scoped check", () => {
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/B1"), true);
    assert.match(fullRunRefusal("/repo/tmp/worktrees/B1", "A full build", {})!, /^A full build does not run in a unit worktree .*verify -- --changed/);
  });

  it("allows it in the main checkout, and with the override", () => {
    assert.equal(fullRunRefusal("/repo", "A full build", {}), null);
    assert.equal(fullRunRefusal("/repo/tmp/worktrees/B1", "A full build", { FULL_RUN_IN_WORKTREE: "1" }), null);
  });
});
