// The heavy-lock module's one test against a real repository, in a file of its own so the lock tests beside it build
// none (docs/meta/testing.md#lean-tests).
import assert from "node:assert/strict";
import { join } from "node:path";
import { it } from "node:test";

import { git } from "./git-run.ts";
import { harnessLockPath, heavyLockPath, heavyRunLogPath, heavySlotsDir, mainCheckoutRoot, recallLockPath, unitOwner } from "./heavy-lock.mjs";
import { testRepo } from "./test-repo.ts";

// A real repository for the wiring: the default runner, a main checkout and one run worktree. The env `{}`
// keeps a HEAVY_LOCK_PATH set around the test out.
it("in a real repository, gives the main checkout and a run checkout each a lock of its own, and both the main checkout's slots and run log", () => {
  const repo = testRepo({ message: "init" });
  const a = join(repo, "run-a");
  const r = git(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
  assert.ok(r.ok, `git worktree add: ${r.out}`);
  assert.equal(heavyLockPath(repo, {}), join(repo, ".git", "heavy.lock"));
  assert.equal(heavyLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "heavy.lock"));
  assert.equal(recallLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "recall.lock"));
  assert.equal(harnessLockPath(a, "sweep", {}), join(repo, ".git", "worktrees", "run-a", "sweep.lock"));
  assert.equal(unitOwner(a), null);
  for (const root of [repo, a]) {
    assert.equal(mainCheckoutRoot(root), repo);
    assert.equal(heavySlotsDir(root, {}), join(repo, ".git", "heavy-slots"));
    assert.equal(heavyRunLogPath(root, {}), join(repo, "tmp", "state", "heavy-runs.jsonl"));
  }
});
