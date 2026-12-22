/**
 * The realizer's number leaves are the glosser's (docs/meta/realizer.md#leaf-labels): every number word of the doc
 * corpus, written from the meaning view's fields (`values.number`, `values.marker`, `values.ending`, the role letter; a
 * number term's stem), gives the leaf the glosser writes for that word, less its surface suffix (`.spelled`, `.short`).
 */
import assert from "node:assert/strict";
import { before, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { plainParse } from "../parse/corpus-parse.js";
import { morphGlossContexts, morphGlossWords } from "../parse/morph-gloss.js";
import type { LexWord, NumberStem } from "../parse/types.js";
import { corpus } from "../round-trip/corpus.js";
import type { MeaningDetail } from "./meaning.js";
import { fractionLeaf, numberValuesLeaf, numberStemLeaf, sharedNumberLeaf } from "./numbers.js";
import { roleCode } from "../parse/role-jobs.js";

// test-shard-group: doc-example-index

// The doc examples read and projected, once per shard: setup, not the first test's time.
before(() => void corpus());

/** A node of a reading that holds a number word: a detail or frame (its `values`), or a number term (its stem). */
type NumberNode = { word: LexWord; values: Record<string, string>; stem?: NumberStem; key?: string };

/** Every number word of `root` with the node that holds it, each node once. */
function numberNodes(root: unknown): NumberNode[] {
  const out: NumberNode[] = [];
  const seen = new Set<object>();
  const visit = (value: unknown): void => {
    if (value === null || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    const node = value as { kind?: string; key?: string; word?: LexWord; words?: LexWord[]; stem?: NumberStem; values?: Record<string, string> };
    if (node.kind === "number" && node.word && node.stem) out.push({ word: node.word, values: node.values ?? {}, stem: node.stem });
    const numbers = Array.isArray(node.words) ? node.words.filter((w) => w.family.kind === "number") : [];
    if (numbers.length === 1 && node.values?.["number"] !== undefined) out.push({ word: numbers[0]!, values: node.values, ...(node.key !== undefined && { key: node.key }) });
    for (const child of Array.isArray(value) ? value : Object.values(value)) {
      // A word is a leaf of the view: its own fields hold no node.
      if (child && typeof child === "object" && "raw" in child) continue;
      visit(child);
    }
  };
  visit(root);
  return out;
}

it("writes every doc number word as the glosser labels it", () => {
  const tables = loadDefaultTables();
  const mismatches: string[] = [];
  let checked = 0;
  for (const entry of corpus(tables).entries) {
    const nodes = entry.readings.flatMap(numberNodes);
    if (!nodes.length) continue;
    const parsed = plainParse(entry.ageben, tables);
    const glosses = morphGlossWords(entry.ageben, tables, parsed);
    const contexts = morphGlossContexts(entry.ageben, tables, parsed);
    for (const { word, values, stem, key } of nodes) {
      const at = word.at!;
      const ctx = contexts[at] ?? {};
      const theirs = glosses[at]!.gloss.replace(/\.(spelled|short)$/, "");
      // The realizer's leaves take the role's code letters.
      const pos = word.pos === undefined ? (undefined as never) : roleCode(word.pos);
      const detail = { kind: "adjective", key: key ?? "lexReading:number", values } as MeaningDetail;
      let ours: string;
      try {
        if (ctx.fraction) ours = fractionLeaf(detail) ?? "(no fraction)";
        else if (ctx.scale && values["scale"]) ours = sharedNumberLeaf(detail);
        else ours = stem ? numberStemLeaf(stem, pos, values["ending"], !!ctx.fillAsk) : numberValuesLeaf(values, pos, !!ctx.fillAsk);
      } catch (error) {
        ours = `(${(error as Error).message})`;
      }
      // A digit string's plural label (digit-strings.md#plural-labels) is the caller's `-x` after the leaf.
      if (values["plural"]) ours += "-x";
      checked += 1;
      // The role letter is the caller's to write (`bl-`, `gl-` on a hosted word); the label after it is the number's.
      if (ours.replace(/^[a-z]+-/, "") !== theirs.replace(/^[a-z]+-/, "")) mismatches.push(`${entry.ageben} [${word.raw}] ${ours} ≠ ${theirs}`);
    }
  }
  assert.ok(checked > 0);
  assert.deepEqual(mismatches.slice(0, 20), [], `${mismatches.length} of ${checked} number words differ`);
});
