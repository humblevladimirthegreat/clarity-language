import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { mergeAttributes } from "../merge-drivers/attributes.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { MERGE_SAFE_PATHS } from "./run-queue-slots.ts";
import { AREAS, areaOf, bucketByArea, isArea, undeclaredAreas } from "./story-areas.ts";

describe("areaOf", () => {
  it("gives a path of each area its area", () => {
    assert.equal(areaOf("docs/grammar/beginner/clause.md"), "language");
    assert.equal(areaOf("src/interpret/solve.ts"), "engine");
    assert.equal(areaOf("data/claritish-flows.json"), "learner");
    assert.equal(areaOf("scripts/run-queue.ts"), "workflow");
    assert.equal(areaOf("scripts/lib/verify.ts"), "tooling");
  });

  it("gives a path in two areas' patterns to the more specific one", () => {
    // `docs/grammar/` is language's, `docs/grammar/claritish/` and `docs/grammar/.vitepress/` learner's.
    assert.equal(areaOf("docs/grammar/claritish/lesson-1.md"), "learner");
    assert.equal(areaOf("docs/grammar/.vitepress/config.ts"), "learner");
    // The sidebar's reading order, inside `.vitepress/`, is language's again.
    assert.equal(areaOf("docs/grammar/.vitepress/lib/reading-order.json"), "language");
    // `scripts/` is tooling's catch-all, `scripts/lib/backlog*` workflow's.
    assert.equal(areaOf("scripts/lib/backlog-queue.ts"), "workflow");
    // `docs/meta/` is tooling's, a grammar editor note language's.
    assert.equal(areaOf("docs/meta/grammar-docs.md"), "language");
  });

  it("gives a path in none no area", () => {
    assert.equal(areaOf("docs/backlog/stories/x.md"), null);
    assert.equal(areaOf("docs/plans/active/x.md"), null);
    assert.equal(areaOf("AGENTS.md"), null);
    assert.equal(areaOf("package.json"), null);
    assert.equal(areaOf("docs/meta/optimization-ledger.md"), null);
    assert.equal(areaOf("src/round-trip/spell-ratchet-ok.txt"), null);
    assert.equal(areaOf("nowhere/else.txt"), null);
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
    assert.deepEqual([...b.areas.keys()], ["language", "workflow"]);
    assert.deepEqual(b.none, ["docs/backlog/x.md"]);
    assert.deepEqual(b.unowned, ["nowhere.txt"]);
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
    assert.equal(AREAS.length, 5);
    assert.ok(AREAS.every(isArea));
    assert.equal(isArea("grammar"), false);
  });
});
