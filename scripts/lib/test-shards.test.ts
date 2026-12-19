import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  addCompareRun,
  compareLines,
  formatTimes,
  measuredLoads,
  memoryLines,
  ownsProcess,
  packShards,
  packsWorse,
  parseLoads,
  parseSuiteRecord,
  parseTimes,
  planShards,
  processPlanFlag,
  readRunMemory,
  readRunTimes,
  shardGroupOf,
  shardLines,
  slowestTestLines,
  updateLoads,
  updateTimes,
  type CompareSide,
} from "./test-shards.js";

describe("test shards", () => {
  it("packs the slow files apart and fills up with the rest, every file exactly once", () => {
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const times = new Map([["b", 60], ["c", 20], ["f", 20], ["g", 18]]);
    const shards = packShards(files, times, 4);
    assert.deepEqual(shards, [["b"], ["c"], ["f"], ["a", "d", "e", "g", "h"]]);
  });

  it("keeps a shard group's files in one shard, weighed as one unit, and reads the group line", () => {
    const files = ["a", "b", "c", "d", "e", "f"];
    const times = new Map([["a", 30], ["b", 10], ["c", 10], ["d", 10], ["e", 25], ["f", 5]]);
    const groups = new Map([["b", "cache"], ["d", "cache"], ["f", "cache"]]);
    const shards = packShards(files, times, 3, groups);
    assert.deepEqual(shards, [["a"], ["b", "c", "d", "f"], ["e"]]);
    assert.deepEqual(packShards(["b", "d"], times, 4, groups), [["b", "d"]]);
    assert.equal(shardGroupOf('import x from "y";\n// test-shard-group: helper-data\n'), "helper-data");
    assert.equal(shardGroupOf("// test-shard-group:\n// not test-shard-group: x\n"), undefined);
  });

  it("puts the files that own a process in one last shard of their own, in their order, and makes no empty shard", () => {
    const times = new Map([["a", 30], ["c", 10]]);
    const own = new Set(["b", "e"]);
    assert.deepEqual(planShards(["a", "b", "c", "d", "e"], times, 2, new Map(), own), [
      { files: ["a"], own: false, parser: false },
      { files: ["c", "d"], own: false, parser: false },
      { files: ["b", "e"], own: true, parser: false },
    ]);
    assert.deepEqual(planShards(["b", "e"], times, 4, new Map(), own), [{ files: ["b", "e"], own: true, parser: false }]);
    assert.deepEqual(planShards(["a", "c"], times, 4, new Map(), own), [{ files: ["a"], own: false, parser: false }, { files: ["c"], own: false, parser: false }]);
    // A grouped file that owns a process leaves its group: the rest of the group still shares one shard.
    const groups = new Map([["a", "cache"], ["b", "cache"], ["c", "cache"]]);
    assert.deepEqual(planShards(["a", "b", "c"], times, 4, groups, new Set(["b"])), [{ files: ["a", "c"], own: false, parser: false }, { files: ["b"], own: true, parser: false }]);
    assert.equal(ownsProcess('import x from "y";\n// test-process: own\n'), true);
    assert.equal(ownsProcess("// test-process: shared\n// not test-process: own\n"), false);
  });

  it("packs the files that import the parser apart, splitting the shards so the slowest is fastest, a group whole", () => {
    const files = ["p1", "p2", "p3", "q1", "q2", "q3", "g1", "g2"];
    const times = new Map([["p1", 30], ["p2", 20], ["p3", 10], ["q1", 5], ["q2", 5], ["q3", 5], ["g1", 4], ["g2", 4]]);
    const parser = new Set(["p1", "p2", "p3", "g2"]);
    const groups = new Map([["g1", "cache"], ["g2", "cache"]]);
    const shards = planShards(files, times, 4, groups, new Set(["q3"]), parser);
    assert.deepEqual(shards, [
      { files: ["p1"], own: false, parser: true },
      { files: ["p2"], own: false, parser: true },
      { files: ["p3", "g1", "g2"], own: false, parser: true },
      { files: ["q1", "q2"], own: false, parser: false },
      { files: ["q3"], own: true, parser: false },
    ]);
    // Files of one kind, or one shard, are not split; on a tie the fewer parser shards win.
    assert.deepEqual(planShards(["p1", "p3"], times, 1, new Map(), new Set(), new Set(["p1"])), [{ files: ["p1", "p3"], own: false, parser: true }]);
    assert.deepEqual(planShards(["p1", "p2"], times, 2, new Map(), new Set(), new Set(["p1", "p2"])), [
      { files: ["p1"], own: false, parser: true },
      { files: ["p2"], own: false, parser: true },
    ]);
    assert.deepEqual(planShards(["q1", "q2", "p3"], times, 3, new Map(), new Set(), new Set(["p3"])), [
      { files: ["p3"], own: false, parser: true },
      { files: ["q1"], own: false, parser: false },
      { files: ["q2"], own: false, parser: false },
    ]);
  });

  it("reads each shard's recorded times and prints them by shard number", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-shards-"));
    try {
      const log = (n: number, files: Record<string, number>, shard?: object) => writeFileSync(join(dir, `test-times-${n}.json`), JSON.stringify({ files, tests: {}, shard }));
      log(10, { "own.test.ts": 2 }, { wall: 3, load: null, own: true, parser: false, rssMb: 90 });
      log(2, { "a.test.ts": 4, "b.test.ts": 6 }, { wall: 30.25, load: 12.5, own: false, parser: true, rssMb: 2100 });
      log(3, { "d.test.ts": 4 }, { wall: 9, load: 1.5, own: false, parser: false, rssMb: 600 });
      log(1, { "c.test.ts": 1 });
      assert.deepEqual(shardLines(readRunTimes(dir).shards), [
        "shard  files  parser   test s   load s   wall s  peak MB",
        "    2      2  yes        10.0     12.5     30.3     2100",
        "    3      1  no          4.0      1.5      9.0      600",
        "   10      1  no own      2.0        -      3.0      90*",
        "slowest shard 30.3 s wall; summed over the shards, 14.0 s loading of 42.3 s wall; the shared shards peaked at 2700 MB together, at most",
      ]);
      // Per file, each kind's load over its shared shards; a row moves only on a change of more than half.
      const measured = measuredLoads(readRunTimes(dir).shards);
      assert.deepEqual(measured, { parser: 6.25, other: 1.5 });
      assert.deepEqual(updateLoads({ parser: 5, other: 0 }, measured), { parser: 5, other: 1.5 });
      assert.deepEqual(updateLoads({ parser: 2, other: 1.5 }, { parser: 6.25 }), { parser: 6.25, other: 1.5 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("weighs each file's load by its kind, and fills a parser shard's room with files that do not import the parser", () => {
    const times = new Map([["p1", 10], ["p2", 10], ["q1", 12], ["q2", 4], ["q3", 4]]);
    const parser = new Set(["p1", "p2"]);
    assert.deepEqual(planShards(["p1", "p2", "q1", "q2", "q3"], times, 3, new Map(), new Set(), parser, { parser: 2, other: 0 }), [
      { files: ["p1", "q2"], own: false, parser: true },
      { files: ["p2", "q3"], own: false, parser: true },
      { files: ["q1"], own: false, parser: false },
    ]);
    const text = formatTimes(new Map([["a", 3]]), 90, { parser: 0.34, other: 0.08 });
    assert.match(text, /\n@suite\t90\n@load-parser\t0\.34\n@load-other\t0\.08\na\t3\n$/);
    assert.deepEqual([parseLoads(text), [...parseTimes(text)], parseSuiteRecord(text)], [{ parser: 0.34, other: 0.08 }, [["a", 3]], 90]);
    assert.deepEqual(parseLoads("a\t3\n"), { parser: 0, other: 0 });
  });

  it("with no times it deals the files round; never more shards than files", () => {
    assert.deepEqual(packShards(["a", "b", "c", "d", "e"], new Map(), 2), [["a", "c", "e"], ["b", "d"]]);
    assert.deepEqual(packShards(["a", "b"], new Map(), 4), [["a"], ["b"]]);
    assert.deepEqual(packShards([], new Map(), 4), [[]]);
  });

  it("reads a union merge: comments skipped, the slower of two rows for a path, bad rows dropped", () => {
    const merged = "# header\nx.test.ts\t5\ny.test.ts\t9\n# header\nx.test.ts\t8\nz.test.ts\tsoon\n\n";
    assert.deepEqual([...parseTimes(merged)], [["x.test.ts", 8], ["y.test.ts", 9]]);
    const text = formatTimes(parseTimes(merged));
    assert.match(text, /^(# .*\n){4}x\.test\.ts\t8\ny\.test\.ts\t9\n$/);
    assert.deepEqual(parseTimes(text), parseTimes(merged));
  });

  it("keeps the suite record apart from the file rows: the higher of two after a union merge, written after the header", () => {
    const merged = "# header\n@suite\t420\nx.test.ts\t5\n@suite\t460\n";
    assert.deepEqual([...parseTimes(merged)], [["x.test.ts", 5]]);
    assert.equal(parseSuiteRecord(merged), 460);
    assert.equal(parseSuiteRecord("x.test.ts\t5\n"), undefined);
    assert.match(formatTimes(parseTimes(merged), 455), /^(# .*\n){4}@suite\t455\nx\.test\.ts\t5\n$/);
  });

  it("updates a row only on a real change, lists a file once it is slow, and drops gone or fast files", () => {
    const recorded = new Map([["same", 10], ["slower", 10], ["fast-now", 10], ["gone", 10], ["not-run", 10]]);
    const measured = new Map([["same", 12.4], ["slower", 21.6], ["fast-now", 0.3], ["gone", 10], ["new-slow", 4.4], ["new-fast", 1.2]]);
    const next = updateTimes(recorded, measured, (path) => path !== "gone");
    assert.deepEqual([...next].sort(), [["new-slow", 4], ["not-run", 10], ["same", 10], ["slower", 22]]);
  });

  it("calls new rows worse only when their slowest predicted shard is slower than the old rows'", () => {
    assert.equal(packsWorse([83, 96, 93, 95], [107, 82, 82, 97]), true);
    assert.equal(packsWorse([83, 96, 93, 95], [90, 96, 90, 90]), false);
    assert.equal(packsWorse([100, 20], [60, 60]), false);
    assert.equal(packsWorse([], [5]), true);
  });

  it("--times reads only its own logs and lists each test's milliseconds, slowest first", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-shards-"));
    try {
      writeFileSync(join(dir, "test-times-1.json"), JSON.stringify({ files: { "full.test.ts": 9 }, tests: { "full.test.ts :: x": 9 } }));
      writeFileSync(join(dir, "named-times-1.json"), JSON.stringify({ files: { "a.test.ts": 1.5 }, tests: { "a.test.ts :: fast": 0.0123, "a.test.ts :: slow": 1.4 } }));
      const { tests } = readRunTimes(dir, "named-times-*.json");
      assert.deepEqual(slowestTestLines(tests), ["   1400 ms  a.test.ts :: slow", "     12 ms  a.test.ts :: fast"]);
      assert.deepEqual([...readRunTimes(dir).files.keys()], ["full.test.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("skips a log that is not JSON and tells an empty one (a shard stopped before its end) from a cut one", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-shards-"));
    try {
      writeFileSync(join(dir, "test-times-1.json"), JSON.stringify({ files: { "a.test.ts": 2 } }));
      writeFileSync(join(dir, "test-times-2.json"), "");
      writeFileSync(join(dir, "test-times-3.json"), '{"files": {"b.test');
      const run = readRunTimes(dir);
      assert.equal(run.logs, 3);
      assert.deepEqual(run.skipped, ["test-times-2.json", "test-times-3.json"]);
      assert.deepEqual(run.skippedEmpty, ["test-times-2.json"]);
      assert.deepEqual([...run.files.keys()], ["a.test.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("--memory lists each shard's heap and the files that kept the most, skipping a cut log and a shard with no test", () => {
    const dir = mkdtempSync(join(tmpdir(), "test-shards-"));
    try {
      writeFileSync(join(dir, "test-memory-1.json"), JSON.stringify({ loadMb: 900, files: { "a.test.ts": 40, "b.test.ts": -10, "c.test.ts": 700 }, maxRssMb: 3000 }));
      writeFileSync(join(dir, "test-memory-2.json"), JSON.stringify({ loadMb: null, files: {}, maxRssMb: 60 }));
      writeFileSync(join(dir, "test-memory-3.json"), '{"loadMb": 1');
      assert.deepEqual(memoryLines(readRunMemory(dir), 2), [
        "shard  load MB  end MB  peak MB",
        "    1      900    1630     3000",
        "",
        "kept MB  shard  file",
        "    700      1  c.test.ts",
        "     40      1  a.test.ts",
        "2 of 3 files, most heap kept past their tests first (after a full collection; a later file may free it)",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("--compare takes each test's median per side, slowest old first, and sets the full run beside the alone time", () => {
    const old: CompareSide = { file: [], tests: new Map() };
    const next: CompareSide = { file: [], tests: new Map() };
    for (const [slow, file] of [[3, 3.1], [1, 1.1], [2, 2.1]] as const) addCompareRun(old, "a.compare-old.ts", { files: { "a.compare-old.ts": file }, tests: { "a.compare-old.ts :: slow": slow, "a.compare-old.ts :: gone": 0.1, "b.test.ts :: other": 9 } });
    for (const file of [0.5, 0.7]) addCompareRun(next, "a.test.ts", { files: { "a.test.ts": file }, tests: { "a.test.ts :: slow": file - 0.1 } });
    assert.deepEqual(compareLines(old, next, 2.4), [
      "  old ms   new ms  test",
      "    2000      500  slow",
      "     100        -  gone",
      "file: 2.10 s old, 0.60 s new, alone (median of 2 runs each, alternating)",
      "last full npm test: 2.40 s, 4.0× the new alone time: set a target from it",
    ]);
    assert.match(compareLines(old, next, undefined).at(-1)!, /^not in the last full npm test's times/);
    old.git = [12, 12, 12];
    next.git = [0, 0];
    assert.equal(compareLines(old, next, 2.4)[4], "git starts: 12 old, 0 new (median per run of the file)");
  });

  it("finds a flag that changes a run's process plan, in any of its spellings, and no other", () => {
    assert.equal(processPlanFlag(["--test-force-exit", "--test-isolation=process"]), "--test-isolation");
    assert.equal(processPlanFlag(["--experimental-test-isolation", "process"]), "--experimental-test-isolation");
    assert.equal(processPlanFlag(["--test-concurrency=8"]), "--test-concurrency");
    assert.equal(processPlanFlag(["--test-name-pattern=isolation", "--test-isolationx", "--test-timeout=5"]), null);
  });
});
