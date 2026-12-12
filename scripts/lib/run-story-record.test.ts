import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it, type TestContext } from "node:test";

import {
  cloudLogPath,
  landingLive,
  landingLockPath,
  liveWatchers,
  removeWatcherPid,
  takeLandingLock,
  watcherPid,
  watcherPidPath,
  writeWatcherPid,
} from "./run-story-record.ts";

/** A pid no process holds. */
const DEAD_PID = 3999999;

/**
 * For the length of test `t`, `process.kill` answers a signal to {@link DEAD_PID} as the kernel does for a pid no
 * process holds (`kill ESRCH`), and passes every other call on: a dead pid with no process started to make one.
 */
function deadPid(t: TestContext): number {
  const kill = process.kill.bind(process);
  t.mock.method(process, "kill", (pid: number, signal?: string | number) => {
    if (pid === DEAD_PID) throw Object.assign(new Error("kill ESRCH"), { errno: -3, code: "ESRCH", syscall: "kill" });
    return kill(pid, signal);
  });
  return DEAD_PID;
}

describe("run-story-record", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-story-record-"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("builds its paths under tmp/", () => {
    assert.ok(cloudLogPath(root, "a").endsWith(join("logs", "queue", "a-cloud.log")));
  });

  it("bug H: takes a landing lock once, holds it while its pid lives, takes over a dead one and releases its own", (t) => {
    assert.equal(landingLive(root, "a"), false);
    const first = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
    assert.deepEqual(first.ok && first.tookOver, null);
    assert.equal(landingLive(root, "a"), true);
    assert.deepEqual(takeLandingLock(root, "a", 4242, "2026-12-07T12:01:00Z"), { ok: false, pid: process.pid, since: "2026-12-07T12:00:00Z" });
    assert.ok(first.ok);
    first.release();
    assert.equal(existsSync(landingLockPath(root, "a")), false);
    const dead = deadPid(t);
    writeFileSync(landingLockPath(root, "a"), `${dead}\nsince 2026-12-07T08:00:00Z\n`);
    assert.equal(landingLive(root, "a"), false);
    const taken = takeLandingLock(root, "a", process.pid, "2026-12-07T12:02:00Z");
    assert.ok(taken.ok);
    assert.equal(taken.tookOver, dead);
    writeFileSync(landingLockPath(root, "a"), `${dead}\nsince 2026-12-07T08:00:00Z\n`);
    taken.release();
    assert.equal(existsSync(landingLockPath(root, "a")), true, "a lock no longer its own is left alone");
  });

  it("bug H: counts a landing lock that names no pid yet as held while it is being written", () => {
    mkdirSync(dirname(landingLockPath(root, "a")), { recursive: true });
    writeFileSync(landingLockPath(root, "a"), "");
    assert.equal(landingLive(root, "a"), true);
    assert.equal(takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z").ok, false);
  });

  it("takes over a landing lock whose pid was reused since the lock's last write", { skip: !existsSync("/proc/self/stat") && "no /proc" }, () => {
    const file = landingLockPath(root, "a");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${process.pid}\nsince 2026-12-07T08:00:00Z\n`);
    const hourAgo = new Date(Date.now() - 3_600_000);
    utimesSync(file, hourAgo, hourAgo);
    assert.equal(landingLive(root, "a"), false, "this process started after the lock's last write");
    const taken = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
    assert.ok(taken.ok);
    assert.equal(taken.tookOver, process.pid);
  });

  it("reads a landing lock whose first line is no pid as naming none", () => {
    mkdirSync(dirname(landingLockPath(root, "a")), { recursive: true });
    writeFileSync(landingLockPath(root, "a"), "-5\nsince 2026-12-07T08:00:00Z\n");
    assert.equal(landingLive(root, "a"), true, "a young lock naming no pid counts as being written");
    const taken = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
    assert.deepEqual(taken.ok ? "taken" : taken, { ok: false, pid: 0, since: "2026-12-07T08:00:00Z" });
  });

  it("writes, reads and removes a watcher's pid file, beside the landing lock", () => {
    assert.ok(watcherPidPath(root, "a").endsWith(join("state", "queues", "cloud", "a.watcher")));
    assert.equal(dirname(watcherPidPath(root, "a")), dirname(landingLockPath(root, "a")));
    assert.equal(watcherPid(root, "a"), null);
    removeWatcherPid(root, "a");
    writeWatcherPid(root, "a", 4242);
    assert.equal(readFileSync(watcherPidPath(root, "a"), "utf8"), "4242\n");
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

  it("lists as live watchers only the pid files whose pid is alive", (t) => {
    assert.deepEqual(liveWatchers(root), [], "no folder yet");
    writeWatcherPid(root, "live", process.pid);
    writeWatcherPid(root, "dead", deadPid(t));
    writeWatcherPid(root, "also-live", process.pid);
    const lock = takeLandingLock(root, "landing", process.pid, "2026-12-07T12:00:00Z");
    assert.ok(lock.ok);
    assert.deepEqual(liveWatchers(root), [
      { id: "also-live", pid: process.pid },
      { id: "live", pid: process.pid },
    ]);
    assert.equal(watcherPid(root, "dead") !== null, true, "a dead watcher's file is left where it is");
    removeWatcherPid(root, "live", process.pid);
    assert.deepEqual(
      liveWatchers(root).map((w) => w.id),
      ["also-live"],
    );
  });

  it("counts a watcher whose pid was reused since its pid file's last write as dead", { skip: !existsSync("/proc/self/stat") && "no /proc" }, () => {
    writeWatcherPid(root, "a", process.pid);
    const hourAgo = new Date(Date.now() - 3_600_000);
    utimesSync(watcherPidPath(root, "a"), hourAgo, hourAgo);
    assert.deepEqual(liveWatchers(root), [], "this process started after the file's last write");
    assert.equal(watcherPid(root, "a"), process.pid);
  });

});
