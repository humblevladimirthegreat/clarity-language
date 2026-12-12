/**
 * verify-snapshot's one test against a real repository: its git makes and removes the snapshot worktree of a commit.
 * Every other test of the module is in `verify-snapshot.test.ts`, on a mocked git.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { it } from "node:test";

import { commitFiles, testRepo } from "./test-repo.ts";
import { headOf, makeSnapshot, removeSnapshot, snapshotPath } from "./verify-snapshot.ts";

it("makes the snapshot of the commit it is given, which the checkout's later commits and edits do not reach, seeded; then removes it and git's entry", () => {
  const repo = testRepo({ files: { ".gitignore": "tmp/\n", "file.txt": "one" }, message: "one", prefix: "verify-snapshot-repo-" });
  // A commit's sha read from the file git keeps it in: a branch's ref, a detached worktree's HEAD.
  const refOf = (...path: string[]) => readFileSync(join(repo, ".git", ...path), "utf8").trim();
  const first = refOf("refs", "heads", "main");
  commitFiles(repo, { "file.txt": "two" }, "two");
  writeFileSync(join(repo, "file.txt"), "edited");
  mkdirSync(join(repo, "tmp", "state"), { recursive: true });
  writeFileSync(join(repo, "tmp", "state", "other.json"), "{}");
  assert.equal(headOf(repo), refOf("refs", "heads", "main"));
  const path = makeSnapshot(repo, first);
  assert.equal(path, snapshotPath(repo));
  assert.equal(readFileSync(join(path, "file.txt"), "utf8"), "one");
  assert.equal(refOf("worktrees", basename(path), "HEAD"), first);
  assert.ok(existsSync(join(path, "tmp", "state", "other.json")), "seeded from the checkout");
  removeSnapshot(repo);
  assert.ok(!existsSync(path));
  assert.ok(!existsSync(join(repo, ".git", "worktrees", basename(path))), "git's entry is gone");
});
