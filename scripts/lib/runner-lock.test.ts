// Tests for the runner's lock (`runner-lock.ts`): the stale-code note's line, the hook that keeps it, and a reload
// dropping it.
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { lockPath, lockText, readLock, takeLock, writeLock, type RunnerLock } from "./runner-lock.ts";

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
});
