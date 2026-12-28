import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/worktree-gc.ts";

describe("worktree gc", () => {
  it("removes what loses nothing, reports changes, keeps what is in use, then applies the plan", () => {
    const { result } = replay(SCENES, "cases");
    assert.deepEqual(result.plan, [
      "keep    /elsewhere/clone/wt/theirs (its folder is not on this machine: it is another's, or gone)",
      "keep    .claude/worktrees/story-a (story story-a is running)",
      "keep    wt/away (locked: exp)",
      "keep    wt/busy (a process runs in it)",
      "keep    wt/cut (its .git file is gone: delete the folder, and the next gc drops its record)",
      "report  wt/dirty (1 uncommitted file(s), idle 10 days; remove it by hand: git worktree remove --force wt/dirty)",
      "remove  wt/expired (merged into main; branch deleted)",
      "prune   wt/gone (its folder is gone)",
      "keep    wt/locked (locked: exp)",
      "remove  wt/merged (merged into main; branch deleted)",
      `remove  wt/orphan (detached, not merged; kept as ${result.archive})`,
      "remove  wt/picked (merged into main; branch deleted)",
      "remove  wt/unmerged (not merged; branch unmerged kept)",
    ]);
    assert.deepEqual(result.reported, ["a.txt"], "an edit nobody staged, its name whole");
    assert.equal(result.archive, "refs/archive/worktrees/2026-01-11/wt_orphan");
    assert.deepEqual(result.results, [true, true, true, true, true, true]);
    assert.deepEqual(result.expired, ["refs/archive/worktrees/2000-01-01/old"]);
    assert.deepEqual(result.worktrees.slice(1), ["/elsewhere/clone/wt/theirs", ".claude/worktrees/story-a", "wt/away", "wt/busy", "wt/cut", "wt/dirty", "wt/locked"], "another machine's record stays");
    assert.deepEqual(result.left, [false, false, false, false, false, true, true]);
    assert.equal(result.branches, "unmerged");
    assert.ok(result.archived, "the archive ref holds the detached worktree's commit");
  });

  it("deletes a merged tool branch no worktree uses, and keeps a live story's, an unmerged one and any other", () => {
    const { result } = replay(SCENES, "branches");
    assert.deepEqual(result.plan, [
      "delete  branch exp/done (merged into main, no worktree)",
      "keep    branch exp/open (not merged)",
      "keep    branch unit/story-a.U1 (story story-a is running)",
    ]);
    assert.deepEqual(result.applied, [{ path: "exp/done", ok: true }]);
    assert.equal(result.left, "exp/open\nexp/used\nfeature");
  });

  it("keeps a running story's unit worktree that holds uncommitted changes, as a launch's gc meets it after a phase ended partway", () => {
    assert.deepEqual(replay(SCENES, "ended").result, { plan: ["keep    tmp/worktrees/story-a.C1 (story story-a is running)"], kept: true });
  });

  it("keeps every worktree active within the idle window", () => {
    assert.deepEqual(replay(SCENES, "fresh").result, ["keep    fresh (active today)"]);
  });
});
