import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { effectiveStop } from "../runner-ui/cloud-view.ts";
import type { Story } from "./backlog.ts";
import {
  type CloudRecord,
  type CloudView,
  cloudHeldBy,
  cloudLines,
  cloudLogPath,
  cloudRecordPath,
  cloudRecords,
  cloudViews,
  inCloud,
  isHeld,
  landingLive,
  landingLockPath,
  liveWatchers,
  readCloudRecord,
  readCloudRecordChecked,
  removeCloudRecord,
  removeWatcherPid,
  takeLandingLock,
  watcherPid,
  watcherPidPath,
  writeCloudRecord,
  writeWatcherPid,
} from "./run-story-record.ts";

const record = (watcher: number | null = null): CloudRecord => ({ session: "s1", url: "https://example.test/s1", fired: "2026-12-07T10:00:00Z", watcher });

const heldRecord = (by: string[] = ["x"]): CloudRecord => ({
  session: null,
  url: null,
  fired: null,
  watcher: null,
  held: { by, why: "epic e.md under way", since: "2026-12-07T09:00:00Z", ceiling: 3 },
});

const story = (id: string): Story => ({ status: "todo", epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, id, body: "" });

/** A pid no process holds: a child that has already exited. */
const deadPid = (): number => spawnSync("true").pid!;

describe("run-story-record", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-story-record-"));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  /** Writes `data` as story `id`'s record by hand, past the schema `writeCloudRecord` holds it to. */
  const writeRaw = (id: string, data: unknown): void => {
    mkdirSync(dirname(cloudRecordPath(root, id)), { recursive: true });
    writeFileSync(cloudRecordPath(root, id), JSON.stringify(data));
  };

  it("builds its paths under tmp/", () => {
    assert.ok(cloudRecordPath(root, "a").endsWith(join("state", "queues", "cloud", "a.json")));
    assert.ok(cloudLogPath(root, "a").endsWith(join("logs", "queue", "a-cloud.log")));
  });

  it("writes, reads, lists and removes a record", () => {
    assert.equal(readCloudRecord(root, "b"), null);
    assert.deepEqual(cloudRecords(root), []);
    writeCloudRecord(root, "b", record());
    writeCloudRecord(root, "a", { ...record(7), stop: "verify failed" });
    assert.deepEqual(readCloudRecord(root, "b"), record());
    assert.deepEqual(
      cloudRecords(root).map((r) => r.id),
      ["a", "b"],
    );
    removeCloudRecord(root, "b");
    assert.equal(existsSync(cloudRecordPath(root, "b")), false);
    removeCloudRecord(root, "b");
    assert.deepEqual(
      cloudRecords(root).map((r) => r.id),
      ["a"],
    );
  });

  it("skips a file that does not parse", () => {
    writeCloudRecord(root, "good", record());
    const bad = cloudRecordPath(root, "bad");
    mkdirSync(dirname(bad), { recursive: true });
    writeFileSync(bad, "{ not json");
    writeFileSync(cloudRecordPath(root, "odd"), JSON.stringify({ session: 1 }));
    assert.equal(readCloudRecord(root, "bad"), null);
    assert.deepEqual(
      cloudRecords(root).map((r) => r.id),
      ["good"],
    );
  });

  it("says why a record is not usable, naming its file and zod's issue paths", () => {
    assert.deepEqual(readCloudRecordChecked(root, "none"), { ok: true, record: null });
    const file = cloudRecordPath(root, "odd");
    writeRaw("odd", { ...record(), seen: { tip: "abc", status: 3, phase: null, stop: null, at: "t" } });
    const read = readCloudRecordChecked(root, "odd");
    assert.equal(read.ok, false);
    if (read.ok) return;
    assert.ok(read.why.startsWith(`${file} is not usable: `), read.why);
    assert.match(read.why, /seen\.status: /);
    assert.equal(readCloudRecord(root, "odd"), null, "a record whose `seen` is malformed is skipped");
    writeFileSync(file, "{ not json");
    const bad = readCloudRecordChecked(root, "odd");
    assert.ok(!bad.ok && bad.why.startsWith(`${file} is not usable: `));
  });

  it("refuses to write a record a read would refuse, and drops a key the schema does not know", () => {
    assert.throws(() => writeCloudRecord(root, "a", { ...record(), watcher: "42" as unknown as number }), /refused to write .*a\.json is not usable: watcher: /);
    assert.equal(existsSync(cloudRecordPath(root, "a")), false);
    const view: CloudView = { ...record(), id: "a", watching: true };
    writeCloudRecord(root, "a", view);
    assert.deepEqual(readCloudRecord(root, "a"), record());
  });

  it("names a story with a record `in cloud`", () => {
    writeCloudRecord(root, "a", record());
    const held = inCloud(root);
    assert.equal(held(story("a")), "in cloud");
    assert.equal(held(story("b")), null);
  });

  it("reads a held record, names it `in cloud` and maps it to the stories it waits for", () => {
    writeCloudRecord(root, "h", heldRecord(["x", "y"]));
    writeCloudRecord(root, "f", record());
    assert.deepEqual(readCloudRecord(root, "h"), heldRecord(["x", "y"]));
    assert.equal(inCloud(root)(story("h")), "in cloud");
    assert.equal(isHeld(heldRecord()), true);
    assert.equal(isHeld({ ...heldRecord(), stop: "fire failed" }), false);
    assert.equal(isHeld(record()), false);
    assert.deepEqual([...cloudHeldBy(root)], [["h", ["x", "y"]]]);
  });

  it("skips a record whose `held` is malformed", () => {
    writeRaw("odd", { ...heldRecord(), held: { by: "x", why: "w", since: "s", ceiling: null } });
    assert.equal(readCloudRecord(root, "odd"), null);
  });

  it("shows a record whose watcher is dead or missing as not watched", () => {
    writeCloudRecord(root, "dead", record(deadPid()));
    writeCloudRecord(root, "live", record(process.pid));
    writeCloudRecord(root, "none", record(null));
    assert.deepEqual(
      cloudViews(root).map((v) => [v.id, v.watching]),
      [
        ["dead", false],
        ["live", true],
        ["none", false],
      ],
    );
    assert.match(cloudLines(cloudViews(root))[0]!, /, watcher not watched, /);
  });

  it("prints one line per view, with and without what the watcher saw and a stop", () => {
    assert.deepEqual(cloudLines([]), ["cloud: none"]);
    const base: CloudView = { ...record(42), id: "a", watching: true };
    const seen = { tip: "abc", status: "running", phase: "2", stop: null, at: "2026-12-07T11:00:00Z" };
    assert.deepEqual(cloudLines([base, { ...base, id: "b", watching: false, seen, stop: "rebase stopped" }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch not seen",
      "cloud: b https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher not watched, branch stopped at P2, stop: rebase stopped",
    ]);
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, status: "finishing", stop: "park", step: "retro" }, stop: "parked on run/a: park" }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch parked at retro, stop: parked on run/a: park",
    ]);
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, status: "finishing", step: "optimize" } }, { ...base, seen: { ...seen, status: "todo", phase: null } }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch optimizing",
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch planning",
    ]);
  });

  it("bug M: shows no stop for a record fired again after a stop whose branch still carries the old one", () => {
    // `--again` dropped the old `stop`; the watcher then read the branch, whose state file still holds the stop the
    // last session recorded, from before this `fired`.
    const again: CloudView = { ...record(42), fired: "2026-12-07T12:00:00Z", id: "a", watching: true };
    const seen = { tip: "abc", status: "running", phase: "2", stop: "verify failed", at: "2026-12-07T12:05:00Z" };
    assert.deepEqual(cloudLines([{ ...again, seen }]), ["cloud: a https://example.test/s1, fired 2026-12-07T12:00:00Z, watcher 42, branch P2"]);
    assert.equal(effectiveStop({ ...again, seen, stop: "stopped on run/a: verify failed" }), "stopped on run/a: verify failed");
  });

  it("bug I: reads a record's landing step, and skips one whose step is unknown", () => {
    writeCloudRecord(root, "a", { ...record(), landing: "pushed" });
    assert.equal(readCloudRecord(root, "a")?.landing, "pushed");
    writeRaw("odd", { ...record(), landing: "landed" });
    assert.equal(readCloudRecord(root, "odd"), null);
  });

  it("bug H: takes a landing lock once, holds it while its pid lives, takes over a dead one and releases its own", () => {
    assert.equal(landingLive(root, "a"), false);
    const first = takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z");
    assert.deepEqual(first.ok && first.tookOver, null);
    assert.equal(landingLive(root, "a"), true);
    assert.deepEqual(takeLandingLock(root, "a", 4242, "2026-12-07T12:01:00Z"), { ok: false, pid: process.pid, since: "2026-12-07T12:00:00Z" });
    assert.ok(first.ok);
    first.release();
    assert.equal(existsSync(landingLockPath(root, "a")), false);
    assert.equal(cloudRecords(root).length, 0, "the lock is no cloud record");
    const dead = deadPid();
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
    assert.equal(cloudRecords(root).length, 0, "a pid file is no cloud record");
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
    writeWatcherPid(root, "dead", deadPid());
    writeWatcherPid(root, "also-live", process.pid);
    writeCloudRecord(root, "record", record(process.pid));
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

  it("prints a held record with what it waits for and no URL, with and without a stop", () => {
    const held: CloudView = { ...heldRecord(["x", "y"]), watcher: 42, id: "h", watching: true };
    assert.deepEqual(cloudLines([held, { ...held, watching: false, stop: "fire failed: 500" }]), [
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00Z, watcher 42",
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00Z, watcher not watched, stop: fire failed: 500",
    ]);
  });
});
