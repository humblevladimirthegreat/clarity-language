import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Reading } from "./usage-window-deltas.ts";
import { dayStart, latestUsage, pointsSince } from "./usage-latest.ts";

let root = "";

/** A reading taken at `at` seconds with the 7-day window at `seven` percent and the 5-hour one at `five` (absent when null). */
const reading = (at: number, seven: number | null, five: number | null = null) => ({
  captured_at: at,
  source: "probe",
  session_id: null,
  rate_limits: { ...(seven === null ? {} : { seven_day: { used_percentage: seven, resets_at: 9 } }), ...(five === null ? {} : { five_hour: { used_percentage: five, resets_at: 9 } }) },
});

function write(dir: string, file: string, text: string): void {
  mkdirSync(join(dir, "tmp", "state"), { recursive: true });
  writeFileSync(join(dir, "tmp", "state", file), text);
}

describe("latestUsage", () => {
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "usage-latest-"));
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("is null with no reading on disk", () => {
    assert.equal(latestUsage(root), null);
  });

  it("takes the newest of the snapshot, the history's tail and the run worktrees' snapshots", () => {
    write(root, "rate-limits.json", JSON.stringify(reading(100, 20)));
    write(root, "rate-limits.jsonl", `${JSON.stringify(reading(50, 10))}\n${JSON.stringify(reading(200, 30, 4))}\n{"captured_at":9`);
    assert.deepEqual(latestUsage(root, new Date(0)), { at: new Date(200_000).toISOString(), fiveHour: 4, sevenDay: 30, today: 20 });
    write(join(root, ".claude", "worktrees", "s"), "rate-limits.json", JSON.stringify(reading(300, 40)));
    assert.deepEqual(latestUsage(root, new Date(0)), { at: new Date(300_000).toISOString(), fiveHour: null, sevenDay: 40, today: 30 });
  });

  it("throws on a history line or a snapshot that does not parse", () => {
    write(root, "rate-limits.jsonl", `not json\n${JSON.stringify(reading(100, 20))}\n`);
    assert.throws(() => latestUsage(root), /rate-limits\.jsonl:1: not a JSON line/);
    write(root, "rate-limits.jsonl", `${JSON.stringify(reading(100, 20))}\n`);
    write(root, "rate-limits.json", "{ cut");
    assert.throws(() => latestUsage(root), /rate-limits\.json: not a JSON reading/);
  });

  it("skips a status-line reading with no windows", () => {
    write(root, "rate-limits.json", JSON.stringify({ captured_at: 500, source: "statusline", session_id: "x", rate_limits: null }));
    write(root, "rate-limits.jsonl", `${JSON.stringify(reading(100, 20))}\n`);
    assert.equal(latestUsage(root)?.sevenDay, 20);
  });
});

describe("dayStart", () => {
  it("is the latest 06:00 local time at or before now", () => {
    const at = (h: number, m = 0): Date => new Date(2026, 5, 10, h, m);
    assert.deepEqual(dayStart(at(9, 30)), at(6));
    assert.deepEqual(dayStart(at(6)), at(6));
    assert.deepEqual(dayStart(at(5, 59)), new Date(2026, 5, 9, 6));
  });
});

describe("pointsSince", () => {
  /** A reading at `at` with the 7-day window at `used`, resetting at `resets`. */
  const r = (at: number, used: number, resets = 9): Reading => ({ captured_at: at, source: "probe", session_id: null, rate_limits: { seven_day: { used_percentage: used, resets_at: resets } } });

  it("counts from the last reading at or before the start, else the first after it", () => {
    assert.equal(pointsSince([r(10, 5), r(20, 8), r(30, 12)], 25), 4);
    assert.equal(pointsSince([r(30, 12), r(40, 15)], 25), 3);
  });

  it("adds a reset window's points from zero", () => {
    assert.equal(pointsSince([r(10, 90), r(20, 95), r(30, 2, 99), r(40, 6, 99)], 15), 5 + 6);
  });

  it("is null with no 7-day reading after the start", () => {
    assert.equal(pointsSince([r(10, 5)], 25), null);
    assert.equal(pointsSince([], 25), null);
  });
});
