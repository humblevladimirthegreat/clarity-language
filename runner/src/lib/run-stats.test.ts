import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculatedPoints } from "./calculated-points.ts";
import type { RunLine } from "./full-runs-line.ts";
import { linePoints, ownerFigures, runStats, selectLines, tickToTick, unitFigures } from "./run-stats.ts";
import type { Reading } from "./usage-window-deltas.ts";

describe("run stats", () => {
  const T = Date.parse("2026-12-01T00:00:00Z") / 1000;
  const at = (s: number) => new Date((T + s) * 1000).toISOString();
  const R = T + 500_000;
  const line = (from: number, to: number, fields: Partial<RunLine>): RunLine => ({
    proposal: "alpha.md",
    session: `s${from}-${fields.role ?? "p"}`,
    start: at(from),
    end: at(to),
    ...fields,
  });
  const A = { run_id: "alpha@x", story: "alpha", exclusive: true };
  const B = { run_id: "beta@y", story: "beta", proposal: "beta.md" };
  const lines: RunLine[] = [
    line(0, 1000, { ...A, role: "planner", step: "planning", cost_usd: 2, points_7d: 1, outcome: "done", lines: { docs: { added: 10, removed: 0, moved: 0 } } }),
    // A schema 1 phase spelling with no role: `lineRole` makes it a phase.
    line(1000, 3000, {
      ...A,
      phase: "1",
      step: "phase P1",
      cost_usd: 10,
      points_7d: 3,
      budget_points: 4,
      outcome: "done",
      lines: { code: { added: 100, removed: 5, moved: 20 }, tests: { added: 50, removed: 0, moved: 0 } },
    }),
    line(3000, 5000, { ...A, role: "phase", phase: "P2", step: "phase P2", cost_usd: 6, points_7d: 2, budget_points: 1.5, outcome: "partial" }),
    // No cost_usd: $0, counted as unpriced; no points_7d.
    line(5000, 5500, { ...A, role: "retro", step: "retro" }),
    line(5500, 6000, { run_id: "alpha@x", exclusive: true, proposal: "opt-alpha.md", role:"optimization-applier", step: "optimize", cost_usd: 1, points_7d: 0.5 }),
    // A phase sharing its step (and so its points) with a plan-checker; the phase did not run alone.
    line(7000, 8000, { ...B, role: "phase", phase: "P1", step: "phase P1", cost_usd: 4, points_7d: 2, exclusive: false }),
    line(7000, 7500, { ...B, role: "plan-checker", step: "phase P1", cost_usd: 1, points_7d: 2, exclusive: true }),
  ];
  const w = (used_percentage: number, resets_at: number | null = R) => ({ used_percentage, resets_at }) as { used_percentage: number; resets_at: number };
  const reading = (s: number, rate_limits: Reading["rate_limits"]): Reading => ({ captured_at: T + s, source: "probe", session_id: null, rate_limits });
  const readings: Reading[] = [
    reading(-100, { five_hour: w(5, T + 9000), seven_day: w(10) }),
    reading(500, { seven_day: w(10.5) }), // no five_hour
    reading(1000, { seven_day: w(11) }), // tick
    reading(2000, { seven_day: w(12, null) }), // resets_at null: skipped
    reading(3000, { seven_day: w(12.4) }),
    reading(4000, { seven_day: w(13) }), // tick
    reading(6000, null),
    reading(7000, { seven_day: w(14.2) }), // tick
    reading(9000, { seven_day: w(16) }), // a tick past the span
  ];
  const close = (actual: number | null, expected: number) => {
    assert.ok(actual !== null && Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);
  };

  it("sums dollars and points once per run and step, and averages dollars per phase over phases only and all in", () => {
    const s = runStats(lines, readings);
    const { lines: n, runs, dollars, unpriced, points, stepsWithPoints, stepsWithoutPoints, phases, phaseDollars, dollarsPerPhaseAllIn } = s;
    assert.deepEqual(
      { n, runs, dollars, unpriced, points, stepsWithPoints, stepsWithoutPoints, phases, phaseDollars, dollarsPerPhaseAllIn },
      { n: 7, runs: 2, dollars: 24, unpriced: 1, points: 8.5, stepsWithPoints: 5, stepsWithoutPoints: 1, phases: 3, phaseDollars: 20, dollarsPerPhaseAllIn: 8 },
    );
    close(s.dollarsPerPoint, 24 / 8.5);
    close(s.dollarsPerPhase, 20 / 3);
    close(s.overheadShare, 4 / 24);
  });

  it("gives dollars per point tick to tick, pro-rating lines to the ticks' span", () => {
    const s = runStats(lines, readings);
    assert.deepEqual(s.tickToTick && { ...s.tickToTick, dollarsPerPoint: null }, { from: T + 1000, to: T + 7000, points: 3.2, dollars: 17, dollarsPerPoint: null });
    close(s.tickToTick!.dollarsPerPoint, 17 / 3.2);
    // One tick only: none.
    assert.equal(tickToTick(lines.slice(0, 1), readings), null);
    assert.equal(tickToTick(lines, []), null);
  });

  it("shows session builds apart and leaves them out of every other figure, dollars per point above all", () => {
    // A session-build line inside the ticks' span, with points of its own: none of it may reach a figure but its block.
    // `interactive` is the role of a line written before the rename, read as a session build's too.
    const build = (story: string, cost_usd?: number, role = "session-build"): RunLine =>
      line(2000, 6000, { role, story, proposal: `${story}.md`, run_id: `${story}@c`, step: "phase 1", points_7d: 5, ...(cost_usd === undefined ? {} : { cost_usd }) });
    const mixed = [...lines, build("gamma", 30), build("gamma", 2), build("delta", undefined, "interactive")];
    const s = runStats(mixed, readings);
    const { sessionBuilds, ...rest } = s;
    const { sessionBuilds: none, ...plain } = runStats(lines, readings);
    assert.deepEqual(rest, plain);
    assert.deepEqual(sessionBuilds, { lines: 3, dollars: 32, unpriced: 1, stories: ["delta", "gamma"] });
    assert.deepEqual(none, { lines: 0, dollars: 0, unpriced: 0, stories: [] });
    assert.deepEqual(tickToTick(mixed, readings), tickToTick(lines, readings));
  });

  it("counts lines added per dollar by kind, all and without moved", () => {
    const { linesPerDollar: l } = runStats(lines, readings);
    assert.deepEqual([l.missing, l.dollars, Object.keys(l.byKind), l.byKind["code"]!.addedExMoved, l.total.added], [5, 12, ["code", "docs", "tests"], 80, 160]);
    close(l.byKind["code"]!.perDollar, 100 / 12);
    close(l.byKind["code"]!.perDollarExMoved, 80 / 12);
    close(l.total.perDollar, 160 / 12);
    close(l.total.perDollarExMoved, 140 / 12);
  });

  it("sets forecasts against the phase's converted dollars and counts outcomes per role", () => {
    const s = runStats(lines, readings);
    assert.deepEqual(s.forecasts, [
      { run: "alpha@x", step: "phase P1", phase: "P1", budget: 4, actual: calculatedPoints(10), usd: 10 },
      { run: "alpha@x", step: "phase P2", phase: "P2", budget: 1.5, actual: calculatedPoints(6), usd: 6 },
    ]);
    assert.deepEqual(s.outcomes, {
      planner: { done: 1 },
      phase: { done: 1, partial: 1, none: 1 },
      retro: { none: 1 },
      "optimization-applier": { none: 1 },
      "plan-checker": { none: 1 },
    });
  });

  it("reads an old line's points and forecast and a new line's readings and forecast alike", () => {
    const usage = { five_hour: null, seven_day: w(13) };
    const fresh = line(1000, 3000, { ...A, role: "phase", phase: "P1", step: "phase P1", cost_usd: 10, usage_start: { five_hour: null, seven_day: w(10) }, usage, forecast_calculated_points: 4 });
    const old = lines[1]!;
    assert.equal(linePoints(fresh), linePoints(old));
    assert.equal(linePoints(fresh), 3);
    // A window reset between the readings gives no points.
    assert.equal(linePoints({ ...fresh, usage_start: { five_hour: null, seven_day: w(90, R - 1) } }), null);
    assert.equal(linePoints(line(0, 1, {})), null);
    const s = runStats([fresh], []);
    assert.equal(s.points, 3);
    assert.deepEqual(s.forecasts, [{ run: "alpha@x", step: "phase P1", phase: "P1", budget: 4, actual: calculatedPoints(10), usd: 10 }]);
    assert.deepEqual(runStats([old], []).forecasts, s.forecasts);
  });

  it("selects by date, story and exclusive runs", () => {
    const exclusive = selectLines(lines, { exclusive: true });
    // The optimizer's story drops `opt-`.
    assert.deepEqual(
      [
        exclusive.map((l) => l.run_id),
        selectLines(lines, { stories: ["alpha"] }).length,
        selectLines(lines, { since: "2026-12-01T01:00:00Z" }).length,
        selectLines(lines, { until: "2026-12-01" }).length,
        selectLines(lines, { until: "2026-11-30" }).length,
      ],
      [Array(5).fill("alpha@x"), 5, 4, 7, 0],
    );
    // The exclusive run's span holds two ticks: 11 → 13, with half the P2 phase inside.
    const s = runStats(exclusive, readings);
    assert.equal(s.tickToTick?.points, 2);
    close(s.tickToTick!.dollars, 13);
  });

  it("takes readings with no window, a null window or a null reset, and lines with no fields", () => {
    const bare: Reading[] = [reading(0, { five_hour: undefined, seven_day: undefined }), reading(10, null), reading(20, { seven_day: w(3, null) })];
    const s = runStats([{ proposal: "x.md", session: "a" }], bare);
    assert.deepEqual([s.tickToTick, s.points, s.dollarsPerPoint, s.dollarsPerPhase, s.overheadShare, s.unpriced], [null, null, null, null, null, 1]);
  });

  it("gives per-model dollars per planned unit, unit spreads from worker-run priced units, and conductor dollars", () => {
    const unit = (id: string, workers: number, cost_usd: number | null, model: string | null) => ({ id, workers, cost_usd, output_tokens: 0, model });
    const phase = (extra: Partial<RunLine>): RunLine => ({ proposal: "s.md", session: "x", role: "phase", models: { "claude-opus-5-5": 1 }, ...extra });
    const got = unitFigures([
      phase({ cost_usd: 6, units_planned: 3, conductor_usd: 2, units: [unit("A1", 1, 1, "claude-opus-5-5"), unit("A2", 2, 3, "claude-opus-5-5"), unit("A3", 0, null, null)] }),
      phase({ cost_usd: 4, units_planned: 1, units: [unit("B1", 1, null, "claude-opus-5-5")] }),
      phase({ cost_usd: 10, models: { "claude-fable-5-2": 10 }, units_planned: 2, conductor_usd: 4, units: [unit("C1", 1, 2, "claude-fable-5-2"), unit("C2", 1, 4, "claude-fable-5-2")] }),
      phase({ units_planned: 2 }),
    ]);
    assert.deepEqual(got.perPlannedUnit, {
      "opus-5-5": { phases: 2, units: 4, dollars: 10, perUnit: 2.5 },
      "fable-5-2": { phases: 1, units: 2, dollars: 10, perUnit: 5 },
    });
    assert.deepEqual(got.unitCosts, {
      "fable-5-2": { units: 2, dollars: 6, mean: 3, median: 3, p90: 3.8, continued: 0 },
      "opus-5-5": { units: 2, dollars: 4, mean: 2, median: 2, p90: 2.8, continued: 1 },
    });
    assert.deepEqual(got.conductors, { "opus-5-5": { phases: 1, dollars: 2, perPhase: 2 }, "fable-5-2": { phases: 1, dollars: 4, perPhase: 4 } });
  });

  it("reads an old run (planner, conductor dollars, planned units) beside a phase owner's run, each in its own figures", () => {
    const old = { run_id: "old@x", story: "old", proposal: "old.md" };
    const owned = { run_id: "new@y", story: "new", proposal: "new.md" };
    const mixed: RunLine[] = [
      line(0, 100, { ...old, role: "planner", step: "planning", cost_usd: 3, outcome: "done", phases_planned: 1, small: false }),
      line(100, 200, { ...old, role: "phase", phase: "P1", step: "phase P1", cost_usd: 8, units_planned: 2, conductor_usd: 2, conductor_model: "opus", outcome: "done" }),
      line(300, 400, { ...owned, role: "phase", phase: "P1", step: "phase P1", cost_usd: 12, owner_model: "opus", outcome: "handoff" }),
      line(400, 420, { ...owned, role: "phase", phase: "P1", step: "phase P1", cost_usd: 1, owner_model: "opus", handoff_fix: true, outcome: "handoff" }),
      line(420, 500, { ...owned, role: "phase", phase: "P2", step: "phase P2", cost_usd: 9, owner_model: "fable", outcome: "done" }),
      line(500, 510, { ...owned, role: "phase", phase: "P3", step: "phase P3", owner_model: "fable", outcome: "parked" }),
    ];
    const s = runStats(mixed, []);
    assert.equal(s.phases, 5);
    assert.equal(s.dollars, 33);
    assert.deepEqual(s.owners, {
      opus: { phases: 2, dollars: 13, perPhase: 6.5, handoffFixes: 1 },
      fable: { phases: 1, dollars: 9, perPhase: 9, handoffFixes: 0 },
    });
    assert.deepEqual(ownerFigures(mixed.slice(0, 2)), {}, "an old run names no owner");
    assert.deepEqual(Object.values(s.conductors), [{ phases: 1, dollars: 2, perPhase: 2 }]);
    assert.deepEqual(Object.values(s.perPlannedUnit), [{ phases: 1, units: 2, dollars: 8, perUnit: 4 }]);
    assert.deepEqual(s.outcomes, { planner: { done: 1 }, phase: { done: 2, handoff: 2, parked: 1 } });
  });

  it("splits phase dollars by transport, a line with no transport counting as process", () => {
    const run = { run_id: "t@x", story: "t", proposal: "t.md", role: "phase" as const };
    const s = runStats(
      [
        line(0, 100, { ...run, phase: "P1", step: "phase P1", cost_usd: 6, owner_model: "opus", transport: "process" }),
        line(100, 200, { ...run, phase: "P2", step: "phase P2", cost_usd: 2, owner_model: "opus" }),
        line(200, 300, { ...run, phase: "P3", step: "phase P3", cost_usd: 3, owner_model: "opus", transport: "session", handoff_fix: true }),
        line(300, 400, { ...run, phase: "P4", step: "phase P4", owner_model: "opus", transport: "session" }),
      ],
      [],
    );
    assert.deepEqual(s.transports, {
      process: { phases: 2, dollars: 8, perPhase: 4, handoffFixes: 0, owners: { opus: { phases: 2, dollars: 8, perPhase: 4, handoffFixes: 0 } } },
      session: { phases: 1, dollars: 3, perPhase: 3, handoffFixes: 1, owners: { opus: { phases: 1, dollars: 3, perPhase: 3, handoffFixes: 1 } } },
    });
  });
});
