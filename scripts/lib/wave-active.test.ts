import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { recordUnitOwner } from "./heavy-lock.mjs";
import { fullRunRefusal, inUnitWorktree, unitWorktreePaths, waveActive } from "./wave-active.ts";

describe("unitWorktreePaths", () => {
  it("is empty for the main checkout alone", () => {
    assert.deepEqual(unitWorktreePaths("worktree /repo\nHEAD abc\nbranch refs/heads/main\n"), []);
  });

  it("names each worktree under tmp/worktrees/", () => {
    assert.deepEqual(unitWorktreePaths("worktree /repo\nHEAD abc\n\nworktree /repo/tmp/worktrees/B1\nHEAD def\nbranch refs/heads/unit/B1\n"), ["/repo/tmp/worktrees/B1"]);
  });

  it("ignores a worktree somewhere else", () => {
    assert.deepEqual(unitWorktreePaths("worktree /repo\n\nworktree /elsewhere/review\nHEAD def\n"), []);
  });

  it("ignores a checkout's snapshot worktree, which may run a full build", () => {
    assert.deepEqual(unitWorktreePaths("worktree /repo\n\nworktree /repo/tmp/worktrees/run-a.baseline\nHEAD def\n"), []);
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/run-a.baseline"), false);
    assert.equal(inUnitWorktree("/repo/tmp/worktrees/run-a.U1"), true);
  });
});

// A throwaway repository in the OS temp directory, with two run checkouts.
describe("waveActive", () => {
  let repo = "";
  const git = (cwd: string, ...args: string[]): void => {
    const run = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(run.status, 0, `git ${args.join(" ")}: ${run.stderr}`);
  };
  const worktree = (from: string, branch: string, path: string): string => {
    git(from, "worktree", "add", "--quiet", "-b", branch, path);
    return path;
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "wave-active-")));
    git(repo, "init", "--quiet", "-b", "main");
    git(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("counts only the units of this checkout's run", () => {
    const a = worktree(repo, "run/a", join(repo, "run-a"));
    const b = worktree(repo, "run/b", join(repo, "run-b"));
    const unit = worktree(a, "unit/run-a.U1", join(repo, "tmp", "worktrees", "run-a.U1"));
    recordUnitOwner(unit, a);
    const env = process.env["HEAVY_LOCK_PATH"];
    delete process.env["HEAVY_LOCK_PATH"];
    try {
      assert.equal(waveActive(a), true);
      assert.equal(waveActive(unit), true);
      assert.equal(waveActive(b), false);
      assert.equal(waveActive(repo), false);
    } finally {
      if (env !== undefined) process.env["HEAVY_LOCK_PATH"] = env;
    }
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
