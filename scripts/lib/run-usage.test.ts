import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { addUsd, loadTracking, startTracking, storyReport, trackingPath, usageLogPath } from "./run-usage.ts";

const T0 = new Date("2026-12-01T10:00:00.000Z");
const T1 = new Date("2026-12-01T12:00:00.000Z");
const RESETS = "2026-12-05T00:00:00.000Z";

function logLines(root: string): Record<string, unknown>[] {
  return readFileSync(usageLogPath(root), "utf8")
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as Record<string, unknown>);
}

describe("run usage tracking", () => {
  let root = "";
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-usage-"));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("starts, adds USD and loads under the root", () => {
    assert.equal(loadTracking(root), null);
    startTracking(root, { used: 40, resets_at: RESETS }, T0);
    addUsd(root, 10);
    addUsd(root, 2.5);
    assert.ok(trackingPath(root).startsWith(root));
    assert.deepEqual(loadTracking(root), { started: T0.toISOString(), start: { used: 40, resets_at: RESETS }, usd: 12.5 });
  });

  it("throws on a tracking file that is not JSON or not a tracking record", () => {
    mkdirSync(dirname(trackingPath(root)), { recursive: true });
    writeFileSync(trackingPath(root), "{ cut off");
    assert.throws(() => loadTracking(root), /not JSON/);
    writeFileSync(trackingPath(root), '{ "usd": "ten" }');
    assert.throws(() => loadTracking(root), /not a usage tracking record/);
  });

  it("reports the run's figures and logs a story line with no points, and keeps tracking at -9.9 Unaccounted Points", () => {
    startTracking(root, { used: 40, resets_at: RESETS }, T0);
    addUsd(root, 300); // 14.1 points: no cells, so the fallback cell's rate
    const { lines } = storyReport(root, { story: "s1", runId: "r1", reading: { used: 44.2, resets_at: RESETS }, busy: 1, now: T1 });
    assert.deepEqual(lines, ["usage after s1: 14.10 pts calculated since 2026-12-01T10:00:00.000Z ($300.00); reading 40 (resets 2026-12-05T00:00:00.000Z) then, 44.2 (resets 2026-12-05T00:00:00.000Z) now; Unaccounted Points -9.90"]);
    assert.deepEqual(logLines(root), [
      {
        at: T1.toISOString(),
        kind: "story",
        story: "s1",
        run_id: "r1",
        usd: 300,
        start: { used: 40, resets_at: RESETS, at: T0.toISOString() },
        now: { used: 44.2, resets_at: RESETS },
        busy: 1,
      },
    ]);
    assert.deepEqual(loadTracking(root), { started: T0.toISOString(), start: { used: 40, resets_at: RESETS }, usd: 300 });
  });

  it("at -10.1 Unaccounted Points writes the reset line and restarts from the current reading", () => {
    startTracking(root, { used: 40, resets_at: RESETS }, T0);
    addUsd(root, 300);
    const reading = { used: 44.0, resets_at: RESETS };
    const { lines } = storyReport(root, { story: "s1", runId: "r1", reading, busy: 1, now: T1 });
    assert.match(lines[1]!, /Unaccounted Points -10\.10 is below -10: the window was reset/);
    const log = logLines(root);
    assert.deepEqual(
      log.map((l) => [l["kind"], l["usd"], l["now"]]),
      [
        ["story", 300, reading],
        ["reset", 300, reading],
      ],
    );
    assert.deepEqual(loadTracking(root), { started: T1.toISOString(), start: reading, usd: 0 });
  });

  it("converts each cell at its rate and keeps only dollars in the file", () => {
    startTracking(root, { used: 40, resets_at: RESETS }, T0);
    addUsd(root, 60, { "fable/process": 60 });
    addUsd(root, 40, { "opus/session": 40 });
    const reading = { used: 50, resets_at: RESETS };
    const { lines } = storyReport(root, { story: "s1", runId: "r1", reading, busy: 1, now: T1 });
    assert.match(lines[0]!, /7\.40 pts calculated .*Unaccounted Points 2\.60/);
    const line = logLines(root)[0]!;
    assert.deepEqual([line["usd"], line["cells"]], [100, { "fable/process": 60, "opus/session": 40 }]);
    assert.ok(!JSON.stringify(line).includes("pts"));
  });

  it("logs the busy slots", () => {
    startTracking(root, { used: 40, resets_at: RESETS }, T0);
    const { lines } = storyReport(root, { story: "s2", runId: "r2", reading: { used: 41, resets_at: null }, busy: 3, now: T1 });
    assert.match(lines[0]!, /\(3 slots busy\)$/);
    assert.equal(logLines(root)[0]!["busy"], 3);
  });

  it("with no tracking, starts it from the reading and logs nothing", () => {
    const reading = { used: 41, resets_at: null };
    const { lines } = storyReport(root, { story: "s1", runId: "r1", reading, busy: 1, now: T1 });
    assert.match(lines[0]!, /no run tracking after s1/);
    assert.deepEqual(loadTracking(root), { started: T1.toISOString(), start: reading, usd: 0 });
  });
});
