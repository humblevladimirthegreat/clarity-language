import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import {
  latestSample,
  loadStatusLine,
  machineLoadLog,
  overloadSignals,
  parseLoadavg,
  parseMeminfo,
  parseVmstat,
  readSamples,
  startSampler,
  takeSample,
  trimSamples,
  type LoadSample,
} from "./machine-load.ts";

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
  it("a calm sample trips none", () => {
    assert.deepEqual(overloadSignals(calm), []);
  });

  it("each signal trips on its own fixture", () => {
    assert.deepEqual(overloadSignals({ ...calm, oomKill: 1 }), ["oom"]);
    assert.deepEqual(overloadSignals({ ...calm, pswpin: 30_001 }), ["swap-in"]);
    assert.deepEqual(overloadSignals({ ...calm, pswpin: 30_000 }), []);
    assert.deepEqual(overloadSignals({ ...calm, memAvailableKb: 3_000_000 }), ["memory"]);
    assert.deepEqual(overloadSignals({ ...calm, load1: 18.1 }), ["load"]);
    assert.deepEqual(overloadSignals({ ...calm, load1: 18 }), []);
  });

  it("a sample without the fields trips none", () => {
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
    assert.equal(second.sample.intervalS, 30);
    for (const key of ["pswpin", "pswpout", "oomKill"] as const) assert.equal(key in second.sample, false);
    assert.equal(second.sample.memAvailableKb, 20_000_000);
    assert.equal(second.sample.load1, 3.4);
  });

  it("the first sample has no deltas and the second has them", () => {
    const procDir = procFixture({ meminfo: MEMINFO, vmstat: VMSTAT(100, 200, 0), loadavg: LOADAVG });
    const first = takeSample({ procDir, stories: ["s1"], slotsHeld: 1, now: new Date("2026-12-07T10:00:00Z") });
    assert.equal("intervalS" in first.sample, false);
    assert.equal("pswpin" in first.sample, false);
    assert.equal(first.sample.cores, availableParallelism());
    assert.deepEqual(first.sample.stories, ["s1"]);
    assert.equal(first.sample.slotsHeld, 1);

    writeFileSync(join(procDir, "vmstat"), VMSTAT(100 + 60_000, 230, 2));
    const second = takeSample({ procDir, prev: first.state, now: new Date("2026-12-07T10:00:30Z") });
    assert.equal(second.sample.intervalS, 30);
    assert.equal(second.sample.pswpin, 60_000);
    assert.equal(second.sample.pswpout, 30);
    assert.equal(second.sample.oomKill, 2);
    assert.deepEqual(second.sample.overload, ["oom", "swap-in"]);
  });
});

describe("the log", () => {
  beforeEach(makeDir);
  afterEach(removeDir);

  it("lives in the main checkout's tmp/state", () => {
    assert.equal(machineLoadLog("/repo"), "/repo/tmp/state/machine-load.jsonl");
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

  it("the status line names memory, swap and load, and any tripped signal", () => {
    const sample = { ...calm, memTotalKb: 32_505_856, memAvailableKb: 12_897_485, swapTotalKb: 4_194_304, swapFreeKb: 2_936_013 };
    assert.equal(loadStatusLine(sample), "memory 12.3 GB available of 31 GB, swap 1.2 GB in use, load 3.4 on 12 cores");
    assert.equal(loadStatusLine({ ...sample, overload: ["swap-in"] }), "memory 12.3 GB available of 31 GB, swap 1.2 GB in use, load 3.4 on 12 cores; overloaded: swap-in");
  });
});

describe("startSampler", () => {
  beforeEach(makeDir);
  afterEach(removeDir);

  it("writes lines on a short interval and stops", async () => {
    const procDir = procFixture({ meminfo: MEMINFO, vmstat: VMSTAT(1, 1, 0), loadavg: LOADAVG });
    const file = join(dir, "state", "machine-load.jsonl");
    const stop = startSampler({ file, intervalMs: 20, procDir, stories: () => ["a"], slotsHeld: () => 2 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    stop();
    const count = readSamples(file).length;
    assert.ok(count >= 2, `expected at least two lines, got ${count}`);
    const [first, second] = readSamples(file);
    assert.equal("intervalS" in first!, false);
    assert.equal(second!.pswpin, 0);
    assert.deepEqual(second!.stories, ["a"]);
    assert.equal(second!.slotsHeld, 2);
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(readFileSync(file, "utf8").trim().split("\n").length, count);
  });
});
