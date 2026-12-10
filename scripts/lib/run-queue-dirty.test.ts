import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { awaitClean, mergeOverlap } from "./run-queue-dirty.ts";
import { gitRaw } from "./run-queue-procs.ts";

describe("run-queue-dirty: main's dirty files the branch changes", () => {
  let root = "";

  function sh(...args: string[]): void {
    const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
  }

  function put(path: string, text: string): void {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }

  /** A repo on `main` with `a.md` and `b.md`, and a branch `run/x` that changes `a.md` and adds `new.md` and `fresh/one.md`. */
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-queue-dirty-"));
    sh("init", "-q", "-b", "main");
    sh("config", "user.name", "Test");
    sh("config", "user.email", "test@example.com");
    sh("config", "commit.gpgsign", "false");
    sh("config", "core.hooksPath", "/dev/null");
    put("a.md", "a\n");
    put("b.md", "b\n");
    sh("add", "-A");
    sh("commit", "-q", "-m", "base");
    sh("checkout", "-q", "-b", "run/x");
    put("a.md", "a on the branch\n");
    put("new.md", "new\n");
    put("fresh/one.md", "one\n");
    sh("add", "-A");
    sh("commit", "-q", "-m", "branch");
    sh("checkout", "-q", "main");
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("names a tracked file dirty on main that the branch changes", () => {
    put("a.md", "a by hand\n");
    assert.deepEqual(mergeOverlap(gitRaw, root, "run/x"), { ok: true, paths: ["a.md"] });
  });

  it("passes over a dirty file the branch does not change", () => {
    put("b.md", "b by hand\n");
    assert.deepEqual(mergeOverlap(gitRaw, root, "run/x"), { ok: true, paths: [] });
  });

  it("names an untracked file the branch adds, and an untracked folder holding one", () => {
    put("new.md", "new by hand\n");
    put("fresh/two.md", "two\n");
    assert.deepEqual(mergeOverlap(gitRaw, root, "run/x"), { ok: true, paths: ["fresh/", "new.md"] });
  });

  it("gives git's failure for a branch that does not exist", () => {
    put("a.md", "a by hand\n");
    const r = mergeOverlap(gitRaw, root, "run/none");
    assert.equal(r.ok, false);
  });

  it("waits the given number of times and gives the paths still dirty, or stops waiting once they clear", () => {
    put("a.md", "a by hand\n");
    const waits: number[] = [];
    assert.deepEqual(awaitClean(gitRaw, root, "run/x", { tries: 3, pauseMs: 7, sleep: (ms) => waits.push(ms) }), { ok: false, paths: ["a.md"] });
    assert.deepEqual(waits, [7, 7, 7]);
    waits.length = 0;
    const clearing = (ms: number): void => {
      waits.push(ms);
      sh("checkout", "--", "a.md");
    };
    assert.deepEqual(awaitClean(gitRaw, root, "run/x", { tries: 3, pauseMs: 7, sleep: clearing }), { ok: true });
    assert.deepEqual(waits, [7]);
  });
});
