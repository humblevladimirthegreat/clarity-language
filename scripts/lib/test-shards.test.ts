import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  DEFAULT_SECONDS,
  addCompareRun,
  compareLines,
  formatTimes,
  ownsProcess,
  packShards,
  parseSuiteRecord,
  parseTimes,
  planShards,
  processPlanFlag,
  readRunTimes,
  shardGroupOf,
  slowestTestLines,
  updateTimes,
  type CompareSide,
} from "./test-shards.js";

describe("test shards", () => {
  it("packs the slow files apart and fills up with the rest, every file exactly once", () => {
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const times = new Map([["b", 60], ["c", 20], ["f", 20], ["g", 18]]);
    const shards = packShards(files, times, 4);
    assert.deepEqual(shards, [["b"], ["c"], ["f"], ["a", "d", "e", "g", "h"]]);
    assert.deepEqual(shards.flat().sort(), files);
    assert.deepEqual(packShards(files, times, 4), shards);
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
      { files: ["a"], own: false },
      { files: ["c", "d"], own: false },
      { files: ["b", "e"], own: true },
    ]);
    assert.deepEqual(planShards(["b", "e"], times, 4, new Map(), own), [{ files: ["b", "e"], own: true }]);
    assert.deepEqual(planShards(["a", "c"], times, 4, new Map(), own), [{ files: ["a"], own: false }, { files: ["c"], own: false }]);
    // A grouped file that owns a process leaves its group: the rest of the group still shares one shard.
    const groups = new Map([["a", "cache"], ["b", "cache"], ["c", "cache"]]);
    assert.deepEqual(planShards(["a", "b", "c"], times, 4, groups, new Set(["b"])), [{ files: ["a", "c"], own: false }, { files: ["b"], own: true }]);
    assert.equal(ownsProcess('import x from "y";\n// test-process: own\n'), true);
    assert.equal(ownsProcess("// test-process: shared\n// not test-process: own\n"), false);
  });

  it("with no times it deals the files round; never more shards than files", () => {
    assert.deepEqual(packShards(["a", "b", "c", "d", "e"], new Map(), 2), [["a", "c", "e"], ["b", "d"]]);
    assert.deepEqual(packShards(["a", "b"], new Map(), 4), [["a"], ["b"]]);
    assert.deepEqual(packShards([], new Map(), 4), [[]]);
    assert.ok(DEFAULT_SECONDS > 0);
  });

  it("reads a union merge: comments skipped, the slower of two rows for a path, bad rows dropped", () => {
    const merged = "# header\nx.test.ts\t5\ny.test.ts\t9\n# header\nx.test.ts\t8\nz.test.ts\tsoon\n\n";
    assert.deepEqual([...parseTimes(merged)], [["x.test.ts", 8], ["y.test.ts", 9]]);
    const text = formatTimes(parseTimes(merged));
    assert.match(text, /^(# .*\n){3}x\.test\.ts\t8\ny\.test\.ts\t9\n$/);
    assert.deepEqual(parseTimes(text), parseTimes(merged));
  });

  it("keeps the suite record apart from the file rows: the higher of two after a union merge, written after the header", () => {
    const merged = "# header\n@suite\t420\nx.test.ts\t5\n@suite\t460\n";
    assert.deepEqual([...parseTimes(merged)], [["x.test.ts", 5]]);
    assert.equal(parseSuiteRecord(merged), 460);
    assert.equal(parseSuiteRecord("x.test.ts\t5\n"), undefined);
    assert.match(formatTimes(parseTimes(merged), 455), /^(# .*\n){3}@suite\t455\nx\.test\.ts\t5\n$/);
  });

  it("updates a row only on a real change, lists a file once it is slow, and drops gone or fast files", () => {
    const recorded = new Map([["same", 10], ["slower", 10], ["fast-now", 10], ["gone", 10], ["not-run", 10]]);
    const measured = new Map([["same", 12.4], ["slower", 21.6], ["fast-now", 0.3], ["gone", 10], ["new-slow", 4.4], ["new-fast", 1.2]]);
    const next = updateTimes(recorded, measured, (path) => path !== "gone");
    assert.deepEqual([...next].sort(), [["new-slow", 4], ["not-run", 10], ["same", 10], ["slower", 22]]);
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
