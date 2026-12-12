// The heavy-lock module's one test against a real repository, in a file of its own so the lock tests beside it build
// none (docs/meta/testing.md#lean-tests).
import assert from "node:assert/strict";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { git } from "./git-run.ts";
import { harnessLockPath, heavyLockPath, heavyRunLogPath, heavySlotsDir, mainCheckoutRoot, recallLockPath, unitOwner } from "./heavy-lock.mjs";

// A real repository for the wiring: the default runner, a main checkout and one run worktree. The env `{}`
// keeps a HEAVY_LOCK_PATH set around the test out.
describe("heavy lock path in a real repository", () => {
  let repo = "";
  const run = (cwd: string, ...args: string[]): void => {
    const r = git(cwd, ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "heavy-lock-path-")));
    run(repo, "init", "--quiet", "-b", "main");
    run(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("gives the main checkout and a run checkout each a lock of its own, and both the main checkout's slots and run log", () => {
    const a = join(repo, "run-a");
    run(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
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
});
