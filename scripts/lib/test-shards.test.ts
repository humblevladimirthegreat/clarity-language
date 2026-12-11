import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { DEFAULT_SECONDS, formatTimes, packShards, parseTimes, readRunTimes, shardGroupOf, slowestTestLines, updateTimes } from "./test-shards.js";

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
    assert.match(text, /^# .*\n# .*\nx\.test\.ts\t8\ny\.test\.ts\t9\n$/);
    assert.deepEqual(parseTimes(text), parseTimes(merged));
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
});
