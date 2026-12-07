---
{
  "status": "planned",
  "epic": "optimization.md",
  "priority": 5,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "refactor",
  "audit": "auto"
}
---
Build the bare gloss index once in `src/parse/gloss-inverse.test.ts`, the slowest test file, instead of once at load, again inside `spellDocMisses`, and again in several tests. No output changes; a low gain, about 3 s of the file's 25 s.

**The change.**

1. Let `spellDocMisses` (`src/parse/gloss-doc-misses.ts` line 50) take an optional prebuilt bare index: `spellDocMisses(tables, dir = GRAMMAR_DIR, index = buildGlossIndex(tables))`. `npm run spell-docs` and other callers keep the default.
2. In the test, build the bare index once (`buildGlossIndex(tables)`), and the line index (line 38, `buildGlossIndex(tables, lines)`) from it: that index is the bare one plus `indexLineForms(index, lines, tables)` (`src/parse/gloss-inverse.ts` lines 107-118, 233-244), so copy the bare index's `forms` and `roots` maps, copying each `Set`, and call `indexLineForms` on the copy. Export `indexLineForms` if it is not exported. Pass the untouched bare index to `spellDocMisses` in the `spellDocMisses` test (lines 352-357).
3. Tests at lines 96, 110, 127 and 149 also build `buildGlossIndex(tables)` each; reuse the one bare index there too where the test does not mutate it (check each).

**Evidence.** `src/parse/gloss-inverse.test.ts` is the slowest test file (29 s in `scripts/lib/test-times.tsv`; a 25.1 s shard in `time npm test -- src/parse/gloss-inverse.test.ts`, load average 1.5, 2026-12-06). It walks `docs/grammar` at load (lines 13-38), builds the line index and glosses every line; then `spellDocMisses` (`src/parse/gloss-doc-misses.ts` lines 49-67) walks `docs/grammar` again, builds the bare index again and glosses all 3442 lines again. Phase times measured in a scratch probe: bare index 2.9 s, index with lines 11.5 s (cold, including first-parse warm-up), doc walk 0.4-0.6 s, morph-glossing all lines warm 1.6-2.1 s, `spellDocMisses` 5.8 s in all. To re-measure: `time npm test -- src/parse/gloss-inverse.test.ts` before and after.

**Files:** `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-inverse.test.ts`, and `src/parse/gloss-inverse.ts` only if `indexLineForms` needs exporting.

**Definition of Done:** `npm run -s spell-docs > tmp/scratch/spell-docs-before.txt 2>&1` and `npm run engine-diff -- --save --reuse` before; after, the same spell-docs command to `tmp/scratch/spell-docs-after.txt` and `cmp` of the two prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test`.
