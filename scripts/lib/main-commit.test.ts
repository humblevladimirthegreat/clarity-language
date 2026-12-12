import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { type MainCheckout } from "./checkouts.ts";
import { COMMIT_BUSY_PAUSE_MS, commitFiles } from "./main-commit.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git } from "./git-run.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** git's output in `cwd`, or a throw when it fails. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

const noPause = (): void => {};

describe("commitFiles in a real repo", () => {
  let root: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("main-commit-");
    must(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    for (const name of ["a.md", "b.md", "c.md"]) writeFileSync(join(root, name), `${name} old\n`);
    must(root, "add", "-A");
    must(root, "commit", "-q", "-m", "fixture");
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("commits only its paths while another file is dirty and another staged", () => {
    writeFileSync(join(root, "b.md"), "b dirty\n");
    writeFileSync(join(root, "c.md"), "c staged\n");
    must(root, "add", "c.md");
    const r = commitFiles(git, root, { writes: [{ path: "a.md", text: "a new\n" }, { path: "dir/new.md", text: "fresh\n" }], message: "answer", pause: noPause });
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(r.commit, must(root, "rev-parse", "HEAD"));
    assert.deepEqual(must(root, "show", "--name-only", "--format=", "HEAD").split("\n").sort(), ["a.md", "dir/new.md"]);
    assert.equal(must(root, "show", "HEAD:a.md"), "a new");
    assert.equal(must(root, "diff", "--cached", "--name-only"), "c.md");
    assert.equal(must(root, "diff", "--name-only"), "b.md");
  });
});

describe("commitFiles", () => {
  let root: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("main-commit-");
    for (const name of ["a.md", "gone.md"]) writeFileSync(join(root, name), `${name} old\n`);
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("commits a deleted path", () => {
    const run = mockGit({
      "ls-files -s -z -- a.md": `100644 aaa1 0\ta.md\0`,
      "ls-files -s -z -- gone.md": `100644 eee1 0\tgone.md\0`,
      add: "",
      commit: "",
      "rev-parse HEAD": "c0ffee\n",
    });
    const r = commitFiles(run, root, { writes: [{ path: "a.md", text: "a new\n" }], deletes: ["gone.md"], message: "drop", pause: noPause });
    assert.deepEqual(r, { ok: true, commit: "c0ffee" });
    assert.equal(readFileSync(join(root, "a.md"), "utf8"), "a new\n");
    assert.ok(!existsSync(join(root, "gone.md")));
    assert.deepEqual(gitCalls(run), [
      "ls-files -s -z -- a.md",
      "ls-files -s -z -- gone.md",
      "add --all -- a.md gone.md",
      "commit --only --quiet -m drop -- a.md gone.md",
      "rev-parse HEAD",
    ]);
  });

  it("retries a busy index and commits once", () => {
    let commits = 0;
    const run = mockGit({
      "ls-files": "",
      add: "",
      commit: () => (++commits <= 2 ? gitFail("fatal: Unable to create '.git/index.lock': File exists.", "busy") : ""),
      "rev-parse HEAD": "c0ffee",
    });
    const pauses: number[] = [];
    const r = commitFiles(run, root, { writes: [{ path: "a.md", text: "a new\n" }], message: "answer", pause: (ms) => pauses.push(ms) });
    assert.deepEqual(r, { ok: true, commit: "c0ffee" });
    assert.equal(commits, 3);
    assert.deepEqual(pauses, [COMMIT_BUSY_PAUSE_MS, COMMIT_BUSY_PAUSE_MS]);
  });

  it("puts every path back when the commit is refused", () => {
    writeFileSync(join(root, "c.md"), "c staged\n");
    writeFileSync(join(root, "a.md"), "a dirty\n");
    const run = mockGit({
      "ls-files -s -z -- a.md": `100644 aaa1 0\ta.md\0`,
      "ls-files -s -z -- c.md": `100644 ccc2 0\tc.md\0`,
      "ls-files -s -z -- new.md": "",
      "ls-files -s -z -- gone.md": `100755 eee1 0\tgone.md\0`,
      add: "",
      commit: gitFail("hook refused"),
      "update-index": "",
    });
    const r = commitFiles(run, root, {
      writes: [{ path: "a.md", text: "a new\n" }, { path: "c.md", text: "c new\n" }, { path: "new.md", text: "fresh\n" }],
      deletes: ["gone.md"],
      message: "answer",
      pause: noPause,
    });
    assert.deepEqual(r, { ok: false, reason: "git commit failed (other): hook refused" });
    assert.equal(readFileSync(join(root, "a.md"), "utf8"), "a dirty\n");
    assert.equal(readFileSync(join(root, "c.md"), "utf8"), "c staged\n");
    assert.equal(readFileSync(join(root, "gone.md"), "utf8"), "gone.md old\n");
    assert.ok(!existsSync(join(root, "new.md")));
    assert.deepEqual(gitCalls(run).filter((c) => c.startsWith("update-index")), [
      "update-index --add --cacheinfo 100644,aaa1,a.md",
      "update-index --add --cacheinfo 100644,ccc2,c.md",
      "update-index --force-remove -- new.md",
      "update-index --add --cacheinfo 100755,eee1,gone.md",
    ]);
  });
});
