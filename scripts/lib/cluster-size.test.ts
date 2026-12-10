import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLUSTER_FACTOR, SPLIT_TOKENS, clusterLines, clusterText, parseClusterPath } from "./cluster-size.ts";

describe("cluster size", () => {
  it("reads PATH and PATH:START-END, and refuses a range out of order", () => {
    assert.deepEqual(parseClusterPath("scripts/a.ts"), { path: "scripts/a.ts" });
    assert.deepEqual(parseClusterPath("docs/q.md:10-40"), { path: "docs/q.md", start: 10, end: 40 });
    assert.equal(parseClusterPath("docs/q.md:40-10"), null);
    assert.equal(parseClusterPath("docs/q.md:0-3"), null);
  });

  it("takes a range's lines, inclusive, or the whole text", () => {
    const text = ["one", "two", "three", "four"].join("\n");
    assert.equal(clusterText({ path: "x" }, text), text);
    assert.equal(clusterText({ path: "x", start: 2, end: 3 }, text), "two\nthree");
  });

  it("sizes a cluster as its tokens read times the factor, largest path first", () => {
    const lines = clusterLines([
      { label: "a.ts", tokens: 2000 },
      { label: "b.ts", tokens: 6000 },
    ]);
    assert.equal(lines[0], `cluster: 2 paths, ~8k tokens read, size ~${Math.round((8000 * CLUSTER_FACTOR) / 1000)}k (× ${CLUSTER_FACTOR})`);
    assert.deepEqual(lines.slice(1), ["  ~6k  b.ts", "  ~2k  a.ts"]);
  });

  it("says to split a cluster past the split size, and not one below it", () => {
    const over = Math.ceil(SPLIT_TOKENS / CLUSTER_FACTOR) + 1000;
    assert.match(clusterLines([{ label: "big.ts", tokens: over }]).at(-1)!, /^over ~100k: split it/);
    assert.ok(!clusterLines([{ label: "small.ts", tokens: 1000 }]).some((l) => l.startsWith("over")));
  });
});
