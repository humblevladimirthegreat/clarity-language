/**
 * verify-snapshot's one test against a real repository: its git makes and removes the snapshot worktree of a commit.
 * Every other test of the module is in `verify-snapshot.test.ts`, on a mocked git.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";

import { git as realGit } from "./git-run.ts";
import { headOf, makeSnapshot, removeSnapshot, snapshotPath } from "./verify-snapshot.ts";

it("makes the snapshot of the commit it is given, which the checkout's later commits and edits do not reach, seeded; then removes it and git's entry", () => {
  const repo = realpathSync(mkdtempSync(join(tmpdir(), "verify-snapshot-repo-")));
  try {
    const git = (...args: string[]) => {
      const r = realGit(repo, ...args);
      assert.ok(r.ok, r.out);
      return r.out;
    };
    const commit = (text: string) => {
      writeFileSync(join(repo, "file.txt"), text);
      git("add", "-A");
      git("-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", text);
    };
    git("init", "--quiet", "-b", "main");
    writeFileSync(join(repo, ".gitignore"), "tmp/\n");
    commit("one");
    const first = headOf(repo);
    commit("two");
    writeFileSync(join(repo, "file.txt"), "edited");
    mkdirSync(join(repo, "tmp", "state"), { recursive: true });
    writeFileSync(join(repo, "tmp", "state", "other.json"), "{}");
    assert.equal(headOf(repo), git("rev-parse", "HEAD"));
    const path = makeSnapshot(repo, first);
    assert.equal(path, snapshotPath(repo));
    assert.equal(readFileSync(join(path, "file.txt"), "utf8"), "one");
    assert.equal(realGit(path, "rev-parse", "HEAD").out, first);
    assert.ok(existsSync(join(path, "tmp", "state", "other.json")), "seeded from the checkout");
    removeSnapshot(repo);
    assert.ok(!existsSync(path));
    assert.ok(!git("worktree", "list").includes(".baseline"));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
