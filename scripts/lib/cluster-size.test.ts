import assert from "node:assert/strict";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import { CLUSTER_FACTOR, SPLIT_TOKENS, clusterLines, clusterText, followUpLines, parseClusterPath, shortListLines } from "./cluster-size.ts";

describe("cluster size", () => {
  it("reads PATH and PATH:START-END, and refuses a range out of order", () => {
    assert.deepEqual(parseClusterPath("scripts/a.ts"), { path: "scripts/a.ts" });
    assert.deepEqual(parseClusterPath("docs/q.md:10-40"), { path: "docs/q.md", start: 10, end: 40 });
    assert.equal(parseClusterPath("docs/q.md:40-10"), null);
    assert.equal(parseClusterPath("docs/q.md:0-3"), null);
  });

  it("reads new:PATH as a file not yet written, after the folder the command line resolved it against too", () => {
    assert.deepEqual(parseClusterPath("new:scripts/a.ts"), { path: resolve("scripts/a.ts"), fresh: true });
    assert.deepEqual(parseClusterPath("/repo/new:scripts/a.ts"), { path: "/repo/scripts/a.ts", fresh: true });
    assert.deepEqual(parseClusterPath("/repo/new:/other/a.ts"), { path: "/other/a.ts", fresh: true });
  });

  it("says a list with no test file and no new file is probably short", () => {
    assert.match(shortListLines([{ path: "scripts/a.ts" }]).join(), /^no test file and no new file listed, .* as new:PATH$/);
    assert.deepEqual(shortListLines([{ path: "scripts/a.ts" }, { path: "scripts/a.test.ts", start: 1, end: 9 }]), []);
    assert.deepEqual(shortListLines([{ path: "scripts/a.ts" }, { path: "/repo/scripts/b.ts", fresh: true }]), []);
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

  it("names the open follow-ups on the cluster's files, by whole path and only under Items", () => {
    const page = [
      "# Follow-ups",
      "- an intro bullet on `src/a.ts`",
      "## Items",
      "",
      "- one: `f` in `src/a.ts:12`",
      "- two: `src/a.tsx`, `src/a.ts.md` and `x/src/a.ts`",
      `- three: \`src/b.ts\` ${"x".repeat(300)}`,
      "## Other",
      "- four: `src/a.ts`",
    ].join("\n");
    assert.deepEqual(followUpLines(page, ["src/a.ts"]), ["open follow-up, docs/backlog/follow-ups.md:5: one: `f` in `src/a.ts:12`"]);
    const long = followUpLines(page, ["src/b.ts"]);
    assert.equal(long.length, 1);
    assert.ok(long[0]!.endsWith("x…") && long[0]!.length < 260);
    assert.deepEqual(followUpLines(page, ["src/c.ts"]), []);
  });

  it("prints at most five follow-ups, then a count of the rest", () => {
    const items = Array.from({ length: 7 }, (_, i) => `- ${i}: \`src/a.ts\``);
    const lines = followUpLines(["## Items", ...items].join("\n"), ["src/a.ts"]);
    assert.equal(lines.length, 6);
    assert.equal(lines.at(-1), "and 2 more in docs/backlog/follow-ups.md");
  });
});
