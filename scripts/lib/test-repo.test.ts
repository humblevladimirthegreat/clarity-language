import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { git } from "./git-run.ts";
import { builtRepo, commitFiles, testBareRepo, testClone, testRepo } from "./test-repo.ts";
// test-git: real: the repo builders' own test, of the repos real git sees in their copies.

/** Runs git in `cwd`, asserting it succeeds; its trimmed stdout. */
function out(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

describe("testRepo", () => {
  it("copies one commit of the files, on main, by the test author, and each copy stands alone", () => {
    const files = { "a.txt": "a\n", "d/b.txt": "b\n" };
    const [one, two] = [testRepo({ files }), testRepo({ files })];
    assert.notEqual(one, two);
    assert.equal(out(one, "log", "--format=%an <%ae> %s%n%D"), "test <test@example.com> base\nHEAD -> main");
    assert.equal(out(one, "ls-files"), "a.txt\nd/b.txt");
    assert.equal(out(two, "rev-parse", "HEAD"), out(one, "rev-parse", "HEAD"));
    writeFileSync(join(one, "c.txt"), "c\n");
    assert.equal(out(two, "status", "--porcelain"), "");
    assert.equal(existsSync(join(testRepo(), ".git/HEAD")), true);
  });

  it("names a bare repo as origin, which a push reaches", () => {
    const origin = testBareRepo();
    const root = testRepo({ files: { "a.txt": "a\n" }, origin });
    out(root, "push", "-q", "origin", "main");
    assert.equal(out(origin, "rev-parse", "main"), out(root, "rev-parse", "HEAD"));
  });

  it("clones: main tracks an origin/main that a bare origin holds, and a push and a fetch go through", () => {
    const { root, origin } = testClone({ files: { "a.txt": "a\n" } });
    assert.equal(out(root, "status", "-sb"), "## main...origin/main");
    assert.equal(out(origin, "rev-parse", "--is-bare-repository", "main"), `true\n${out(root, "rev-parse", "origin/HEAD")}`);
    commitFiles(root, { "b.txt": "b\n" });
    out(root, "push", "-q");
    out(root, "fetch", "-q");
    assert.equal(out(root, "status", "-sb"), "## main...origin/main");
    assert.equal(out(origin, "log", "--format=%s", "main"), "edit\nbase");
  });

  it("builds a named history once and copies it after", () => {
    let builds = 0;
    const build = (root: string): void => {
      builds++;
      commitFiles(root, { "a.txt": "a\n" }, "one");
    };
    const [one, two] = [builtRepo("test-repo.test one commit", build), builtRepo("test-repo.test one commit", build)];
    assert.equal(builds, 1);
    assert.equal(out(two, "log", "--format=%s"), "one");
    assert.notEqual(one, two);
  });
});
