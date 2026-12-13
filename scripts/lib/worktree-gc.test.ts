// Runs worktree-gc against a throwaway repository with one worktree per case, since it parses git's multi-line
// `worktree list` and removes real worktrees: one test plans and applies, another checks the idle window.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { cleanGit } from "./git-run.ts";
import { commitFiles, testRepo } from "./test-repo.ts";
import { ARCHIVE_PREFIX, applyBranches, applyGc, archiveRef, branchLines, gcLines, planBranches, planGc, type GcOptions } from "./worktree-gc.ts";

// test-process: own

const DAY = 24 * 60 * 60 * 1000;

function git(cwd: string, ...args: string[]): string {
  const run = cleanGit.git(cwd, ...args);
  assert.ok(run.ok, `git ${args.join(" ")}: ${run.out}`);
  return run.out;
}

/** A repo on main with one worktree per case gc tells apart; the main checkout's path. */
function fixture(): string {
  const main = testRepo({ files: { "a.txt": "a\n" } });
  const wt = (name: string) => join(main, "wt", name);
  mkdirSync(join(main, "wt"));
  // merged: a branch whose commit main then takes
  git(main, "worktree", "add", "-b", "merged", wt("merged"));
  commitFiles(wt("merged"), { "m.txt": "m\n" });
  git(main, "merge", "--ff-only", "merged");
  // picked: a branch main has an equivalent of (a cherry-picked unit)
  git(main, "worktree", "add", "-b", "picked", wt("picked"));
  commitFiles(wt("picked"), { "p.txt": "p\n" });
  git(main, "cherry-pick", git(wt("picked"), "rev-parse", "HEAD"));
  // unmerged: a branch with a commit main lacks
  git(main, "worktree", "add", "-b", "unmerged", wt("unmerged"));
  commitFiles(wt("unmerged"), { "u.txt": "u\n" });
  // orphan: a detached commit no ref holds
  git(main, "worktree", "add", "--detach", wt("orphan"));
  commitFiles(wt("orphan"), { "o.txt": "o\n" });
  // dirty: uncommitted changes
  git(main, "worktree", "add", "-b", "dirty", wt("dirty"));
  writeFileSync(join(wt("dirty"), "a.txt"), "changed\n");
  // locked, and locked until a past day
  git(main, "worktree", "add", "-b", "locked", wt("locked"));
  git(main, "worktree", "lock", "--reason", "exp", wt("locked"));
  git(main, "worktree", "add", "-b", "expired", wt("expired"));
  git(main, "worktree", "lock", "--reason", "exp until 2000-01-01", wt("expired"));
  // a live story's run worktree, a busy one, and one whose folder is gone
  mkdirSync(join(main, ".claude"));
  git(main, "worktree", "add", "-b", "run/story-a", join(main, ".claude", "worktrees", "story-a"));
  git(main, "worktree", "add", "-b", "busy", wt("busy"));
  git(main, "worktree", "add", "-b", "gone", wt("gone"));
  return main;
}

const options = (main: string, now: Date, idleDays: number): GcOptions => ({
  main,
  self: main,
  now,
  idleDays,
  live: { status: new Map([["story-a", "running"]]), claimed: new Set() },
  cwds: [join(main, "wt", "busy", "src")],
  gitRun: cleanGit.gitRaw,
});

describe("worktree gc", () => {
  it("removes what loses nothing, reports changes, keeps what is in use, then applies the plan", () => {
    const main = fixture();
    const now = new Date(Date.now() + 10 * DAY);
    rmSync(join(main, "wt", "gone"), { recursive: true });
    const entries = planGc(options(main, now, 3));
    const ref = archiveRef(main, join(main, "wt", "orphan"), now);
    assert.deepEqual(gcLines(main, entries), [
      "keep    .claude/worktrees/story-a (story story-a is running)",
      "keep    wt/busy (a process runs in it)",
      "report  wt/dirty (1 uncommitted file(s), idle 10 days; remove it by hand: git worktree remove --force wt/dirty)",
      "remove  wt/expired (merged into main; branch deleted)",
      "prune   wt/gone (its folder is gone)",
      "keep    wt/locked (locked: exp)",
      "remove  wt/merged (merged into main; branch deleted)",
      `remove  wt/orphan (detached, not merged; kept as ${ref})`,
      "remove  wt/picked (merged into main; branch deleted)",
      "remove  wt/unmerged (not merged; branch unmerged kept)",
    ]);
    const orphan = git(join(main, "wt", "orphan"), "rev-parse", "HEAD");
    const worktrees = () => git(main, "worktree", "list", "--porcelain").split("\n").filter((line) => line.startsWith("worktree ")).length;
    git(main, "update-ref", `${ARCHIVE_PREFIX}2000-01-01/old`, orphan);
    const { results, expired } = applyGc(main, entries, now, cleanGit.gitRaw);
    assert.deepEqual(
      results.map((r) => r.ok),
      [true, true, true, true, true],
    );
    assert.deepEqual(expired, [`${ARCHIVE_PREFIX}2000-01-01/old`]);
    assert.equal(worktrees(), 5);
    assert.deepEqual(
      ["merged", "picked", "unmerged", "orphan", "expired", "dirty", "locked"].map((name) => existsSync(join(main, "wt", name))),
      [false, false, false, false, false, true, true],
    );
    assert.equal(git(main, "branch", "--list", "merged", "picked", "unmerged", "expired"), "unmerged");
    assert.equal(git(main, "rev-parse", ref), orphan);
  });

  it("deletes a merged tool branch no worktree uses, and keeps a live story's, an unmerged one and any other", () => {
    const main = testRepo({ files: { "a.txt": "a\n" } });
    for (const branch of ["exp/done", "unit/story-a.U1", "feature"]) git(main, "branch", branch);
    git(main, "worktree", "add", "-b", "exp/open", join(main, "open"));
    commitFiles(join(main, "open"), { "o.txt": "o\n" });
    git(main, "worktree", "add", "-b", "exp/used", join(main, "used"));
    git(main, "worktree", "remove", join(main, "open"));
    const entries = planBranches(main, options(main, new Date(), 3).live, cleanGit.gitRaw);
    assert.deepEqual(branchLines(entries), [
      "delete  branch exp/done (merged into main, no worktree)",
      "keep    branch exp/open (not merged)",
      "keep    branch unit/story-a.U1 (story story-a is running)",
    ]);
    assert.deepEqual(applyBranches(main, entries, cleanGit.gitRaw), [{ path: "exp/done", ok: true }]);
    assert.equal(git(main, "branch", "--list", "exp/*", "feature").replace(/[ *+]/g, ""), "exp/open\nexp/used\nfeature");
  });

  it("keeps every worktree active within the idle window", () => {
    const main = testRepo({ files: { "a.txt": "a\n" } });
    git(main, "worktree", "add", "-b", "fresh", join(main, "fresh"));
    assert.deepEqual(gcLines(main, planGc(options(main, new Date(), 3))), ["keep    fresh (active today)"]);
  });
});
