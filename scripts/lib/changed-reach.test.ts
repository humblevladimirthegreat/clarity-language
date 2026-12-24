/** Tests for scripts/lib/changed-reach.ts: which tests a change reaches past its direct importers. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { changedReach } from "./changed-reach.ts";
import { readImportGraph } from "./test-imports.ts";

const GRAPH = new Map([
  ["src/a.test.ts", ["src/a.ts"]],
  ["src/b.test.ts", ["src/b.ts"]],
  ["src/c.test.ts", ["src/c.ts"]],
  ["src/c.ts", ["src/b.ts"]],
  ["src/b.ts", ["src/a.ts"]],
  ["src/a.ts", []],
]);

describe("changedReach", () => {
  it("adds the test beside each importer, and names the tests farther off", () => {
    assert.deepEqual(changedReach(["src/a.ts"], ["src/a.test.ts"], GRAPH, 10), { near: ["src/b.test.ts"], left: ["src/c.test.ts"] });
  });

  it("only names them for a source with more importers than the cap", () => {
    assert.deepEqual(changedReach(["src/a.ts"], ["src/a.test.ts"], GRAPH, 0), { near: [], left: ["src/b.test.ts", "src/c.test.ts"] });
  });

  it("gives nothing for a changed test, a doc, or a source whose tests all run", () => {
    assert.deepEqual(changedReach(["src/a.test.ts", "docs/x.md", "src/c.ts"], ["src/c.test.ts"], GRAPH, 10), { near: [], left: [] });
  });

  it("runs or names word-shape.test.ts for a change of the word grammar or its shape functions", () => {
    const test = "src/forms/word-shape.test.ts";
    const graph = readImportGraph([test, "src/forms/word.test.ts"], REPO_ROOT);
    assert.ok(changedReach(["src/forms/word-shape-fns.ts"], [], graph, 10).near.includes(test));
    const { near, left } = changedReach(["src/forms/word.peggy"], [], graph, 10);
    assert.ok(near.includes("src/forms/word.test.ts") && [...near, ...left].includes(test));
  });
});
