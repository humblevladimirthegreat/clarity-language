import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  landingLive,
  landingLockPath,
  liveWatchers,
  removeWatcherPid,
  replacedBy,
  takeLandingLock,
  watcherPid,
  watcherPidPath,
  writeWatcherPid,
} from "./run-story-record.ts";
import { fakeMachine } from "./live-process-fake.ts";

const DEAD_PID = 2 ** 30; // above the kernel's largest pid (/proc/sys/kernel/pid_max), so no process has it

describe("run-story-record", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-story-record-"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("bug H: takes a landing lock once, holds it while its pid lives, takes over a dead one and releases its own", () => {
    assert.equal(landingLive(root, "a"), false);
    const first = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
    assert.deepEqual(first.ok && first.tookOver, null);
    assert.equal(landingLive(root, "a"), true);
    assert.deepEqual(takeLandingLock(root, "a", 4242, "2026-12-07T12:01:00Z"), { ok: false, pid: process.pid, since: "2026-12-07T12:00:00Z" });
    assert.ok(first.ok);
    first.release();
    assert.equal(existsSync(landingLockPath(root, "a")), false);
    const dead = DEAD_PID;
    writeFileSync(landingLockPath(root, "a"), `${dead}\nsince 2026-12-07T08:00:00Z\n`);
    assert.equal(landingLive(root, "a"), false);
    const taken = takeLandingLock(root, "a", process.pid, "2026-12-07T12:02:00Z");
    assert.ok(taken.ok);
    assert.equal(taken.tookOver, dead);
    writeFileSync(landingLockPath(root, "a"), `${dead}\nsince 2026-12-07T08:00:00Z\n`);
    taken.release();
    assert.equal(existsSync(landingLockPath(root, "a")), true, "a lock no longer its own is left alone");
  });

  /** What can have become of pid 4242, which started at tick 500 on `here`, once pid 7 looks. */
  const looks = () => [
    { what: "alive", machine: fakeMachine({ 7: { start: 70 }, 4242: { start: 500 } }), live: true },
    { what: "gone", machine: fakeMachine({ 7: { start: 70 } }), live: false },
    { what: "a zombie", machine: fakeMachine({ 7: { start: 70 }, 4242: { start: 500, state: "Z" } }), live: false },
    { what: "a reused pid", machine: fakeMachine({ 7: { start: 70 }, 4242: { start: 900 } }), live: false },
    { what: "from before a restart", machine: fakeMachine({ 7: { start: 70 }, 4242: { start: 500 } }, { boot: "boot-2" }), live: false },
  ];
  const there = fakeMachine({ 4242: { start: 500 } });
  /** Sets `file`'s last write a day back or on, as a date that jumped since the write makes it look. */
  const redate = (file: string, days: number): void => utimesSync(file, Date.now() / 1000 + days * 86_400, Date.now() / 1000 + days * 86_400);

  it("holds a landing lock while its holder lives, whatever the date does, and takes over one whose holder does not", () => {
    const file = landingLockPath(root, "a");
    for (const { what, machine, live } of looks()) {
      assert.ok(takeLandingLock(root, "a", 4242, "2026-12-07T08:00:00Z", there).ok);
      assert.equal(readFileSync(file, "utf8"), "4242\nsince 2026-12-07T08:00:00Z\npid-start 500\nboot boot-1\n");
      for (const days of [-1, 1]) {
        redate(file, days);
        assert.equal(landingLive(root, "a", machine), live, `${what}, ${days} d`);
      }
      const taken = takeLandingLock(root, "a", 7, "2026-12-07T12:00:00Z", machine);
      if (taken.ok) {
        assert.equal(taken.tookOver, 4242, what);
        assert.equal(readFileSync(file, "utf8"), `7\nsince 2026-12-07T12:00:00Z\npid-start 70\nboot ${machine.now.boot}\n`, what);
        taken.release();
      } else assert.deepEqual([taken, live], [{ ok: false, pid: 4242, since: "2026-12-07T08:00:00Z" }, true], what);
      assert.deepEqual(readdirSync(dirname(file)), live ? ["a.landing"] : [], what);
      rmSync(file, { force: true });
    }
  });

  it("holds a landing lock that names another host", () => {
    mkdirSync(dirname(landingLockPath(root, "a")), { recursive: true });
    writeFileSync(landingLockPath(root, "a"), "4242\nsince 2026-12-07T08:00:00Z\nhost there\n");
    assert.equal(landingLive(root, "a", fakeMachine()), true);
    assert.deepEqual(takeLandingLock(root, "a", 7, "2026-12-07T12:00:00Z", fakeMachine()), { ok: false, pid: 4242, since: "2026-12-07T08:00:00Z" });
  });

  it("lists a watcher while the process its pid file names lives, whatever the date does; an older file's by its pid alone, and none from another host", () => {
    const file = watcherPidPath(root, "w");
    for (const { what, machine, live } of looks()) {
      writeWatcherPid(root, "w", 4242, there);
      assert.equal(readFileSync(file, "utf8"), "4242\npid-start 500\nboot boot-1\n");
      for (const days of [-1, 1]) {
        redate(file, days);
        assert.deepEqual(liveWatchers(root, machine), live ? [{ id: "w", pid: 4242 }] : [], `${what}, ${days} d`);
      }
    }
    writeFileSync(file, "4242\n");
    redate(file, -1);
    assert.deepEqual(liveWatchers(root, there), [{ id: "w", pid: 4242 }]);
    writeFileSync(file, "4242\nhost elsewhere\n");
    assert.deepEqual(liveWatchers(root, there), []);
    assert.equal(watcherPid(root, "w"), 4242);
  });

  it("a watcher is replaced only by another live watcher its pid file names", { skip: !existsSync("/proc/self/stat") && "no /proc" }, () => {
    assert.equal(replacedBy(root, "w", 4242), null, "no pid file");
    writeWatcherPid(root, "w", process.pid);
    assert.equal(replacedBy(root, "w", process.pid), null, "the file names this watcher");
    assert.equal(replacedBy(root, "w", 4242), process.pid, "the file names another, live");
    writeWatcherPid(root, "w", DEAD_PID);
    assert.equal(replacedBy(root, "w", 4242), null, "the one it names is dead");
  });

  it("bug H: takes over a landing lock that names no pid at once, however young", () => {
    mkdirSync(dirname(landingLockPath(root, "a")), { recursive: true });
    for (const text of ["-5\nsince 2026-12-07T08:00:00Z\n", ""]) {
      writeFileSync(landingLockPath(root, "a"), text);
      assert.equal(landingLive(root, "a"), false);
      const taken = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
      assert.ok(taken.ok);
      assert.equal(taken.tookOver, 0);
      taken.release();
    }
  });

  it("writes, reads and removes a watcher's pid file, beside the landing lock", () => {
    assert.ok(watcherPidPath(root, "a").endsWith(join("state", "queues", "cloud", "a.watcher")));
    assert.equal(dirname(watcherPidPath(root, "a")), dirname(landingLockPath(root, "a")));
    assert.equal(watcherPid(root, "a"), null);
    removeWatcherPid(root, "a");
    writeWatcherPid(root, "a", 4242, there);
    assert.equal(watcherPid(root, "a"), 4242);
    writeWatcherPid(root, "a", process.pid);
    assert.equal(watcherPid(root, "a"), process.pid, "a second write replaces the pid");
    removeWatcherPid(root, "a", 4242);
    assert.equal(watcherPid(root, "a"), process.pid, "a pid file that names another watcher is left alone");
    removeWatcherPid(root, "a", process.pid);
    assert.equal(existsSync(watcherPidPath(root, "a")), false);
    writeWatcherPid(root, "a", 4242);
    removeWatcherPid(root, "a");
    assert.equal(existsSync(watcherPidPath(root, "a")), false, "with no pid named, the file goes whatever it holds");
    assert.deepEqual(readdirSync(dirname(watcherPidPath(root, "a"))), [], "no temp file is left behind");
  });

  it("refuses to write a pid file with no pid, and reads one whose first line is no pid as naming none", () => {
    for (const bad of [0, -3, 1.5, Number.NaN]) assert.throws(() => writeWatcherPid(root, "a", bad), /a\.watcher: .* is no pid/);
    assert.equal(existsSync(watcherPidPath(root, "a")), false);
    mkdirSync(dirname(watcherPidPath(root, "a")), { recursive: true });
    for (const text of ["", "watcher\n", "-5\n", "12 34\n", "0\n"]) {
      writeFileSync(watcherPidPath(root, "a"), text);
      assert.equal(watcherPid(root, "a"), null, JSON.stringify(text));
    }
    assert.deepEqual(liveWatchers(root), []);
  });

  it("lists as live watchers only the pid files whose pid is alive", () => {
    assert.deepEqual(liveWatchers(root), [], "no folder yet");
    writeWatcherPid(root, "live", process.pid);
    writeWatcherPid(root, "dead", DEAD_PID);
    writeWatcherPid(root, "also-live", process.pid);
    const lock = takeLandingLock(root, "landing", process.pid, "2026-12-07T12:00:00Z");
    assert.ok(lock.ok);
    assert.deepEqual(liveWatchers(root), [
      { id: "also-live", pid: process.pid },
      { id: "live", pid: process.pid },
    ]);
    removeWatcherPid(root, "live", process.pid);
    assert.deepEqual(
      liveWatchers(root).map((w) => w.id),
      ["also-live"],
    );
  });

});
