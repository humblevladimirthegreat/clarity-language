// The runner keeps each checkout it builds in matched to its own package-lock.json (story runner-dependency-sync):
// a run worktree after each rebase onto main, on a world on recorded git whose `npmCiHook` stands in for `npm ci`;
// and the main checkout at launch, on the fake world.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { replayAsync } from "./git-replay.ts";
import { BEFORE, SCENES, writeLock } from "./git-scenes/run-queue-npm-ci.ts";
import { launchSync, npmCiLog } from "./node-modules-sync.ts";
import { world } from "./run-queue-world.ts";

describe("run-queue: npm ci after the merge rebase", () => {
  // Story alpha at `finishing`, with main ahead of `run/alpha`: the rebase brings in a lockfile change and a `src/`
  // file, so the verify runs.
  it("replaces the link and runs npm ci in the worktree before the verify, and the merge goes on", async () => {
    const { result: r } = await replayAsync(SCENES, "synced");
    assert.equal(r.error, null);
    assert.deepEqual(r.w.npmCis, [{ checkout: r.wt, log: npmCiLog(r.w.root, "alpha") }]);
    assert.equal(r.order.indexOf(`ci ${r.wt}`), 0, "npm ci comes first");
    assert.ok(r.order.indexOf("verify") > 0, "the verify follows it");
    assert.equal(r.linkAtVerify, false, "the link to the main checkout's node_modules is gone");
    assert.ok(r.w.lines.includes(`run-queue: alpha node_modules out of step with package-lock.json (b); running npm ci in ${r.wt}`));
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("stops the story when npm ci fails, and never verifies", async () => {
    const { result: r } = await replayAsync(SCENES, "ciFails");
    assert.ok(r.error?.message.includes(`npm ci failed in ${r.wt} (package.json and package-lock.json may disagree); see ${npmCiLog(r.w.root, "alpha")}`), String(r.error));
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
    assert.deepEqual(r.w.npmCis, []);
    assert.equal(r.linkAtPhase2, true, "the link stays");
    assert.ok(!r.w.lines.some((l) => l.includes("out of step")));
  });
});

describe("run-queue: the main checkout at launch", () => {
  it("runs npm ci in a stale main checkout, logged with no id", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    assert.equal(await launchSync({ log: w.deps.log, npmCi: w.deps.npmCi }, w.root), null);
    assert.deepEqual(w.npmCis, [{ checkout: w.root, log: npmCiLog(w.root, null) }]);
    assert.ok(w.lines[0]!.startsWith(`run-queue: node_modules out of step with package-lock.json (node_modules/.package-lock.json); running npm ci in ${w.root}`));
    assert.ok(!existsSync(join(w.root, "node_modules")));
  });

  it("refuses the launch when npm ci fails", async () => {
    const w = world(["alpha"]);
    writeLock(w.root, BEFORE);
    w.npmCiHook = () => false;
    const refused = await launchSync({ log: w.deps.log, npmCi: w.deps.npmCi }, w.root);
    assert.equal(refused, `npm ci failed in ${w.root} (package.json and package-lock.json may disagree); see ${npmCiLog(w.root, null)}`);
  });
});
