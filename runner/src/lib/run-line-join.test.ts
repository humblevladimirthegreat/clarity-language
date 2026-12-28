import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { concurrent, heavyHeldMs, heavyWaitMs, sharedHeldMs, stepUsage, testWaitMs } from "./run-line-join.ts";
import type { HeavyRun } from "./token-report-story.ts";
import type { Reading } from "./usage-window-deltas.ts";

/** The ISO time `min` minutes after 10:00 on a fixed day. */
const at = (min: number): string => new Date(Date.UTC(2026, 11, 1, 10, min)).toISOString();
/** `at(min)` in epoch seconds, as a reading's `captured_at`. */
const secs = (min: number): number => Date.parse(at(min)) / 1000;

const statusline = (session: string, min: number): Reading => ({ captured_at: secs(min), source: "statusline", session_id: session, rate_limits: null });

const heavy = (checkout: string, min: number, waitedMs: number): HeavyRun => ({ checkout, command: "verify", asked: at(min), waitedMs, ranMs: 1000, exit: 0, slotsHeld: 1, slots: 2 });

describe("run line join", () => {
  const line = { session: "me", start: at(10), end: at(20) };

  it("stepUsage copies the after windows and measures the points", () => {
    const before: Reading = { captured_at: 0, source: "probe", session_id: null, rate_limits: { five_hour: { used_percentage: 1, resets_at: 5 }, seven_day: { used_percentage: 10, resets_at: 9 } } };
    const after: Reading = { captured_at: 60, source: "probe", session_id: null, rate_limits: { five_hour: { used_percentage: 3.25, resets_at: 6 }, seven_day: { used_percentage: 12.5, resets_at: 9 } } };
    assert.deepEqual(stepUsage(before, after), {
      usage: { five_hour: { used_percentage: 3.25, resets_at: 6 }, seven_day: { used_percentage: 12.5, resets_at: 9 } },
      points_7d: 2.5,
      points_5h: null,
    });
    assert.deepEqual(stepUsage(before, null), { usage: { five_hour: null, seven_day: null }, points_7d: null, points_5h: null });
  });

  it("concurrent counts two overlapping lines, not one that only touches the end", () => {
    const others = [
      { session: "a", start: at(5), end: at(12) },
      { session: "b", start: at(15), end: at(30) },
      { session: "c", start: at(20), end: at(25) },
      { session: "me", start: at(0), end: at(30) },
    ];
    assert.equal(concurrent(line, others, [], new Set()), 2);
  });

  it("concurrent counts a running line, and a session once", () => {
    const others = [
      { session: "a", start: at(18) },
      { session: "a", start: at(11), end: at(13) },
    ];
    assert.equal(concurrent(line, others, [], new Set(), Date.parse(at(40))), 1);
    assert.equal(concurrent(line, [{ session: "late", start: at(25) }], [], new Set(), Date.parse(at(40))), 0);
  });

  it("concurrent counts statusline readings of outside sessions only", () => {
    const readings: Reading[] = [
      statusline("outside", 12),
      statusline("outside", 14),
      statusline("run-unit", 15),
      statusline("me", 16),
      statusline("early", 5),
      { ...statusline("probe", 15), source: "probe" },
    ];
    assert.equal(concurrent(line, [], readings, new Set(["run-unit"])), 1);
    assert.equal(concurrent(line, [{ session: "outside", start: at(11), end: at(12) }], readings, new Set(["run-unit"])), 1);
  });

  it("heavyWaitMs sums the run worktree's and its unit worktrees' waits inside the span", () => {
    const run = "/repo/.claude/worktrees/story";
    const runs = [
      heavy(run, 11, 1000),
      heavy("/repo/tmp/worktrees/story.J1", 12, 2000),
      heavy("/repo", 13, 4000),
      heavy("/repo/tmp/worktrees/other.J1", 14, 8000),
      heavy(run, 25, 16000),
    ];
    assert.equal(heavyWaitMs(line, run, runs), 3000);
    assert.equal(heavyWaitMs(line, "/repo/.claude/worktrees/nothing", runs), 0);
    assert.equal(heavyWaitMs(line, run, []), undefined);
  });

  it("testWaitMs sums the test runs' waits as heavyWaitMs sums the heavy runs', and neither counts the other kind", () => {
    const run = "/repo/.claude/worktrees/story";
    const test = (checkout: string, min: number, waitedMs: number): HeavyRun => ({ ...heavy(checkout, min, waitedMs), kind: "test", command: "scripts/test.mjs a.test.ts" });
    const runs = [
      test(run, 11, 1000),
      test("/repo/tmp/worktrees/story.C2", 12, 2000),
      test("/repo", 13, 4000),
      test(run, 25, 16000),
      heavy(run, 14, 32000),
    ];
    assert.equal(testWaitMs(line, run, runs), 3000);
    assert.equal(heavyWaitMs(line, run, runs), 32000);
    assert.equal(testWaitMs(line, run, []), undefined);
  });

  it("heavyHeldMs sums the heavy runs' time held and sharedHeldMs the shared holds', each counting no other kind", () => {
    const run = "/repo/.claude/worktrees/story";
    const ran = (r: HeavyRun, ranMs: number, kind?: "test" | "shared"): HeavyRun => ({ ...r, ranMs, ...(kind ? { kind } : {}) });
    const runs = [
      ran(heavy(run, 11, 1000), 60_000),
      ran(heavy("/repo/tmp/worktrees/story.J1", 12, 0), 30_000, "shared"),
      ran(heavy(run, 13, 0), 20_000, "shared"),
      ran(heavy(run, 14, 0), 5_000, "test"),
      ran(heavy("/repo", 15, 0), 7_000),
      ran(heavy(run, 25, 0), 9_000, "shared"),
    ];
    assert.equal(heavyHeldMs(line, run, runs), 60_000);
    assert.equal(sharedHeldMs(line, run, runs), 50_000);
    assert.equal(heavyWaitMs(line, run, runs), 1000, "a shared hold's wait is no heavy-lock wait");
    assert.equal(sharedHeldMs(line, run, []), undefined);
  });
});
