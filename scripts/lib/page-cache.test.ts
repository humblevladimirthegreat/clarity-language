import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { PageCache, treeKey } from "./page-cache.js";

describe("page cache", () => {
  const root = mkdtempSync(join(tmpdir(), "page-cache-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, "tmp", "cache.json");
  mkdirSync(join(root, "code"), { recursive: true });
  writeFileSync(join(root, "code", "a.ts"), "one");
  writeFileSync(join(root, "code", "a.test.ts"), "test");
  writeFileSync(join(root, "extra.txt"), "x");
  const open = () => new PageCache<string>(file, root, treeKey(root, ["code"]), ["code"]);
  /** How many of `pages` (path → text) had to be computed. */
  const misses = (pages: Record<string, string>, compute: (text: string) => string = (text) => text.toUpperCase()): number => {
    const cache = open();
    for (const [rel, text] of Object.entries(pages)) assert.equal(cache.get(rel, text, () => compute(text)), compute(text));
    cache.save();
    return cache.misses;
  };

  it("computes a page once, then again only when its text changes", () => {
    assert.equal(misses({ "p.md": "a", "q.md": "b" }), 2);
    assert.equal(misses({ "p.md": "a", "q.md": "b" }), 0);
    assert.equal(misses({ "p.md": "a", "q.md": "c" }), 1);
    // A run on some pages keeps the others' entries.
    assert.equal(misses({ "p.md": "a" }), 0);
    assert.equal(misses({ "q.md": "c" }), 0);
  });

  it("the same text under another path is another page", () => {
    assert.equal(misses({ "r.md": "a" }), 1);
  });

  it("empties when the code changes, but not for a test file", () => {
    writeFileSync(join(root, "code", "a.test.ts"), "test two");
    assert.equal(misses({ "p.md": "a" }), 0);
    writeFileSync(join(root, "code", "a.ts"), "two");
    assert.equal(misses({ "p.md": "a", "q.md": "c" }), 2);
  });

  it("empties when a file a page computation read changes; a read inside the hashed trees is not watched twice", () => {
    const reading = (text: string) => text + readFileSync(join(root, "extra.txt"), "utf8") + readFileSync(join(root, "code", "a.ts"), "utf8");
    assert.equal(misses({ "s.md": "a" }, reading), 1);
    assert.deepEqual(Object.keys(JSON.parse(readFileSync(file, "utf8")).deps), ["extra.txt"]);
    assert.equal(misses({ "s.md": "a", "t.md": "a" }, reading), 1);
    writeFileSync(join(root, "extra.txt"), "y");
    assert.equal(misses({ "s.md": "a", "t.md": "a" }, reading), 2);
  });
});
