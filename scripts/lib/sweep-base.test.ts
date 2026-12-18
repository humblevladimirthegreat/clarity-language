// The base of `sweep --diff` (sweep-base.ts): the store first, then a compute under the lock, which looks in the
// store again first; all on fakes, so no git, no lock and no sweep runs.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type BaseDeps, baseCounts, type SweepBaseRecord } from "./sweep-base.ts";
import type { SweepCounts } from "./sweep.ts";

const counts = (kept: number): SweepCounts => ({ kept, left: {}, unused: {}, threw: {} });

/** Fake deps over a store map; `calls` records each step; `filedByOther` files a record when the lock is taken, as another checkout's compute would. */
function fakeDeps(store: Map<string, SweepBaseRecord>, options: { filedByOther?: SweepBaseRecord; fail?: boolean } = {}) {
  const calls: string[] = [];
  const deps: BaseDeps = {
    read: (key) => (calls.push(`read ${key}`), store.get(key)),
    file: (key, record) => void (calls.push(`file ${key}`), store.set(key, record)),
    locked: async (body) => {
      calls.push("lock");
      if (options.filedByOther) store.set("k", options.filedByOther);
      try {
        return await body();
      } finally {
        calls.push("unlock");
      }
    },
    compute: async (sha) => {
      calls.push(`compute ${sha}`);
      if (options.fail) throw new Error("the base compute exited 1");
      return counts(7);
    },
  };
  return { deps, calls };
}

describe("sweep --diff base", () => {
  it("takes the store's record for the key with no lock and no compute", async () => {
    const stored = { head: "old", counts: counts(1) };
    const { deps, calls } = fakeDeps(new Map([["k", stored]]));
    assert.deepEqual(await baseCounts("sha", "k", deps), { record: stored, source: "stored" });
    assert.deepEqual(calls, ["read k"]);
  });

  it("on a miss computes the commit's counts under the lock, looking again first, and files them under the key", async () => {
    const store = new Map<string, SweepBaseRecord>();
    const { deps, calls } = fakeDeps(store);
    const result = await baseCounts("sha", "k", deps);
    assert.deepEqual(result, { record: { head: "sha", counts: counts(7) }, source: "computed" });
    assert.deepEqual(calls, ["read k", "lock", "read k", "compute sha", "file k", "unlock"]);
    assert.deepEqual(store.get("k"), result.record);
  });

  it("takes a record another checkout filed while this one waited for the lock, and computes nothing", async () => {
    const other = { head: "sha", counts: counts(3) };
    const { deps, calls } = fakeDeps(new Map(), { filedByOther: other });
    assert.deepEqual(await baseCounts("sha", "k", deps), { record: other, source: "filed meanwhile" });
    assert.deepEqual(calls, ["read k", "lock", "read k", "unlock"]);
  });

  it("a failed compute files nothing, lets the lock go, and throws", async () => {
    const store = new Map<string, SweepBaseRecord>();
    const { deps, calls } = fakeDeps(store, { fail: true });
    await assert.rejects(baseCounts("sha", "k", deps), /exited 1/);
    assert.deepEqual(calls, ["read k", "lock", "read k", "compute sha", "unlock"]);
    assert.equal(store.size, 0);
  });
});
