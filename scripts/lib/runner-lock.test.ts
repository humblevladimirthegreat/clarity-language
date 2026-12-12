// Tests for the runner's lock (`runner-lock.ts`): the stale-code note's line, the hook that keeps it, a reload
// dropping it, a malformed runner or merge lock read through its schema, and telling the holder from a reused pid.
import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { alive, isRunning, lockPath, lockText, mergeLockPath, readLock, readLockChecked, takeLock, withMergeLock, writeLock, type RunnerLock } from "./runner-lock.ts";

const roots: string[] = [];

/** A fresh temp folder to hold a lock. */
function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "runner-lock-"));
  roots.push(root);
  return root;
}

describe("runner lock", () => {
  afterEach(() => {
    mock.restoreAll();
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

  it("times a story's entry into an end step, keeps the time while the step stays, and clears both together", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stories(["s1", "s2"]);
    held.step("s1", "retro");
    const at = held.lock.stepAt?.["s1"];
    assert.ok(at && !Number.isNaN(Date.parse(at)));
    assert.deepEqual(readLock(root)?.stepAt, { s1: at });
    held.lock.stepAt!["s1"] = "2026-01-01T00:00:00.000Z";
    held.step("s1", "retro");
    assert.equal(readLock(root)?.stepAt?.["s1"], "2026-01-01T00:00:00.000Z", "the same step again keeps its time");
    held.step("s1", "optimize");
    assert.notEqual(readLock(root)?.stepAt?.["s1"], "2026-01-01T00:00:00.000Z");
    held.step("s2", "merge");
    held.step("s1", null);
    assert.deepEqual(Object.keys(readLock(root)?.stepAt ?? {}), ["s2"]);
    held.stories([]);
    assert.equal(readLock(root)?.stepAt, undefined);
    assert.equal(readLock(root)?.steps, undefined);
    writeFileSync(lockPath(root), "42\nstep s3 retro\nstep s4 merge yesterday\n");
    assert.deepEqual(readLock(root)?.steps, { s3: "retro", s4: "merge" });
    assert.equal(readLock(root)?.stepAt, undefined, "a line with no ISO time has none");
  });

  it("records an in-phase step as it records an end step, and reads one back", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stories(["s1"]);
    held.step("s1", "gate");
    assert.deepEqual(readLock(root)?.steps, { s1: "gate" });
    held.step("s1", "fix");
    assert.deepEqual(readLock(root)?.steps, { s1: "fix" });
    held.step("s1", null);
    assert.equal(readLock(root)?.steps, undefined);
    writeFileSync(lockPath(root), "42\nstep s2 rebase\nstep s3 planning\n");
    assert.deepEqual(readLock(root)?.steps, { s2: "rebase" }, "a step no list knows is passed over");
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

  it("reads a pid it may not signal (EPERM) as alive, and one with no process (ESRCH) as dead", () => {
    const root = tempRoot();
    writeLock(root, { pid: 4242, started: null, merged: [], stories: [] });
    const kill = mock.method(process, "kill", () => {
      throw Object.assign(new Error("kill EPERM"), { code: "EPERM" });
    });
    assert.equal(alive(4242), true);
    assert.deepEqual(isRunning(root, {}), { running: true, pid: 4242 }, "another user's live runner is running");
    kill.mock.mockImplementation(() => {
      throw Object.assign(new Error("kill ESRCH"), { code: "ESRCH" });
    });
    assert.equal(alive(4242), false);
    assert.deepEqual(isRunning(root, {}), { running: false, pid: 4242 });
    kill.mock.mockImplementation(() => {
      throw Object.assign(new Error("kill EINVAL"), { code: "EINVAL" });
    });
    assert.throws(() => alive(4242), /EINVAL/, "any other error of the signal is no verdict");
  });

  it("reads a pid whose process started after its lock's last write as reused, where /proc gives the start", { skip: !existsSync("/proc/self/stat") && "no /proc" }, async () => {
    const hourAgo = Date.now() - 3_600_000;
    assert.equal(alive(process.pid, hourAgo), false, "this process started after a write an hour ago");
    assert.equal(alive(process.pid, Date.now()), true);
    assert.equal(alive(process.pid, hourAgo, () => null), true, "with no start to read, the signal alone decides");
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${process.pid}\nsince 2026-01-01T00:00:00.000Z\n`);
    utimesSync(file, new Date(hourAgo), new Date(hourAgo));
    const logs: string[] = [];
    assert.equal(await withMergeLock(root, async () => readFileSync(file, "utf8").split("\n")[0], { log: (l) => logs.push(l), pid: 7, pollMs: 1 }), "7");
    assert.deepEqual(logs, [`run-queue: merge lock ${join("tmp", "state", "queues", "merge.lock")} names pid ${process.pid}, which is not alive; taking it over`]);
  });

  it("records each holder's start as a pid-start line, through a hand-over", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 4242, new Date("2026-01-01T00:00:00Z"), (pid) => pid + 1000);
    assert.match(readFileSync(lockPath(root), "utf8"), /^4242\npid-start 5242\n/);
    assert.equal(readLock(root)?.pidStart, 5242);
    held.handOver(41);
    assert.equal(readLock(root)?.pidStart, 1041, "the launcher's start, on a hand-over");
    takeLock(root, false, 4243, new Date("2026-01-01T00:00:00Z"), () => null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^pid-start/m, "no line where no start is read");
  });

  it("reads a lock's live pid as running by its pid-start, whatever the wall clock did since the write", () => {
    const root = tempRoot();
    writeLock(root, { pid: 4242, pidStart: 500, started: null, merged: [], stories: ["s1"] });
    const hourAgo = new Date(Date.now() - 3_600_000);
    utimesSync(lockPath(root), hourAgo, hourAgo);
    const kill = mock.method(process, "kill", () => true);
    try {
      assert.deepEqual(isRunning(root, {}, 1, () => 500), { running: true, pid: 4242 });
      assert.deepEqual(isRunning(root, {}, 1, () => 501), { running: false, pid: 4242 }, "a reused pid starts at another tick");
      assert.deepEqual(isRunning(root, {}, 1, () => null), { running: true, pid: 4242 }, "with no start to read, the signal alone decides");
      assert.deepEqual(isRunning(root, { RUN_QUEUE_RELOADED: "1" }, 4242, () => 500), { running: false, pid: 4242 }, "a reload's child waits on its launcher");
    } finally {
      kill.mock.restore();
    }
  });

  it("reads this process as running from a lock written an hour ago, where /proc gives its start", { skip: !existsSync("/proc/self/stat") && "no /proc" }, () => {
    const root = tempRoot();
    const held = takeLock(root, false);
    const hourAgo = new Date(Date.now() - 3_600_000);
    utimesSync(lockPath(root), hourAgo, hourAgo);
    assert.ok(held.lock.pidStart !== undefined);
    assert.deepEqual(isRunning(root, {}), { running: true, pid: process.pid });
  });

  it("reads a lock with no pid-start as running when its live pid runs the runner's script", { skip: !existsSync("/proc/self/cmdline") && "no /proc" }, async () => {
    const root = tempRoot();
    const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 10000)", "scripts/run-queue.ts"], { stdio: "ignore" });
    try {
      await new Promise((r) => child.once("spawn", r));
      writeLock(root, { pid: child.pid!, started: null, merged: [], stories: [] });
      const hourAgo = new Date(Date.now() - 3_600_000);
      utimesSync(lockPath(root), hourAgo, hourAgo);
      assert.deepEqual(isRunning(root, {}), { running: true, pid: child.pid! });
      writeLock(root, { pid: process.pid, started: null, merged: [], stories: [] });
      utimesSync(lockPath(root), hourAgo, hourAgo);
      assert.deepEqual(isRunning(root, {}), { running: false, pid: process.pid }, "a pid that runs another script stays a reused pid");
    } finally {
      child.kill();
    }
  });

  it("lets one of two waiters take a stale merge lock over, and runs both in turn", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
    const old = new Date(Date.now() - 60_000);
    utimesSync(file, old, old);
    const ran: string[] = [];
    let inside = 0;
    const run = (name: string, pid: number) => async (): Promise<string> => {
      inside++;
      ran.push(`${name} in`);
      assert.equal(inside, 1, `${name} runs alone`);
      assert.equal(readFileSync(file, "utf8").split("\n")[0], String(pid), `the lock names ${name} alone`);
      await new Promise((r) => setTimeout(r, 20));
      ran.push(`${name} out`);
      inside--;
      return name;
    };
    const logs: string[] = [];
    let second: Promise<string> | undefined;
    // The second waiter judges the lock stale while the first holds the guard, between its re-read and the removal.
    const first = withMergeLock(root, run("a", process.pid), {
      log: (l) => logs.push(l),
      pollMs: 1,
      onTakeover: () => {
        second ??= withMergeLock(root, run("b", process.ppid), { log: (l) => logs.push(l), pid: process.ppid, pollMs: 1 });
      },
    });
    assert.equal(await first, "a");
    assert.ok(second);
    assert.equal(await second, "b");
    assert.deepEqual(ran, ["a in", "a out", "b in", "b out"]);
    assert.equal(logs.filter((l) => l.includes("taking it over")).length, 1);
    assert.equal(existsSync(file), false);
    assert.equal(existsSync(`${file}.takeover`), false);
  });

  it("removes a crashed taker's old takeover guard and takes the stale lock over", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
    writeFileSync(`${file}.takeover`, "");
    const old = new Date(Date.now() - 60_000);
    utimesSync(file, old, old);
    utimesSync(`${file}.takeover`, old, old);
    assert.equal(await withMergeLock(root, async () => readFileSync(file, "utf8").split("\n")[0], { log: () => {}, pid: 7, pollMs: 1 }), "7");
    assert.equal(existsSync(`${file}.takeover`), false);
  });
});
