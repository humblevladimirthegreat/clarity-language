import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { HeavyRunRecord, LoadSample } from "./machine-load-report.ts";
import type { GuardRecord } from "./mem-guard.mjs";
import { parallelAdvice } from "./parallel-advice.ts";

const GB = 1024 * 1024;
const NOW = new Date("2026-12-02T12:00:00.000Z");

/**
 * `count` stretches of ten minutes, each two samples of five, the last sample at `NOW`, with `stories` under way, 20 GB
 * available and the signals of `overload` on the first `overloaded` of them; the first `held` hold a heavy slot, with
 * `heldGb` available; the machine's other runners have `others` under way.
 */
function samples(count: number, stories: number, opts: { overloaded?: number; overload?: string[]; availableGb?: number; minGb?: number; endMin?: number; held?: number; heldGb?: number; others?: number } = {}): LoadSample[] {
  const end = NOW.getTime() - (opts.endMin ?? 0) * 60_000;
  return Array.from({ length: count * 2 }, (_, n) => [n, Math.floor(n / 2)] as const).map(([n, i]) => ({
    t: new Date(end - (count * 2 - 1 - n) * 300_000).toISOString(),
    intervalS: 300,
    memTotalKb: 31 * GB,
    memAvailableKb: (i < (opts.held ?? 0) ? (opts.heldGb ?? opts.availableGb ?? 20) : (opts.availableGb ?? 20)) * GB,
    ...(opts.minGb !== undefined && { memAvailableMinKb: opts.minGb * GB }),
    stories: Array.from({ length: stories }, (_, n) => `s${n}`),
    ...(opts.others !== undefined && { others: opts.others }),
    slotsHeld: i < (opts.held ?? 0) ? 1 : 0,
    overload: i < (opts.overloaded ?? 0) ? (opts.overload ?? ["load"]) : [],
  }));
}

/** A heavy run that asked an hour before `NOW` with `slots` slots, waited `waitedMs` and ended with `exit`. */
const run = (waitedMs: number, exit = 0, slots = 2): HeavyRunRecord => ({
  checkout: "/repo",
  command: "scripts/build.mjs",
  asked: new Date(NOW.getTime() - 3_600_000).toISOString(),
  waitedMs,
  ranMs: 100_000,
  exit,
  slotsHeld: 1,
  slots,
});

describe("parallelAdvice", () => {
  it("gives each verdict by its rule at the current parallel", () => {
    const cases: [string, LoadSample[], HeavyRunRecord[], number, string][] = [
      ["calm with room", samples(12, 2), [], 2, "raise: 2h 00m at 2 stories, 0% overloaded, available memory p10 20.0 GB, heavy slots busy 0%"],
      ["any memory signal", samples(12, 2, { overloaded: 1, overload: ["memory", "load"] }), [], 2, "lower: 2 memory signals at 2 stories in 24h"],
      ["swap-in short of memory", samples(12, 2, { overloaded: 1, overload: ["swap-in"], availableGb: 6 }), [], 2, "lower: 2 memory signals at 2 stories in 24h"],
      ["swap-in with memory to spare", samples(12, 2, { overloaded: 1, overload: ["swap-in"] }), [], 2, "raise: 2h 00m at 2 stories, 8% overloaded, available memory p10 20.0 GB, heavy slots busy 0%"],
      ["a heavy run gave up", samples(12, 2), [run(600_000, 69)], 2, "lower: 1 heavy run gave up for want of memory in 24h"],
      ["too little time", samples(11, 2), [], 2, "hold: only 1h 50m at 2 stories in 24h, needs 2h 00m"],
      ["a sleep of two hours is no calm time", [...samples(11, 2, { endMin: 121 }), { ...samples(1, 2)[1]!, intervalS: 7200 }], [], 2, "hold: only 1h 50m at 2 stories in 24h, needs 2h 00m"],
      ["no time at this parallel", samples(12, 1), [], 2, "hold: no time measured at 2 stories in 24h, needs 2h 00m"],
      ["overloaded a tenth", samples(20, 2, { overloaded: 2 }), [], 2, "hold: 3h 20m at 2 stories, 10% overloaded (load), at or above 10%"],
      ["overloaded during heavy runs", samples(20, 2, { overloaded: 2, held: 4 }), [], 2, "hold: 3h 20m at 2 stories, 10% overloaded (load; 50% during heavy runs, 0% otherwise), at or above 10%"],
      ["short of memory during heavy runs", samples(12, 2, { held: 4, heldGb: 6 }), [], 2, "hold: 2h 00m at 2 stories, 0% overloaded, but available memory p10 during heavy runs 6.0 GB, under 8.0 GB"],
      ["heavy slot busy, a second would not fit", samples(12, 2, { held: 8, heldGb: 12 }), [], 2, "hold: 2h 00m at 2 stories, 0% overloaded, but heavy slots busy 67%, about 100% at 3 (limit 75%); 2 heavy slots would leave about 4.0 GB, under 8.0 GB"],
      ["heavy slot busy, a second would fit", samples(12, 2, { held: 8 }), [], 2, "hold: 2h 00m at 2 stories, 0% overloaded, but heavy slots busy 67%, about 100% at 3 (limit 75%); 2 heavy slots would leave about 20.0 GB, so raise the machine's heavySlots instead"],
      ["heavy slot calm enough", samples(12, 2, { held: 4 }), [], 2, "raise: 2h 00m at 2 stories, 0% overloaded, available memory p10 during heavy runs 20.0 GB, heavy slots busy 33%"],
      ["heavy slot busy with other projects' stories too", samples(12, 2, { held: 7, others: 4 }), [], 2, "raise: 2h 00m at 2 stories (and on average 4 of other projects), 0% overloaded, available memory p10 during heavy runs 20.0 GB, heavy slots busy 58%"],
      ["any memory signal, beside other projects", [...samples(6, 2, { endMin: 60 }), ...samples(6, 2, { overloaded: 1, overload: ["memory"], others: 1 })], [], 2, "lower: 2 memory signals at 2 stories (and on average 0.5 of other projects) in 24h"],
      ["long heavy waits", samples(12, 2), Array.from({ length: 10 }, () => run(90_000, 0, 1)), 2, "hold: 2h 00m at 2 stories, 0% overloaded, but heavy wait p90 1m 30s (limit 1m 00s)"],
      ["too few heavy waits to judge", samples(12, 2), Array.from({ length: 9 }, () => run(90_000, 0, 1)), 2, "raise: 2h 00m at 2 stories, 0% overloaded, available memory p10 20.0 GB, heavy slots busy 0%"],
      ["long heavy waits at another number of stories", [...samples(6, 1, { endMin: 120 }), ...samples(12, 2)], Array.from({ length: 10 }, () => ({ ...run(90_000, 0, 1), asked: new Date(NOW.getTime() - 165 * 60_000).toISOString() })), 2, "raise: 2h 00m at 2 stories, 0% overloaded, available memory p10 20.0 GB, heavy slots busy 0%"],
      ["short of memory", samples(12, 2, { availableGb: 6 }), [], 2, "hold: 2h 00m at 2 stories, 0% overloaded, but available memory p10 6.0 GB, under 8.0 GB"],
      ["short of memory between lines", samples(12, 2, { minGb: 7 }), [], 2, "hold: 2h 00m at 2 stories, 0% overloaded, but available memory p10 7.0 GB, under 8.0 GB"],
      ["at the most", samples(12, 5), [], 5, "hold: 2h 00m at 5 stories, 0% overloaded; 5 is the most parallel takes"],
      ["older than a day", samples(12, 2, { endMin: 25 * 60 }), [], 2, "hold: no time measured at 2 stories in 24h, needs 2h 00m"],
    ];
    assert.deepEqual(
      cases.map(([name, s, r, parallel]) => [name, parallelAdvice(s, r, parallel, NOW).line]),
      cases.map(([name, , , , line]) => [name, line]),
    );
  });

  it("gives a row for each number of stories, and the heavy slots' busy share at the current one with the runs' waits and failures", () => {
    const advice = parallelAdvice([...samples(6, 1, { endMin: 60 }), ...samples(6, 2, { overloaded: 1, overload: ["memory"] })], [run(0), run(30_000), run(90_000), run(5_000, 124)], 2, NOW);
    assert.deepEqual(advice.rows.map((r) => [r.stories, r.seconds, Math.round(r.overShare * 100), r.memorySamples]), [[1, 3600, 0, 0], [2, 3600, 17, 2]]);
    assert.deepEqual([advice.heavyLine, advice.failures], ["2 slots, busy 0% at 2 stories · 4 runs · wait p90 1m 30s · 1 waited over 1 min · 1 timed out", true]);
    assert.deepEqual([parallelAdvice([], [], 1, NOW).rows, parallelAdvice([], [], 1, NOW).heavyLine], [[], "no heavy runs in 24h"]);
    assert.equal(parallelAdvice(samples(6, 1), [run(0)], 3, NOW).heavyLine, "2 slots, busy not measured at 3 stories · 1 run · wait p90 0 ms · 0 waited over 1 min");
  });

  it("counts a memory guard stop as overload at the number of stories under way when it came, and lowers on one at the current parallel", () => {
    const stop = (minutesAgo: number): GuardRecord => ({ at: new Date(NOW.getTime() - minutesAgo * 60_000).toISOString(), event: "stopped", checkout: "/repo", command: "npm run verify", reason: "floor", why: "words", stopped: 40, commands: [], procs: 40, heldMb: 9000, availableMb: 2000, limits: { maxProcs: 250, maxMb: 19000, floorMb: 2500 } });
    const ended: GuardRecord = { ...stop(5), event: "ended" };
    const s = [...samples(6, 1, { endMin: 120 }), ...samples(12, 2)];
    const advice = parallelAdvice(s, [], 2, NOW, null, [stop(5), stop(150), ended, stop(25 * 60)]);
    assert.deepEqual(advice.rows.map((r) => [r.stories, r.guardStops]), [[1, 1], [2, 1]]);
    assert.deepEqual([advice.line, advice.failures], ["lower: 1 guard stop at 2 stories in 24h", true]);
    assert.equal(parallelAdvice(s, [], 1, NOW, null, [stop(150)]).line, "lower: 1 guard stop at 1 story in 24h");
    assert.equal(parallelAdvice(samples(6, 0), [], 1, NOW, null, [stop(5)]).idleLine, "no story under way: 1h 00m in 24h, 0% overloaded, 1 guard stop, available memory p10 20.0 GB");
  });

  it("gives no lowering advice at parallel 0, even on a memory signal or a heavy run that gave up", () => {
    const lines = [parallelAdvice(samples(12, 0, { overloaded: 1, overload: ["memory"] }), [run(600_000, 69)], 0, NOW), parallelAdvice([], [], 0, NOW)].map((a) => [a.verdict, a.line]);
    assert.deepEqual(lines, [
      ["hold", "hold: parallel 0 starts no story, so there is nothing to lower"],
      ["hold", "hold: parallel 0 starts no story, so there is nothing to lower"],
    ]);
  });

  it("shows the samples with no story under way as their own line, apart from the rows for 1 or more stories", () => {
    const advice = parallelAdvice([...samples(6, 0, { endMin: 60, overloaded: 1, overload: ["memory", "load"], availableGb: 12 }), ...samples(6, 1)], [], 1, NOW);
    assert.deepEqual([advice.rows.map((r) => [r.stories, r.seconds]), advice.idleLine], [[[1, 3600]], "no story under way: 1h 00m in 24h, 17% overloaded (load), 2 memory signals, available memory p10 12.0 GB"]);
    assert.equal(parallelAdvice(samples(6, 1), [], 1, NOW).idleLine, "no story under way: no time measured in 24h");
    assert.equal(parallelAdvice(samples(6, 0, { others: 2 }), [], 1, NOW).idleLine, "no story under way (and on average 2 of other projects): 1h 00m in 24h, 0% overloaded, available memory p10 20.0 GB");
  });

  it("reads from the mark when one is set, and counts only the heavy runs at the latest run's slots", () => {
    const mark = new Date(NOW.getTime() - 90 * 60_000);
    const advice = parallelAdvice(samples(24, 2), [run(120_000, 0, 1), run(0), run(5_000)], 2, NOW, mark);
    assert.deepEqual([advice.since, advice.line, advice.rows.map((r) => [r.stories, r.seconds]), advice.heavyLine], [
      mark.toISOString(),
      "hold: only 1h 35m at 2 stories since the mark, needs 2h 00m",
      [[2, 5700]],
      "2 slots, busy 0% at 2 stories · 2 runs (1 at other slot counts left out) · wait p90 5.0 s · 0 waited over 1 min",
    ]);
  });
});
