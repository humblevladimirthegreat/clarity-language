import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { git } from "./git-run.ts";
import { testBareRepo, testRepo } from "./test-repo.ts";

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
});
