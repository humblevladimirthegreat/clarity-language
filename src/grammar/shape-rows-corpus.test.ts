// The shape rows (grammar-tables.md#shape-rows) laid over the words of the hand-written grammar of src/forms/word.peggy:
// each string of the corpus that the default word parser reads as a word, in peggy's library mode, is matched by a row
// of its family, the first of the families whose probe (`probe_<family>`) reads it. The corpus is every string of 3 or
// fewer symbols (the 18 letters, `th` one, the digits and the word grammar's glyphs), every string of 4 letters, and
// the words of the grammar pages' code spans; the strings drawn from the rows are shape-rows.test.ts's. The corpus
// is split over several tests, each under the half second a test may take (docs/meta/testing.md#test-cost).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { spanWords, walkAgebenSpans } from "../lint/ageben-docs.js";
import { listMarkdown } from "../markdown-files.js";
import { DEFAULT_WORD_PARSER } from "../forms/word.js";
import { classLetters, shapeRowMatches, shapeRules } from "../forms/word-shape.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { grammar } from "./shape-rows.js";

const rows = grammar.wordShapes;
const shapes = shapeRules(rows);

/** The top-level families of `Word`, in its order, each with its probe. */
const FAMILIES = ["writingSpan", "freeNumber", "hook", "prefixedWord", "citation"];

/** The word grammar's glyphs: the written markers, marks, brackets and the close-all bar. */
const GLYPHS = ["+", "-", "#", "_", "%", "*", ".", ",", "~", "@", "^", "=", "'", "[", "]", "(", ")", "<", ">", "|"];

const CHUNKS = 12;

/** Whether the default word parser's rule reads the whole of `text`, in library mode (no error built). */
function reads(rule: string, text: string): boolean {
  const out = DEFAULT_WORD_PARSER.grammar.parse(text, { startRule: rule, peg$library: true } as { startRule: string }) as unknown as { peg$result: unknown; peg$currPos: number; peg$FAILED: unknown };
  return out.peg$result !== out.peg$FAILED && out.peg$currPos === text.length;
}

/** Every string of `min` to `max` symbols. */
function strings(symbols: readonly string[], min: number, max: number): string[] {
  const out: string[] = [];
  let level = [""];
  for (let length = 1; length <= max; length++) {
    level = level.flatMap((text) => symbols.map((symbol) => text + symbol));
    if (length >= min) out.push(...level);
  }
  return out;
}

function corpus(): string[] {
  const letters = classLetters({ letters: "form.letter" });
  assert.equal(letters.length, 18, "the word alphabet's letters, `th` one");
  const words = new Set([...strings([...letters, ..."0123456789", ...GLYPHS], 1, 3), ...strings(letters, 4, 4)]);
  for (const path of listMarkdown(GRAMMAR_DIR)) {
    walkAgebenSpans(readFileSync(path, "utf8"), {
      text: (text) => {
        for (const word of spanWords(text)) words.add(word);
      },
    });
  }
  return [...words];
}

describe("the shape rows over the word grammar's words", () => {
  const texts = corpus();
  for (let chunk = 0; chunk < CHUNKS; chunk++) {
    it(`match each word the grammar reads, by its family (part ${chunk + 1} of ${CHUNKS})`, () => {
      const misses: string[] = [];
      // Every CHUNKS-th string, so the long page words spread over the parts.
      for (const text of texts.filter((_, i) => i % CHUNKS === chunk)) {
        if (!reads("start", text)) continue;
        const family = FAMILIES.find((name) => reads(`probe_${name}`, text));
        if (!family) misses.push(`\`${text}\`: the word grammar reads it, and none of its families' probes does`);
        else if (shapeRowMatches(text, rows, family, { shapes }).length === 0) misses.push(`\`${text}\`: the word grammar reads it as a ${family}, and no row of ${family} lays over it`);
      }
      assert.deepEqual(misses, []);
    });
  }
});
