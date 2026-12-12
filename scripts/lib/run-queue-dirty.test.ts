import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { awaitClean, mergeOverlap } from "./run-queue-dirty.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, gitRaw } from "./git-run.ts";

const STATUS = "status --porcelain=v1 -z";
const DIFF = "diff --name-only -z main...run/x";
/** The branch's changes: `a.md` changed, `new.md` and `fresh/one.md` added. */
const BRANCH = "a.md\0fresh/one.md\0new.md\0";

describe("run-queue-dirty: main's dirty files the branch changes", () => {
  it("names a dirty file the branch changes, and passes over one it does not", () => {
    const run = mockGit({ status: " M a.md\0 M b.md\0", diff: BRANCH });
    assert.deepEqual(mergeOverlap(run, "/r", "run/x"), { ok: true, paths: ["a.md"] });
    assert.deepEqual(gitCalls(run), [STATUS, DIFF]);
  });

  it("reads no diff when the checkout is clean", () => {
    const run = mockGit({ status: "" });
    assert.deepEqual(mergeOverlap(run, "/r", "run/x"), { ok: true, paths: [] });
    assert.deepEqual(gitCalls(run), [STATUS]);
  });

  it("names an untracked folder holding a file the branch adds", () => {
    const run = mockGit({ status: "?? fresh/\0?? other/\0", diff: BRANCH });
    assert.deepEqual(mergeOverlap(run, "/r", "run/x"), { ok: true, paths: ["fresh/"] });
  });

  it("gives git's failure", () => {
    const run = mockGit({ status: " M a.md\0", diff: gitFail("fatal: bad revision 'main...run/none'", "no-such-ref") });
    assert.deepEqual(mergeOverlap(run, "/r", "run/none"), {
      ok: false,
      reason: "git diff --name-only -z main...run/none failed in /r (no-such-ref): fatal: bad revision 'main...run/none'",
    });
  });

  it("waits the given number of times and gives the paths still dirty, or stops waiting once they clear", () => {
    let status = " M a.md\0";
    const run = mockGit({ status: () => status, diff: BRANCH });
    const waits: number[] = [];
    assert.deepEqual(awaitClean(run, "/r", "run/x", { tries: 3, pauseMs: 7, sleep: (ms) => waits.push(ms) }), { ok: false, paths: ["a.md"] });
    assert.deepEqual(waits, [7, 7, 7]);
    waits.length = 0;
    const clearing = (ms: number): void => {
      waits.push(ms);
      status = "";
    };
    status = " M a.md\0";
    assert.deepEqual(awaitClean(run, "/r", "run/x", { tries: 3, pauseMs: 7, sleep: clearing }), { ok: true });
    assert.deepEqual(waits, [7]);
  });

  it("stops waiting, with git's message, when git cannot read the overlap", () => {
    const run = mockGit({ status: gitFail("fatal: not a git repository") });
    const waits: number[] = [];
    assert.deepEqual(awaitClean(run, "/r", "run/x", { tries: 3, pauseMs: 7, sleep: (ms) => waits.push(ms) }), {
      ok: true,
      unread: "git status --porcelain=v1 -z failed in /r (other): fatal: not a git repository",
    });
    assert.deepEqual(waits, []);
  });

  it("reads a real repo's overlap: a changed file, and an untracked folder git lists whole", () => {
    const root = mkdtempSync(join(tmpdir(), "run-queue-dirty-"));
    const sh = (...args: string[]): void => {
      const r = git(root, ...args);
      assert.ok(r.ok, r.out);
    };
    const put = (path: string, text: string): void => {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
    };
    try {
      sh("init", "-q", "-b", "main");
      sh("config", "user.name", "Test");
      sh("config", "user.email", "test@example.com");
      sh("config", "commit.gpgsign", "false");
      sh("config", "core.hooksPath", "/dev/null");
      put("a.md", "a\n");
      sh("add", "-A");
      sh("commit", "-q", "-m", "base");
      sh("checkout", "-q", "-b", "run/x");
      put("a.md", "a on the branch\n");
      put("fresh/one.md", "one\n");
      sh("add", "-A");
      sh("commit", "-q", "-m", "branch");
      sh("checkout", "-q", "main");
      put("a.md", "a by hand\n");
      put("fresh/two.md", "two\n");
      assert.deepEqual(mergeOverlap(gitRaw, root, "run/x"), { ok: true, paths: ["a.md", "fresh/"] });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
