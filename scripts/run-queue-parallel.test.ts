import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QueueRun } from "./run-queue.ts";
import { world } from "./lib/run-queue-world.ts";

/** Yields to the event loop until `done` holds, failing after many turns. */
async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/** Whether `p` is still pending once every queued task has had its turn. */
async function pending(p: Promise<unknown>): Promise<boolean> {
  const mark = Symbol("pending");
  await new Promise((resolve) => setImmediate(resolve));
  return (await Promise.race([p, Promise.resolve(mark)])) === mark;
}

describe("run-queue parallel slots", () => {
  it("holds a gated phase until its release, then finishes the run", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const release = w.gate("alpha", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.started.includes("alpha:P1"));
    assert.ok(await pending(run), "the run waits on the gated phase");
    assert.deepEqual(w.started, ["alpha:P1"]);
    assert.deepEqual(w.phases, [], "the gated phase has not ended");
    release();
    assert.equal(await run, 0);
    assert.deepEqual(w.started, ["alpha:P1", "alpha:P2"]);
    assert.deepEqual(w.phases, ["alpha:P1", "alpha:P2"]);
    assert.equal(w.story("alpha").status, "done");
  });
});
