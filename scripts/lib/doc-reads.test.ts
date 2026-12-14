import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { docTests, isTrackedDoc, normalizeReads, readsCover, sourceHash, type DocReads } from "./doc-reads.ts";
import { EPICS_DIR } from "./plan-paths.ts";

describe("normalizeReads", () => {
  it("drops files a listed directory covers, and duplicates", () => {
    const lines = ["docs/grammar/beginner/clause.md", "docs/grammar/", "docs/meta/glosses.md", "docs/meta/glosses.md", "docs/grammar/beginner/"];
    assert.deepEqual(normalizeReads(lines), ["docs/grammar/", "docs/meta/glosses.md"]);
    assert.deepEqual(normalizeReads([...lines, "./"]), ["./"]);
  });
});

describe("readsCover", () => {
  it("matches the file itself or a listed directory above it", () => {
    assert.equal(readsCover(["docs/meta/glosses.md"], "docs/meta/glosses.md"), true);
    assert.equal(readsCover(["docs/grammar/"], "docs/grammar/beginner/new.md"), true);
    assert.equal(readsCover(["docs/grammar/"], "docs/meta/glosses.md"), false);
    assert.equal(readsCover(["./"], "data/closed-words.csv"), true);
  });
});

describe("isTrackedDoc", () => {
  it("tracks Markdown under docs/ and the two root files, not the site's code", () => {
    assert.equal(isTrackedDoc(`${EPICS_DIR}/x.md`), true);
    assert.equal(isTrackedDoc("AGENTS.md"), true);
    assert.equal(isTrackedDoc("docs/grammar/.vitepress/lib/x.md"), false);
    assert.equal(isTrackedDoc("data/closed-words.csv"), false);
  });
});

describe("docTests", () => {
  const hash = sourceHash("body");
  const map: DocReads = {
    "a.test.ts": { hash, reads: ["docs/grammar/"] },
    "b.test.ts": { hash, reads: ["docs/meta/interpreter.md"] },
    "c.test.ts": { hash, reads: [] },
    "stale.test.ts": { hash: "old", reads: [] },
  };
  const files = ["a.test.ts", "b.test.ts", "c.test.ts", "stale.test.ts", "new.test.ts"];
  const hashOf = () => hash;

  it("selects the tests that read a changed doc, plus the unrecorded ones", () => {
    assert.deepEqual(docTests(map, files, hashOf, ["docs/grammar/beginner/clause.md"]), {
      tests: ["a.test.ts", "new.test.ts", "stale.test.ts"],
      unrecorded: ["new.test.ts", "stale.test.ts"],
    });
    assert.deepEqual(docTests(map, files, hashOf, ["docs/meta/interpreter.md"]).tests, ["b.test.ts", "new.test.ts", "stale.test.ts"]);
  });

  it("selects nothing when no doc changed", () => {
    assert.deepEqual(docTests(map, files, hashOf, []), { tests: [], unrecorded: [] });
  });
});
