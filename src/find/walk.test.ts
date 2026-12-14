import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { loadDefaultTables } from "../parse/default-tables.js";
import { REPO_ROOT } from "../repo-paths.js";
import { parseTerm } from "./query.js";
import { parseMap, rewriteExample, rewriteMarkdownSpans, rewritePlainSpans } from "./rewrite.js";
import { collectFileSpans, isFindTestFile, listFindFiles, skipWorthListing } from "./walk.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const fixtureTs = join(here, "fixtures/map-write.ts");
const fixtureTsv = join(here, "fixtures/map-write.tsv");

describe("listFindFiles", () => {
  it("skips src/retie and find fixtures on a directory walk", () => {
    const listed = listFindFiles("src").map((f) => f.replace(/\\/g, "/"));
    assert.ok(listed.some((f) => f.endsWith("src/parse/word.test.ts")));
    assert.ok(!listed.some((f) => f.includes("src/retie/")));
    assert.ok(!listed.some((f) => f.includes("src/find/fixtures/")));
  });

  it("still opens an explicit fixture path", () => {
    assert.deepEqual(listFindFiles(fixtureTs), [fixtureTs]);
  });
});

describe("isFindTestFile", () => {
  it("matches *.test.ts and *.spec.ts, not fixtures or cases.tsv", () => {
    assert.equal(isFindTestFile("src/parse/word.test.ts"), true);
    assert.equal(isFindTestFile("src/find/walk.spec.mts"), true);
    assert.equal(isFindTestFile("src/find/fixtures/map-write.ts"), false);
    assert.equal(isFindTestFile("src/english-helper/cases.tsv"), false);
  });
});

describe("source and TSV spans", () => {
  it("rewrites a parse-test literal the same way as a docs span", () => {
    const source = readFileSync(fixtureTs, "utf8");
    const { examples } = collectFileSpans(fixtureTs, source, tables);
    const sentence = examples.find((e) => e.text.includes("zol"));
    assert.ok(sentence);
    const hits = sentence.words.flatMap((w, i) => (w.word.raw === "zol" ? [i] : []));
    assert.ok(hits.length);
    const rewritten = rewriteExample(sentence, hits, parseMap("series=e:o,o:e"));
    assert.deepEqual(
      rewritten.replacements.map((r) => [r.from, r.to]),
      [["zol", "zel"]],
    );
    const out = rewritePlainSpans(source, [{ example: sentence, nextSource: rewritten.nextSource }], tables);
    assert.equal(out.parseErrors.length, 0);
    assert.match(out.text, /zazozon zel vowurol\./);
    assert.equal(out.text.includes(sentence.source), false);
  });

  it("rewrites a TSV cell", () => {
    const text = readFileSync(fixtureTsv, "utf8");
    const { examples } = collectFileSpans(fixtureTsv, text, tables);
    const cell = examples.find((e) => e.text.includes("zol"));
    assert.ok(cell);
    const hits = cell.words.flatMap((w, i) => (w.word.raw === "zol" ? [i] : []));
    const rewritten = rewriteExample(cell, hits, parseMap("series=e:o"));
    const out = rewritePlainSpans(text, [{ example: cell, nextSource: rewritten.nextSource }], tables);
    assert.match(out.text, /zazozon zol vowurol\./);
  });

  it("does not list a lone letter as a skip for a hook form map", () => {
    const skip = skipWorthListing(
      { text: "z", index: 0, cls: "word" },
      [{ kind: "word", term: parseTerm("family=hook,form=ol") }],
      parseMap("form=ol:el"),
      tables,
    );
    assert.equal(skip, false);
  });

  it("lists an unparsed span that holds a mapped hook", () => {
    const skip = skipWorthListing(
      { text: "ol ???", index: 0, cls: "phrase" },
      [{ kind: "word", term: parseTerm("family=hook,form=ol") }],
      parseMap("form=ol:el"),
      tables,
    );
    assert.equal(skip, true);
  });
});

describe("deliberately wrong files", () => {
  for (const page of ["unassigned-reserved.md", "design-decisions.md"]) {
    it(`marks every span of ${page} and leaves it as written`, () => {
      const file = join(REPO_ROOT, "docs/meta", page);
      const text = "Rejected: `zazozon zol vowurol.`\n";
      const { examples } = collectFileSpans(file, text, tables);
      assert.deepEqual(
        examples.map((e) => [e.source, e.fixed]),
        [["zazozon zol vowurol.", page]],
      );
      const [example] = examples;
      const hits = example!.words.flatMap((w, i) => (w.word.raw === "zol" ? [i] : []));
      const rewritten = rewriteExample(example!, hits, parseMap("series=o:e"));
      assert.deepEqual(rewritten.replacements, []);
      assert.deepEqual(rewritten.reviews, [{ raw: "zol", message: `deliberately wrong: ${page}` }]);
      const out = rewriteMarkdownSpans(text, [{ example: example!, nextSource: "zazozon zel vowurol." }], tables);
      assert.equal(out.text, text);
    });
  }

  it("marks a reject witness and a reservation row under src/grammar/ and leaves them as written", () => {
    const file = join(REPO_ROOT, "src/grammar/roles/core.ts");
    const source = readFileSync(file, "utf8");
    const { examples } = collectFileSpans(file, source, tables);
    const scopeMap = parseMap("scope=u:a");
    const patches = [];
    for (const [raw, reason] of [
      ["gewuhothul", "reject witness"],
      ["vwuzeduyol", "reservation row"],
    ] as const) {
      const example = examples.find((e) => e.source === raw);
      assert.ok(example, raw);
      assert.equal(example.fixed, reason);
      const rewritten = rewriteExample(example, [0], scopeMap);
      assert.equal(rewritten.nextSource, raw);
      assert.deepEqual(rewritten.reviews, [{ raw, message: `deliberately wrong: ${reason}` }]);
      patches.push({ example, nextSource: raw.replace("wu", "wa") });
    }
    const accepted = examples.find((e) => e.source === "zwozeduyol veruvol.");
    assert.ok(accepted);
    assert.equal(accepted.fixed, undefined);
    assert.equal(rewritePlainSpans(source, patches, tables).text, source);
  });
});
