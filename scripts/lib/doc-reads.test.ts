import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { docTests, isTrackedDoc, normalizeReads, readsCover, recorded, sourceHash, type DocReads } from "./doc-reads.ts";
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

describe("recorded", () => {
  it("holds only for a tracked entry of the current source hash", () => {
    const map: DocReads = {
      "a.test.ts": { hash: "h1", reads: ["./"], tracked: true },
      "b.test.ts": { hash: "h1", reads: ["docs/grammar/"] },
    };
    assert.equal(recorded(map, "none.test.ts", "h1"), false);
    assert.equal(recorded(map, "b.test.ts", "h1"), false);
    assert.equal(recorded(map, "a.test.ts", "h2"), false);
    assert.equal(recorded(map, "a.test.ts", "h1"), true);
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

  it("selects nothing when nothing changed", () => {
    assert.deepEqual(docTests(map, files, hashOf, []), { tests: [], unrecorded: [] });
  });

  it("selects, for a changed file that is no doc, each tracked entry that read it, a stale one too, and no unrecorded test", () => {
    const tracked: DocReads = {
      "store.test.ts": { hash, reads: ["scripts/lib/backlog-store-version.json", "tsconfig.json"], tracked: true },
      "scenes.test.ts": { hash: "old", reads: ["scripts/lib/git-scenes/"], tracked: true },
      "docs-only.test.ts": { hash, reads: ["scripts/lib/backlog-store-version.json"] },
    };
    const all = [...Object.keys(tracked), "new.test.ts"];
    const asked: string[] = [];
    const hashing = (test: string) => (asked.push(test), hash);
    assert.deepEqual(docTests(tracked, all, hashing, ["scripts/lib/backlog-store-version.json", "scripts/lib/git-scenes/a.ts"]), {
      tests: ["scenes.test.ts", "store.test.ts"],
      unrecorded: [],
    });
    assert.deepEqual([asked, docTests(tracked, all, hashing, ["tsconfig.json", "package.json"]).tests], [[], []], "no hash read for code alone; a file every test reads selects none");
  });
});
