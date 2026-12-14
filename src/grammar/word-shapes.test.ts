// No reservation row's `wordShape` matches a word that parses (after-the-tables.md#words): the failed-word pass lays
// the shapes over a word only after the word grammar or the lexicon rejects it, so a shape that matches a valid word
// would name a row for a word the grammar pages use. The words are the distinct words of the grammar pages' code
// spans that the word grammar reads. A row with `wordShapeMiss` is laid only over a word that also misses the lexicon
// (its reading is `unknown`, as `unknownWordsWith` reads it), so its shape may match a lexicon word.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, it } from "node:test";

import { withLexiconClosedRoots } from "../closed-roots.js";
import { spanWords, walkAgebenSpans } from "../lint/ageben-docs.js";
import { listMarkdown } from "../markdown-files.js";
import { classify } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWord } from "../parse/word.js";
import { wordShapeMatches } from "../parse/word-shape.js";
import { MEMBER_JOBS } from "../interpret/read-rows.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../repo-paths.js";
import { expandFiles } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import type { GrammarFile, SlotTemplate } from "./types.js";

type ShapeRow = { id: string; wordShape?: SlotTemplate; wordShapeMiss?: true };

const tables = loadDefaultTables();

/** Whether a word that parses misses the lexicon: its classified reading is `unknown`, as the parse path reads it. */
function missesLexicon(word: string): boolean {
  return withLexiconClosedRoots(tables.published, () => classify(parseWord(word), tables).reading === "unknown");
}

/** Each distinct word of the pages' code spans, with the first page it is on. */
function spanWordPages(pages: { page: string; markdown: string }[]): Map<string, string> {
  const words = new Map<string, string>();
  for (const { page, markdown } of pages) {
    walkAgebenSpans(markdown, {
      text: (text) => {
        for (const word of spanWords(text)) if (!words.has(word)) words.set(word, page);
      },
    });
  }
  return words;
}

/** The words of {@link spanWordPages} that `parseWord` reads. */
function pageWords(pages: { page: string; markdown: string }[]): Map<string, string> {
  const words = spanWordPages(pages);
  for (const word of words.keys()) {
    try {
      parseWord(word);
    } catch {
      words.delete(word);
    }
  }
  return words;
}

/**
 * One line per word a row's shape matches: the word, its page and the row. A `wordShapeMiss` row's shape is laid
 * only over a word that misses the lexicon.
 */
function shapeHits(words: Map<string, string>, rows: readonly ShapeRow[]): string[] {
  const shaped = rows.filter((row) => row.wordShape && !row.wordShapeMiss);
  const missOnly = rows.filter((row) => row.wordShape && row.wordShapeMiss);
  const hits: string[] = [];
  for (const [word, page] of words) {
    for (const id of wordShapeMatches(word, shaped)) hits.push(`\`${word}\` (${page}) parses, and the wordShape of ${id} matches it`);
    const ids = wordShapeMatches(word, missOnly);
    if (ids.length > 0 && missesLexicon(word)) for (const id of ids) hits.push(`\`${word}\` (${page}) parses and misses the lexicon, and the wordShape of ${id} matches it`);
  }
  return hits;
}

const shapeRows = (files: readonly GrammarFile[]): ShapeRow[] => expandFiles(files, MEMBER_JOBS).flatMap((file) => [...(file.wordRules ?? []), ...(file.constructions ?? [])]);

describe("word shapes against the grammar pages", () => {
  const pages = listMarkdown(GRAMMAR_DIR).map((path) => ({ page: relative(REPO_ROOT, path), markdown: readFileSync(path, "utf8") }));
  const words = pageWords(pages);

  it("matches no word that parses with any row's wordShape", () => {
    // An empty walk fails here: 4,497 distinct span words on 2026-12-06, of which 3,836 parse.
    const spanned = spanWordPages(pages).size;
    assert.ok(spanned > 4000, `${spanned} distinct words in the grammar pages' code spans; expected over 4,000`);
    assert.ok(words.size > 3500, `${words.size} words that parse on the grammar pages; expected over 3,500`);
    assert.deepEqual(shapeHits(words, shapeRows(GRAMMAR_FILES)), []);
  });

  it("names the word, its page and the row when a shape matches a word that parses", () => {
    const fixture = pageWords([{ page: "docs/grammar/fixture.md", markdown: "Say `zalazun vowurol.` or `zalazun`." }]);
    assert.deepEqual([...fixture.keys()], ["zalazun", "vowurol"]);
    // A shape of z, a root and the ending n matches `zalazun`, a word that parses.
    const row = { id: "fixture.shape", wordShape: { scope: "word", positions: [
      { name: "PoS", slot: { letters: ["z"] }, min: 1, max: 1 },
      { name: "ROOT", root: true, min: 1, max: 1 },
      { name: "ending", spell: ["n"], min: 1, max: 1 },
    ] } satisfies SlotTemplate };
    assert.deepEqual(shapeHits(fixture, [row, { id: "fixture.none" }]), ["`zalazun` (docs/grammar/fixture.md) parses, and the wordShape of fixture.shape matches it"]);
  });

  it("lays a wordShapeMiss row's shape only over a word that misses the lexicon", () => {
    const fixture = pageWords([{ page: "docs/grammar/fixture.md", markdown: "Say `zalazun vanalul.`." }]);
    assert.deepEqual([...fixture.keys()], ["zalazun", "vanalul"]);
    // The shape matches both words; `zalazun` is a lexicon word, `vanalul` misses the lexicon.
    const wordShape = { scope: "word", positions: [
      { name: "PoS", slot: { letters: ["z", "v"] }, min: 1, max: 1 },
      { name: "ROOT", root: true, min: 1, max: 1 },
      { name: "ending", spell: ["n", "l"], min: 1, max: 1 },
    ] } satisfies SlotTemplate;
    assert.deepEqual(shapeHits(fixture, [{ id: "fixture.plain", wordShape }]), [
      "`zalazun` (docs/grammar/fixture.md) parses, and the wordShape of fixture.plain matches it",
      "`vanalul` (docs/grammar/fixture.md) parses, and the wordShape of fixture.plain matches it",
    ]);
    assert.deepEqual(shapeHits(fixture, [{ id: "fixture.miss", wordShape, wordShapeMiss: true }]), [
      "`vanalul` (docs/grammar/fixture.md) parses and misses the lexicon, and the wordShape of fixture.miss matches it",
    ]);
  });
});
