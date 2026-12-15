# hygiene-dedupe-engine handoff

**Status:** IN PROGRESS, 2026-12-15, phase 1 ended; parked on decision 1.

## Work map

- D1 (`hygiene --check copies` lists none of the story's files): C1 and C2 hold; C3 open, parked on decision 1.
- D2 (`engine-diff` saved before the first edit, `--diff` shows no change after the last): the record was saved by phase 1's start baseline (`--harness`); `--diff` after C1 to C3 showed 0 differences; rerun after C3.
- D3 (`round-trip --check` passes): passed after C1 to C3 (`ok 2405 → 2405`); rerun after C3.
- D4 (`npm test` passes): open, after C3.
- D5 (`verify --changed` passes, run once, last): open, after C3.

## Done items that hold

none in full; D1 holds for every file but `src/parse/morph-gloss-tables.ts` and `src/realize/details.ts` (phase 1, `npm run -s hygiene -- --check copies`).

## Closed files

- `src/find/edits.ts`
- `src/find/rewrite.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/translate-conditions.ts`
- `src/interpret/translate-sake.ts`
- `src/interpret/translate-say.ts`

## Clusters left

1. C3, `src/parse/morph-gloss-tables.ts`, `src/realize/details.ts`, and by decision 1 `src/realize/meaning.test.ts` and `docs/meta/realizer.md`: one extra-noun label table; D1, D2, D3, D4, D5.

## Open files

none

## Facts

- `patchWordsFromEnd(source, planned, reviews, patch?)` in `src/find/rewrite.ts` patches planned word replacements from the end; `patch` defaults to `replacePositionCore`; returns `{ nextSource, replacements }` in position order. `edits.ts`'s `applyWordChanges` passes its `removeWord` patch.
- `parsingPatches(patches, tables, checkAmbiguity, parseErrors, lineOf)` (not exported) in `rewrite.ts` filters span patches for `rewriteMarkdownSpans` and `rewritePlainSpans`.
- `accountReading(tr, reading, parts): boolean` in `translate-helpers.ts` leaves the reading on its first unused part (false) or sets `tr.accounting` (true); `thulDenied(reading)` (not exported) is the one frame a `thul` stance list denies, used by `mayDenied`, `becauseDenied` and `hingeDenied`.
- C3 as first built (reverted in phase 1): `morph-gloss-tables.ts` exports `EXTRA_NOUN` (the thirty shared rows, `al` to `uon`) and `HOOK_EXTRA_NOUN` is its seven own rows (`ar`, `er`, `ur`, `or`, `aer`, `aor`, `uer`) then `...EXTRA_NOUN`, same key order; `details.ts` imports `EXTRA_NOUN` and re-exports it (`export { EXTRA_NOUN };`), so `built.ts`, `terms.ts`, `terms-list.ts` and `details-place.ts` keep their imports. It failed only `src/realize/meaning.test.ts:334` (`../parse/morph-gloss-tables.js is not on the realizer's import allowlist`, `REALIZE_IMPORTS`); `docs/meta/realizer.md` line 19 states the allowlist rule and line 20 the keep-a-copy-and-test rule.

## Decisions settled

none

## Decisions for the user

1. **The realizer's import of the parser's extra-noun table.** Item 6 has `src/realize/details.ts` import the extra-noun labels from `src/parse/morph-gloss-tables.ts`, but the realizer's import allowlist (`REALIZE_IMPORTS` in `src/realize/meaning.test.ts`, `docs/meta/realizer.md#meaning-view`) does not name that file, and adding to an allowlist is the user's call.
   - (a) Add `"src/parse/morph-gloss-tables.ts": { names: ["EXTRA_NOUN"] }` to `REALIZE_IMPORTS`, and say on `realizer.md` that the realizer reads the parser's hook labels.
   - (b) Re-export `EXTRA_NOUN` from `src/parse/gloss-inverse.ts`, which the allowlist already lets the realizer import whole; no allowlist change.
   - (c) Keep the realizer's own copy with a test that holds the two equal (the keep-a-copy rule of `realizer.md`), and leave this pair out of D1.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). One table of hook labels, and the entry names only that table, so the allowlist still keeps readings out; (b) widens nothing on paper but routes around the rule.
