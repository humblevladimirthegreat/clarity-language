import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { mainCheckout, type MainCheckout } from "./checkouts.ts";
import { commitFiles } from "./main-commit.ts";
import { git, type GitResult, type GitRun } from "./run-queue-procs.ts";
import { tempCheckout } from "./temp-checkout.ts";

/** git's output in `cwd`, or a throw when it fails. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

const noPause = (): void => {};

describe("commitFiles", () => {
  let root: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("main-commit-");
    must(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    for (const name of ["a.md", "b.md", "c.md", "gone.md"]) writeFileSync(join(root, name), `${name} old\n`);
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

  it("commits a deleted path", () => {
    const r = commitFiles(git, root, { writes: [{ path: "a.md", text: "a new\n" }], deletes: ["gone.md"], message: "drop", pause: noPause });
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!existsSync(join(root, "gone.md")));
    assert.equal(must(root, "ls-files", "gone.md"), "");
    assert.equal(must(root, "show", "--name-status", "--format=", "HEAD"), "M\ta.md\nD\tgone.md");
    assert.equal(must(root, "status", "--porcelain"), "");
  });

  it("retries a busy index and commits once", () => {
    let commits = 0;
    const fake: GitRun = (cwd, ...args): GitResult => {
      if (args[0] === "commit" && ++commits <= 2) return { ok: false, out: "fatal: Unable to create '.git/index.lock': File exists.", reason: "busy" };
      return git(cwd, ...args);
    };
    const pauses: number[] = [];
    const before = must(root, "rev-list", "--count", "HEAD");
    const r = commitFiles(fake, root, { writes: [{ path: "a.md", text: "a new\n" }], message: "answer", pause: (ms) => pauses.push(ms) });
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(commits, 3);
    assert.equal(pauses.length, 2);
    assert.equal(Number(must(root, "rev-list", "--count", "HEAD")), Number(before) + 1);
  });

  it("puts every path back when the commit is refused", () => {
    writeFileSync(join(root, "c.md"), "c staged\n");
    must(root, "add", "c.md");
    writeFileSync(join(root, "a.md"), "a dirty\n");
    const index = must(root, "ls-files", "-s");
    const head = must(root, "rev-parse", "HEAD");
    const fake: GitRun = (cwd, ...args): GitResult => (args[0] === "commit" ? { ok: false, out: "hook refused", reason: "other" } : git(cwd, ...args));
    const r = commitFiles(fake, root, {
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
    assert.equal(must(root, "ls-files", "-s"), index);
    assert.equal(must(root, "rev-parse", "HEAD"), head);
  });
});
