import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { mergeAttributes } from "../merge-drivers/attributes.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { MERGE_SAFE_PATHS } from "./run-queue-slots.ts";
import { AREAS, areaOf, bucketByArea, isArea, undeclaredAreas } from "./story-areas.ts";

describe("areaOf", () => {
  it("gives each path its area, the more specific of two patterns, or none", () => {
    const cases: [string, string | null][] = [
      ["docs/grammar/beginner/clause.md", "language"],
      ["src/interpret/solve.ts", "engine"],
      ["data/claritish-flows.json", "learner"],
      ["scripts/run-queue.ts", "workflow"],
      ["scripts/lib/verify.ts", "tooling"],
      // `docs/grammar/` is language's, `docs/grammar/claritish/` and `docs/grammar/.vitepress/` learner's.
      ["docs/grammar/claritish/lesson-1.md", "learner"],
      ["docs/grammar/.vitepress/config.ts", "learner"],
      // The sidebar's reading order, inside `.vitepress/`, is language's again.
      ["docs/grammar/.vitepress/lib/reading-order.json", "language"],
      // `scripts/` is tooling's catch-all, `scripts/lib/backlog*` workflow's.
      ["scripts/lib/backlog-queue.ts", "workflow"],
      // `docs/meta/` is tooling's, a grammar editor note language's, the ledger no area's.
      ["docs/meta/grammar-docs.md", "language"],
      ["docs/meta/optimization-ledger.md", null],
      ["docs/backlog/stories/x.md", null],
      ["AGENTS.md", null],
      ["src/round-trip/spell-ratchet-ok.txt", null],
      ["nowhere/else.txt", null],
    ];
    assert.deepEqual(
      cases.map(([path]) => [path, areaOf(path)]),
      cases,
    );
  });

  it("keeps every merge-safe path among the no-area paths", () => {
    for (const path of MERGE_SAFE_PATHS) assert.equal(areaOf(path), null, `${path} is merge-safe but has an area; add it to NO_AREA_PATTERNS`);
  });

  it("keeps every merge=union pattern of .gitattributes among the no-area paths", () => {
    const attributes = readFileSync(join(REPO_ROOT, ".gitattributes"), "utf8");
    for (const { pattern, merge } of mergeAttributes(attributes)) {
      // A file the pattern matches, its `*` read as one name.
      const sample = pattern.replace(/^\//, "").replaceAll("*", "x");
      if (merge === "union") assert.equal(areaOf(sample), null, `${pattern} is merge=union but ${sample} has an area; add it to NO_AREA_PATTERNS`);
    }
  });
});

describe("bucketByArea", () => {
  it("sorts paths by area, in AREAS order, apart from the no-area and unowned paths", () => {
    const b = bucketByArea(["scripts/run-queue.ts", "docs/grammar/clause.md", "docs/backlog/x.md", "nowhere.txt"]);
    assert.deepEqual({ ...b, areas: [...b.areas] }, { areas: [["language", ["docs/grammar/clause.md"]], ["workflow", ["scripts/run-queue.ts"]]], none: ["docs/backlog/x.md"], unowned: ["nowhere.txt"] });
  });
});

describe("undeclaredAreas", () => {
  it("lists the areas touched that the story did not declare", () => {
    const paths = ["src/interpret/a.ts", "docs/grammar/beginner/clause.md", "docs/backlog/x.md"];
    assert.deepEqual(undeclaredAreas(["engine"], paths), [{ area: "language", paths: ["docs/grammar/beginner/clause.md"] }]);
    assert.deepEqual(undeclaredAreas(["engine", "language"], paths), []);
  });
});

describe("isArea", () => {
  it("knows the five areas and no other name", () => {
    assert.deepEqual([...AREAS, "grammar"].map(isArea), [true, true, true, true, true, false]);
  });
});
