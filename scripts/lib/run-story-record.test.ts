import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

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
  readCloudRecord,
  removeCloudRecord,
  takeLandingLock,
  writeCloudRecord,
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
    writeCloudRecord(root, "odd", { ...heldRecord(), held: { by: "x", why: "w", since: "s", ceiling: null } as unknown as CloudRecord["held"] });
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
      "cloud: b https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher not watched, branch running phase 2, stop: rebase stopped",
    ]);
    assert.deepEqual(cloudLines([{ ...base, seen: { ...seen, status: "stopped", phase: null, stop: "park" } }]), [
      "cloud: a https://example.test/s1, fired 2026-12-07T10:00:00Z, watcher 42, branch stopped phase -, stop: park",
    ]);
  });

  it("reads a record's landing step, and skips one whose step is unknown", () => {
    writeCloudRecord(root, "a", { ...record(), landing: "pushed" });
    assert.equal(readCloudRecord(root, "a")?.landing, "pushed");
    writeCloudRecord(root, "odd", { ...record(), landing: "landed" as unknown as CloudRecord["landing"] });
    assert.equal(readCloudRecord(root, "odd"), null);
  });

  it("takes a landing lock once, holds it while its pid lives, takes over a dead one and releases its own", () => {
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

  it("counts a landing lock that names no pid yet as held while it is being written", () => {
    mkdirSync(dirname(landingLockPath(root, "a")), { recursive: true });
    writeFileSync(landingLockPath(root, "a"), "");
    assert.equal(landingLive(root, "a"), true);
    assert.equal(takeLandingLock(root, "a", process.pid, "2026-12-07T12:00:00Z").ok, false);
  });

  it("prints a held record with what it waits for and no URL, with and without a stop", () => {
    const held: CloudView = { ...heldRecord(["x", "y"]), watcher: 42, id: "h", watching: true };
    assert.deepEqual(cloudLines([held, { ...held, watching: false, stop: "fire failed: 500" }]), [
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00Z, watcher 42",
      "cloud: h held for x, y (epic e.md under way) since 2026-12-07T09:00:00Z, watcher not watched, stop: fire failed: 500",
    ]);
  });
});
