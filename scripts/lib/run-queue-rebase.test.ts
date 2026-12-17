import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { resultPath } from "./run-queue-procs.ts";
import { replayAsync } from "./git-replay.ts";
import { SCENES } from "./git-scenes/run-queue-rebase.ts";
import { type World } from "./run-queue-world.ts";
import { stopOf } from "./run-queue-life.ts";

describe("rebaseOntoMain: a failed git call is read as a failure", () => {
  const mergers = (w: World) => w.agents.filter((a) => a.role === "run-merger").length;

  it("bug E: stops with git's message when merge-base fails, before any diff or rebase", async () => {
    const { result } = await replayAsync(SCENES, "noMain");
    assert.match(result.error!.message, /fatal: Not a valid object name main/);
    assert.deepEqual(result.calls, ["merge-base main HEAD"]);
    assert.equal(mergers(result.w), 0);
  });

  it("bug E: stops with git's message when the diff of main fails", async () => {
    const { result } = await replayAsync(SCENES, "foreignBase");
    assert.match(result.error!.message, /fatal: bad object [0-9a-f]{40}/);
  });

  it("bug E: aborts and records a story stop with git's message on a rebase refused for a dirty tree, without the run merger", async () => {
    const { result: dirty } = await replayAsync(SCENES, "dirty");
    assert.match(dirty.error!.message, /cannot rebase: You have unstaged changes/);
    assert.ok(dirty.calls.includes("rebase --abort"));
    assert.equal(mergers(dirty.w), 0);
    assert.deepEqual(dirty.stops, ["story"], "a refused rebase stops its own story only");
    assert.match(stopOf(dirty.w.run("alpha").life)!.reason, /^git rebase main failed \(dirty\)/);
  });

  it("bug E: reads main's changed paths with git diff -z, hands a conflict to the run merger, and stops when it could not settle it or its result does not parse", async () => {
    const { rebased, stopped, unparsed } = (await replayAsync(SCENES, "conflict")).result;
    assert.deepEqual(rebased.changed, ["a.ts", "docs/a b.md", "scripts/x.ts"], "main's changed paths, read with git diff -z, the merger's unknown key let through");
    assert.equal(mergers(rebased.w), 1);
    const merger = rebased.w.agents.find((a) => a.role === "run-merger")!;
    assert.deepEqual(merger.lineFields?.conflicts, { paths: ["a.ts"], overlap: [{ path: "a.ts", stories: ["beta"], other: 1 }] }, "the conflicted paths and main's commits on them, for the merger's line");
    assert.ok(rebased.w.lines.some((l) => l.includes("alpha rebase conflicted on a.ts;")));
    assert.ok(!rebased.w.lines.some((l) => l.includes("STOPPED")));
    assert.match(stopped.error!.message, /needs the user: both sides rewrote a\.ts/);
    const file = resultPath(unparsed.wt, { id: "alpha", role: "run-merger" });
    assert.ok(unparsed.error!.message.includes(file) && /outcome/.test(unparsed.error!.message) && /note/.test(unparsed.error!.message));
  });
});
