// Tests for the runner's lock (`runner-lock.ts`): the stale-code note's line, the hook that keeps it, a reload
// dropping it, and a malformed runner or merge lock read through its schema.
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { isRunning, lockPath, lockText, mergeLockPath, readLock, readLockChecked, takeLock, withMergeLock, writeLock, type RunnerLock } from "./runner-lock.ts";

const roots: string[] = [];

/** A fresh temp folder to hold a lock. */
function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "runner-lock-"));
  roots.push(root);
  return root;
}

describe("runner lock", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });

  it("holds the stale-code note as one line that reads back", () => {
    const root = tempRoot();
    const lock: RunnerLock = { pid: 42, started: "2026-01-01T00:00:00.000Z", merged: ["s1"], stories: ["s2"], stale: { by: "s1", files: ["a.ts", "b.ts"] } };
    const text = lockText(lock);
    assert.match(text, /^stale s1 a\.ts b\.ts$/m);
    writeLock(root, lock);
    assert.deepEqual(readLock(root), lock);
    const { stale: _, ...fresh } = lock;
    assert.doesNotMatch(lockText(fresh), /^stale/m);
    writeLock(root, fresh);
    assert.equal(readLock(root)?.stale, undefined);
  });

  it("keeps the first merge's id and the union of the files over two staleCode calls", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.staleCode("s1", ["b.ts", "a.ts"]);
    held.staleCode("s2", ["c.ts", "a.ts"]);
    assert.deepEqual(held.lock.stale, { by: "s1", files: ["a.ts", "b.ts", "c.ts"] });
    assert.deepEqual(readLock(root)?.stale, { by: "s1", files: ["a.ts", "b.ts", "c.ts"] });
  });

  it("drops the note when a reload's child takes the lock", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.merged("s1");
    held.staleCode("s1", ["a.ts"]);
    const next = takeLock(root, true, 43);
    assert.equal(next.lock.stale, undefined);
    assert.equal(readLock(root)?.stale, undefined);
    assert.deepEqual(readLock(root)?.merged, ["s1"]);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^stale/m);
  });

  it("holds the fired mark as a stop-after line that reads back, and reads a lock without it as null", () => {
    const root = tempRoot();
    const lock: RunnerLock = { pid: 42, started: "2026-01-01T00:00:00.000Z", merged: [], stories: ["s2"], stopAfter: "s2" };
    assert.match(lockText(lock), /^stop-after s2$/m);
    writeLock(root, lock);
    assert.deepEqual(readLock(root), lock);
    writeLock(root, { pid: 42, started: null, merged: [], stories: [] });
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^stop-after/m);
    assert.equal(readLock(root)?.stopAfter ?? null, null);
  });

  it("writes and clears the fired mark through the held lock", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stopAfter("s1");
    assert.equal(readLock(root)?.stopAfter, "s1");
    held.stopAfter(null);
    assert.equal(readLock(root)?.stopAfter ?? null, null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^stop-after/m);
  });

  it("keeps the fired mark for a reload's child, and drops it for a fresh launch", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stopAfter("s1");
    held.handOver(41);
    assert.equal(readLock(root)?.stopAfter, "s1");
    const next = takeLock(root, true, 43);
    assert.equal(next.lock.stopAfter, "s1");
    assert.equal(readLock(root)?.stopAfter, "s1");
    const fresh = takeLock(root, false, 44);
    assert.equal(fresh.lock.stopAfter ?? null, null);
    assert.equal(readLock(root)?.stopAfter ?? null, null);
  });

  it("says why a runner lock whose first line is no pid is not usable, and reads it as no lock", () => {
    const root = tempRoot();
    for (const pid of ["-5", "12abc", "1.5"]) {
      mkdirSync(dirname(lockPath(root)), { recursive: true });
      writeFileSync(lockPath(root), `${pid}\nstarted 2026-01-01T00:00:00.000Z\nstory s1\n`);
      const read = readLockChecked(root);
      assert.equal(read.ok, false, pid);
      if (read.ok) return;
      assert.ok(read.why.startsWith(`${lockPath(root)} is not usable: pid: `), read.why);
      assert.equal(readLock(root), null, pid);
      assert.deepEqual(isRunning(root, {}), { running: false, pid: 0 }, pid);
    }
    assert.throws(() => writeLock(root, { pid: -1, started: null, merged: [], stories: [] }), /refused to write .*runner\.lock is not usable: pid: /);
  });

  it("reads a merge lock whose first line is no pid as naming none, and takes an old one over", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
    const old = new Date(Date.now() - 60_000);
    utimesSync(file, old, old);
    const logs: string[] = [];
    assert.equal(await withMergeLock(root, async () => readFileSync(file, "utf8").split("\n")[0], { log: (l) => logs.push(l), pid: 7, pollMs: 1 }), "7");
    assert.equal(logs.length, 1);
    assert.match(logs[0]!, /names pid none, which is not alive; taking it over/);
    assert.equal(existsSync(file), false);
  });
});
