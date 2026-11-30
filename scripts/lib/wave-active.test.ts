import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildTestShards, hasUnitWorktree } from "./wave-active.ts";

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

describe("buildTestShards", () => {
  it("keeps an explicit TEST_SHARDS", () => {
    assert.equal(buildTestShards(process.cwd(), { TEST_SHARDS: "2" }), "2");
  });

  it("is four or one without it", () => {
    assert.match(buildTestShards(process.cwd(), {}), /^[14]$/);
  });
});
