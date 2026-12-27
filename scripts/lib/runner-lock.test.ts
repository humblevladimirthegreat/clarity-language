// Tests for the runner's lock (`runner-lock.ts`): the stale-code note's line, the hook that keeps it, a reload
// dropping it, a malformed runner or merge lock read through its schema, and telling the holder from a reused pid.
import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { alive, DRIVER_WAIT, foreignHost, holderAlive, hostOf, isRunning, lockPath, lockText, mergeLockPath, pidStartLine, pidStartOf, processStartTicks, readLock, readLockChecked, takeLock, thisHost, withMergeLock, writeLock, type RunnerLock } from "./runner-lock.ts";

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

  it("holds the stale-code note and the fired mark as lines that read back, and reads a lock without them as none", () => {
    const root = tempRoot();
    const lock: RunnerLock = { pid: 42, started: "2026-01-01T00:00:00.000Z", merged: ["s1"], stories: ["s2"], stale: { by: "s1", files: ["a.ts", "b.ts"] }, stopAfter: "s2" };
    assert.match(lockText(lock), /^stale s1 a\.ts b\.ts\nstop-after s2$/m);
    writeLock(root, lock);
    assert.deepEqual(readLock(root), lock);
    writeLock(root, { pid: 42, started: null, merged: [], stories: [] });
    assert.deepEqual(readLock(root), { pid: 42, started: null, merged: [], stories: [] });
  });

  it("keeps the first merge's id and the union of the files over two staleCode calls", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.staleCode("s1", ["b.ts", "a.ts"]);
    held.staleCode("s2", ["c.ts", "a.ts"]);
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
    writeFileSync(lockPath(root), "42\nstep s3 retro\nstep s4 merge yesterday\nstep s5 gate\nstep s6 planning\n");
    assert.deepEqual(readLock(root)?.steps, { s3: "retro", s4: "merge", s5: "gate" }, "a step no list knows is passed over");
    assert.equal(readLock(root)?.stepAt, undefined, "a line with no ISO time has none");
  });

  it("records a phase's start and a merge-lock wait as lines that read back, a rest keeping its phase's start, and drops both with the story", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stories(["s1", "s2"]);
    held.phaseStart("s1", false);
    held.lock.phaseAt!["s1"] = "2026-01-01T00:00:00.000Z";
    writeLock(root, held.lock);
    held.phaseStart("s1", true);
    assert.equal(readLock(root)?.phaseAt?.["s1"], "2026-01-01T00:00:00.000Z", "a rest keeps its phase's start");
    held.phaseStart("s1", false);
    assert.notEqual(readLock(root)?.phaseAt?.["s1"], "2026-01-01T00:00:00.000Z", "a new phase starts again");
    held.phaseStart("s2", true);
    assert.ok(readLock(root)?.phaseAt?.["s2"], "a rest with no start recorded sets one");
    held.mergeWait("s2", new Date("2026-01-02T00:00:00.000Z"));
    assert.match(readFileSync(lockPath(root), "utf8"), /^merge-wait s2 2026-01-02T00:00:00\.000Z$/m);
    assert.deepEqual(readLock(root)?.mergeWait, { s2: "2026-01-02T00:00:00.000Z" });
    held.mergeWait("s2", null);
    assert.equal(readLock(root)?.mergeWait, undefined);
    held.mergeWait("s2", new Date("2026-01-02T00:00:00.000Z"));
    held.stories(["s1"]);
    assert.deepEqual(Object.keys(readLock(root)?.phaseAt ?? {}), ["s1"]);
    assert.equal(readLock(root)?.mergeWait, undefined);
    held.stories([]);
    assert.equal(readLock(root)?.phaseAt, undefined);
    const lock: RunnerLock = { pid: 42, started: null, merged: [], stories: ["s3"], phaseAt: { s3: "2026-01-01T00:00:00.000Z" }, mergeWait: { s3: "2026-01-01T01:00:00.000Z" } };
    assert.match(lockText(lock), /^phase-at s3 2026-01-01T00:00:00\.000Z\nmerge-wait s3 2026-01-01T01:00:00\.000Z$/m);
    writeLock(root, lock);
    assert.deepEqual(readLock(root), lock);
  });

  it("writes and clears the fired mark through the held lock", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stopAfter("s1");
    assert.equal(readLock(root)?.stopAfter, "s1");
    held.stopAfter(null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^stop-after/m);
  });

  it("writes and clears why a free slot starts no story through the held lock", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.hold("main holds a store version above this runner's; the runner reloads once they merge");
    assert.equal(readLock(root)?.hold, "main holds a store version above this runner's; the runner reloads once they merge");
    held.hold(null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^hold/m);
  });

  it("writes why the runner idles and why a story waits in its slot as lines that read back, writes nothing for the same reason again, and drops a wait with its story", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stories(["s1", "s2"]);
    held.idle("no ready story");
    held.wait("s1", DRIVER_WAIT);
    held.wait("s2", "for the ceiling");
    assert.match(readFileSync(lockPath(root), "utf8"), /^idle no ready story\nwait s1 for the driver session\nwait s2 for the ceiling\n$/m);
    assert.deepEqual([readLock(root)?.idle, readLock(root)?.waits], ["no ready story", { s1: "for the driver session", s2: "for the ceiling" }]);
    rmSync(lockPath(root));
    held.idle("no ready story");
    held.wait("s1", DRIVER_WAIT);
    assert.equal(existsSync(lockPath(root)), false, "the same reason again writes nothing");
    held.wait("s1", null);
    held.stories(["s1"]);
    assert.equal(readLock(root)?.waits, undefined, "s2's wait goes with its slot");
    held.idle(null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^(idle|wait)/m);
    writeFileSync(lockPath(root), "42\nwait s3\n");
    assert.equal(readLock(root)?.waits, undefined, "a wait line with no reason is passed over");
  });

  it("writes the stories launched into the cloud and the cloud stop as lines that read back, each once, and passes over a stop line with no seq or no reason", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.cloudLaunched("s1");
    held.cloudLaunched("s2");
    held.cloudLaunched("s1");
    held.cloudStop({ seq: 7, why: "the fire failed:  exit 1" });
    assert.match(readFileSync(lockPath(root), "utf8"), /^cloud-launched s1 s2\ncloud-stop 7 the fire failed: exit 1\n$/m);
    assert.deepEqual([readLock(root)?.cloudLaunched, readLock(root)?.cloudStop], [["s1", "s2"], { seq: 7, why: "the fire failed: exit 1" }]);
    rmSync(lockPath(root));
    held.cloudLaunched("s2");
    held.cloudStop({ seq: 7, why: "the fire failed: exit 1" });
    assert.equal(existsSync(lockPath(root)), false, "a story already launched and the same stop again write nothing");
    held.cloudStop(null);
    assert.doesNotMatch(readFileSync(lockPath(root), "utf8"), /^cloud-stop/m);
    writeFileSync(lockPath(root), "42\ncloud-stop 7\ncloud-stop why\n");
    assert.equal(readLock(root)?.cloudStop, undefined);
  });

  it("keeps the cloud's launched stories and its stop for a reload's child, and drops both for a fresh launch", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.cloudLaunched("s1");
    held.cloudStop({ seq: 3, why: "no CLOUD_ROUTINE_ID in .env" });
    held.handOver(41);
    takeLock(root, true, 43);
    assert.deepEqual([readLock(root)?.cloudLaunched, readLock(root)?.cloudStop], [["s1"], { seq: 3, why: "no CLOUD_ROUTINE_ID in .env" }]);
    takeLock(root, false, 44);
    assert.deepEqual([readLock(root)?.cloudLaunched, readLock(root)?.cloudStop], [undefined, undefined]);
  });

  it("keeps the fired mark and the merges for a reload's child, drops the stale-code note, and drops the mark for a fresh launch", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 42);
    held.stopAfter("s1");
    held.merged("s1");
    held.staleCode("s1", ["a.ts"]);
    held.handOver(41);
    assert.equal(readLock(root)?.stopAfter, "s1");
    takeLock(root, true, 43);
    assert.deepEqual([readLock(root)?.stopAfter, readLock(root)?.merged, readLock(root)?.stale], ["s1", ["s1"], undefined], "the child drops the stale-code note");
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

  it("reads a merge lock whose first line is no pid as naming none, and takes an old one over, removing a crashed taker's old guard", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
    // A crashed taker's old takeover guard, which the takeover removes.
    writeFileSync(`${file}.takeover`, "");
    const old = new Date(Date.now() - 60_000);
    utimesSync(file, old, old);
    utimesSync(`${file}.takeover`, old, old);
    const logs: string[] = [];
    assert.equal(await withMergeLock(root, async () => readFileSync(file, "utf8").split("\n")[0], { log: (l) => logs.push(l), pid: 7, pollMs: 1 }), "7");
    assert.deepEqual(logs, [`run-queue: merge lock ${join("tmp", "state", "queues", "merge.lock")} names pid none, which is not alive; taking it over`]);
    assert.equal(existsSync(file), false);
    assert.equal(existsSync(`${file}.takeover`), false);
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
    assert.equal(alive(process.pid, Date.now() + 3_600_000), true, "and before a write an hour from now, however far the clock has drifted");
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

  it("judges a lock's holder by its pid-start ticks where the file has them, else by the file's last write", { skip: !existsSync("/proc/self/stat") && "no /proc" }, async () => {
    const hourAgo = Date.now() - 3_600_000;
    assert.equal(holderAlive(process.pid, 500, hourAgo, () => 500), true, "the ticks match: the wall clock since the write changes nothing");
    assert.equal(holderAlive(process.pid, 500, hourAgo, () => 501), false, "a reused pid starts at another tick");
    assert.equal(holderAlive(process.pid, 500, hourAgo, () => null), true, "with no start to read, the signal alone decides");
    assert.equal(holderAlive(2 ** 30, 500, hourAgo, () => 500), false, "a dead pid");
    assert.equal(holderAlive(process.pid, undefined, hourAgo), false, "no ticks: alive with since, so started after a write an hour ago");
    assert.equal(pidStartLine(4242, () => 77), "pid-start 77\n");
    assert.equal(pidStartLine(4242, () => null), "");
    assert.equal(pidStartOf("4242\nsince x\npid-start 77\n"), 77);
    assert.equal(pidStartOf("4242\nsince x\n"), undefined);
    const root = tempRoot();
    const file = mergeLockPath(root);
    const ticks = processStartTicks(process.pid);
    const waited: string[] = [];
    let release = (): void => {};
    const holding = withMergeLock(root, () => new Promise<void>((done) => (release = done)), { log: () => {}, pollMs: 1 });
    assert.equal(readFileSync(file, "utf8").split("\n")[2], `pid-start ${ticks}`);
    utimesSync(file, new Date(hourAgo), new Date(hourAgo));
    const second = withMergeLock(root, async () => "second", { log: (l) => waited.push(l), pid: 7, pollMs: 1 });
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(waited, [`run-queue: merge lock held by pid ${process.pid}; waiting`], "an hour-old lock whose ticks match is held");
    release();
    await holding;
    assert.equal(await second, "second");
  });

  it("records each holder's start as a pid-start line, through a hand-over", () => {
    const root = tempRoot();
    const held = takeLock(root, false, 4242, new Date("2026-01-01T00:00:00Z"), (pid) => pid + 1000);
    assert.match(readFileSync(lockPath(root), "utf8"), /^4242\npid-start 5242\n/);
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
    takeLock(root, false);
    const hourAgo = new Date(Date.now() - 3_600_000);
    utimesSync(lockPath(root), hourAgo, hourAgo);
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

  it("records the holder's host, and reads a lock from another machine as running whatever its pid", () => {
    const root = tempRoot();
    takeLock(root, false, 4242, new Date("2026-01-01T00:00:00Z"), () => 500);
    assert.match(readFileSync(lockPath(root), "utf8"), new RegExp(`^4242\npid-start 500\nhost ${thisHost()}\n`));
    assert.equal(readLock(root)?.host, thisHost());
    assert.equal(hostOf("1\nhost box\n"), "box");
    assert.equal(hostOf("1\n"), undefined);
    assert.equal(foreignHost(undefined, "here"), false, "a lock with no host line is judged by its pid");
    assert.equal(foreignHost("here", "here"), false);
    assert.equal(foreignHost("box", "here"), true);
    const dead = 2 ** 30;
    writeLock(root, { pid: dead, pidStart: 500, host: "box", started: null, merged: [], stories: [] });
    assert.deepEqual(isRunning(root, {}, 1, () => null, "here"), { running: true, pid: dead, host: "box" }, "another machine's pid is not checked");
    assert.deepEqual(isRunning(root, {}, 1, () => null, "box"), { running: false, pid: dead }, "on its own machine a dead pid is dead");
  });

  it("waits on a merge lock held from another machine instead of taking it over", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${2 ** 30}\nsince 2026-01-01T00:00:00.000Z\nhost not-${thisHost()}\n`);
    const old = new Date(Date.now() - 60_000);
    utimesSync(file, old, old);
    const logs: string[] = [];
    const taking = withMergeLock(root, async () => readFileSync(file, "utf8"), { log: (l) => logs.push(l), pid: 7, pollMs: 1 });
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(logs, [`run-queue: merge lock held by pid ${2 ** 30} on host not-${thisHost()}, which this machine cannot check; waiting (remove ${join("tmp", "state", "queues", "merge.lock")} if no process there holds it)`]);
    rmSync(file);
    assert.match(await taking, new RegExp(`^7\nsince .+\n(pid-start \\d+\n)?host ${thisHost()}\n$`), "taken once the user removes it, with this machine's host");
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
    assert.equal(await second, "b");
    assert.deepEqual(ran, ["a in", "a out", "b in", "b out"]);
    assert.equal(logs.filter((l) => l.includes("taking it over")).length, 1);
    assert.equal(existsSync(file), false);
    assert.equal(existsSync(`${file}.takeover`), false);
  });

  it("gives its function the wait before the take: 0 for a free lock, the time a live holder kept it otherwise, and tells onWait once", async () => {
    const root = tempRoot();
    const logs: string[] = [];
    const waits: Date[] = [];
    const onWait = (since: Date) => waits.push(since);
    assert.equal(await withMergeLock(root, async (waitedMs) => waitedMs, { log: (l) => logs.push(l), pid: 7, pollMs: 1, onWait }), 0);
    assert.equal(waits.length, 0, "a free lock is no wait");
    const file = mergeLockPath(root);
    writeFileSync(file, `${process.pid}\nsince ${new Date().toISOString()}\n${pidStartLine(process.pid)}`);
    setTimeout(() => rmSync(file), 40);
    const called = Date.now();
    const waitedMs = await withMergeLock(root, async (ms) => ms, { log: (l) => logs.push(l), pid: 7, pollMs: 1, onWait });
    assert.ok(waitedMs >= 30, `waited ${waitedMs} ms`);
    assert.equal(waits.length, 1, "one call over the wait's many polls");
    assert.ok(waits[0]!.getTime() >= called);
    assert.deepEqual(logs, [`run-queue: merge lock held by pid ${process.pid}; waiting`]);
  });
});
