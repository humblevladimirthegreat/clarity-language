import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { commitChanges } from "./run-queue-branch-files.ts";
import { type GitRun } from "./git-run.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-branch-files.ts";

describe("run-queue-branch-files: commitChanges", () => {
  it("writes, deletes a tracked file and an untracked one, moves into a new folder, finishes a move made on disk, commits those paths in one commit, and nothing on a second call", () => {
    const r = replay(SCENES, "commits").result;
    assert.deepEqual(r.first, [
      "ls-files -s -z -- new/deep/n.md b.md loose.md dir/c.md done/c.md a.md moved.md",
      "add -- new/deep/n.md",
      "ls-files -z -- b.md",
      "rm -q -f -- b.md",
      "ls-files -z -- loose.md",
      "mv -- dir/c.md done/c.md",
      "add -- moved.md",
      "ls-files -z -- a.md",
      "rm -q --cached -- a.md",
      "diff --cached --name-only --no-renames -z HEAD -- new/deep/n.md b.md loose.md dir/c.md done/c.md a.md moved.md",
      "commit -m all five -- a.md b.md dir/c.md done/c.md moved.md new/deep/n.md",
    ]);
    assert.deepEqual(
      { result: r.result, subject: r.subject, shown: r.shown, loose: r.loose },
      { result: null, subject: "all five", shown: ["A\tdone/c.md", "A\tmoved.md", "A\tnew/deep/n.md", "D\ta.md", "D\tb.md", "D\tdir/c.md"], loose: null },
    );
    assert.deepEqual({ second: r.second, commits: r.again.filter((c) => c.startsWith("commit")), count: r.count, status: r.status }, { second: null, commits: [], count: "2", status: "?? stray.md" });
  });

  it("takes git's 'nothing to commit' as done", () => {
    assert.equal(replay(SCENES, "beaten").result, null);
  });

  it("puts the paths back, in the index and on disk, when the commit fails", () => {
    const r = replay(SCENES, "refused").result;
    assert.equal(r.result, "commit refused");
    const sha = (path: string) => r.before.match(new RegExp(`^100644 ([0-9a-f]{40}) 0\\t${path}$`, "m"))![1];
    assert.deepEqual(r.puts, [
      `update-index --add --cacheinfo 100644,${sha("a.md")},a.md`,
      "update-index --force-remove -- n.md",
      `update-index --add --cacheinfo 100644,${sha("b.md")},b.md`,
      `update-index --add --cacheinfo 100644,${sha("dir/c.md")},dir/c.md`,
      "update-index --force-remove -- done/c.md",
    ]);
    assert.equal(r.after, r.before);
    assert.deepEqual(r.files, ["a unstaged\n", null, "b\n", "c\n", null]);
  });

  it("returns a step's message, with each failure to put a path back, and undoes the earlier changes", () => {
    const { result, root } = replay(SCENES, "locked");
    const busy = `putting the paths back failed: fatal: Unable to create '${root}/.git/index.lock': File exists.\n\nAnother git process seems to be running in this repository, or the lock file may be stale`;
    assert.deepEqual(result, { result: ["cannot move missing.md to done/missing.md: neither file exists", busy, busy, busy].join("\n"), b: "b\n" });
  });

  it("commits nothing for an empty list", () => {
    const run: GitRun = (_cwd, ...args) => assert.fail(`git ${args.join(" ")}`);
    assert.equal(commitChanges(run, "/r", [], "none"), null);
  });

  it("refuses a path in a merge conflict, naming it, with the conflict and the other paths left as they were", () => {
    const r = replay(SCENES, "conflict").result;
    assert.equal(r.result, "a.md is in a merge conflict: resolve it first");
    assert.deepEqual(r.after, r.before);
    assert.equal(r.before.index.split("\n").length, 4, "a side each of a.md, and b.md");
  });

  it("returns git's message when it cannot read the index, and changes nothing", () => {
    assert.deepEqual(replay(SCENES, "corrupt").result, { result: "fatal: .git/index: index file smaller than expected", b: "b\n" });
  });
});
