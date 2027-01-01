import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { morphGlossLine } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { hasEdits, parseIndexedText, parseOrder, planEdits, type EditSpec } from "./edits.js";
import type { Example } from "./examples.js";
import { matchSequenceHits, parseTerm, SEQ_GAP } from "./query.js";
import { parseMap, rewriteExample, rewriteMarkdownSpans, rewritePlainSpans, type FieldMaps } from "./rewrite.js";
import { collectFileSpans } from "./walk.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "find-edits-"));
const FIXTURES = ["edits.md", "edits.ts", "edits.tsv"] as const;

const PLAIN = ab("zazozon vowurol bezahol.");
const GAP = ab("zazozon vowurol ul blezahol.");
const JOIN = ab("zazozon zol vowurol.");

function spec(edits: Partial<EditSpec> = {}): EditSpec {
  return { insertBefore: [], insertAfter: [], delete: [], ...edits };
}

/** A temp copy of one fixture, its examples, and the example whose span is `sentence`. */
function fixture(name: (typeof FIXTURES)[number], sentence: string) {
  const file = join(dir, name);
  copyFileSync(join(here, "fixtures", name), file);
  const text = readFileSync(file, "utf8");
  const example = collectFileSpans(file, text, tables).examples.find((e) => e.source.trim() === sentence);
  assert.ok(example, `${name} holds ${sentence}`);
  return { file, text, example };
}

/** `--seq` hits (`...` is a gap); one term is a `--word` query. */
function hitsOf(example: Example, terms: string[]): number[][] {
  return matchSequenceHits(
    example.words,
    terms.map((t) => (t === "..." ? SEQ_GAP : parseTerm(t))),
  );
}

/** Plan the edits on each fixture's copy of `sentence`, write the copy, and return what each file holds. */
function editEverywhere(sentence: string, terms: string[], edits: EditSpec, maps: FieldMaps = {}) {
  return FIXTURES.map((name) => {
    const { file, text, example } = fixture(name, sentence);
    const rewrite = planEdits(example, hitsOf(example, terms), edits, maps);
    const patches = [{ example, nextSource: rewrite.nextSource }];
    const out = name.endsWith(".md")
      ? rewriteMarkdownSpans(text, patches, tables)
      : rewritePlainSpans(text, patches, tables);
    writeFileSync(file, out.text);
    return { name, rewrite, out, written: readFileSync(file, "utf8") };
  });
}

/** Each file kind holds `expected` in place of `sentence`, reparsed, with the Markdown morph line regenerated. */
function assertWritten(sentence: string, terms: string[], edits: EditSpec, expected: string, maps: FieldMaps = {}) {
  for (const { name, rewrite, out, written } of editEverywhere(sentence, terms, edits, maps)) {
    assert.deepEqual(rewrite.reviews, [], name);
    assert.equal(rewrite.nextSource, expected, name);
    assert.deepEqual(out.parseErrors, [], name);
    assert.ok(written.includes(expected), `${name} holds ${expected}`);
    if (name.endsWith(".md") && sentence === PLAIN) {
      assert.ok(written.includes(morphGlossLine(expected, tables)), "the morph line is regenerated");
    }
  }
}

describe("edit flag values", () => {
  it("parses an order as a permutation and refuses others", () => {
    assert.deepEqual(parseOrder("2,1"), [2, 1]);
    assert.deepEqual(parseOrder("3,1,2", 3), [3, 1, 2]);
    assert.throws(() => parseOrder("1,1"), /bad --order/);
    assert.throws(() => parseOrder("0,1"), /bad --order/);
    assert.throws(() => parseOrder("2,1", 3), /the query has 3/);
  });
  it("parses N:TEXT and keeps colons in the text", () => {
    const hook = memberText("parser.HOOK_EXTRA_NOUN", "for");
    assert.deepEqual(parseIndexedText(`2:${hook}`), { index: 2, text: hook });
    assert.deepEqual(parseIndexedText("1:a:b"), { index: 1, text: "a:b" });
    assert.throws(() => parseIndexedText(hook), /N:TEXT/);
    assert.throws(() => parseIndexedText("1:"), /N:TEXT/);
  });
  it("tells an empty spec from one with edits", () => {
    assert.equal(hasEdits(spec()), false);
    assert.equal(hasEdits(spec({ delete: [1] })), true);
    assert.equal(hasEdits(spec({ replace: "{raw}" })), true);
  });
});

describe("planEdits", () => {
  it("throws on a hit index past the example's words instead of dropping the edit", () => {
    const { example } = fixture("edits.md", PLAIN);
    const past = example.words.length;
    assert.throws(() => planEdits(example, [[past]], spec(), parseMap("series=o:e")), /hit index \d+ is past the example's/);
    assert.throws(() => rewriteExample(example, [past], parseMap("series=o:e")), /hit index \d+ is past the example's/);
  });

  it("gives rewriteExample's result with an empty spec", () => {
    const name = "edits.md";
    const { example } = fixture(name, JOIN);
    const hits = hitsOf(example, ["role=z", "role=z"]);
    const maps = parseMap("series=o:e");
    assert.deepEqual(planEdits(example, hits, spec(), maps), rewriteExample(example, hits.flat(), maps));
    assert.deepEqual(planEdits(example, hits, spec(), {}), rewriteExample(example, hits.flat(), {}));
  });

  it("replaces a word from a template with {root} and literal text", () => {
    assertWritten(PLAIN, ["role=b"], spec({ replace: "d{root}{ending}" }), ab("zazozon vowurol dezahol."));
  });

  it("replaces a word's PoS prefix with {stem}", () => {
    assertWritten(PLAIN, ["role=b"], spec({ replace: "d{stem}" }), ab("zazozon vowurol dezahol."));
  });

  it("reviews an unknown template name and a part the word lacks, and writes nothing", () => {
    for (const { name, rewrite, written } of editEverywhere(PLAIN, ["role=b"], spec({ replace: "{nope}" }))) {
      assert.deepEqual(rewrite.reviews, [{ raw: ab("bezahol"), message: "--replace: unknown name {nope}" }], name);
      assert.ok(written.includes(PLAIN), name);
    }
    const { example } = fixture("edits.md", GAP);
    const lacks = planEdits(example, hitsOf(example, [ab("raw=ul", "ul")]), spec({ replace: ab("{pos}ol", "ol") }), {});
    assert.deepEqual(lacks.reviews, [{ raw: ab("ul"), message: "--replace: the word has no {pos}" }]);
    assert.equal(lacks.nextSource, example.source);
  });

  it("swaps a two-term hit", () => {
    assertWritten(PLAIN, ["role=z", "role=v"], spec({ order: [2, 1] }), ab("vowurol zazozon bezahol."));
  });

  it("reorders a three-term hit and leaves the gap's words in place", () => {
    assertWritten(GAP, ["role=z", "role=v", "...", "role=b"], spec({ order: [2, 1, 3] }), ab("vowurol zazozon ul blezahol."));
    const { example } = fixture("edits.md", GAP);
    // The two terms trade places across the gap; `vowurol ul` (the gap's words) stays.
    const moved = planEdits(example, hitsOf(example, ["role=z", "...", "role=b"]), spec({ order: [2, 1] }), {});
    assert.equal(moved.nextSource, ab("blezahol vowurol ul zazozon."));
  });

  it("inserts before and after a term", () => {
    assertWritten(PLAIN, ["role=b"], spec({ insertBefore: [{ index: 1, text: ab("hadurom") }] }), ab("zazozon vowurol hadurom bezahol."));
    assertWritten(PLAIN, ["role=v"], spec({ insertAfter: [{ index: 1, text: ab("hadurom") }] }), ab("zazozon vowurol hadurom bezahol."));
  });

  it("deletes a word with one separator, keeping the span's final punctuation", () => {
    assertWritten(GAP, [ab("raw=vowurol", "vowurol")], spec({ delete: [1] }), ab("zazozon ul blezahol."));
    assertWritten(PLAIN, ["role=b"], spec({ delete: [1] }), ab("zazozon vowurol."));
  });

  it("combines --map with --order on one hit", () => {
    assertWritten(
      JOIN,
      ["role=z", "role=z", "role=v"],
      spec({ order: [3, 1, 2] }),
      ab("vowurol zazozon zel."),
      parseMap("series=o:e"),
    );
  });

  it("reviews a hit that overlaps an earlier one and edits only the first", () => {
    const name = "edits.md";
    const { example } = fixture(name, PLAIN);
    const rewrite = planEdits(example, [[0, 1], [1, 2]], spec({ order: [2, 1] }), {});
    assert.equal(rewrite.nextSource, ab("vowurol zazozon bezahol."), name);
    assert.deepEqual(rewrite.reviews, [
      { raw: ab("vowurol bezahol"), message: "hit overlaps an earlier hit's words; hit not edited" },
    ]);
  });

  it("reviews a hit with an unplaced word and writes nothing", () => {
    for (const name of FIXTURES) {
      const { text, example } = fixture(name, PLAIN);
      const unplaced = { ...example, words: example.words.map((w, i) => (i === 1 ? { ...w, position: -1 } : w)) };
      const rewrite = planEdits(unplaced, [[0, 1]], spec({ order: [2, 1] }), {});
      assert.deepEqual(rewrite.reviews, [
        { raw: ab("zazozon vowurol"), message: "word not placed in the span; hit not edited" },
      ]);
      assert.equal(rewrite.nextSource, example.source, name);
      const patches = [{ example, nextSource: rewrite.nextSource }];
      const out = name.endsWith(".md")
        ? rewriteMarkdownSpans(text, patches, tables)
        : rewritePlainSpans(text, patches, tables);
      assert.equal(out.text, text, name);
    }
  });

  it("reviews a hit whose word shares its chunk with another parsed word and writes nothing", () => {
    const name = "edits.md";
    const { example } = fixture(name, PLAIN);
    // As in a fused compound, two parsed words sit in one whitespace chunk.
    const fused = { ...example, words: example.words.map((w, i) => (i === 2 ? { ...w, position: 1 } : w)) };
    const rewrite = planEdits(fused, [[0, 1]], spec({ order: [2, 1] }), {});
    assert.deepEqual(rewrite.reviews, [
      { raw: ab("zazozon vowurol"), message: "word shares its chunk with another parsed word; hit not edited" },
    ]);
    assert.equal(rewrite.nextSource, example.source, name);
  });

  it("names a gloss pair the regloss leaves because the parser rejects its Ageben", () => {
    const { text, example } = fixture("edits.md", PLAIN);
    // The span reparses with its SELF slot filled; the gloss pair's raw Ageben does not.
    const next = ab(`${onEnding("zSELF", ENDING.named)} vowurol bezahol.`);
    const out = rewriteMarkdownSpans(text, [{ example, nextSource: next }], tables);
    assert.deepEqual(out.parseErrors, []);
    assert.ok(out.text.includes(`\`${next}\``), "the span is written");
    const line = out.text.split("\n").findIndex((l) => l.includes(next));
    assert.deepEqual(out.rejectedGloss, [{ ageben: next, line }]);
    assert.deepEqual(rewriteMarkdownSpans(text, [], tables).rejectedGloss, []);
  });

  it("refuses a deliberately wrong example with the reason", () => {
    const name = "edits.md";
    const { example } = fixture(name, PLAIN);
    const fixed = { ...example, fixed: "struck out" };
    const rewrite = planEdits(fixed, [[0, 1]], spec({ order: [2, 1] }), {});
    assert.equal(rewrite.nextSource, example.source, name);
    assert.deepEqual(rewrite.replacements, []);
    assert.deepEqual(
      rewrite.reviews.map((r) => r.message),
      ["deliberately wrong: struck out", "deliberately wrong: struck out"],
    );
  });
});
