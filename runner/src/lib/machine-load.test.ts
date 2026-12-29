import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import {
  latestSample,
  loadStatusLine,
  machineLoadLog,
  overloadSignals,
  parseLoadavg,
  parseMeminfo,
  parseVmstat,
  readHeavyRuns,
  readSamples,
  startSampler,
  takeSample,
  trimSamples,
  type LoadSample,
} from "./machine-load.ts";
import { logStamp } from "./run-queue-args.ts";
import { stopLine } from "./runner-status.ts";

const MEMINFO = "MemTotal:       32000000 kB\nMemFree:        10000000 kB\nMemAvailable:   20000000 kB\nSwapTotal:       8000000 kB\nSwapFree:        7000000 kB\n";
const VMSTAT = (pswpin: number, pswpout: number, oom: number) => `nr_free_pages 100\npswpin ${pswpin}\npswpout ${pswpout}\noom_kill ${oom}\n`;
const LOADAVG = "3.40 2.10 1.00 3/2112 4071620\n";

/** A calm sample: plenty of memory, no swap traffic, light load. */
const calm: LoadSample = {
  t: "2026-12-07T10:00:00.000Z",
  intervalS: 30,
  memTotalKb: 32_000_000,
  memAvailableKb: 20_000_000,
  swapTotalKb: 8_000_000,
  swapFreeKb: 7_000_000,
  pswpin: 10,
  pswpout: 50,
  oomKill: 0,
  load1: 3.4,
  cores: 12,
  stories: [],
  slotsHeld: null,
  overload: [],
};

let dir = "";
function makeDir() {
  dir = mkdtempSync(join(tmpdir(), "machine-load-"));
}
function removeDir() {
  rmSync(dir, { recursive: true, force: true });
}

/** A fixture `/proc` folder holding the given files. */
function procFixture(files: Record<string, string>): string {
  const proc = join(dir, "proc");
  mkdirSync(proc, { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(proc, name), text);
  return proc;
}

describe("parsing /proc", () => {
  it("reads meminfo, vmstat and loadavg", () => {
    assert.deepEqual(parseMeminfo(MEMINFO), { memTotalKb: 32_000_000, memAvailableKb: 20_000_000, swapTotalKb: 8_000_000, swapFreeKb: 7_000_000 });
    assert.deepEqual(parseVmstat(VMSTAT(5, 6, 1)), { pswpin: 5, pswpout: 6, oomKill: 1 });
    assert.deepEqual(parseLoadavg(LOADAVG), { load1: 3.4 });
    assert.deepEqual(parseLoadavg(""), {});
  });
});

describe("overloadSignals", () => {
  it("each signal trips on its own fixture, and a sample without the fields trips none", () => {
    assert.deepEqual(overloadSignals({ ...calm, oomKill: 1 }), ["oom"]);
    assert.deepEqual(overloadSignals({ ...calm, pswpin: 30_001 }), ["swap-in"]);
    assert.deepEqual(overloadSignals({ ...calm, pswpin: 30_000 }), []);
    assert.deepEqual(overloadSignals({ ...calm, memAvailableKb: 3_000_000 }), ["memory"]);
    assert.deepEqual(overloadSignals({ ...calm, memAvailableMinKb: 3_000_000 }), ["memory"]);
    assert.deepEqual(overloadSignals({ ...calm, load1: 18.1 }), ["load"]);
    assert.deepEqual(overloadSignals({ ...calm, load1: 18 }), []);
    assert.deepEqual(overloadSignals({ t: calm.t, cores: 12, stories: [], slotsHeld: null, overload: [] }), []);
  });
});

describe("takeSample", () => {
  beforeEach(makeDir);
  afterEach(removeDir);

  it("leaves out the fields of missing files", () => {
    const procDir = procFixture({ meminfo: MEMINFO, loadavg: LOADAVG });
    const first = takeSample({ procDir, now: new Date("2026-12-07T10:00:00Z") });
    const second = takeSample({ procDir, prev: first.state, now: new Date("2026-12-07T10:00:30Z") });
    const { pswpin: _in, pswpout: _out, oomKill: _oom, ...memAndLoad } = calm;
    assert.deepEqual(second.sample, { ...memAndLoad, t: "2026-12-07T10:00:30.000Z", cores: availableParallelism() });
  });

  it("keeps the lower of the poll's minimum and its own reading as memAvailableMinKb", () => {
    const procDir = procFixture({ meminfo: MEMINFO });
    const at = (minAvailableKb: number) => takeSample({ procDir, minAvailableKb, now: new Date("2026-12-07T10:00:00Z") }).sample.memAvailableMinKb;
    assert.deepEqual([at(5_000_000), at(25_000_000)], [5_000_000, 20_000_000]);
  });

  it("the first sample has no deltas and the second has them", () => {
    const procDir = procFixture({ meminfo: MEMINFO, vmstat: VMSTAT(100, 200, 0), loadavg: LOADAVG });
    const first = takeSample({ procDir, stories: ["s1"], slotsHeld: 1, now: new Date("2026-12-07T10:00:00Z") });
    const { intervalS: _interval, pswpin: _in, pswpout: _out, oomKill: _oom, ...noDeltas } = calm;
    assert.deepEqual(first.sample, { ...noDeltas, cores: availableParallelism(), stories: ["s1"], slotsHeld: 1 });

    writeFileSync(join(procDir, "vmstat"), VMSTAT(100 + 60_000, 230, 2));
    const second = takeSample({ procDir, prev: first.state, now: new Date("2026-12-07T10:00:30Z") });
    assert.deepEqual(second.sample, { ...calm, t: "2026-12-07T10:00:30.000Z", pswpin: 60_000, pswpout: 30, oomKill: 2, cores: availableParallelism(), overload: ["oom", "swap-in"] });
  });
});

describe("the log", () => {
  beforeEach(makeDir);
  afterEach(removeDir);

  it("lives in the machine's folder, a file for each clone, named for its project", () => {
    const [acme, other] = [join(dir, "acme"), join(dir, "other")];
    mkdirSync(join(acme, ".runner"), { recursive: true });
    mkdirSync(other);
    writeFileSync(join(acme, ".runner", "project.json"), JSON.stringify({ name: "acme app" }));
    const [log, second] = [acme, other].map((root) => machineLoadLog(root, { STORY_RUNNER_MACHINE: "/machine" })) as [string, string];
    assert.match(log, /^\/machine\/machine-load\/acme-app-[0-9a-f]{8}\.jsonl$/);
    assert.match(second, /^\/machine\/machine-load\/other-[0-9a-f]{8}\.jsonl$/);
    // Another clone at the same path, as a second container has it, is another folder.
    const before = machineLoadLog(other, { STORY_RUNNER_MACHINE: "/machine" });
    mkdirSync(join(dir, "new"));
    rmSync(other, { recursive: true });
    renameSync(join(dir, "new"), other);
    assert.notEqual(machineLoadLog(other, { STORY_RUNNER_MACHINE: "/machine" }), before);
  });

  it("trimming keeps only the last 7 days", () => {
    const file = join(dir, "machine-load.jsonl");
    const at = (t: string) => JSON.stringify({ ...calm, t });
    writeFileSync(file, [at("2026-11-29T10:00:00.000Z"), at("2026-11-30T09:59:00.000Z"), at("2026-11-30T10:01:00.000Z"), at("2026-12-07T09:00:00.000Z")].join("\n") + "\n");
    trimSamples(file, new Date("2026-12-07T10:00:00Z"));
    assert.deepEqual(
      readSamples(file).map((s) => s.t),
      ["2026-11-30T10:01:00.000Z", "2026-12-07T09:00:00.000Z"],
    );
    assert.deepEqual(
      readSamples(file, "2026-12-01").map((s) => s.t),
      ["2026-12-07T09:00:00.000Z"],
    );
    assert.equal(latestSample(file)?.t, "2026-12-07T09:00:00.000Z");
    assert.equal(latestSample(join(dir, "missing.jsonl")), null);
  });

  it("drops a cut-off last line and throws on any other line that is not a sample", () => {
    const file = join(dir, "machine-load.jsonl");
    const sample = JSON.stringify({ ...calm, t: "2026-12-07T09:00:00.000Z" });
    writeFileSync(file, `${sample}\n{"t":"2026-12`);
    assert.deepEqual(readSamples(file).map((s) => s.t), ["2026-12-07T09:00:00.000Z"]);
    assert.equal(latestSample(file)?.t, "2026-12-07T09:00:00.000Z");
    writeFileSync(file, `not json\n${sample}\n`);
    assert.throws(() => readSamples(file), /machine-load\.jsonl:1: not a JSON line/);
    assert.throws(() => trimSamples(file), /not a JSON line/);
    writeFileSync(file, `{"memTotalKb":1}\n`);
    assert.throws(() => latestSample(file), /a line that is not a sample/);
  });

  it("reads the heavy runs of the heavy-run log with its test runs left out, and none from a missing log", () => {
    const file = join(dir, "heavy-runs.jsonl");
    const heavy = { checkout: "/c", command: "build.mjs", asked: "2026-12-07T09:00:00.000Z", waitedMs: 0, ranMs: 1, exit: 0, slotsHeld: 1, slots: 1 };
    const test = { ...heavy, kind: "test", command: "scripts/test.mjs a.test.ts", waitedMs: 4000 };
    writeFileSync(file, `${JSON.stringify(heavy)}\n${JSON.stringify(test)}\n`);
    assert.deepEqual(readHeavyRuns(file), [heavy]);
    assert.deepEqual([readHeavyRuns(join(dir, "missing.jsonl")), readHeavyRuns(null)], [[], []]);
    writeFileSync(file, `${JSON.stringify({ ...heavy, kind: "lint" })}\n${JSON.stringify(heavy)}\n`);
    assert.throws(() => readHeavyRuns(file), /heavy-runs\.jsonl:1: not a heavy run/);
  });

  it("the status line names memory, swap and load, and any tripped signal", () => {
    const sample = { ...calm, memTotalKb: 32_505_856, memAvailableKb: 12_897_485, swapTotalKb: 4_194_304, swapFreeKb: 2_936_013 };
    assert.equal(loadStatusLine(sample), "memory 12.3 GB available of 31 GB, swap 1.2 GB in use, load 3.4 on 12 cores");
    assert.equal(loadStatusLine({ ...sample, overload: ["swap-in"] }), "memory 12.3 GB available of 31 GB, swap 1.2 GB in use, load 3.4 on 12 cores; overloaded: swap-in");
  });
});

describe("startSampler", () => {
  beforeEach(makeDir);
  afterEach(removeDir);

  it("writes lines on a short interval and stops, its last line marked as an asked end", async () => {
    const procDir = procFixture({ meminfo: MEMINFO, vmstat: VMSTAT(1, 1, 0), loadavg: LOADAVG });
    const file = join(dir, "state", "machine-load.jsonl");
    const stop = startSampler({ file, intervalMs: 20, procDir, stories: () => ["a"], slotsHeld: () => 2 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    stop();
    const samples = readSamples(file);
    const count = samples.length;
    assert.ok(count >= 2, `expected at least two lines, got ${count}`);
    assert.deepEqual([samples[0]!.intervalS, samples[1]!.pswpin, samples[1]!.stories, samples[1]!.slotsHeld], [undefined, 0, ["a"], 2]);
    assert.deepEqual(samples.map((s) => s.ended), [...Array<undefined>(count - 1).fill(undefined), true]);
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(readFileSync(file, "utf8").trim().split("\n").length, count);
  });

  it("takes over the log an older version left in the clone, counts the other runners' stories, and drops another clone's log that nobody writes any more", () => {
    // Its settings name a folder of the test's own, for a run with no STORY_RUNNER_MACHINE to keep it out of the machine's.
    mkdirSync(join(dir, ".runner"));
    writeFileSync(join(dir, ".runner", "project.json"), JSON.stringify({ machine: { folder: join(dir, "machine") } }));
    const file = machineLoadLog(dir);
    const old =join(dir, "tmp", "state", "machine-load.jsonl");
    mkdirSync(dirname(old), { recursive: true });
    writeFileSync(old, `${JSON.stringify({ ...calm, t: new Date(Date.now() - 60_000).toISOString() })}\n`);
    mkdirSync(dirname(file), { recursive: true });
    const [gone, kept] = [`${file}.gone.jsonl`, `${file}.kept.jsonl`];
    for (const [name, days] of [[gone, 8], [kept, 6]] as const) {
      writeFileSync(name, "");
      const at = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      utimesSync(name, at, at);
    }
    try {
      let others = 3;
      const stop = startSampler({ mainRoot: dir, procDir: procFixture({ meminfo: MEMINFO }), stories: () => [], others: () => others, slotsHeld: () => null });
      others = 0;
      stop();
      assert.deepEqual(readSamples(file).map((s) => [s.memAvailableKb, s.others]), [[20_000_000, undefined], [20_000_000, 3], [20_000_000, undefined]]);
      assert.equal(existsSync(old), false);
      assert.deepEqual(readdirSync(dirname(file)).filter((name) => name.startsWith(basename(file))).sort(), [basename(file), basename(kept)]);
    } finally {
      for (const name of [file, gone, kept]) rmSync(name, { force: true });
    }
  });

  it("polls memory between lines and writes the lowest reading since the last line, which trips memory", () => {
    mock.timers.enable({ apis: ["setInterval", "Date"], now: Date.parse("2026-12-07T10:00:00Z") });
    try {
      const procDir = procFixture({ meminfo: MEMINFO, loadavg: LOADAVG });
      const file = join(dir, "state", "machine-load.jsonl");
      const stop = startSampler({ file, intervalMs: 30_000, pollMs: 2000, procDir, stories: () => [], slotsHeld: () => null });
      writeFileSync(join(procDir, "meminfo"), MEMINFO.replace("20000000", "1000000"));
      mock.timers.tick(2000);
      writeFileSync(join(procDir, "meminfo"), MEMINFO);
      mock.timers.tick(28_000);
      mock.timers.tick(30_000);
      stop();
      const lines = readSamples(file).map((x) => [x.memAvailableKb, x.memAvailableMinKb, x.overload]);
      assert.deepEqual(lines, [[20_000_000, undefined, []], [20_000_000, 1_000_000, ["memory"]], [20_000_000, 20_000_000, []], [20_000_000, 20_000_000, []]]);
    } finally {
      mock.timers.reset();
    }
  });

  it("names each stop with a story under way in the runner's log, with its start and length, and no asked end", () => {
    const start = Date.parse("2026-12-23T10:00:00Z");
    const after = (min: number) => new Date(start + min * 60_000);
    mock.timers.enable({ apis: ["setInterval", "Date"], now: start });
    try {
      const file = join(dir, "machine-load.jsonl");
      const log: string[] = [];
      let stories = ["a", "b"];
      const run = () => startSampler({ file, procDir: procFixture({ meminfo: MEMINFO }), stories: () => stories, slotsHeld: () => null, onStop: (stop) => log.push(stopLine(stop, new Date())) });
      /** The clock at `min`, as a machine that slept finds it: no timer has fired meanwhile. */
      const wake = (min: number) => mock.timers.setTime(after(min).getTime());
      const died = run();
      wake(120); // the machine sleeps for two hours
      mock.timers.tick(30_000);
      died(true); // the runner fails, and the next starts an hour later
      wake(180);
      const reloaded = run();
      wake(190);
      stories = [];
      reloaded(); // it wakes from ten more minutes into a reload, its slots already empty
      wake(400);
      const idle = run();
      wake(500);
      idle();
      const at = (min: number) => logStamp(after(min));
      assert.deepEqual(log, [
        `the machine or the runner stopped for 2h 01m from ${at(0)}, with a, b under way`,
        `the machine or the runner stopped for 59m 30s from ${at(120)}, with a, b under way`,
        `the machine or the runner stopped for 10m 00s from ${at(180)}, with a, b under way`,
      ]);
    } finally {
      mock.timers.reset();
    }
  });
});
