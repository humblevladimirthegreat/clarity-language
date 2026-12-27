// Tests for the runner's lock (`runner-lock.ts`): the stale-code note's line, the hook that keeps it, a reload
// dropping it, a malformed runner or merge lock read through its schema, and telling the holder from a reused pid.
import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { fakeMachine, type FakeMachine } from "./live-process-fake.ts";
import { type Holder, holderOf } from "./live-process.mjs";
import { DRIVER_WAIT, holderIn, holderLines, isRunning, lockPath, lockText, mergeLockPath, readLock, readLockChecked, takeLock, tryLockFile, withMergeLock, writeLock, type RunnerLock } from "./runner-lock.ts";

const roots: string[] = [];

/** A fresh temp folder to hold a lock. */
function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "runner-lock-"));
  roots.push(root);
  return root;
}

/** A holder of a lock, and what the machine is when another looks at it: `held` whether the lock still is. */
type Case = { what: string; machine: FakeMachine; held: boolean };

/** The process every case's lock names, as it was when it took the lock. */
const HOLDER: Holder = { pid: 4242, start: 500, boot: "boot-1", host: "here" };

/** What can have become of `HOLDER`; the looker is pid 7. */
const cases = (): Case[] => {
  const here = { 7: { start: 70 } };
  return [
    { what: "alive", machine: fakeMachine({ ...here, 4242: { start: 500 } }), held: true },
    { what: "gone", machine: fakeMachine(here), held: false },
    { what: "a zombie", machine: fakeMachine({ ...here, 4242: { start: 500, state: "Z" } }), held: false },
    { what: "a reused pid", machine: fakeMachine({ ...here, 4242: { start: 900 } }), held: false },
    { what: "from before a restart", machine: fakeMachine({ ...here, 4242: { start: 500 } }, { boot: "boot-2" }), held: false },
    { what: "on another host", machine: fakeMachine(here, { host: "there" }), held: true },
  ];
};

/** Sets `file`'s last write to `hours` from now, as a date that jumped since the write makes it look. */
function written(file: string, hours: number): void {
  const at = new Date(Date.now() + hours * 3_600_000);
  utimesSync(file, at, at);
}

describe("a lock file", () => {
  afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
  });

  it("names its holder by lines that read back, wherever they stand; an older version's has fewer, and one with no pid names nobody", () => {
    assert.equal(holderLines(HOLDER), "pid-start 500\nboot boot-1\nhost here\n");
    assert.deepEqual(holderIn(`4242\nsince x\n${holderLines(HOLDER)}`), HOLDER);
    assert.deepEqual(holderIn("4242\nhost box\nstarted x\npid-start 5\n"), { pid: 4242, start: 5, host: "box" });
    assert.deepEqual(holderIn("4242"), { pid: 4242 });
    for (const text of ["", "-5\nhost box\n", "0\n", "12 34\n", "x\n"]) assert.deepEqual(holderIn(text), { pid: 0 }, JSON.stringify(text));
  });

  it("is taken when free, kept by a holder that lives, and taken over from a dead one, leaving no other file", () => {
    const folder = tempRoot();
    const file = join(folder, "a.lock");
    for (const { what, machine, held } of cases()) {
      const mine = `7\n${holderLines(holderOf(7, machine))}`;
      assert.deepEqual(tryLockFile(file, mine, { machine }), { taken: true, tookOver: null }, what);
      const text = `4242\n${holderLines(HOLDER)}`;
      writeFileSync(file, text);
      assert.deepEqual(tryLockFile(file, mine, { machine }), held ? { taken: false, holder: HOLDER, file, text } : { taken: true, tookOver: 4242 }, what);
      assert.equal(readFileSync(file, "utf8"), held ? text : mine, what);
      assert.deepEqual(readdirSync(folder), ["a.lock"], what);
      rmSync(file);
    }
  });

  it("is taken over by one alone: while a live taker holds the guard it is that one's, and a crashed taker's guard is taken over too", () => {
    const folder = tempRoot();
    const file = join(folder, "a.lock");
    const machine = fakeMachine({ 7: { start: 70 }, 8: { start: 80 } });
    const [mine, other] = [7, 8].map((pid) => `${pid}\n${holderLines(holderOf(pid, machine))}`) as [string, string];
    const dead = `4242\n${holderLines(HOLDER)}`;
    writeFileSync(file, dead);
    writeFileSync(`${file}.takeover`, other);
    assert.deepEqual(tryLockFile(file, mine, { machine }), { taken: false, holder: holderOf(8, machine), file: `${file}.takeover`, text: other });
    assert.equal(readFileSync(file, "utf8"), dead);
    // The taker, and the one that was taking its guard over, both crashed.
    writeFileSync(`${file}.takeover`, dead);
    writeFileSync(`${file}.takeover.takeover`, "");
    assert.deepEqual(tryLockFile(file, mine, { machine }), { taken: true, tookOver: 4242 });
    assert.equal(readFileSync(file, "utf8"), mine);
    assert.deepEqual(readdirSync(folder), ["a.lock"]);
  });

  it("stays with the one that took it between a waiter's look and its guard", () => {
    const folder = tempRoot();
    const file = join(folder, "a.lock");
    const machine = fakeMachine({ 7: { start: 70 }, 8: { start: 80 } });
    const [mine, other] = [7, 8].map((pid) => `${pid}\n${holderLines(holderOf(pid, machine))}`) as [string, string];
    writeFileSync(file, `4242\n${holderLines(HOLDER)}`);
    let looks = 0;
    // Pid 7 reads the dead holder; before it goes on, pid 8 takes the lock over, whole.
    const read = (text: string): Holder => {
      if (looks++ === 0) assert.deepEqual(tryLockFile(file, other, { machine }), { taken: true, tookOver: 4242 });
      return holderIn(text);
    };
    assert.deepEqual(tryLockFile(file, mine, { machine, read }), { taken: false, holder: holderOf(8, machine), file, text: other });
    assert.deepEqual(readdirSync(folder), ["a.lock"]);
  });
});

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

  it("reads a lock whose holder is a real zombie as not running", { skip: !existsSync("/proc/self/stat") && "no /proc" }, async () => {
    const root = tempRoot();
    // The shell becomes a sleep that never asks how its child ended, so the child stays a zombie until the sleep ends.
    const parent = spawn("sh", ["-c", "sleep 0.05 & echo $!; exec sleep 10"], { stdio: ["ignore", "pipe", "ignore"] });
    try {
      const pid = Number(String((await once(parent.stdout, "data"))[0]));
      takeLock(root, false, pid);
      assert.equal(readLock(root)?.pid, pid);
      while (!/\) Z /.test(readFileSync(`/proc/${pid}/stat`, "utf8"))) await new Promise((r) => setTimeout(r, 5));
      assert.equal(process.kill(pid, 0), true, "its pid still answers a signal");
      assert.deepEqual(isRunning(root, {}), { running: false, pid });
    } finally {
      parent.kill();
    }
  });

  it("takes a merge lock whose first line is no pid over at once, however young, and a crashed taker's guard with it", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
    writeFileSync(`${file}.takeover`, "");
    const logs: string[] = [];
    assert.equal(await withMergeLock(root, async () => readFileSync(file, "utf8").split("\n")[0], { log: (l) => logs.push(l), pid: 7, pollMs: 1 }), "7");
    assert.deepEqual(logs, [`run-queue: merge lock ${join("tmp", "state", "queues", "merge.lock")} names pid none, which is not alive; taking it over`]);
    assert.deepEqual(readdirSync(dirname(file)), []);
  });

  it("judges a merge lock by its holder: waits while it lives or is on another host, else takes it over", async () => {
    const shown = join("tmp", "state", "queues", "merge.lock");
    for (const { what, machine, held } of cases()) {
      const root = tempRoot();
      const file = mergeLockPath(root);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `4242\nsince 2026-01-01T00:00:00.000Z\n${holderLines(HOLDER)}`);
      const logs: string[] = [];
      const taking = withMergeLock(root, async () => readFileSync(file, "utf8"), { log: (l) => logs.push(l), pid: 7, pollMs: 1, machine });
      if (held) {
        // The date jumps back and forth while the lock is held.
        for (const hours of [-24, 24]) {
          written(file, hours);
          await new Promise((r) => setTimeout(r, 5));
          assert.equal(holderIn(readFileSync(file, "utf8")).pid, 4242, `${what}, ${hours} h`);
        }
        rmSync(file);
      }
      const { host, boot } = machine.now;
      assert.match(await taking, new RegExp(`^7\nsince \\S+Z\npid-start 70\nboot ${boot}\nhost ${host}\n$`), what);
      const elsewhere = `run-queue: merge lock held by pid 4242 on host here, which this machine cannot check; waiting (remove ${shown} if no process there holds it)`;
      const line = host === "there" ? elsewhere : held ? "run-queue: merge lock held by pid 4242; waiting" : `run-queue: merge lock ${shown} names pid 4242, which is not alive; taking it over`;
      assert.deepEqual(logs, [line], what);
      assert.deepEqual(readdirSync(dirname(file)), [], what);
    }
  });

  it("reads a pid it may not signal (EPERM) as running, one with no process as not, and takes no other error for an answer", () => {
    const root = tempRoot();
    writeLock(root, { pid: 4242, started: null, merged: [], stories: [] });
    const machine = fakeMachine();
    assert.deepEqual(isRunning(root, {}, 1, machine), { running: false, pid: 4242 });
    const failing = (code: string) => ({ ...machine, signal: () => assert.fail(Object.assign(new Error(`kill ${code}`), { code })) });
    assert.deepEqual(isRunning(root, {}, 1, failing("EPERM")), { running: true, pid: 4242 }, "another user's live runner is running");
    assert.throws(() => isRunning(root, {}, 1, failing("EINVAL")), /EINVAL/);
  });

  it("names its holder by its start, the boot and the host, through a hand-over, and reads as running while that one lives, whatever the date did since the write", () => {
    for (const { what, machine, held } of cases()) {
      const root = tempRoot();
      const there = fakeMachine({ 4242: { start: 500 }, 41: { start: 410 } });
      const lock = takeLock(root, false, 4242, new Date("2026-01-01T00:00:00Z"), there);
      assert.match(readFileSync(lockPath(root), "utf8"), /^4242\npid-start 500\nboot boot-1\nhost here\nstarted 2026-01-01T00:00:00\.000Z\n$/);
      for (const hours of [-24, 24]) {
        written(lockPath(root), hours);
        const host = machine.now.host === "there" ? { host: "here" } : {};
        assert.deepEqual(isRunning(root, {}, 1, machine), { running: held, pid: 4242, ...host }, `${what}, ${hours} h`);
      }
      assert.deepEqual(isRunning(root, { RUN_QUEUE_RELOADED: "1" }, 4242, machine), { running: false, pid: 4242 }, "a reload's child waits on its launcher");
      lock.handOver(41);
      assert.deepEqual(readLock(root), { ...holderOf(41, there), started: "2026-01-01T00:00:00.000Z", merged: [], stories: [] });
    }
  });

  it("reads an older version's lock, with a pid alone, by that pid", () => {
    const root = tempRoot();
    mkdirSync(dirname(lockPath(root)), { recursive: true });
    writeFileSync(lockPath(root), "4242\nstory s1\n");
    written(lockPath(root), -24);
    assert.deepEqual(isRunning(root, {}, 1, fakeMachine({ 4242: { start: 500 } })), { running: true, pid: 4242 });
    assert.deepEqual(isRunning(root, {}, 1, fakeMachine()), { running: false, pid: 4242 });
  });

  it("reads this process as running from its own lock, on the real machine", () => {
    const root = tempRoot();
    takeLock(root, false);
    assert.deepEqual(isRunning(root, {}), { running: true, pid: process.pid });
  });

  it("lets one of two waiters take a stale merge lock over, and runs both in turn", async () => {
    const root = tempRoot();
    const file = mergeLockPath(root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "-5\nsince 2026-01-01T00:00:00.000Z\n");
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
    writeFileSync(file, `${process.pid}\nsince ${new Date().toISOString()}\n${holderLines(holderOf())}`);
    setTimeout(() => rmSync(file), 40);
    const called = Date.now();
    const waitedMs = await withMergeLock(root, async (ms) => ms, { log: (l) => logs.push(l), pid: 7, pollMs: 1, onWait });
    assert.ok(waitedMs >= 30, `waited ${waitedMs} ms`);
    assert.equal(waits.length, 1, "one call over the wait's many polls");
    assert.ok(waits[0]!.getTime() >= called);
    assert.deepEqual(logs, [`run-queue: merge lock held by pid ${process.pid}; waiting`]);
  });
});
