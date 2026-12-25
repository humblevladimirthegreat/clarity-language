/** Tests for src/grammar/root-text.ts: each example root and tail-suffix word is a lexicon row with the columns the sentence shows, and the sentences name every letter of the tail tables. */
import assert from "node:assert/strict";
import { it } from "node:test";

import { stripFormTags } from "../forms/form-tag.js";
import { onEnding } from "../forms/word-endings.js";
import { parseCompoundCsv } from "../lexicon-compounds.js";
import { parsePublishedCsv } from "../lexicon-search.js";
import { readData } from "../repo-paths.js";
import { KIND_LETTERS, SHAPE_VOWELS, SIZE_VOWELS, tailOf } from "../root-tails.js";
import { ENDING } from "./jobs.generated.js";
import { ROOT_EXAMPLES, ROOT_TEXTS, SUFFIX_EXAMPLES } from "./root-text.js";

it("shows roots the lexicon gives the kind and shape claimed", () => {
  const rows = new Map(parsePublishedCsv(readData("lexicon-published.csv")).map((r) => [r.concrete, r]));
  for (const [label, { root, kind, shape }] of Object.entries(ROOT_EXAMPLES)) {
    const row = rows.get(label);
    assert.deepEqual({ root: row?.root, kind: row?.kind, shape: row?.shape }, { root, kind, shape }, label);
  }
});

it("shows tail-suffix words of the dictionary, each with its tail", () => {
  const rows = new Map(parseCompoundCsv(readData("lexicon-compounds.csv")).map((r) => [r.concrete, r]));
  for (const [label, { word, kind, shape }] of Object.entries(SUFFIX_EXAMPLES)) {
    const row = rows.get(label);
    assert.deepEqual([onEnding(`z${row?.stem}`, ENDING.concrete), row?.join, row?.right], [word, "", tailOf(kind, shape)], label);
  }
});

it("names every kind, job and size letter", () => {
  const holds = (name: string, table: Record<string, string>) => {
    const text = stripFormTags(ROOT_TEXTS.get(name) ?? "");
    for (const letter of Object.values(table)) assert.ok(text.includes(`\`${letter}\``), `${name} lacks ${letter}`);
  };
  holds("kinds", KIND_LETTERS);
  holds("jobs", SHAPE_VOWELS);
  holds("sizes", SIZE_VOWELS);
});
