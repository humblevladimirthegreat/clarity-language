import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, gitRaw } from "./git-run.ts";

const A = "1111111111111111111111111111111111111111";
const B = "2222222222222222222222222222222222222222";
const C = "3333333333333333333333333333333333333333";
/** `git ls-files -s -z`'s entries for `a.md`, `b.md` and `dir/c.md`. */
const INDEX = `100644 ${A} 0\ta.md\x00100644 ${B} 0\tb.md\x00100644 ${C} 0\tdir/c.md\x00`;

describe("run-queue-branch-files: commitChanges", () => {
  const roots: string[] = [];
  afterEach(() => {
    for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
  });

  /** A temp folder holding `a.md`, `b.md` and `dir/c.md`: the worktree a mocked git stands beside. */
  function tree(): string {
    const root = mkdtempSync(join(tmpdir(), "branch-files-"));
    roots.push(root);
    mkdirSync(join(root, "dir"));
    writeFileSync(join(root, "a.md"), "a\n");
    writeFileSync(join(root, "b.md"), "b\n");
    writeFileSync(join(root, "dir/c.md"), "c\n");
    return root;
  }

  const read = (root: string, path: string): string | null => (existsSync(join(root, path)) ? readFileSync(join(root, path), "utf8") : null);

  it("commits a real repo's write, delete and move in one commit of those paths, and nothing on a second call", () => {
    const root = tree();
    const run = (...args: string[]): string => {
      const r = git(root, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
      return r.out;
    };
    run("init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) run("config", k!, v!);
    run("add", "-A");
    run("commit", "-q", "-m", "fixture");
    writeFileSync(join(root, "stray.md"), "stray\n");
    const changes: BranchChange[] = [
      { kind: "write", path: "new/deep/n.md", content: "n\n" },
      { kind: "write", path: "a.md", content: "a2\n" },
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "dir/c.md", to: "done/c.md" },
    ];
    assert.equal(commitChanges(gitRaw, root, changes, "all four"), null);
    assert.equal(run("log", "-1", "--format=%s"), "all four");
    assert.deepEqual(run("show", "--format=", "--name-status", "--no-renames", "HEAD").split("\n").sort(), ["A\tdone/c.md", "A\tnew/deep/n.md", "D\tb.md", "D\tdir/c.md", "M\ta.md"]);
    assert.equal(commitChanges(gitRaw, root, changes, "all four"), null);
    assert.equal(run("rev-list", "--count", "HEAD"), "2");
    assert.equal(run("status", "--porcelain=v1"), "?? stray.md");
  });

  it("commits nothing for an empty list", () => {
    const run = mockGit();
    assert.equal(commitChanges(run, "/r", [], "none"), null);
    assert.deepEqual(gitCalls(run), []);
  });

  it("writes a file, deletes a tracked one, deletes an untracked one from disk alone, and commits the staged paths", () => {
    const root = tree();
    writeFileSync(join(root, "loose.md"), "loose\n");
    const run = mockGit({
      "ls-files -s": INDEX,
      "ls-files --error-unmatch -- b.md": "b.md\n",
      "ls-files --error-unmatch -- loose.md": gitFail("error: pathspec 'loose.md' did not match any file(s) known to git"),
      add: "",
      rm: "",
      diff: "new/n.md\0b.md\0",
      commit: "",
    });
    const changes: BranchChange[] = [
      { kind: "write", path: "new/n.md", content: "n\n" },
      { kind: "delete", path: "b.md" },
      { kind: "delete", path: "loose.md" },
    ];
    assert.equal(commitChanges(run, root, changes, "three"), null);
    assert.deepEqual(gitCalls(run), [
      "ls-files -s -z -- new/n.md b.md loose.md",
      "add -- new/n.md",
      "ls-files --error-unmatch -- b.md",
      "rm -q -f -- b.md",
      "ls-files --error-unmatch -- loose.md",
      "diff --cached --name-only --no-renames -z HEAD -- new/n.md b.md loose.md",
      "commit -m three -- new/n.md b.md",
    ]);
    assert.deepEqual([read(root, "new/n.md"), read(root, "loose.md")], ["n\n", null]);
  });

  it("moves a file into a folder that does not exist yet, and finishes a move an earlier call made but did not commit", () => {
    const root = tree();
    writeFileSync(join(root, "moved.md"), "a\n");
    rmSync(join(root, "a.md"));
    const run = mockGit({ "ls-files -s": INDEX, "ls-files --error-unmatch": "a.md\n", add: "", mv: "", rm: "", diff: "", commit: "" });
    const changes: BranchChange[] = [
      { kind: "move", from: "dir/c.md", to: "done/c.md" },
      { kind: "move", from: "a.md", to: "moved.md" },
    ];
    assert.equal(commitChanges(run, root, changes, "moves"), null);
    assert.deepEqual(gitCalls(run), [
      "ls-files -s -z -- dir/c.md done/c.md a.md moved.md",
      "mv -- dir/c.md done/c.md",
      "add -- moved.md",
      "ls-files --error-unmatch -- a.md",
      "rm -q --cached -- a.md",
      "diff --cached --name-only --no-renames -z HEAD -- dir/c.md done/c.md a.md moved.md",
    ]);
    assert.ok(existsSync(join(root, "done")), "the move's folder is made before git mv");
  });

  it("takes git's 'nothing to commit' as done", () => {
    const root = tree();
    const run = mockGit({ "ls-files": INDEX, add: "", diff: "a.md\0", commit: gitFail("nothing added to commit but untracked files present") });
    assert.equal(commitChanges(run, root, [{ kind: "write", path: "a.md", content: "a2\n" }], "a"), null);
  });

  it("puts the paths back, in the index and on disk, when the commit fails", () => {
    const root = tree();
    writeFileSync(join(root, "a.md"), "a unstaged\n");
    const run = mockGit({ "ls-files -s": INDEX, "ls-files --error-unmatch": "", add: "", rm: "", mv: "", diff: "a.md\0", commit: gitFail("commit refused"), "update-index": "" });
    const changes: BranchChange[] = [
      { kind: "write", path: "a.md", content: "a2\n" },
      { kind: "write", path: "n.md", content: "n\n" },
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "dir/c.md", to: "done/c.md" },
    ];
    assert.equal(commitChanges(run, root, changes, "fails"), "commit refused");
    assert.deepEqual(gitCalls(run).filter((c) => c.startsWith("update-index")), [
      `update-index --add --cacheinfo 100644,${A},a.md`,
      "update-index --force-remove -- n.md",
      `update-index --add --cacheinfo 100644,${B},b.md`,
      `update-index --add --cacheinfo 100644,${C},dir/c.md`,
      "update-index --force-remove -- done/c.md",
    ]);
    assert.deepEqual(
      ["a.md", "n.md", "b.md", "dir/c.md", "done/c.md"].map((p) => read(root, p)),
      ["a unstaged\n", null, "b\n", "c\n", null],
    );
  });

  it("returns a step's message, with each failure to put a path back, and undoes the earlier changes", () => {
    const root = tree();
    const run = mockGit({ "ls-files -s": INDEX, "ls-files --error-unmatch": "", rm: "", "update-index --force-remove": gitFail("fatal: index busy", "busy"), "update-index": "" });
    const changes: BranchChange[] = [
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "missing.md", to: "done/missing.md" },
    ];
    assert.equal(
      commitChanges(run, root, changes, "fails"),
      [
        "cannot move missing.md to done/missing.md: neither file exists",
        "putting the paths back failed: fatal: index busy",
        "putting the paths back failed: fatal: index busy",
      ].join("\n"),
    );
    assert.equal(read(root, "b.md"), "b\n");
  });

  it("returns git's message when it cannot read the index, and changes nothing", () => {
    const root = tree();
    const run = mockGit({ "ls-files": gitFail("fatal: index file corrupt\n") });
    assert.equal(commitChanges(run, root, [{ kind: "delete", path: "b.md" }], "x"), "fatal: index file corrupt");
    assert.equal(read(root, "b.md"), "b\n");
  });
});
