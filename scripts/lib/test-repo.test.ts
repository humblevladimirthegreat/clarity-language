import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { notAgeben } from "../../src/ageben-marks.js";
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
    assert.equal(out(one, "log", notAgeben("--format=%an <%ae> %s%n%D")), "test <test@example.com> base\nHEAD -> main");
    assert.equal(out(one, "ls-files"), "a.txt\nd/b.txt");
    assert.equal(out(two, "rev-parse", "HEAD"), out(one, "rev-parse", "HEAD"));
    writeFileSync(join(one, "c.txt"), "c\n");
    assert.equal(out(two, "status", "--porcelain"), "");
    assert.equal(existsSync(join(testRepo(), ".git/HEAD")), true);
  });

  it("names a bare repo as origin", () => {
    const origin = testBareRepo();
    const root = testRepo({ files: { "a.txt": "a\n" }, origin });
    assert.deepEqual([out(root, "remote", "get-url", "origin"), out(origin, "rev-parse", "--is-bare-repository")], [origin, "true"]);
  });

  it("clones: main tracks an origin/main that a bare origin holds", () => {
    const { root, origin } = testClone({ files: { "a.txt": "a\n" } });
    assert.equal(out(root, "status", "-sb"), "## main...origin/main");
    assert.equal(out(origin, "rev-parse", "--is-bare-repository", "main"), `true\n${out(root, "rev-parse", "origin/HEAD")}`);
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

  it("commits a message alone with no files, staging nothing written by hand", () => {
    const root = testRepo({ files: { "a.txt": "a\n" } });
    writeFileSync(join(root, "loose.txt"), "loose\n");
    commitFiles(root, {}, "message only");
    assert.deepEqual([out(root, "log", "--format=%s"), out(root, "status", "--porcelain")], ["message only\nbase", "?? loose.txt"]);
  });
});
