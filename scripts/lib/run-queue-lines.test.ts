// Tests annotateStep on temp checkouts: which lines get the step's fields, their concurrency and a window reset.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { annotateStep } from "./run-queue-lines.ts";
import type { Reading } from "./run-queue-procs.ts";

/** The ISO time `min` minutes after 10:00 on a fixed day. */
const at = (min: number): string => new Date(Date.UTC(2026, 11, 1, 10, min)).toISOString();

/** Writes `lines` as checkout `dir`'s session records. */
function writeRuns(dir: string, lines: object[]): void {
  mkdirSync(join(dir, "tmp", "state"), { recursive: true });
  writeFileSync(join(dir, "tmp", "state", "full-runs.jsonl"), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
}

const readRuns = (dir: string): Record<string, unknown>[] =>
  readFileSync(join(dir, "tmp", "state", "full-runs.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Record<string, unknown>);

const reading = (used: number, resetsAt: number, five: number): Reading => ({
  used,
  resetsAt,
  windows: { five_hour: { used_percentage: five, resets_at: 500 }, seven_day: { used_percentage: used, resets_at: resetsAt } },
});

describe("annotateStep", () => {
  let root: string;
  let cwd: string;
  let other: string;
  let main: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "run-queue-lines-"));
    cwd = join(root, "run");
    other = join(root, "other");
    main = join(root, "main");
    writeRuns(cwd, [
      { proposal: "s.md", session: "early", start: at(0), end: at(5), cost_usd: 1 },
      { proposal: "s.md", session: "plan", start: at(10), end: at(20), cost_usd: 2 },
      { proposal: "t.md", session: "theirs", start: at(30), end: at(40) },
      { proposal: "s.md", session: "check", start: at(21), end: at(29), role: "plan-checker" },
    ]);
    writeRuns(other, [{ proposal: "u.md", session: "beside", start: at(15), end: at(25) }]);
    writeRuns(main, []);
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const step = (before: Reading | null, after: Reading | null, budget?: number): number =>
    annotateStep({ cwd, id: "s", step: "planning", since: new Date(at(8)), before, after, runId: `s@${at(0)}`, budget, otherCwds: [other], mainRoot: main, now: new Date(at(50)) });

  it("writes the step's fields onto the story's lines in the step alone", () => {
    assert.equal(step(reading(10, 1000, 3), reading(12.5, 1000, 7), 4.5), 2);
    const [early, plan, theirs, check] = readRuns(cwd);
    assert.equal(early!.step, undefined);
    assert.equal(theirs!.step, undefined);
    for (const line of [plan!, check!]) {
      assert.equal(line.step, "planning");
      assert.equal(line.run_id, `s@${at(0)}`);
      assert.equal("points_7d" in line, false);
      assert.equal(line.points_5h, 4);
      assert.deepEqual(line.usage_start, { five_hour: { used_percentage: 3, resets_at: 500 }, seven_day: { used_percentage: 10, resets_at: 1000 } });
      assert.deepEqual(line.usage, { five_hour: { used_percentage: 7, resets_at: 500 }, seven_day: { used_percentage: 12.5, resets_at: 1000 } });
      assert.equal(line.concurrent, 1);
      assert.equal(line.exclusive, false);
      assert.equal(line.forecast_calculated_points, 4.5);
      assert.equal("budget_points" in line, false);
    }
    assert.equal(plan!.cost_usd, 2);
    assert.equal(check!.role, "plan-checker");
  });

  it("writes a null start reading's windows as nulls", () => {
    step(null, reading(12, 1000, 4));
    const plan = readRuns(cwd)[1]!;
    assert.deepEqual(plan.usage_start, { five_hour: null, seven_day: null });
    assert.equal(plan.points_5h, null);
  });

  it("gives no points across a window reset, and reads a reading without windows as its 7-day fields", () => {
    step({ used: 80, resetsAt: 1000 }, { used: 2, resetsAt: 2000 });
    const plan = readRuns(cwd)[1]!;
    assert.equal(plan.points_5h, null);
    assert.deepEqual(plan.usage_start, { five_hour: null, seven_day: { used_percentage: 80, resets_at: 1000 } });
    assert.deepEqual(plan.usage, { five_hour: null, seven_day: { used_percentage: 2, resets_at: 2000 } });
    assert.equal(plan.forecast_calculated_points, undefined);
  });
});
