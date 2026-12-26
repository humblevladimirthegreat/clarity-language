import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { closureCode, PageCache, treeKey } from "./page-cache.js";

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

  it("keeps its pages when only the lookahead file a seeded parser read is new", () => {
    const lookahead = join(root, "tmp", "cache", "lookahead.json");
    mkdirSync(join(lookahead, ".."), { recursive: true });
    writeFileSync(lookahead, "one");
    const seeding = (text: string) => (readFileSync(lookahead, "utf8"), text);
    assert.equal(misses({ "u.md": "a" }, seeding), 1);
    writeFileSync(lookahead, "two");
    assert.equal(misses({ "u.md": "a" }, seeding), 0);
  });
});

describe("closureCode", () => {
  const root = mkdtempSync(join(tmpdir(), "page-cache-code-"));
  after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, text: string) => {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  write("scripts/lint.ts", 'import { a } from "../src/a.ts";\n');
  write("src/a.ts", 'export { b } from "./b.js";\nexport const a = 1;\n');
  write("src/b.ts", "export const b = 2;\n");
  write("src/other.ts", "export const other = 3;\n");
  write("data/words.csv", "word\n");
  const key = () => treeKey(root, closureCode(root, ["scripts/lint.ts"], ["data/words.csv"], ["src"]));

  it("hashes the script's import closure and the data named, not the rest of src/", () => {
    assert.deepEqual(closureCode(root, ["scripts/lint.ts"], ["data/words.csv"], ["src"]), ["scripts/lint.ts", "src/a.ts", "src/b.ts", "data/words.csv"]);
    const before = key();
    write("src/other.ts", "export const other = 4;\n");
    assert.equal(key(), before, "a change the closure does not reach keeps the cache");
    write("src/b.ts", "export const b = 5;\n");
    assert.notEqual(key(), before, "a change the closure reaches empties it");
    const now = key();
    write("data/words.csv", "word\nmore\n");
    assert.notEqual(key(), now, "a change to the data named empties it");
  });

  it("stands the fallback trees in for a closure the scan is blind to", () => {
    write("scripts/blind.ts", "await import(`../src/${name}.ts`);\n");
    assert.deepEqual(closureCode(root, ["scripts/blind.ts"], [], ["src"]), ["scripts/blind.ts", "src"]);
  });
});
