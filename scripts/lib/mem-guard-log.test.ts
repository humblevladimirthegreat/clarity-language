import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { guardStops, guardSummaryLine, readGuardRecords, recentGuardStops, stopsText } from "./mem-guard-log.ts";
import type { GuardRecord } from "./mem-guard.mjs";

const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };
const record = (at: string, more: Partial<GuardRecord> = {}): GuardRecord => ({ at, event: "ended", checkout: "/repo", command: "npm run verify", procs: 90, heldMb: 10240, availableMb: 9000, limits, ...more });
const stop = (at: string, reason: NonNullable<GuardRecord["reason"]>) => record(at, { event: "stopped", reason, why: "words", stopped: 40, commands: [] });
const RECORDS = [
  stop("2026-12-18T10:00:00.000Z", "memory"),
  record("2026-12-19T12:00:00.000Z", { heldMb: 18022, command: "npm run build" }),
  stop("2026-12-19T13:00:00.000Z", "floor"),
  stop("2026-12-19T14:00:00.000Z", "floor"),
];

describe("the memory guard's log", () => {
  it("reads its records, none with no log, and throws on a line that is not a record", () => {
    const dir = mkdtempSync(join(tmpdir(), "guard-log-"));
    try {
      const file = join(dir, "mem-guard.jsonl");
      assert.deepEqual(readGuardRecords(file), []);
      assert.deepEqual(readGuardRecords(null), []);
      writeFileSync(file, RECORDS.map((r) => JSON.stringify(r)).join("\n") + "\n");
      assert.deepEqual(readGuardRecords(file), RECORDS);
      writeFileSync(file, '{"at":"2026-12-19T12:00:00.000Z","event":"later"}\n');
      assert.throws(() => readGuardRecords(file), /mem-guard\.jsonl:1: not a memory guard record/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("counts the stops from a time on by reason, the floor first, with the last one's time", () => {
    assert.deepEqual(guardStops(RECORDS, null), { stops: 3, reasons: "floor 2, memory 1", last: "2026-12-19T14:00:00.000Z" });
    assert.deepEqual(recentGuardStops(RECORDS, new Date("2026-12-19T15:00:00.000Z")), { stops: 2, reasons: "floor 2", last: "2026-12-19T14:00:00.000Z" });
    assert.equal(recentGuardStops(RECORDS, new Date("2026-12-21T00:00:00.000Z")), null);
    assert.equal(stopsText({ stops: 1, reasons: "floor 1" }), "1 stop (floor 1)");
  });

  it("gives the summary's line: the stops, and the jobs logged at their end with the most memory one held", () => {
    assert.equal(guardSummaryLine(RECORDS, null), "Memory guard: 3 stops (floor 2, memory 1); 1 job logged at its end, the most held 17.6 GB (npm run build).");
    assert.equal(guardSummaryLine(RECORDS, Date.parse("2026-12-19T12:30:00.000Z")), "Memory guard: 2 stops (floor 2); no job logged at its end.");
    assert.equal(guardSummaryLine([], null), "Memory guard: no stops; no job logged at its end.");
  });
});
