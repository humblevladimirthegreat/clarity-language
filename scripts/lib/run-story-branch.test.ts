import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { gitCalls, gitFail, mockGit, type GitMock } from "./git-mock.ts";
import { git, gitRaw } from "./git-run.ts";
import { pushBranchFiles, readBranchFile } from "./run-story-branch.ts";

const RECORD = "docs/plans/run-state/s/record.json";
const LOG = "docs/plans/run-state/s/cloud.log";
const BASE = "b0b0b0";
const TREE = "7e7e7e";
const COMMIT = "c0c0c0";

/** Runs git in `cwd` and fails the test when it does. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** The throwaway worktree folder a push's mocked git was asked to add. */
function throwaway(run: GitMock): string {
  const add = run.mock.calls.find((c) => c.arguments[1] === "worktree" && c.arguments[2] === "add");
  assert.ok(add, "no worktree was added");
  return add.arguments[add.arguments.length - 2]!;
}

describe("a story's run branch in a real repo", () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "run-story-branch-"));
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("pushes run/<id> from main, leaving the checkout as it was, and reads the file back", () => {
    const origin = join(dir, "origin.git");
    const clone = join(dir, "clone");
    must(dir, "init", "-q", "--bare", "-b", "main", origin);
    must(dir, "init", "-q", "-b", "main", clone);
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(clone, "config", k!, v!);
    must(clone, "remote", "add", "origin", origin);
    writeFileSync(join(clone, "a.txt"), "a\n");
    must(clone, "add", "a.txt");
    must(clone, "commit", "-q", "-m", "a");
    const mainSha = must(clone, "rev-parse", "HEAD");
    writeFileSync(join(clone, "a.txt"), "a, changed\n");
    const status = must(clone, "status", "--porcelain=v2", "--branch");
    const record = '{\n  "a": 1\n}\n';
    const pushed = pushBranchFiles(git, clone, { id: "s", base: "main", files: [{ path: RECORD, text: record }], message: "s: the record" });
    assert.deepEqual(pushed, { ok: true, commit: must(origin, "rev-parse", "run/s") });
    assert.equal(must(origin, "rev-parse", "run/s^"), mainSha);
    assert.equal(must(origin, "ls-tree", "-r", "--name-only", "run/s"), ["a.txt", RECORD].join("\n"));
    assert.equal(must(clone, "status", "--porcelain=v2", "--branch"), status);
    assert.equal(must(clone, "worktree", "list", "--porcelain").split("\n\n").length, 1);
    assert.deepEqual(readBranchFile(gitRaw, clone, "s", RECORD), { ok: true, tip: pushed.commit, text: record });
  });
});

describe("pushBranchFiles", () => {
  let root: string;
  /** Each file in the throwaway worktree when `git add` staged it. */
  let staged: Record<string, string>;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-story-branch-"));
    staged = {};
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  /** A git where each step succeeds, `overrides` replacing some; `worktree remove` deletes the folder as git does. */
  function branchGit(overrides: Parameters<typeof mockGit>[0] = {}): GitMock {
    return mockGit({
      "rev-parse --verify --quiet": `${BASE}\n`,
      "worktree add": "",
      "read-tree": "",
      add: (args, cwd) => {
        for (const path of args.slice(3)) staged[path] = readFileSync(join(cwd, path), "utf8");
        return "";
      },
      "write-tree": `${TREE}\n`,
      "commit-tree": `${COMMIT}\n`,
      push: "",
      "worktree remove": (args) => (rmSync(args[3]!, { recursive: true, force: true }), ""),
      "worktree prune": "",
      ...overrides,
    });
  }

  it("commits the files on the base in a throwaway worktree and pushes the commit as run/<id>, unforced", () => {
    const run = branchGit();
    const files = [
      { path: join(root, RECORD), text: "two\n" },
      { path: "ignored/x.txt", text: "x\n" },
    ];
    assert.deepEqual(pushBranchFiles(run, root, { id: "s", base: "origin/run/s", files, message: "second" }), { ok: true, commit: COMMIT });
    const tree = throwaway(run);
    assert.deepEqual(gitCalls(run), [
      "rev-parse --verify --quiet origin/run/s^{commit}",
      `worktree add --detach --no-checkout ${tree} ${BASE}`,
      `read-tree ${BASE}`,
      `add -f -- ${RECORD} ignored/x.txt`,
      "write-tree",
      `commit-tree ${TREE} -p ${BASE} -m second`,
      `push origin ${COMMIT}:refs/heads/run/s`,
      `worktree remove --force ${tree}`,
    ]);
    assert.deepEqual(
      run.mock.calls.map((c) => c.arguments[0]),
      [root, root, tree, tree, tree, tree, root, root],
    );
    assert.deepEqual(staged, { [RECORD]: "two\n", "ignored/x.txt": "x\n" });
    assert.equal(existsSync(tree), false);
  });

  it("gives a push the remote refuses as a failed result with git's line, and drops the worktree", () => {
    const run = branchGit({ push: gitFail("! [rejected] no pushes today") });
    const pushed = pushBranchFiles(run, root, { id: "s", base: "main", files: [{ path: RECORD, text: "one\n" }], message: "first" });
    assert.deepEqual(pushed, { ok: false, why: "git push origin run/s refused: ! [rejected] no pushes today" });
    assert.equal(existsSync(throwaway(run)), false);
    assert.equal(gitCalls(run).at(-1), `worktree remove --force ${throwaway(run)}`);
  });

  it("tidies by hand when git cannot remove the worktree, and warns when it cannot prune either", () => {
    const file = { path: RECORD, text: "two\n" };
    const noRemove = branchGit({ "worktree remove": gitFail("no remove") });
    assert.deepEqual(pushBranchFiles(noRemove, root, { id: "s", base: "main", files: [file], message: "m" }), { ok: true, commit: COMMIT });
    assert.deepEqual(gitCalls(noRemove).slice(-2), [`worktree remove --force ${throwaway(noRemove)}`, "worktree prune"]);
    assert.equal(existsSync(throwaway(noRemove)), false);
    const neither = branchGit({ "worktree remove": gitFail("no remove"), "worktree prune": gitFail("no prune") });
    const third = pushBranchFiles(neither, root, { id: "s", base: "main", files: [file], message: "m" });
    assert.deepEqual(third, { ok: true, commit: COMMIT, warning: `the worktree record of ${throwaway(neither)} is left: no prune` });
    assert.equal(existsSync(throwaway(neither)), false);
  });

  it("refuses a path outside the checkout, an empty list, an id that is no id and a base git does not know, pushing nothing", () => {
    const run = branchGit();
    const file = { path: RECORD, text: "one\n" };
    assert.deepEqual(pushBranchFiles(run, root, { id: "s", base: "main", files: [{ path: "../x.txt", text: "x\n" }], message: "m" }), { ok: false, why: `../x.txt is not a file inside ${root}` });
    assert.deepEqual(pushBranchFiles(run, root, { id: "s", base: "main", files: [{ path: ".git/config", text: "x\n" }], message: "m" }), { ok: false, why: `.git/config is not a file inside ${root}` });
    assert.deepEqual(pushBranchFiles(run, root, { id: "s", base: "main", files: [], message: "m" }), { ok: false, why: "no file to commit on run/s" });
    assert.deepEqual(pushBranchFiles(run, root, { id: "../s", base: "main", files: [file], message: "m" }), { ok: false, why: '"../s" is not a story id' });
    assert.deepEqual(gitCalls(run), []);
    const unknown = branchGit({ "rev-parse --verify --quiet": gitFail("") });
    assert.deepEqual(pushBranchFiles(unknown, root, { id: "s", base: "origin/run/s", files: [file], message: "m" }), { ok: false, why: "origin/run/s is no commit here" });
    assert.deepEqual(gitCalls(unknown), ["rev-parse --verify --quiet origin/run/s^{commit}"]);
  });
});

describe("readBranchFile", () => {
  const root = "/repo";

  /** A git where the fetch, the tip and the show succeed, `overrides` replacing some. */
  function readGit(overrides: Parameters<typeof mockGit>[0] = {}): GitMock {
    return mockGit({ fetch: "", "rev-parse --verify --quiet": `${COMMIT}\n`, show: "the text\n", ...overrides });
  }

  it("fetches the branch, then gives its tip and the file's text there", () => {
    const run = readGit();
    assert.deepEqual(readBranchFile(run, root, "s", join(root, RECORD)), { ok: true, tip: COMMIT, text: "the text\n" });
    assert.deepEqual(gitCalls(run), ["fetch origin run/s", "rev-parse --verify --quiet origin/run/s^{commit}", `show ${COMMIT}:${RECORD}`]);
  });

  it("says the branch is missing when origin has none, and a fetch that fails another way is no missing branch", () => {
    const gone = readBranchFile(readGit({ fetch: gitFail("fatal: couldn't find remote ref run/s", "no-such-ref") }), root, "s", RECORD);
    assert.deepEqual(gone, { ok: false, missing: "branch", tip: null, why: "origin has no run/s: fatal: couldn't find remote ref run/s" });
    const offline = readBranchFile(readGit({ fetch: gitFail("no route") }), root, "s", RECORD);
    assert.deepEqual(offline, { ok: false, missing: null, tip: null, why: "git fetch origin run/s failed: no route" });
  });

  it("says the file is missing when the tip does not hold it, and still gives the tip", () => {
    const absent = `fatal: path '${LOG}' does not exist in '${COMMIT}'`;
    assert.deepEqual(readBranchFile(readGit({ show: gitFail(absent) }), root, "s", LOG), { ok: false, missing: "file", tip: COMMIT, why: `origin/run/s has no ${LOG}: ${absent}` });
    const onDisk = "fatal: path 'untracked.txt' exists on disk, but not in 'c0c0c0'";
    assert.equal((readBranchFile(readGit({ show: gitFail(onDisk) }), root, "s", "untracked.txt") as { missing: string }).missing, "file");
    assert.deepEqual(readBranchFile(readGit({ show: gitFail("bad object") }), root, "s", LOG), { ok: false, missing: null, tip: COMMIT, why: `git show origin/run/s:${LOG} failed: bad object` });
  });
});
