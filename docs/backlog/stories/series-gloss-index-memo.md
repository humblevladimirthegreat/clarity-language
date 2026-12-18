---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "refactor",
  "audit": "auto"
}
---
A `refactor` of standing epic `optimization.md`, from the 2026-12-18 refill (scout S1, carried from the 2026-12-16 `## Left out`): build the closed series gloss index once per tables object and hand each caller a copy. Output never changes.

## The change

`seriesGlossIndex(tables)` (`src/parse/gloss-inverse.ts:145`-`153`) builds the closed series, hooked-join, say, same-role and overlay index from scratch on every call, while `bareGlossIndex` beside it (`:135`-`142`) memoizes per tables object in the `WeakMap` `bareIndexes`. Its callers: `createVoice` (`src/game/voice.ts:68`, so every `createEngine`), `spellsAs` (`src/realize/terms-literal.ts:58`, once per plain one-word `CITE`), and once per tables object `actGlossOf` (`src/realize/acts.ts:32`), `speechActGloss` (`src/realize/body-stand-in.ts:23`) and `standInGlosses` (`src/realize/terms-stand-in.ts:17`).

1. In `src/parse/gloss-inverse.ts`, add `const seriesIndexes = new WeakMap<ClassifyTables, GlossIndex>()` beside `bareIndexes`, and move the current body of `seriesGlossIndex` into a private `buildSeriesGlossIndex(tables)`.
2. `seriesGlossIndex(tables)` builds through the map on the first call for a tables object, and every call, the first included, returns a fresh copy, since callers mutate what they get (`createVoice`'s `learn` calls `indexRootForms` on it, `:262`). The copy: `inventory` and `ability` as they are; `forms` and `roots` as new `Map`s whose values are new `Set`s; `sakes` as a new `Map`. A copied `Map` or `Set` keeps insertion order, so the callers that walk `.forms` keep their first-wins choices, and `glossToAgeben` (`:379`) sees the same order.
3. **The word-shape override.** `withWordShapeRows` and `withWordShapeRowsAsync` (`src/parse/word-shape-rows.ts:52`, `:65`) swap the module-level `override` rows that word parsing reads, and `src/game/engine.test.ts:88` builds an engine inside such a swap. Export a predicate from `word-shape-rows.ts`, such as `shapeRowsOverridden(): boolean` (`override !== undefined`), and have `seriesGlossIndex` build uncached, storing nothing, while it is true. Leave `bareGlossIndex` as it is.
4. Update the doc comment of `seriesGlossIndex` (`:144`): built once per tables object and copied per call, so a caller may add to its copy.
5. Before relying on the memo, check that the index builders (`indexSeriesForms`, `indexHookedJoinForms`, `indexSayForms`, `indexSameRoleForms`, `indexOverlayForms`, `sakeRoots`) read nothing but `tables`, their arguments and the word-shape rows. `withLexiconClosedRoots` (`src/closed-roots.ts:144`) is keyed by `tables.published`, so a per-tables memo agrees with it.
6. In `src/parse/gloss-inverse.test.ts`, add a `describe("seriesGlossIndex")`: two calls return equal content (`deepEqual` on `forms`, `roots`, `sakes`) in different objects; after `indexRootForms` adds a root to the first result, a later call still lacks that root's forms; a call inside `withWordShapeRows([], …)` returns an index equal to one built outside it and leaves the cache as it was.

**Files:** `src/parse/gloss-inverse.ts`, `src/parse/word-shape-rows.ts` (the exported predicate only), `src/parse/gloss-inverse.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-18/S1.md`, `## series-gloss-index-memo`:

- One `seriesGlossIndex(tables)` build takes 96 to 141 ms; `createEngine(tables, data)` takes 102 to 121 ms, nearly all of it the index; a deep copy of a built index (6,551 `forms` entries) takes 1 to 3 ms (probe of `seriesGlossIndex` and `createEngine` with `npx --no-install tsx`).
- `node --cpu-prof --import tsx src/game/engine.test.ts` (7.6 s profile, 17 engines): `seriesGlossIndex` under `createVoice` takes 2,830 ms inclusive.
- `node --cpu-prof --import tsx src/round-trip/round-trip-ratchet.test.ts` (22.6 s profile): `seriesGlossIndex` takes 1,794 ms inclusive, 1,318 ms of it under `spellsAs`.
- Expected saving: about 2.7 s of `src/game/engine.test.ts`, about 1.7 s of `round-trip-ratchet.test.ts` and of each `npm run round-trip` and `engine-diff` realize child, and about 100 ms per engine in the browser sandbox.

## Definition of Done

- `npm run engine-diff -- --save --reuse` before the change, and `npm run engine-diff -- --diff` after it, shows no difference.
- `npm run round-trip -- --check` shows no change.
- `npm test -- src/parse/gloss-inverse.test.ts src/game/engine.test.ts src/game/compose.test.ts src/round-trip/round-trip-ratchet.test.ts` passes, with the new `seriesGlossIndex` tests.
- `npm test` passes.
- `node --import tsx src/game/engine.test.ts`, run twice before and twice after, shows its `duration_ms` drop by about 2 s.
