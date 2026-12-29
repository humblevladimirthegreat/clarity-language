/**
 * What a failed share does to the others in the engine diff (scripts/lib/engine-diff-shard.ts) and the forms drill
 * (scripts/lib/forms-drill-shard.ts), on children that are no processes; `forkJob`'s own forks are tested in shares.test.ts.
 */
import assert from "node:assert/strict";
import type { ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import { test } from "node:test";

import { startShards } from "./engine-diff-shard.ts";
import { drillSetsOn } from "./forms-drill-run.ts";
import { startDrillShards } from "./forms-drill-shard.ts";

/** Children that take a job and never answer, but for the second, which ends as soon as it has one; and the numbers of those that were killed. */
function children(): { start: () => ChildProcess; killed: number[] } {
  const killed: number[] = [];
  let started = 0;
  const start = (): ChildProcess => {
    const nth = started++;
    const child = Object.assign(new EventEmitter(), {
      connected: true,
      send: () => {
        if (nth === 1) queueMicrotask(() => child.emit("exit", 1, null));
        return true;
      },
      kill: () => killed.push(nth) > 0,
    });
    return child as unknown as ChildProcess;
  };
  return { start, killed };
}

/** Waits for `run` as the commands do: whatever comes of it, the children are ended. */
async function closing<T>(shards: { close(): void }, run: Promise<T>): Promise<T> {
  try {
    return await run;
  } finally {
    shards.close();
  }
}

test("a share of the engine diff that fails fails the run, and the others are ended", async () => {
  const { start, killed } = children();
  const shards = startShards(3, start);
  await assert.rejects(closing(shards, shards.sub(["a", "b", "c"])), /engine-diff: a shard exited \(1\) before it answered/);
  assert.deepEqual(killed.filter((nth) => nth !== 1), [0, 2]);
});

test("a child of the forms drill that fails fails the run, and the others are ended", async () => {
  const { start, killed } = children();
  const shards = startDrillShards(3, undefined, start);
  await assert.rejects(closing(shards, drillSetsOn(shards.workers, ["a", "b", "c"])), /forms drill: a child exited \(1\) before it answered for b/);
  assert.deepEqual(killed.filter((nth) => nth !== 1), [0, 2]);
});
