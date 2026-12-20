---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "algorithm",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `algorithm`, audit `review`), from the 2026-12-20 refill (scout S1): build the part of the realizer's bare gloss index that reads only the code tables once, and share it across the traded tables of a forms drill, so each traded set stops rebuilding it. Output is unchanged: every lookup gives what it gives today.

**Why review:** the kind is `algorithm`: it changes what is built once and shared between tables objects, and a pronoun form or root fill leaking from one traded inventory's index into another's would pass most checks unseen, which is also why the effort is high.

## The change

`bareGlossIndex` (`src/parse/gloss-inverse.ts:175`) memoizes per tables object (`bareIndexes`, `:167`), and each `drillSet` makes a new tables object (`tradedTables`, `src/forms/drill.ts:202`, through `movedTables` `:216` and `createClassifyTablesFromRows` `:229`), so every traded set builds the index again. What `lazyGlossIndex` (`:183`-`188`) builds is almost all under `codeTables(tables)` (`src/forms/code-respell.ts:109`): `buildSeriesGlossIndex` (`gloss-inverse.ts:441`) passes `codes` to `indexSeriesForms`, `indexHookedJoinForms`, `indexSayForms`, `indexSameRoleForms` and `indexOverlayForms`, and `new RootFills(codeTables(tables))` (`:186`). Only `emptyIndex(tables)` (`:143`), `sakeRoots(tables)` (`:453`), `ability` and `indexPronounForms(…, tables.inventory)` (`:465`) read the traded tables themselves. In all 67 traded tables of the drill, the code tables hold exactly the default tables' published, overlay and compound rows, yet `codeTables` builds a new tables object for each (`createClassifyTablesFromRows`, `code-respell.ts:117`), so nothing keyed on the code tables is shared.

1. In `src/forms/code-respell.ts`, make `codeTables` return one shared tables object for code tables whose rows are the same: after building the code overlay rows (`:113`-`116`), look up a module-level memo keyed by a fingerprint of the three row lists (a row-by-row identity check against the entry built last, falling back to a field comparison, or a `JSON.stringify` key at a few ms), and return the memo's tables on a match. Keep the per-tables `codeTablesOf` WeakMap in front of it. Keep `codeTables(default)` returning `tables` (`:110`) as it does.
2. In `src/parse/gloss-inverse.ts`, split `lazyGlossIndex` into the part that reads only the code tables and the part that reads `tables`. Memoize the code part per code-tables object in a new `WeakMap<ClassifyTables, …>`: the closed forms and roots that `indexSeriesForms` … `indexOverlayForms` write, and the `RootFills` over the code tables. Per tables object, still build `emptyIndex(tables)`, `sakes`, `ability` and `indexPronounForms(…, tables.inventory)`, and copy the shared closed maps before `indexPronounForms` adds to them (as `copyGlossIndex`, `:429`, does), so no tables object's pronoun forms reach another's index. `FilledOnLookup` (`:405`-`411`) may share the `RootFills`, but each index keeps its own `FilledOnLookup` maps.
3. First check that each builder reads nothing but its `codes` argument and the word-shape rows (the check the landed `series-gloss-index-memo` made), and keep the `shapeRowsOverridden()` guard (`:176`): no memo is read or written while `withWordShapeRows` swaps the rows.
4. In `src/parse/gloss-inverse.test.ts`, add a test: two traded tables of different sets give bare indexes whose lookups equal those of indexes built with the memo bypassed, each index's pronoun forms are its own inventory's, and the shared object is reused (`codeTables(a) === codeTables(b)`, or an exported test hook; no timing assert).
5. If `src/forms/drill.test.ts` then fits the test-cost budget, drop or lower its row in `scripts/lib/test-cost-allow.tsv` (`docs/meta/testing.md#test-cost`).

**Files:** `src/forms/code-respell.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-inverse.test.ts` (and `scripts/lib/test-cost-allow.tsv` if step 5 applies).

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S1.md`, `## drill-shared-code-gloss-index`. `src/forms/drill.test.ts` is the slowest test file: 38 s in `scripts/lib/test-times.tsv`, 22.5 to 26.8 s measured. Its CPU profile (`node --cpu-prof --import tsx src/forms/drill.test.ts`, 22 s): `realizeViews` 11.6 s inclusive, of it `bareGlossIndex` → `lazyGlossIndex` 8.05 s. The realizer's first call under each fresh traded tables took 730 to 1,073 ms, the second under the same tables 1 to 5 ms. Expected saving: about 6 to 7 s of the drill test, about 0.7 s a traded set in `npm run forms -- --drill`, and the same in each design-search candidate (`movedTables`, `scripts/lib/design-search/build.ts:104`) and each test that realizes under a traded inventory (`src/realize/act-and-denial.test.ts`, `src/realize/terms-bar.test.ts`, `src/realize/role-letters.test.ts`, `src/forms/inventory-isolation.test.ts`).

## Definition of Done

- `npm run engine-diff -- --diff` shows no difference against the start record.
- `npm run round-trip -- --check` shows no change.
- `npm run -s forms -- --drill --compare` exits 0 (or, when `src/forms/drill-baseline.json` is not current, a full `npm run -s forms -- --drill` stdout and `tmp/logs/forms-drill.log` saved before and found byte-identical by `cmp` after).
- `npm test -- src/forms/drill.test.ts src/parse/gloss-inverse.test.ts src/parse/gloss-index-lazy.test.ts src/forms/code-respell.test.ts` passes, with the new test, timed with `--times` before and after, and the times named in the merge commit.
- `npm test` passes.
