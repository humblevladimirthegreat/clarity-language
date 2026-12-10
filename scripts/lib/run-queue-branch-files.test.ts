import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { type BranchChange, commitChanges } from "./run-queue-branch-files.ts";
import { type GitRun, gitRaw } from "./run-queue-procs.ts";

describe("run-queue-branch-files: commitChanges", () => {
  const roots: string[] = [];
  afterEach(() => {
    for (const r of roots.splice(0)) rmSync(r, { recursive: true, force: true });
  });

  /** One git command's output, or a throw: the fixture's and the assertions' git. */
  function run(root: string, ...args: string[]): string {
    const r = gitRaw(root, ...args);
    if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
    return r.out.trim();
  }

  /** A temp repo with `a.md`, `b.md` and `dir/c.md` committed. */
  function fixture(): string {
    const root = mkdtempSync(join(tmpdir(), "branch-files-"));
    roots.push(root);
    run(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) run(root, "config", k!, v!);
    mkdirSync(join(root, "dir"));
    writeFileSync(join(root, "a.md"), "a\n");
    writeFileSync(join(root, "b.md"), "b\n");
    writeFileSync(join(root, "dir/c.md"), "c\n");
    run(root, "add", "-A");
    run(root, "commit", "-q", "-m", "fixture");
    return root;
  }

  const commits = (root: string): number => Number(run(root, "rev-list", "--count", "HEAD"));
  const subject = (root: string): string => run(root, "log", "-1", "--format=%s");
  const inCommit = (root: string): string[] => run(root, "show", "--format=", "--name-status", "--no-renames", "HEAD").split("\n").sort();
  const status = (root: string): string => run(root, "status", "--porcelain=v1");

  /** A git that fails every `commit` with `message` and runs the rest. */
  const failingCommit = (message: string): GitRun => (cwd, ...args) => (args[0] === "commit" ? { ok: false, out: message, reason: "other" } : gitRaw(cwd, ...args));

  it("writes a new file and an existing one, in one commit", () => {
    const root = fixture();
    const changes: BranchChange[] = [
      { kind: "write", path: "new/deep/n.md", content: "n\n" },
      { kind: "write", path: "a.md", content: "a2\n" },
    ];
    assert.equal(commitChanges(gitRaw, root, changes, "write two"), null);
    assert.equal(commits(root), 2);
    assert.equal(subject(root), "write two");
    assert.deepEqual(inCommit(root), ["A\tnew/deep/n.md", "M\ta.md"]);
    assert.equal(readFileSync(join(root, "a.md"), "utf8"), "a2\n");
    assert.equal(status(root), "");
  });

  it("deletes a file", () => {
    const root = fixture();
    assert.equal(commitChanges(gitRaw, root, [{ kind: "delete", path: "b.md" }], "delete b"), null);
    assert.deepEqual(inCommit(root), ["D\tb.md"]);
    assert.equal(existsSync(join(root, "b.md")), false);
    assert.equal(status(root), "");
  });

  it("moves a file, into a folder that does not exist yet", () => {
    const root = fixture();
    assert.equal(commitChanges(gitRaw, root, [{ kind: "move", from: "dir/c.md", to: "done/c.md" }], "move c"), null);
    assert.deepEqual(inCommit(root), ["A\tdone/c.md", "D\tdir/c.md"]);
    assert.equal(readFileSync(join(root, "done/c.md"), "utf8"), "c\n");
    assert.equal(existsSync(join(root, "dir/c.md")), false);
    assert.equal(status(root), "");
  });

  it("commits only the listed paths, leaving other work in the tree", () => {
    const root = fixture();
    writeFileSync(join(root, "b.md"), "b edited\n");
    run(root, "add", "--", "b.md");
    writeFileSync(join(root, "stray.md"), "stray\n");
    assert.equal(commitChanges(gitRaw, root, [{ kind: "write", path: "a.md", content: "a2\n" }], "only a"), null);
    assert.deepEqual(inCommit(root), ["M\ta.md"]);
    assert.equal(status(root), "M  b.md\n?? stray.md");
  });

  it("commits nothing on a second call with the same list", () => {
    const root = fixture();
    const changes: BranchChange[] = [
      { kind: "write", path: "n.md", content: "n\n" },
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "dir/c.md", to: "done/c.md" },
    ];
    assert.equal(commitChanges(gitRaw, root, changes, "all three"), null);
    assert.equal(commits(root), 2);
    assert.deepEqual(inCommit(root), ["A\tdone/c.md", "A\tn.md", "D\tb.md", "D\tdir/c.md"]);
    assert.equal(commitChanges(gitRaw, root, changes, "all three"), null);
    assert.equal(commits(root), 2);
    assert.equal(status(root), "");
  });

  it("commits nothing for an empty list", () => {
    const root = fixture();
    assert.equal(commitChanges(gitRaw, root, [], "none"), null);
    assert.equal(commits(root), 1);
  });

  it("leaves the tree as it was when the commit fails", () => {
    const root = fixture();
    writeFileSync(join(root, "a.md"), "a unstaged\n");
    const before = status(root);
    const changes: BranchChange[] = [
      { kind: "write", path: "a.md", content: "a2\n" },
      { kind: "write", path: "n.md", content: "n\n" },
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "dir/c.md", to: "done/c.md" },
    ];
    assert.equal(commitChanges(failingCommit("commit refused"), root, changes, "fails"), "commit refused");
    assert.equal(commits(root), 1);
    assert.equal(status(root), before);
    assert.equal(readFileSync(join(root, "a.md"), "utf8"), "a unstaged\n");
    assert.equal(readFileSync(join(root, "b.md"), "utf8"), "b\n");
    assert.equal(readFileSync(join(root, "dir/c.md"), "utf8"), "c\n");
    assert.equal(existsSync(join(root, "n.md")), false);
    assert.equal(existsSync(join(root, "done/c.md")), false);
    // The same list then commits with a git that works.
    assert.equal(commitChanges(gitRaw, root, changes, "works"), null);
    assert.equal(commits(root), 2);
    assert.equal(status(root), "");
  });

  it("returns git's message and undoes the earlier changes when a later one fails", () => {
    const root = fixture();
    const changes: BranchChange[] = [
      { kind: "delete", path: "b.md" },
      { kind: "move", from: "missing.md", to: "done/missing.md" },
    ];
    const failed = commitChanges(gitRaw, root, changes, "fails");
    assert.match(failed ?? "", /cannot move missing\.md/);
    assert.equal(commits(root), 1);
    assert.equal(status(root), "");
    assert.equal(readFileSync(join(root, "b.md"), "utf8"), "b\n");
  });

  it("commits a change an earlier call applied but did not commit", () => {
    const root = fixture();
    run(root, "mv", "--", "a.md", "moved.md");
    assert.equal(commitChanges(gitRaw, root, [{ kind: "move", from: "a.md", to: "moved.md" }], "finish the move"), null);
    assert.deepEqual(inCommit(root), ["A\tmoved.md", "D\ta.md"]);
    assert.equal(status(root), "");
  });
});
