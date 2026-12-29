import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { duration, machineLoadSummary, type HeavyRunRecord, type LoadSample } from "./machine-load-report.ts";

/** A calm sample at minute `min` of a fixed hour, `intervalS` seconds after the last. */
const sample = (min: number, stories: string[], extra: Partial<LoadSample> = {}): LoadSample => ({
  t: `2026-12-01T10:${String(min).padStart(2, "0")}:00.000Z`,
  intervalS: 60,
  memTotalKb: 16_000_000,
  memAvailableKb: 8_000_000,
  load1: 2,
  cores: 8,
  stories,
  slotsHeld: 0,
  overload: [],
  ...extra,
});

/** A heavy run that asked for a slot at minute `min` of a fixed hour. */
const run = (min: number, slotsHeld: number, ranMs: number, waitedMs = 0): HeavyRunRecord => ({
  checkout: "/repo",
  command: "scripts/build.mjs --allow-generate",
  asked: `2026-12-01T10:${String(min).padStart(2, "0")}:00.000Z`,
  waitedMs,
  ranMs,
  exit: 0,
  slotsHeld,
  slots: 2,
});

describe("machineLoadSummary", () => {
  it("says plainly when both logs are empty, and measures no time from a lone first sample", () => {
    const { lines, listing } = machineLoadSummary([], []);
    assert.deepEqual(lines, ["Machine load: the sample log is empty.", "Heavy runs: the run log is empty.", "OOM kills: 0"]);
    assert.deepEqual(listing, ["Heavy runs: none."]);
    assert.match(machineLoadSummary([sample(0, [], { intervalS: undefined })], []).lines[0]!, /1 sample, no time measured yet/);
  });

  it("gives a sample after a stop of the machine no time", () => {
    assert.match(machineLoadSummary([sample(0, [], { intervalS: 300 }), sample(1, ["s1"], { intervalS: 301 })], []).lines[0]!, /2 samples over 5m 00s\.$/);
  });

  it("memory by units running: used memory per count, heavy-slot share, and one unit checkout", () => {
    const GB = 1024 * 1024;
    const at = (min: number, units: number, usedGb: number, slotsHeld: number, unitKb: number[]) =>
      sample(min, ["s1"], {
        memTotalKb: 32 * GB,
        memAvailableKb: (32 - usedGb) * GB,
        slotsHeld,
        units,
        checkoutKb: Object.fromEntries([["main", GB], ...unitKb.map((kb, i) => [`unit/s1.U${i + 1}`, kb])]),
      });
    const samples = [sample(0, ["s1"]), at(1, 0, 6, 0, []), at(2, 2, 8, 0, [GB, 2 * GB]), at(3, 2, 14, 1, [GB, 3 * GB])];
    const { lines } = machineLoadSummary(samples, []);
    const start = lines.indexOf("Memory used by units running (3 samples; median / 90th percentile):");
    assert.deepEqual(lines.slice(start + 1, start + 4), [
      "  0 units running: 6.0 / 6.0 GB (1 sample)",
      "  2 units running: 8.0 / 14.0 GB (2 samples); heavy slot held 14.0 / 14.0 GB (1 sample)",
      "  one unit checkout: 1.0 / 3.0 GB, largest 3.0 GB (4 readings)",
    ]);
  });

  it("two stories with an overloaded stretch: time shares, overload share and signal counts", () => {
    const samples = [
      sample(0, ["s1"], { intervalS: undefined }),
      sample(1, ["s1"]),
      sample(2, ["s1", "s2"]),
      sample(3, ["s1", "s2"], { overload: ["memory", "load"] }),
      sample(4, ["s1", "s2"], { overload: ["load", "swap-in", "oom"], oomKill: 2 }),
      sample(5, ["s1", "s2"]),
    ];
    const { lines } = machineLoadSummary(samples, []);
    assert.deepEqual(lines, [
      "Machine load: 6 samples over 5m 00s.",
      "  1 story under way: 20% of time, overloaded 0%",
      "  2 stories under way: 80% of time, overloaded 50% (oom 1, swap-in 1, memory 1, load 2)",
      "Heavy runs: the run log is empty.",
      "OOM kills: 2",
    ]);
  });

  it("weights each sample by its interval", () => {
    const samples = [sample(0, [], { intervalS: 30 }), sample(1, ["s1"], { intervalS: 90, overload: ["load"] })];
    assert.deepEqual(machineLoadSummary(samples, []).lines.slice(1, 3), [
      "  0 stories under way: 25% of time, overloaded 0%",
      "  1 story under way: 75% of time, overloaded 100% (load 1)",
    ]);
  });

  it("groups heavy runs by slots held, with median, 90th percentile and waits, and says when none waited", () => {
    const runs = [run(5, 2, 200_000, 30_000), run(0, 1, 100_000), run(1, 1, 120_000), run(2, 1, 300_000), run(6, 2, 240_000, 90_000)];
    const { lines, listing } = machineLoadSummary([], runs);
    assert.deepEqual(lines.slice(1, 4), [
      "Heavy runs: 5, 2 waited (40%), total wait 2m 00s, longest 1m 30s.",
      "  1 slot held: 3 runs, median 2m 00s, 90th percentile 5m 00s",
      "  2 slots held: 2 runs, median 3m 20s, 90th percentile 4m 00s",
    ]);
    assert.deepEqual(listing.slice(1), [
      "2026-12-01T10:00:00.000Z  1/2  0 ms  1m 40s  exit 0  /repo  scripts/build.mjs --allow-generate",
      "2026-12-01T10:01:00.000Z  1/2  0 ms  2m 00s  exit 0  /repo  scripts/build.mjs --allow-generate",
      "2026-12-01T10:02:00.000Z  1/2  0 ms  5m 00s  exit 0  /repo  scripts/build.mjs --allow-generate",
      "2026-12-01T10:05:00.000Z  2/2  30.0 s  3m 20s  exit 0  /repo  scripts/build.mjs --allow-generate",
      "2026-12-01T10:06:00.000Z  2/2  1m 30s  4m 00s  exit 0  /repo  scripts/build.mjs --allow-generate",
    ]);
    assert.equal(machineLoadSummary([], [run(0, 1, 5_000)]).lines[1], "Heavy runs: 1, none waited.");
  });

  it("keeps only samples and runs at or after since, and says when none are left", () => {
    const samples = [sample(0, ["s1"]), sample(10, ["s1", "s2"])];
    const runs = [run(0, 1, 1_000), run(10, 2, 2_000, 500)];
    const since = "2026-12-01T10:05:00.000Z";
    const { lines, listing } = machineLoadSummary(samples, runs, { since });
    assert.deepEqual(lines, [
      `Machine load: 1 sample since ${since} over 1m 00s.`,
      "  2 stories under way: 100% of time, overloaded 0%",
      `Heavy runs: 1 since ${since}, 1 waited (100%), total wait 500 ms, longest 500 ms.`,
      "  2 slots held: 1 run, median 2.0 s, 90th percentile 2.0 s",
      "OOM kills: 0",
    ]);
    assert.equal(listing.length, 2);
    const late = machineLoadSummary(samples, runs, { since: "2026-12-02" });
    assert.deepEqual(late.lines.slice(0, 2), [
      "Machine load: no samples since 2026-12-02T00:00:00.000Z (2 before).",
      "Heavy runs: none since 2026-12-02T00:00:00.000Z (2 before).",
    ]);
  });

  it("refuses a since that is not a date", () => {
    assert.throws(() => machineLoadSummary([], [], { since: "soon" }), /not a date/);
  });

  it("ends with the memory guard's line when given its records, counting those from since on", () => {
    const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };
    const stop = { at: "2026-12-02T10:00:00.000Z", event: "stopped" as const, checkout: "/repo", command: "npm run verify", reason: "floor" as const, why: "words", stopped: 40, commands: [], procs: 40, heldMb: 14000, availableMb: 2400, limits };
    const early = { ...stop, at: "2026-12-01T10:00:00.000Z" };
    assert.equal(machineLoadSummary([], [], { guard: [early, stop] }).lines.at(-1), "Memory guard: 2 stops (floor 2); no job logged at its end.");
    assert.equal(machineLoadSummary([], [], { since: "2026-12-02", guard: [early, stop] }).lines.at(-1), "Memory guard: 1 stop (floor 1); no job logged at its end.");
    assert.match(machineLoadSummary([], []).lines.at(-1)!, /^OOM kills: /, "no guard line without its records");
  });

  it("lists a heavy run the memory guard stopped, which left no line of its own, in time order among the runs", () => {
    const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };
    const stop = { at: "2026-12-01T10:03:00.000Z", event: "stopped" as const, checkout: "/repo", command: "npm run verify", reason: "floor" as const, why: "words", stopped: 40, commands: [], procs: 40, heldMb: 14000, availableMb: 2400, limits };
    const runs = [run(0, 1, 60_000), run(5, 1, 60_000)];
    const guard = [
      stop,
      { ...stop, at: "2026-12-01T10:00:30.000Z" }, // inside the first run, which wrote its line
      { ...stop, at: "2026-12-01T10:04:00.000Z", command: "npm run verify --changed" }, // a scoped check is no heavy run
      { ...stop, at: "2026-12-01T10:04:30.000Z", event: "ended" as const },
    ];
    assert.deepEqual(machineLoadSummary([], runs, { guard }).listing.slice(1), [
      "2026-12-01T10:00:00.000Z  1/2  0 ms  1m 00s  exit 0  /repo  scripts/build.mjs --allow-generate",
      "2026-12-01T10:03:00.000Z  -  -  -  stopped by the memory guard (floor)  /repo  npm run verify",
      "2026-12-01T10:05:00.000Z  1/2  0 ms  1m 00s  exit 0  /repo  scripts/build.mjs --allow-generate",
    ]);
    assert.deepEqual(machineLoadSummary([], [], { guard: [stop] }).listing, ["Heavy runs: asked, slots held/slots, waited, ran, exit, checkout, command", "2026-12-01T10:03:00.000Z  -  -  -  stopped by the memory guard (floor)  /repo  npm run verify"]);
    assert.deepEqual(machineLoadSummary([], [], { since: "2026-12-02", guard: [stop] }).listing, ["Heavy runs since 2026-12-02T00:00:00.000Z: none."]);
  });
});

describe("duration", () => {
  it("picks a unit by size", () => {
    assert.deepEqual([duration(850), duration(12_340), duration(245_000), duration(7_380_000)], ["850 ms", "12.3 s", "4m 05s", "2h 03m"]);
  });
});
