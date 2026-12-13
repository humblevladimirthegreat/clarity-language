import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { KindLines, RunLine } from "./full-runs-line.ts";
import { backfill, type BackfillContext } from "./run-stats-backfill.ts";
import type { Reading } from "./usage-window-deltas.ts";

describe("run stats backfill", () => {
  const T = Date.parse("2026-12-01T00:00:00Z") / 1000;
  const at = (s: number) => new Date((T + s) * 1000).toISOString();
  const line = (session: string, from: number, to: number, fields: Partial<RunLine>): RunLine => ({
    proposal: "alpha.md",
    session,
    start: at(from),
    end: at(to),
    exit: 0,
    ...fields,
  });
  const lines: RunLine[] = [
    line("plan", 0, 100, { role: "planner" }),
    line("check", 100, 150, { role: "plan-checker" }),
    line("p1", 200, 400, { phase: "1", rest: false, head_start: "a1", head_end: "a2" }),
    line("p2", 500, 700, { phase: 2, rest: false, head_start: "gone1", head_end: "gone2" }),
    // A lone story's phase, with no planner line, no plan and no labeled readings.
    line("b1", 600, 650, { proposal: "beta.md", phase: "P1", rest: false }),
    line("b3", 1000, 1100, { proposal: "beta.md", phase: "P3", rest: false }),
    // The retro already has a `wall_ms`, which stays.
    line("retro", 800, 900, { role: "retro", wall_ms: 1 }),
    line("opt", 900, 950, { proposal: "opt-alpha.md", role: "optimization-applier" }),
    // Already schema 2, with the index a consolidated plan gave (its finished phases dropped): it keeps its fields but
    // that index, and gains the ones its writer could not give.
    line("gamma", 0, 2000, { proposal: "gamma.md", schema: 2, role: "phase", phase: "P2", phase_index: 1, story: "gamma" }),
  ];
  const seven = (used: number) => ({ used_percentage: used, resets_at: T + 99_999 });
  const reading = (s: number, label: string, used: number, five?: number): Reading => ({
    captured_at: T + s,
    source: "probe",
    session_id: null,
    label,
    rate_limits: { seven_day: seven(used), ...(five === undefined ? {} : { five_hour: { used_percentage: five, resets_at: T + 9_999 } }) },
  });
  const readings: Reading[] = [
    reading(-1, "before alpha.md planning", 10, 1),
    reading(160, "after alpha.md planning", 11, 3),
    // An older spelling of the phase step, kept as labeled.
    reading(190, "before alpha.md phase 1", 11),
    reading(410, "after alpha.md phase 1", 13.5),
    reading(490, "before alpha.md phase P2", 13.5),
    reading(710, "after alpha.md phase P2", 15),
    reading(790, "before alpha.md retro", 15),
    reading(910, "after alpha.md retro", 15.5),
    reading(895, "before alpha.md optimize", 15.5),
    reading(960, "after alpha.md optimize", 15.75),
    // Another session's status line during phase 1, and the run's own planner session's, which does not count.
    { captured_at: T + 300, source: "statusline", session_id: "someone", rate_limits: null },
    { captured_at: T + 120, source: "statusline", session_id: "plan", rate_limits: null },
  ];
  const kinds: Record<string, KindLines> = { code: { added: 5, removed: 1, moved: 2 } };
  const ctx: BackfillContext = {
    readings,
    heavyRuns: [],
    repo: "/nowhere",
    storyEpic: (s) => (s === "alpha" ? "epic-x.md" : s === "beta" ? null : undefined),
    planPhases: (s) => (s === "alpha" ? ["1a", "1", "2"] : undefined),
    lineKinds: (_repo, from, to) => (from === "a1" && to === "a2" ? kinds : null),
    revCount: (_repo, from, to) => (from === "a1" && to === "a2" ? 3 : null),
  };
  const { lines: out, filled } = backfill(lines, ctx);
  const by = (session: string) => out.find((l) => l.session === session)!;
  const run = `alpha@${at(0)}`;

  it("keeps the order and fills a schema 2 line's missing fields without overwriting", () => {
    assert.deepEqual(
      out.map((l) => l.session),
      lines.map((l) => l.session),
    );
    assert.deepEqual({ ...by("gamma"), concurrent: undefined, exclusive: undefined, wall_ms: undefined }, { ...lines[8], phase_index: 2, concurrent: undefined, exclusive: undefined, wall_ms: undefined });
  });

  it("fills identity: schema, role, phase spelling, phase index, story, epic", () => {
    const pick = (s: string) => {
      const l = by(s);
      return [l.schema, l.role, l.phase, l.phase_index, l.story, l.epic];
    };
    // `P<n>` is the n-th phase, whatever the plan or the order of the lines says.
    assert.deepEqual(
      ["plan", "p1", "p2", "b1", "b3", "opt"].map(pick),
      [
        [2, "planner", undefined, undefined, "alpha", "epic-x.md"],
        [2, "phase", "P1", 1, "alpha", "epic-x.md"],
        [2, "phase", "P2", 2, "alpha", "epic-x.md"],
        [2, "phase", "P1", 1, "beta", null],
        [2, "phase", "P3", 3, "beta", null],
        [2, "optimization-applier", undefined, undefined, "alpha", "epic-x.md"],
      ],
    );
  });

  it("takes another label's index from the plan, else from the order of the story's phase lines", () => {
    const two = [line("x1", 0, 10, { phase: "1a" }), line("x2", 20, 30, { proposal: "beta.md", phase: "2b" }), line("x3", 40, 50, { proposal: "beta.md", phase: "2c" })];
    const got = backfill(two, { ...ctx, readings: [] }).lines;
    assert.deepEqual(
      got.map((l) => l.phase_index),
      [1, 1, 2],
    );
  });

  it("gives every line from the planner through the optimizer one run id, and a line with no planner none", () => {
    assert.deepEqual(
      ["plan", "check", "p1", "p2", "retro", "opt", "b1"].map((s) => by(s).run_id),
      [run, run, run, run, run, run, undefined],
    );
  });

  it("takes each step's usage from its nearest labeled pair, the plan-checker sharing the planning step, and none without a pair", () => {
    assert.deepEqual(by("check").usage, by("plan").usage);
    assert.deepEqual(by("plan").usage as unknown, { five_hour: { used_percentage: 3, resets_at: T + 9_999 }, seven_day: seven(11) });
    assert.deepEqual(
      ["plan", "check", "p1", "p2", "retro", "opt", "b1"].map((s) => [by(s).step, by(s).points_7d, by(s).points_5h]),
      [
        ["planning", 1, 2],
        ["planning", 1, 2],
        ["phase 1", 2.5, null],
        ["phase P2", 1.5, null],
        ["retro", 0.5, null],
        ["optimize", 0.3, null],
        [undefined, undefined, undefined],
      ],
    );
    assert.equal(by("b1").usage, undefined);
  });

  it("takes a pair whose before reading was stamped a second after the line's start", () => {
    const late = [reading(2001, "before delta.md phase 1", 20), reading(2100, "after delta.md phase 1", 22)];
    const got = backfill([line("d1", 2000, 2099.5, { proposal: "delta.md", phase: "1" })], { ...ctx, readings: late }).lines[0]!;
    assert.deepEqual([got.step, got.points_7d], ["phase 1", 2]);
  });

  it("counts concurrent sessions over the whole file and the status lines, not the run's own, and marks a lone line exclusive", () => {
    // plan and check: gamma; p1: gamma and the status line; p2: gamma and beta; gamma: the eight other lines and `someone`.
    assert.deepEqual(
      ["plan", "check", "p1", "p2", "gamma"].map((s) => [by(s).concurrent, by(s).exclusive]),
      [
        [1, false],
        [1, false],
        [2, false],
        [2, false],
        [9, false],
      ],
    );
    assert.deepEqual(
      ["p1", "retro", "gamma"].map((s) => by(s).wall_ms),
      [200_000, 1, 2_000_000],
    );
    const alone = backfill([line("x", 0, 10, { phase: "1" })], { ...ctx, readings: [] }).lines[0]!;
    assert.deepEqual([alone.concurrent, alone.exclusive], [0, true]);
  });

  it("counts lines and commits when both heads exist", () => {
    assert.deepEqual(
      ["p1", "p2"].map((s) => [by(s).lines, by(s).commits]),
      [
        [kinds, 3],
        [undefined, undefined],
      ],
    );
  });

  it("counts the lines each field was filled on", () => {
    const { schema, role, phase, run_id, usage, wall_ms, lines: n, epic } = filled;
    assert.deepEqual({ schema, role, phase, run_id, usage, wall_ms, lines: n, epic }, { schema: 8, role: 4, phase: 2, run_id: 6, usage: 6, wall_ms: 8, lines: 1, epic: 8 });
  });

  it("fills a phase line's units and conductor dollars from its hook, and never overwrites them", () => {
    const units = [{ id: "A1", workers: 1, cost_usd: 2, output_tokens: 5, model: "claude-opus-5-5" }];
    const hook: BackfillContext = { ...ctx, readings: [], phaseUnits: () => ({ units, conductor_usd: 1.5 }) };
    const [phase, planner, kept] = backfill([line("p", 0, 10, { phase: "1" }), line("q", 0, 10, { role: "planner" }), line("r", 0, 10, { phase: "1", conductor_usd: 9 })], hook).lines;
    assert.deepEqual([phase!.units, phase!.conductor_usd], [units, 1.5]);
    assert.deepEqual([planner!.units, planner!.conductor_usd], [undefined, undefined]);
    assert.deepEqual([kept!.units, kept!.conductor_usd], [units, 9]);
  });
});
