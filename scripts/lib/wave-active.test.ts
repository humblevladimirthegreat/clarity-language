import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git } from "./git-run.ts";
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

/** Runs `body` with HEAVY_LOCK_PATH unset, so each checkout's own lock path counts, not the one set around the test. */
function withoutLockEnv(body: () => void): void {
  const env = process.env["HEAVY_LOCK_PATH"];
  delete process.env["HEAVY_LOCK_PATH"];
  try {
    body();
  } finally {
    if (env !== undefined) process.env["HEAVY_LOCK_PATH"] = env;
  }
}

// A throwaway repository in the OS temp directory, with a run checkout and its unit: the wiring, through the real git.
describe("waveActive in a real repository", () => {
  const run = (cwd: string, ...args: string[]): void => {
    const r = git(cwd, ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  };

  it("counts a unit of the run checkout for it, not for the main checkout", () => {
    const repo = realpathSync(mkdtempSync(join(tmpdir(), "wave-active-")));
    try {
      run(repo, "init", "--quiet", "-b", "main");
      run(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
      const a = join(repo, "run-a");
      const unit = join(repo, "tmp", "worktrees", "run-a.U1");
      run(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
      run(a, "worktree", "add", "--quiet", "-b", "unit/run-a.U1", unit);
      recordUnitOwner(unit, a);
      withoutLockEnv(() => {
        assert.equal(waveActive(a), true);
        assert.equal(waveActive(repo), false);
      });
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});

// A mocked git over a temp folder: `worktree list` names every checkout, and `rev-parse` gives each its git directory.
describe("waveActive", () => {
  let base = "";
  let repo = "";
  const gitDirs: Record<string, string> = {};
  const checkout = (path: string): string => {
    const gitDir = path === repo ? join(repo, ".git") : join(repo, ".git", "worktrees", path.split("/").at(-1)!);
    mkdirSync(path, { recursive: true });
    mkdirSync(gitDir, { recursive: true });
    gitDirs[path] = gitDir;
    return path;
  };
  let porcelain = "";
  const mockRun = () =>
    mockGit({
      "worktree list --porcelain": porcelain,
      "rev-parse --absolute-git-dir": (_args, cwd) => gitDirs[cwd] ?? gitFail("fatal: not a git repository"),
    });

  before(() => {
    base = realpathSync(mkdtempSync(join(tmpdir(), "wave-active-")));
    repo = join(base, "repo");
    const a = checkout(join(repo, "run-a"));
    const b = checkout(join(repo, "run-b"));
    const unitA = checkout(join(repo, "tmp", "worktrees", "run-a.U1"));
    const unitB = checkout(join(repo, "tmp", "worktrees", "run-b.U1"));
    const snapshot = checkout(join(repo, "tmp", "worktrees", "run-c.baseline"));
    porcelain = [checkout(repo), a, b, unitA, unitB, snapshot].map((path) => `worktree ${path}\nHEAD abc\n`).join("\n");
    const run = mockRun();
    recordUnitOwner(unitA, a, run);
    recordUnitOwner(unitB, b, run);
  });
  after(() => rmSync(base, { recursive: true, force: true }));

  it("counts only the units of this checkout's run", () => {
    const run = mockRun();
    withoutLockEnv(() => {
      assert.equal(waveActive(join(repo, "run-a"), run), true);
      assert.equal(waveActive(join(repo, "tmp", "worktrees", "run-a.U1"), run), true);
      assert.equal(waveActive(join(repo, "run-b"), run), true);
      assert.equal(waveActive(join(repo, "run-c"), run), false);
      assert.equal(waveActive(repo, run), false);
    });
    // The snapshot is no unit, so its lock is never read.
    assert.ok(!run.mock.calls.some((call) => call.arguments[0].endsWith(".baseline")), gitCalls(run).join("\n"));
  });

  it("is false outside git, without reading a lock", () => {
    const run = mockGit({ "worktree list --porcelain": gitFail("fatal: not a git repository") });
    assert.equal(waveActive(base, run), false);
    assert.deepEqual(gitCalls(run), ["worktree list --porcelain"]);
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
