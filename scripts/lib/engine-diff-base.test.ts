// The base of `engine-diff --diff` (engine-diff-base.ts): the held record by commit or by inputs key, the store, then a
// compute under the lock, which looks in the store again first; all on fakes, so no git, no lock and no engine runs.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { BaseComputeError, type BaseDeps, baseLine, behindHead, chooseBase, heldCommitServes } from "./engine-diff-base.ts";
import type { SavedRecords } from "./engine-diff-record.ts";

const SHA = "base0000aaaa1111";
const KEY = "k";
const kinds = { parse: { a: "b" }, read: { c: "d" } };
const rec = (more: Partial<SavedRecords> = {}): SavedRecords => ({ version: 1, kinds, ...more });

/**
 * Fake deps over a store map. `calls` records each step; `wrote` the records written as the checkout's own. The lock
 * is a real one-at-a-time queue, so two calls at once take it in turn. `computed` is what a compute returns; `fail`
 * makes it throw.
 */
function fakeDeps(options: { held?: SavedRecords; parent?: boolean; key?: string | null; store?: Map<string, SavedRecords>; computed?: SavedRecords; fail?: boolean } = {}) {
  const calls: string[] = [];
  const wrote: SavedRecords[] = [];
  const store = options.store ?? new Map<string, SavedRecords>();
  let queue: Promise<unknown> = Promise.resolve();
  const deps: BaseDeps = {
    held: { saved: options.held, parent: options.parent ?? false },
    key: () => (calls.push("key"), options.key === undefined ? KEY : options.key),
    readStore: (key) => (calls.push(`read ${key}`), store.get(key)),
    fileStore: (key, record) => void (calls.push(`file ${key}`), store.set(key, record)),
    write: (record) => void (calls.push("write"), wrote.push(record)),
    locked: (body) => {
      const run = queue.then(async () => {
        calls.push("lock");
        try {
          return await body();
        } finally {
          calls.push("unlock");
        }
      });
      queue = run.catch(() => undefined);
      return run;
    },
    compute: async (sha) => {
      calls.push(`compute ${sha}`);
      await new Promise((resolve) => setImmediate(resolve));
      if (options.fail) throw new BaseComputeError("engine-diff: the base compute exited 1");
      return options.computed ?? rec({ head: sha, clean: true, inputs: KEY });
    },
  };
  return { deps, calls, wrote, store };
}

describe("engine-diff --diff base", () => {
  it("a held record's commit is the base on the fork, after it on the branch, and anywhere on main, but not behind the fork or on another line", () => {
    // main: old, fork, later; the branch leaves at fork: b1, b2; stray shares no commit with them.
    const line: Record<string, string[]> = { old: ["old"], fork: ["old", "fork"], later: ["old", "fork", "later"], b1: ["old", "fork", "b1"], b2: ["old", "fork", "b1", "b2"], stray: ["stray"] };
    const isAncestor = (a: string, b: string): boolean => line[b]!.includes(a);
    const serves = (held: string, onMain = false, fork = "fork") => heldCommitServes({ held, fork, onMain, isAncestor });
    assert.deepEqual([serves("old"), serves("fork"), serves("b1"), serves("stray")], [false, true, true, false]);
    assert.equal(serves("old", true, "later"), true, "on main the fork is HEAD, and a record behind it serves");
  });

  it("a held record of the base commit serves with no key, no store read and no compute; a parent's is written as the unit's own", async () => {
    const held = rec({ head: SHA, clean: false });
    const own = fakeDeps({ held });
    assert.deepEqual(await chooseBase(SHA, ["parse"], own.deps), { source: "own record", ranOn: SHA });
    assert.deepEqual(own.calls, []);
    const parent = fakeDeps({ held, parent: true });
    assert.deepEqual(await chooseBase(SHA, ["parse"], parent.deps), { source: "parent record", ranOn: SHA });
    assert.deepEqual([parent.calls, parent.wrote], [["write"], [held]]);
  });

  it("a held record of another commit serves when it ran clean on the base's inputs key, with no store read; a parent's is written named for the base", async () => {
    const held = rec({ head: "other", clean: true, inputs: KEY });
    const own = fakeDeps({ held });
    assert.deepEqual(await chooseBase(SHA, ["parse", "read"], own.deps), { source: "own record", ranOn: "other" });
    assert.deepEqual(own.calls, ["key"]);
    const parent = fakeDeps({ held, parent: true });
    assert.deepEqual(await chooseBase(SHA, ["parse"], parent.deps), { source: "parent record", ranOn: "other" });
    assert.deepEqual([parent.calls, parent.wrote], [["key", "write"], [{ ...held, head: SHA }]]);
  });

  it("a held record lacking a kind, not clean on the key, or of another key does not serve: the store's for the key does, written as the checkout's own", async () => {
    const stored = rec({ head: "filed", clean: true, inputs: KEY });
    for (const held of [rec({ head: SHA, kinds: { parse: {} } }), rec({ head: "other", clean: false, inputs: KEY }), rec({ head: "other", clean: true, inputs: "k2" })]) {
      const { deps, calls, wrote } = fakeDeps({ held, store: new Map([[KEY, stored]]) });
      assert.deepEqual(await chooseBase(SHA, ["parse", "read"], deps), { source: "stored", ranOn: "filed" });
      assert.deepEqual([calls, wrote], [["key", "read k", "write"], [{ ...stored, head: SHA }]]);
    }
  });

  it("with no record that serves and none in the store, computes the base under the lock, after a second look, and files it", async () => {
    const { deps, calls, store } = fakeDeps();
    assert.deepEqual(await chooseBase(SHA, ["parse"], deps), { source: "computed", ranOn: SHA });
    assert.deepEqual(calls, ["key", "read k", "lock", "read k", `compute ${SHA}`, "file k", "unlock"]);
    assert.deepEqual(store.get(KEY), rec({ head: SHA, clean: true, inputs: KEY }));
  });

  it("takes the record another checkout filed while it waited for the lock, and computes nothing", async () => {
    const store = new Map<string, SavedRecords>();
    const filed = rec({ head: "theirs", clean: true, inputs: KEY });
    const { deps, calls, wrote } = fakeDeps({ store });
    const locked = deps.locked;
    deps.locked = (body) => (store.set(KEY, filed), locked(body));
    assert.deepEqual(await chooseBase(SHA, ["parse"], deps), { source: "filed meanwhile", ranOn: "theirs" });
    assert.deepEqual([calls, wrote], [["key", "read k", "lock", "read k", "write", "unlock"], [{ ...filed, head: SHA }]]);
  });

  it("two diffs at once against one base compute it once: the second waits for the lock and takes the stored record", async () => {
    const store = new Map<string, SavedRecords>();
    const { deps, calls } = fakeDeps({ store });
    const both = await Promise.all([chooseBase(SHA, ["parse"], deps), chooseBase(SHA, ["parse"], deps)]);
    assert.deepEqual(both.map((choice) => choice.source), ["computed", "filed meanwhile"]);
    assert.deepEqual(calls.filter((call) => call.startsWith("compute")), [`compute ${SHA}`]);
  });

  it("a failed compute lets the lock go and throws; one that records a kind too few throws a BaseComputeError; a base with no key computes, reading and filing nothing", async () => {
    const failed = fakeDeps({ fail: true });
    await assert.rejects(chooseBase(SHA, ["parse"], failed.deps), /the base compute exited 1/);
    assert.deepEqual(failed.calls.slice(-2), [`compute ${SHA}`, "unlock"]);
    const short = fakeDeps({ computed: rec({ head: SHA, kinds: { parse: {} } }) });
    await assert.rejects(chooseBase(SHA, ["parse", "read"], short.deps), (e) => e instanceof BaseComputeError && e.message === `engine-diff: the base compute of ${SHA.slice(0, 12)} recorded no read`);
    const keyless = fakeDeps({ key: null });
    assert.deepEqual(await chooseBase(SHA, ["parse"], keyless.deps), { source: "computed", ranOn: SHA });
    assert.deepEqual(keyless.calls, ["key", "lock", `compute ${SHA}`, "unlock"]);
  });

  it("names the base commit and where its record came from in one line", () => {
    const line = (what: string, source: Parameters<typeof baseLine>[2]["source"], ranOn: string | undefined = SHA) => baseLine(SHA, what, { source, ranOn });
    assert.deepEqual(
      [
        line("this unit's fork", "computed"),
        line("this unit's fork", "parent record", "other000"),
        line("--base main", "stored", "filed000"),
        line("the fork from main", "filed meanwhile"),
        line(behindHead("on HEAD"), "own record"),
        line(behindHead({ behind: 1, touching: 0 }), "own record"),
        line(behindHead({ behind: 5, touching: 2 }), "own record"),
        line(behindHead(null), "own record"),
      ],
      [
        "engine-diff: base base0000 (this unit's fork), computed now",
        "engine-diff: base base0000 (this unit's fork), the parent checkout's record (ran on other000), copied",
        "engine-diff: base base0000 (--base main), the clone's store (ran on filed000)",
        "engine-diff: base base0000 (the fork from main), computed by another checkout",
        "engine-diff: base base0000 (HEAD), this checkout's record",
        "engine-diff: base base0000 (1 commit behind HEAD, 0 touching the grammar pages, src or data), this checkout's record",
        "engine-diff: base base0000 (5 commits behind HEAD, 2 touching the grammar pages, src or data), this checkout's record",
        "engine-diff: base base0000 (not an ancestor of HEAD), this checkout's record",
      ],
    );
  });
});
