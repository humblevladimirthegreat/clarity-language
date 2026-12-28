// The runner keeps each checkout it builds in in step with the settings' setup, an `npm ci` here (story runner-dependency-sync):
// a run worktree after each rebase onto main, on a world on recorded git whose `setupHook` stands in for `npm ci`;
// and the main checkout at launch, on the fake world.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replayAsync } from "./git-replay.ts";
import { BEFORE, SCENES, writeLock } from "./git-scenes/run-queue-npm-ci.ts";
import { lockDrift } from "./lock-drift.ts";
import { launchSync, setupLog } from "./setup-sync.ts";
import { world } from "./run-queue-world.ts";

describe("run-queue: npm ci after the merge rebase", () => {
  // Story alpha at `finishing`, with main ahead of `run/alpha`: the rebase brings in a lockfile change and a `src/`
  // file, so the verify runs.
  it("replaces the link and runs npm ci in the worktree before the verify, and the merge goes on", async () => {
    const { result: r } = await replayAsync(SCENES, "synced");
    assert.equal(r.error, null);
    assert.deepEqual(r.w.setups, [{ checkout: r.wt, log: setupLog(r.w.root, "alpha") }]);
    assert.equal(r.order.indexOf(`ci ${r.wt}`), 0, "npm ci comes first");
    assert.ok(r.order.indexOf("verify") > 0, "the verify follows it");
    assert.equal(r.linkAtVerify, false, "the link to the main checkout's node_modules is gone");
    assert.ok(r.w.lines.includes(`run-queue: alpha node_modules out of step with package-lock.json (b); running npm ci in ${r.wt}`));
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("stops the story when npm ci fails, and never verifies", async () => {
    const { result: r } = await replayAsync(SCENES, "ciFails");
    assert.ok(r.error?.message.includes(`npm ci failed in ${r.wt}; see ${setupLog(r.w.root, "alpha")}`), String(r.error));
    assert.ok(!r.order.includes("verify"));
    assert.equal(r.w.story("alpha").status, "finishing");
  });
});

describe("run-queue: the rebase between phases", () => {
  it("runs no npm ci and keeps the link when the lockfile did not change", async () => {
    // main moves while P1 runs; the rebase before P2 catches the branch up.
    const { result: r } = await replayAsync(SCENES, "between");
    assert.equal(r.code, 0);
    assert.equal(r.w.git.filter((call) => call.args[0] === "rebase").length, 1);
    assert.deepEqual(r.w.setups, []);
    assert.equal(r.linkAtPhase2, true, "the link stays");
    assert.ok(!r.w.lines.some((l) => l.includes("out of step")));
  });
});

describe("run-queue: the main checkout at launch", () => {
  it("runs npm ci in a stale main checkout, logged with no id", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    assert.equal(await launchSync(w.deps, w.root), null);
    assert.deepEqual(w.setups, [{ checkout: w.root, log: setupLog(w.root, null) }]);
    assert.ok(w.lines[0]!.startsWith(`run-queue: node_modules out of step with package-lock.json (node_modules/.package-lock.json); running npm ci in ${w.root}`));
    assert.equal(lockDrift(w.root).stale, false, "in step after it");
  });

  it("refuses the launch when npm ci fails", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    w.setupHook = () => false;
    const refused = await launchSync(w.deps, w.root);
    assert.equal(refused, `npm ci failed in ${w.root}; see ${setupLog(w.root, null)}`);
  });
});
