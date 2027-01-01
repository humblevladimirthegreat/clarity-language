import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { CLUSTER_FACTOR, SPLIT_TOKENS, clusterLines, clusterReport, clusterText, followUpLines, parseClusterPath } from "./cluster-size.ts";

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

  it("sizes the files that are there, and names each argument that is none", () => {
    const here = join(REPO_ROOT, "scripts/lib/cluster-size.ts");
    const gone = join(REPO_ROOT, "scripts/lib/no-such-file.ts");
    const { lines, wrong } = clusterReport([gone, `${here}:1-2`, join(REPO_ROOT, "scripts"), `${here}:9-3`, here], () => 1000);
    assert.match(lines[0]!, /^cluster: 2 paths, ~2k tokens read/);
    assert.deepEqual(wrong.map((line) => JSON.parse(line.slice(line.indexOf('"')))), [gone, join(REPO_ROOT, "scripts"), `${here}:9-3`]);
    assert.deepEqual(clusterReport([gone], () => 1000).lines, []);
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
