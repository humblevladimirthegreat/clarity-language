import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import type { GitRun } from "./git-run.ts";
import { LOG, RECORD, RECORD_TEXT, SCENES } from "./git-scenes/run-story-branch.ts";
import { pushBranchFiles } from "./run-story-branch.ts";

/** The calls of one push, as the scene logs them, on `base`, the tree `tree` and the commit `commit`. */
function pushCalls(base: string, sha: string, paths: string, tree: string, message: string, commit: string): string[] {
  return [
    `root: rev-parse --verify --quiet ${base}^{commit}`,
    `root: worktree add --detach --no-checkout <tree> ${sha}`,
    `<tree>: read-tree ${sha}`,
    `<tree>: add -f -- ${paths}`,
    "<tree>: write-tree",
    `<tree>: commit-tree ${tree} -p ${sha} -m ${message}`,
    `root: push origin ${commit}:refs/heads/run/s`,
    "root: worktree remove --force <tree>",
  ];
}

/** The tree id a push's logged `commit-tree` call names. */
const treeOf = (calls: string[]): string => calls[5]!.split(" ")[2]!;

describe("a story's run branch", () => {
  const { result: r, root } = replay(SCENES, "pushes");
  const tip = r.reads.record.tip as string;
  const first = r.readFirst.tip as string;

  it("pushes run/<id> on main, then on origin/run/<id>, each in a throwaway worktree, leaving the checkout as it was", () => {
    assert.deepEqual([r.first, r.second], [{ ok: true, commit: first }, { ok: true, commit: tip }]);
    assert.deepEqual(r.firstCalls, pushCalls("main", r.branch.main, RECORD, treeOf(r.firstCalls), "s: the record", first));
    assert.deepEqual(r.secondCalls, pushCalls("origin/run/s", first, `${RECORD} ignored/x.txt`, treeOf(r.secondCalls), "second", tip));
    assert.deepEqual(r.branch.parents.split("\n").slice(0, 3), [tip, first, r.branch.main]);
    assert.deepEqual(
      { files: r.branch.files, record: r.branch.record, x: r.branch.x },
      { files: ["a.txt", RECORD, "ignored/x.txt", "sub"].join("\n"), record: "two", x: "x" },
    );
    assert.deepEqual(r.after, { status: r.before, worktrees: 1 });
  });

  it("gives a push the remote refuses as a failed result with git's line, and drops the worktree", () => {
    assert.equal(r.stale.ok, false);
    assert.match(r.stale.why, /^git push origin run\/s refused: To .*\n ! \[rejected\] +[0-9a-f]{40} -> run\/s \(non-fast-forward\)\n/);
    assert.equal(r.staleCalls.at(-1), "root: worktree remove --force <tree>");
  });

  it("refuses a base git does not know, pushing nothing", () => {
    assert.deepEqual(r.unknown, { ok: false, why: "origin/run/none is no commit here" });
    assert.deepEqual(r.unknownCalls, ["root: rev-parse --verify --quiet origin/run/none^{commit}"]);
  });

  it("refuses a path outside the checkout, an empty list and an id that is no id before running git", () => {
    const never: GitRun = (_cwd, ...args) => assert.fail(`git ${args.join(" ")} ran`);
    const file = { path: RECORD, text: "one\n" };
    const push = (id: string, files: { path: string; text: string }[]) => pushBranchFiles(never, root, { id, base: "main", files, message: "m" });
    assert.deepEqual(push("s", [{ path: "../x.txt", text: "x\n" }]), { ok: false, why: `../x.txt is not a file inside ${root}` });
    assert.deepEqual(push("s", [{ path: ".git/config", text: "x\n" }]), { ok: false, why: `.git/config is not a file inside ${root}` });
    assert.deepEqual(push("s", []), { ok: false, why: "no file to commit on run/s" });
    assert.deepEqual(push("../s", [file]), { ok: false, why: '"../s" is not a story id' });
  });

  it("fetches the branch, then gives its tip and the file's text there", () => {
    assert.deepEqual(r.readFirst, { ok: true, tip: first, text: RECORD_TEXT });
    assert.deepEqual(r.readCalls, ["root: fetch origin run/s", "root: rev-parse --verify --quiet origin/run/s^{commit}", `root: show ${first}:${RECORD}`]);
    assert.deepEqual(r.reads.record, { ok: true, tip, text: "two\n" });
  });

  it("says which of the branch or the file is missing, giving the tip when it has one, and a failure that is neither", () => {
    assert.deepEqual(r.reads.log, { ok: false, missing: "file", tip, why: `origin/run/s has no ${LOG}: fatal: path '${LOG}' does not exist in '${tip}'` });
    assert.deepEqual(r.reads.untracked, { ok: false, missing: "file", tip, why: `origin/run/s has no untracked.txt: fatal: path 'untracked.txt' exists on disk, but not in '${tip}'` });
    assert.deepEqual(r.reads.sub, { ok: false, missing: null, tip, why: `git show origin/run/s:sub failed: fatal: bad object ${tip}:sub` });
    assert.deepEqual(r.reads.noBranch, { ok: false, missing: "branch", tip: null, why: "origin has no run/none: fatal: couldn't find remote ref run/none" });
    assert.ok(!r.offline.ok);
    assert.deepEqual({ missing: r.offline.missing, tip: r.offline.tip }, { missing: null, tip: null });
    assert.match(r.offline.why, /^git fetch origin run\/s failed: fatal: '.*\/gone' does not appear to be a git repository\n/);
  });
});

describe("pushBranchFiles tidying", () => {
  const { result: r } = replay(SCENES, "untidy");

  it("deletes the folder and drops its record alone when git cannot remove the worktree, and warns when it cannot drop it either", () => {
    const tidying = ["root: worktree remove --force <tree>", "root: worktree remove --force --force <tree>"];
    const { commit } = r.noRemove as { commit: string };
    assert.deepEqual(r.noRemove, { ok: true, commit });
    assert.deepEqual(r.neither, { ok: true, commit, warning: `the worktree record of ${r.neitherTree} is left: fatal: bad config line 21 in file .git/config` });
    assert.deepEqual([r.noRemoveCalls, r.neitherCalls, r.noRemoveLeft, r.neitherLeft], [tidying, tidying, false, false]);
  });
});
