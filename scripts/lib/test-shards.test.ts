import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_SECONDS, formatTimes, packShards, parseTimes, updateTimes } from "./test-shards.js";

describe("test shards", () => {
  it("packs the slow files apart and fills up with the rest, every file exactly once", () => {
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const times = new Map([["b", 60], ["c", 20], ["f", 20], ["g", 18]]);
    const shards = packShards(files, times, 4);
    assert.deepEqual(shards, [["b"], ["c"], ["f"], ["a", "d", "e", "g", "h"]]);
    assert.deepEqual(shards.flat().sort(), files);
    assert.deepEqual(packShards(files, times, 4), shards);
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
});
