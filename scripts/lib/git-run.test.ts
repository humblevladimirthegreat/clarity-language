import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { classifyGit, cleanGit, type GitFailure, git, gitRaw } from "./git-run.ts";
import { testRepo } from "./test-repo.ts";
// test-git: real: the seam's own test, of how a real git's exit and message become a result.

describe("git-run: classifying git's failures", () => {
  it("classifies git's messages: a conflict, a dirty tree, a busy index, a missing ref, a spawn failure, anything else", () => {
    const rebase = "Rebasing (1/1)error: could not apply c466dcc... right\nhint: Resolve all conflicts manually\nCould not apply c466dcc... # right";
    const cases: [number | null, string, string, GitFailure][] = [
      [1, "", "Auto-merging f.txt\nCONFLICT (content): Merge conflict in f.txt\nAutomatic merge failed; fix conflicts and then commit the result.", "conflict"],
      [1, rebase, "Auto-merging f.txt\nCONFLICT (content): Merge conflict in f.txt", "conflict"],
      [1, "error: Your local changes to the following files would be overwritten by checkout:\n\tf.txt\nPlease commit your changes or stash them before you switch branches.\nAborting", "", "dirty"],
      [128, "fatal: Unable to create '/r/.git/index.lock': File exists.", "", "busy"],
      [1, "error: Your local changes to the following files would be overwritten by merge:", "", "busy"],
      [128, "fatal: Needed a single revision", "", "no-such-ref"],
      [128, "fatal: invalid object name 'nope'.", "", "no-such-ref"],
      [128, "fatal: ambiguous argument 'nope': unknown revision or path not in the working tree.", "nope", "no-such-ref"],
      [128, "fatal: invalid reference: nope", "", "no-such-ref"],
      [128, "fatal: invalid upstream 'nope'", "", "no-such-ref"],
      [1, "error: branch 'nope' not found", "", "no-such-ref"],
      [null, "", "", "spawn"],
      [128, "fatal: cannot lock ref 'HEAD'", "", "other"],
    ];
    assert.deepEqual(
      cases.map(([exit, stderr, stdout]) => classifyGit(exit, stderr, stdout)),
      cases.map((c) => c[3]),
    );
  });
});

describe("git-run: a real repo", () => {
  let made = "";
  const saved: Record<string, string | undefined> = {};
  const big = `${"x".repeat(3 * 1024 * 1024)}\n`;

  before(() => {
    // No GIT_* variable of the calling process (a hook's GIT_DIR, say) may leak into the temp repo.
    for (const key of Object.keys(process.env).filter((k) => k.startsWith("GIT_"))) {
      saved[key] = process.env[key];
      delete process.env[key];
    }
  });

  after(() => {
    Object.assign(process.env, saved);
  });

  /**
   * The one real repo, made by the first test that asks: a commit on `main` of `f.txt` and `big.txt` (3 MB), and the
   * `.gitignore` of `run-queue-procs.test.ts`'s repo, so a process running both commits them once.
   */
  function repo(): string {
    return (made ||= testRepo({ files: { ".gitignore": "node_modules\n", "f.txt": "one\n", "big.txt": big } }));
  }

  it("keeps stdout apart from stderr: a success's out is stdout, a failure's git's message, else its stdout", () => {
    assert.deepEqual(git(repo(), "rev-parse", "--abbrev-ref", "HEAD"), { ok: true, out: "main" });
    // A success that also writes to stderr ("Already on 'main'") keeps that out of `out`.
    assert.deepEqual(git(repo(), "checkout", "main"), { ok: true, out: "" });
    assert.deepEqual(git(repo(), "rev-parse", "--verify", "nope"), { ok: false, out: "fatal: Needed a single revision", reason: "no-such-ref" });
    // `git commit` with nothing to commit says so on stdout alone.
    const nothing = git(repo(), "commit", "-m", "empty");
    assert.ok(!nothing.ok && /nothing to commit/.test(nothing.out), nothing.out);
    const r = git(join(repo(), "no-such-folder"), "status");
    assert.ok(!r.ok && r.reason === "spawn" && r.out.length > 0, JSON.stringify(r));
  });

  it("keeps the space that opens git's output, and drops the newline that ends it", () => {
    writeFileSync(join(repo(), "f.txt"), "edited\n");
    try {
      const status = ["status", "--porcelain", "--", "f.txt"];
      assert.deepEqual(git(repo(), ...status), { ok: true, out: " M f.txt" });
      assert.deepEqual(cleanGit.git(repo(), ...status), { ok: true, out: " M f.txt" });
      assert.deepEqual(gitRaw(repo(), ...status), { ok: true, out: " M f.txt\n" });
    } finally {
      writeFileSync(join(repo(), "f.txt"), "one\n");
    }
  });

  it("reads output over spawnSync's 1 MB default whole", () => {
    const read = gitRaw(repo(), "cat-file", "-p", "HEAD:big.txt");
    assert.equal(read.out.length, big.length);
  });
});
