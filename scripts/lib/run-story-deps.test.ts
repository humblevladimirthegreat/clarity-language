import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { git } from "./run-queue-procs.ts";
import { parseSettings } from "./run-queue-settings.ts";
import { checkoutRun, cloudDeps, cloudLimits, needsInstall, storyExists } from "./run-story-deps.ts";

/** Runs git in `cwd` and fails the test when it does. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** Commits `file` with `text` in the checkout `cwd`. */
function commit(cwd: string, file: string, text: string): string {
  writeFileSync(join(cwd, file), text);
  must(cwd, "add", file);
  must(cwd, "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", file);
  return must(cwd, "rev-parse", "HEAD");
}

describe("run-story cloud deps", () => {
  let dir: string;
  let origin: string;
  let seed: string;
  let clone: string;
  let mainSha: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "run-story-deps-"));
    origin = join(dir, "origin.git");
    seed = join(dir, "seed");
    clone = join(dir, "clone");
    must(dir, "init", "-q", "--bare", "-b", "main", origin);
    must(dir, "clone", "-q", origin, seed);
    must(seed, "checkout", "-q", "-B", "main");
    mainSha = commit(seed, "a.txt", "a\n");
    must(seed, "push", "-q", "origin", "main");
    must(dir, "clone", "-q", origin, clone);
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("starts run/<id> from origin/main when origin has no such branch", () => {
    assert.ok(checkoutRun(clone, "s", git).ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(must(clone, "rev-parse", "HEAD"), mainSha);
  });

  it("takes an existing origin/run/<id> with its commits", () => {
    must(seed, "checkout", "-q", "-b", "run/s");
    const runSha = commit(seed, "b.txt", "b\n");
    must(seed, "push", "-q", "origin", "run/s");
    assert.ok(checkoutRun(clone, "s", git).ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(must(clone, "rev-parse", "HEAD"), runSha);
  });

  it("changes nothing on a second call", () => {
    assert.ok(checkoutRun(clone, "s", git).ok);
    const local = commit(clone, "c.txt", "c\n");
    const calls: string[][] = [];
    const watched = (cwd: string, ...args: string[]) => {
      calls.push(args);
      return git(cwd, ...args);
    };
    assert.ok(checkoutRun(clone, "s", watched).ok);
    assert.equal(must(clone, "rev-parse", "HEAD"), local);
    assert.deepEqual(calls.map((c) => c[0]), ["symbolic-ref"]);
  });

  it("uses the clone as the worktree and checks out the run there", () => {
    const deps = cloudDeps(clone, "s", cloudLimits(90));
    assert.equal(deps.worktree("s"), clone);
    assert.equal(deps.root, clone);
    assert.ok(deps.makeWorktree("s").ok);
    assert.equal(must(clone, "symbolic-ref", "--short", "HEAD"), "run/s");
    assert.equal(deps.limits(), cloudLimits(90));
    assert.deepEqual(deps.runnerCode(), []);
    assert.equal(deps.stopRequested(), false);
  });

  it("builds limits that parse back with the ceiling and one plan", () => {
    const parsed = parseSettings(cloudLimits(90));
    assert.ok(typeof parsed !== "string", String(parsed));
    assert.equal(parsed.ceiling, 90);
    assert.equal(parsed.plans, 1);
  });

  it("finds a missing node_modules and the story file", () => {
    assert.equal(needsInstall(clone), true);
    mkdirSync(join(clone, "node_modules"));
    assert.equal(needsInstall(clone), false);
    assert.equal(storyExists(clone, "s"), false);
    mkdirSync(join(clone, "docs", "backlog", "stories"), { recursive: true });
    writeFileSync(join(clone, "docs", "backlog", "stories", "s.md"), "---\n---\n");
    assert.equal(storyExists(clone, "s"), true);
  });
});
