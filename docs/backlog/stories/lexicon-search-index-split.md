---
{
  "status": "running",
  "epic": "optimization.md",
  "priority": 3,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Split the MiniSearch index and ranking out of `src/lexicon-search.ts` (1041 lines) into a new `src/lexicon-index.ts`, so that the 67 files that only parse the lexicon's CSV stop loading MiniSearch. No parse, reading or page text changes, but the site's JavaScript bundles do (see **Open decisions**).

**Open decisions.** The docs site imports this file through the `@lexicon-search` alias, so the split edits `docs/grammar/.vitepress/` (always review), and the site's JavaScript chunks change: the pages that only parse CSV (`DigitPegs.vue`, `NameRespell.vue`, `composables/useLearnerName.ts`) stop bundling MiniSearch. The user must decide whether a changed bundle counts as changed output. If it does, the story is out of the epic's scope and should be turned down; if not, give it a priority. Recommendation: it does not count (the bundle shrinks, no page shows anything different), medium confidence.

**User decision (2026-12-07):** a changed bundle does not count as changed output; the story stays in this epic.

**The change.**

1. Move the search declarations to `src/lexicon-index.ts`: the result and index types (lines 96-131: `LexiconSearchResult`, `IndexedDoc`, `CompoundIndexedDoc`, `OverlayIndexedDoc`), the search constants (lines 165-251: `SEARCH_FIELDS` through `MATCH_FIELD_LABELS`, with the field boosts, search options and `EMOJI_QUERY_RE`), and lines 632-1041 (`createCompoundIndex` through `searchLexicon`, with the private boost and result helpers, `createLexiconIndex` and `createOverlayIndex` among them). Confirm the exact list from `npm run -s outline -- src/lexicon-search.ts` first. The `minisearch` import (line 1) goes with them. `src/lexicon-search.ts` keeps its path and the CSV row model and parsers; give the new file a one- or two-line header (the MiniSearch index over the lexicon and its ranked search).
2. `move-decl` refuses a name a `.vue` file imports, and `deps` cannot see `.vue` files. So either point `LexiconSearch.vue`'s import (lines 8-16) at the new file first and then run `npm run -s move-decl`, or use the code layout page's fallback (a `tmp/scratch/` script that copies the line ranges and asserts their ends, then imports fixed from `tsc`).
3. Add an alias `@lexicon-index` beside `@lexicon-search` in `docs/grammar/.vitepress/config.ts` (line 63) and `docs/grammar/.vitepress/tsconfig.json` (line 11), and split the import in `LexiconSearch.vue`.
4. `scripts/lexicon-search.ts` and `src/lexicon-search.test.ts` change import lines only; no re-export.

**Evidence.** `src/lexicon-search.ts` is 1041 lines with no section banners (`npm run -s deps -- --over 800`), past the 800-line soft target. It holds two jobs: the CSV row model and parsers (`parsePublishedCsv`, 29 importers; `parseOverlayCsv`, 22; `PublishedRow`, 20; 67 importing files in all, `npm run -s deps -- --importers src/lexicon-search.ts`), and the index and ranking, which only `scripts/lexicon-search.ts`, `src/lexicon-search.test.ts` and the site's `LexiconSearch.vue` import. `npm run -s deps -- --split src/lexicon-search.ts "src/lexicon-index.ts:96-131,165-251,632-1041"` reports no cycle and no load-time read: the index part imports from the row part, never the other way.

**Files:** `src/lexicon-search.ts`, `src/lexicon-index.ts` (new), `scripts/lexicon-search.ts`, `src/lexicon-search.test.ts`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/.vitepress/tsconfig.json`, `docs/grammar/.vitepress/components/LexiconSearch.vue`.

**Definition of Done:** `npm run engine-diff -- --save --reuse` and `npm run -s lexicon-search -- <three or four queries> > tmp/scratch/lexsearch-before.txt` before; after, `npm run -s deps -- --check-move HEAD:src/lexicon-search.ts src/lexicon-search.ts src/lexicon-index.ts` prints nothing; the same queries to `tmp/scratch/lexsearch-after.txt` and `cmp` of the two prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test` (its `src/browser-entries.test.ts` bundles the site's `src/` entries); a site build, and the lexicon search page still finds words.

Not marked `cloud`: the last check is done by hand in a browser, which a cloud session cannot do.
