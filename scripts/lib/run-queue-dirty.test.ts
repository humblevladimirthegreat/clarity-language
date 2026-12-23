import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-dirty.ts";

describe("run-queue-dirty: main's dirty files the branch changes", () => {
  it("names a dirty file and an untracked folder the branch changes, and passes over the rest", () => {
    assert.deepEqual(replay(SCENES, "overlap").result, { ok: true, paths: ["a.md", "fresh/"] });
  });

  it("reads no diff when the checkout is clean", () => {
    assert.deepEqual(replay(SCENES, "clean").result, { ok: true, paths: [] });
  });

  it("names the old path of a file the branch moved, edited by hand in main", () => {
    assert.deepEqual(replay(SCENES, "moved").result, { ok: true, paths: ["a.md"] });
  });

  it("gives git's failure", () => {
    const { result, root } = replay(SCENES, "noBranch");
    assert.deepEqual(result, {
      ok: false,
      reason: `git diff --name-only -z --no-renames main...run/none failed in ${root} (no-such-ref): fatal: ambiguous argument 'main...run/none': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`,
    });
  });

  it("waits the given number of times and gives the paths still dirty, or stops waiting once they clear", () => {
    assert.deepEqual(replay(SCENES, "staysDirty").result, { result: { ok: false, paths: ["a.md"] }, waits: [7, 7, 7] });
    assert.deepEqual(replay(SCENES, "clears").result, { result: { ok: true }, waits: [7] });
  });

  it("stops waiting, with git's message, when git cannot read the overlap", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.deepEqual(result, {
      result: { ok: true, unread: `git status --porcelain=v1 -z failed in ${root} (other): fatal: not a git repository (or any of the parent directories): .git` },
      waits: [],
    });
  });
});
