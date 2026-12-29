// Runs on recorded git (git-scenes/unit-baseline.ts): a unit worktree of a repo and its parent checkout. The wait test
// takes the heavy lock on a fake flock (heavy-lock-fake.ts), in process: it starts no process and holds no real lock.
// The wait on a real flock is heavy-lock.test.ts's.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replay, replayAsync } from "./git-replay.ts";
import { BASELINE, baselineText, SCENES } from "./git-scenes/unit-baseline.ts";
import { flockFlags } from "../../.runner/node_modules/story-runner/src/exports/testing.ts";

describe("unit baseline", () => {
  const { result: r, root } = replay(SCENES, "unit");
  const unit = join(root, "tmp", "worktrees", "U1");

  it("a unit with no baseline of its own reads its parent's", () => {
    const path = join(root, BASELINE);
    // The fork comes from unit-fork.json, so HEAD is never read.
    assert.deepEqual(r.parents, { path, read: { path, text: baselineText(r.fork, "parent"), warning: null }, calls: Array(3).fill("rev-parse --absolute-git-dir") });
  });

  it("the unit's own baseline wins over its parent's", () => {
    assert.deepEqual(r.own, { path: join(unit, BASELINE), text: baselineText(r.fork, "own") });
  });

  it("a checkout that is not a unit reads its own path, even with no file there", () => {
    assert.deepEqual(r.notUnit, { path: join(root, BASELINE), read: { path: join(root, BASELINE), text: null, warning: null } });
  });

  it("warns when the parent's baseline is not from the unit's fork", () => {
    assert.deepEqual(r.otherFork, {
      path: join(root, BASELINE),
      text: baselineText(r.head, "parent"),
      warning: `baseline from ${r.head.slice(0, 12)}, the unit forked from ${r.fork.slice(0, 12)}`,
    });
  });

  it("warns that the parent checkout reruns a baseline with no head", () => {
    assert.equal(r.noHead, "baseline has no head: the parent checkout runs verify -- --baseline --reuse");
  });

  it("takes the fork from unit-fork.json, else from HEAD, else none outside git", () => {
    assert.deepEqual(r.forks, { unit: r.fork, unitCalls: [], main: r.head, mainCalls: ["rev-parse HEAD"] });
    assert.equal(replay(SCENES, "noRepo").result, "");
  });
});

// What verify.ts does in a scoped run, in process: the heavy lock shared, then the baseline. The lock is the parent's,
// busy at the first try as while its baseline runs; the baseline is written before the lock comes free. `holdHeavyLock`
// finds it through the unit's owner record; its git calls are made before it first waits, so the scene returns the wait.
it("a scoped read in the unit waits for the parent's baseline and reads the finished file", async (t) => {
  const errors = t.mock.method(console, "error", () => {});
  const { result, root } = await replayAsync(SCENES, "wait");
  const { lock, before, finished, flock } = result;
  assert.equal(lock, join(root, ".git", "heavy.lock"), "the unit's lock is its parent's");
  assert.deepEqual(before, { path: join(root, BASELINE), text: null, warning: null }, "no baseline while the parent's runs");
  assert.deepEqual(
    flock.runs.map((held) => flockFlags(held, lock)),
    [["-s", "-n", "-E", "75", lock], ["-s", lock]],
    "the unit takes its parent's lock shared: a try, then a blocking wait",
  );
  assert.deepEqual(errors.mock.calls.map((call) => call.arguments[0]), [`waiting for a build on this lock to finish (${lock})`]);
  assert.deepEqual(flock.exits, [0]);
  assert.equal(readFileSync(before.path, "utf8"), finished);
});
