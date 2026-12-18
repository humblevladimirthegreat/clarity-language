/**
 * Titled phrases (proper-names.md#titled-phrases): the realizer writes each `NAME[…]` package, its hook's and its
 * join's labels included, as the glosser writes it, so `spell` inverts it. Over every doc example whose glosser gloss
 * holds one and that realizes with no gap.
 */
import assert from "node:assert/strict";
import { before, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildExampleIndex } from "../parse/llm-examples.js";
import { allReadings } from "../interpret/read.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { corpus, isPhrase } from "../round-trip/corpus.js";
import { realizeViews } from "../round-trip/round-trip.js";

// test-shard-group: doc-example-index

// The doc examples read and projected, once per shard: setup, not the first test's time.
before(() => void corpus());

/** Every `NAME[…]` package in a gloss, nested ones too, sorted: the multiset to compare. */
function packages(gloss: string): string[] {
  const out: string[] = [];
  for (let start = gloss.indexOf("NAME["); start >= 0; start = gloss.indexOf("NAME[", start + 1)) {
    let depth = 0;
    let end = start + "NAME".length;
    for (; end < gloss.length; end++) {
      if (gloss[end] === "[") depth++;
      else if (gloss[end] === "]" && --depth === 0) break;
    }
    out.push(gloss.slice(start, end + 1));
  }
  return out.sort();
}

it("writes every titled phrase of a doc example as the glosser does", () => {
  const tables = loadDefaultTables();
  const glossOf = new Map(buildExampleIndex(GRAMMAR_DIR, tables).map((pair) => [pair.ageben, pair.gloss]));
  const mismatches: string[] = [];
  let compared = 0;
  for (const entry of corpus(tables).entries) {
    const gloss = glossOf.get(entry.ageben);
    if (!gloss?.includes("NAME[") || allReadings(entry.readings).some((reading) => reading.unread.length)) continue;
    const out = realizeViews(entry.meanings, tables, isPhrase(entry.ageben));
    if ("gap" in out) continue;
    compared++;
    if (JSON.stringify(packages(out.gloss)) !== JSON.stringify(packages(gloss))) mismatches.push(`${entry.source} ${entry.ageben}\n  glosser:  ${gloss}\n  realizer: ${out.gloss}`);
  }
  assert.ok(compared > 0, "no doc example with a titled phrase realized");
  assert.deepEqual(mismatches.slice(0, 5), [], `${mismatches.length} of ${compared} titled examples differ`);
});
