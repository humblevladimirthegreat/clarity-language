import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { memberText } from "../forms/set-jobs.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { REPO_ROOT } from "../repo-paths.js";
import { parseTerm } from "./query.js";
import { parseMap, rewriteExample, rewriteMarkdownSpans, rewritePlainSpans } from "./rewrite.js";
import { collectFileSpans, isFindTestFile, listFindFiles, skipWorthListing } from "./walk.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const fixtureTs = join(here, "fixtures/map-write.ts");
const fixtureTsv = join(here, "fixtures/map-write.tsv");

describe("listFindFiles", () => {
  it("skips src/retie and find fixtures on a directory walk", () => {
    const listed = listFindFiles("src").map((f) => f.replace(/\\/g, "/"));
    assert.ok(listed.some((f) => f.endsWith("src/forms/word.test.ts")));
    assert.ok(!listed.some((f) => f.includes("src/retie/")));
    assert.ok(!listed.some((f) => f.includes("src/find/fixtures/")));
  });

  it("still opens an explicit fixture path", () => {
    assert.deepEqual(listFindFiles(fixtureTs), [fixtureTs]);
  });
});

describe("isFindTestFile", () => {
  it("matches *.test.ts and *.spec.ts, not fixtures or cases.tsv", () => {
    assert.equal(isFindTestFile("src/forms/word.test.ts"), true);
    assert.equal(isFindTestFile("src/find/walk.spec.mts"), true);
    assert.equal(isFindTestFile("src/find/fixtures/map-write.ts"), false);
    assert.equal(isFindTestFile("src/english-helper/cases.tsv"), false);
  });
});

describe("source and TSV spans", () => {
  it("reads a spec file's sentences, not its comments, labels or English lines", () => {
    const text = ab("# a comment\n\n@ c1\nzahelan vowurol.\n= Ahelan walks.\n", "zahelan vowurol", "Ahelan");
    const { examples } = collectFileSpans("src/spec/fixtures/x.spec.ab", text, tables);
    assert.deepEqual(examples.map((e) => [e.text, e.index]), [[ab("zahelan vowurol."), text.indexOf(ab("zahelan"))]]);
  });

  it("rewrites a parse-test literal the same way as a docs span", () => {
    const source = readFileSync(fixtureTs, "utf8");
    const { examples } = collectFileSpans(fixtureTs, source, tables);
    const sentence = examples.find((e) => e.text.includes(ab("zol")));
    assert.ok(sentence);
    const hits = sentence.words.flatMap((w, i) => (w.word.raw === ab("zol") ? [i] : []));
    const rewritten = rewriteExample(sentence, hits, parseMap("series=e:o,o:e"));
    assert.deepEqual(
      rewritten.replacements.map((r) => [r.from, r.to]),
      [[ab("zol"), ab("zel")]],
    );
    const out = rewritePlainSpans(source, [{ example: sentence, nextSource: rewritten.nextSource }], tables);
    assert.deepEqual(out.parseErrors, []);
    assert.match(out.text, ab(/zazozon zel vowurol\./));
    assert.equal(out.text.includes(sentence.source), false);
  });

  it("rewrites a TSV cell", () => {
    const text = readFileSync(fixtureTsv, "utf8");
    const { examples } = collectFileSpans(fixtureTsv, text, tables);
    const cell = examples.find((e) => e.text.includes(ab("zol")));
    assert.ok(cell);
    const hits = cell.words.flatMap((w, i) => (w.word.raw === ab("zol") ? [i] : []));
    const rewritten = rewriteExample(cell, hits, parseMap("series=e:o"));
    const out = rewritePlainSpans(text, [{ example: cell, nextSource: rewritten.nextSource }], tables);
    assert.match(out.text, ab(/zazozon zol vowurol\./));
  });

  it("lists an unparsed span only when it holds a mapped hook, not a lone letter", () => {
    const [at, mapped] = [memberText("parser.HOOK_EXTRA_NOUN", "at"), memberText("parser.HOOK_EXTRA_NOUN", "for")];
    const skip = (text: string, cls: "word" | "phrase") =>
      skipWorthListing({ text, index: 0, cls }, [{ kind: "word", term: parseTerm(`family=hook,form=${mapped}`) }], parseMap(`form=${mapped}:${at}`), tables);
    assert.deepEqual([skip("z", "word"), skip(`${mapped} ???`, "phrase")], [false, true]);
  });
});

describe("deliberately wrong files", () => {
  it("marks every span of a deliberately wrong page and leaves it as written", () => {
    for (const page of ["unassigned-reserved.md", "design-decisions.md"]) {
      const file = join(REPO_ROOT, "docs/meta", page);
      const text = ab("Rejected: `zazozon zol vowurol.`\n");
      const { examples } = collectFileSpans(file, text, tables);
      assert.deepEqual(
        examples.map((e) => [e.source, e.fixed]),
        [[ab("zazozon zol vowurol."), page]],
      );
      const [example] = examples;
      const hits = example!.words.flatMap((w, i) => (w.word.raw === ab("zol") ? [i] : []));
      const rewritten = rewriteExample(example!, hits, parseMap("series=o:e"));
      assert.deepEqual(rewritten.replacements, []);
      assert.deepEqual(rewritten.reviews, [{ raw: ab("zol"), message: `deliberately wrong: ${page}` }]);
      const out = rewriteMarkdownSpans(text, [{ example: example!, nextSource: ab("zazozon zel vowurol.") }], tables);
      assert.equal(out.text, text);
    }
  });

  it("marks a reject witness and a reservation row under src/grammar/ and leaves them as written", () => {
    const file = join(REPO_ROOT, "src/grammar/roles/core.ts");
    const source = readFileSync(file, "utf8");
    const { examples } = collectFileSpans(file, source, tables);
    const scopeMap = parseMap("scope=u:a");
    const patches = [];
    for (const [raw, reason] of [
      [ab("gewuhothul"), "reject witness"],
      [ab("vwuzeduyol"), "reservation row"],
    ] as const) {
      const example = examples.find((e) => e.source === raw);
      assert.ok(example, raw);
      assert.equal(example.fixed, reason);
      const rewritten = rewriteExample(example, [0], scopeMap);
      assert.equal(rewritten.nextSource, raw);
      assert.deepEqual(rewritten.reviews, [{ raw, message: `deliberately wrong: ${reason}` }]);
      patches.push({ example, nextSource: raw.replace("wu", "wa") });
    }
    const accepted = examples.find((e) => e.source === ab("zwozeduyol veruvol."));
    assert.ok(accepted);
    assert.equal(accepted.fixed, undefined);
    assert.equal(rewritePlainSpans(source, patches, tables).text, source);
  });
});
