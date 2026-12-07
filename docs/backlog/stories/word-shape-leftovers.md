---
{
  "status": "merging",
  "epic": "follow-ups.md",
  "priority": 3,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Five small gaps the `word-rejection-ids` story (part 1 of `after-the-tables.md`, done) left in the word-shape pass: a reservation row's `wordShape` laid over a word that failed, so the error names the row. Each is a small fix in `src/grammar/`, `src/parse/` or `scripts/grammar-rows.ts`. Labeled `review` because items 4 and 5 change what an error names or says (output), and the work is under `src/`, which no `auto` kind covers.

## Items

1. - 2026-12-06 (`word-rejection-ids.md` P2): `checkWordShape` (`src/grammar/check-word-shape.ts`) accepts a `word` template with an `except` item, or a position without exactly one part, though `matchWordTemplate` (`src/parse/word-shape.ts`) throws on both; the check should refuse them when the row loads.
2. - 2026-12-06 (`word-rejection-ids.md` P2): a `WordParseError` from `parseWord` called outside `parseWithTables` carries no `shape`, so callers that parse words alone (lint, retie) never see the row.
3. - 2026-12-06 (`word-rejection-ids.md` P3): `npm run grammar-rows -- --render FILE` takes grammar pages only and throws *not a grammar page* on a `src/grammar/*.ts` file; workers rendering one row's shape fall back to `templateString`.
4. - 2026-12-06 (`word-rejection-ids.md` P3): the note of `reserved.roleNonPart` (`src/grammar/roles/parts.ts`) says *a consonant that is not a part*, but its reject `zweyual` has the part consonant `y` before two vowels; the note should name that case too, which its `wordShape` already covers.
5. - 2026-12-06 (`word-rejection-ids.md` P3): the `wordShape` of `reserved.hookCompound.threeLetterRoot` takes a PoS letter, so the cite form (`analul`, no PoS letter) names no row.

## Change

1. **Refuse what the matcher cannot read, at load.** `matchWordTemplate` (`src/parse/word-shape.ts`, about lines 47, 62 and 90) throws on a position with no part or more than one (`spell`, `root`, `body`, `slot`, `rest`), on a slot reading anything but `letters`, and on an item with `except`. `checkWordShape` (`src/grammar/check-word-shape.ts`) walks `except` slots (about line 66) instead of refusing them, and today such a shape surfaces only later, in the witness check's `catch` (about line 120). Make `checkWordShape` report each of those three cases as a row problem, with the same wording the matcher's errors use, and add a test per case in `src/grammar/check.test.ts`, which tests the row checks. The `catch` may stay as a guard.
2. **A word parsed alone carries its shape.** Today the shape is attached in `src/parse/parse-core.ts` (about lines 29 and 54, `wordShapeHit(error.word)`), inside a parse with tables, and `src/parse/inspect.ts:187` recomputes it. A `WordParseError` thrown by `parseWord` (`src/parse/word.ts`) for a caller that parses one word (the Ageben lint, `retie-docs`) has no `shape`. Attach it where `parseWord` throws, or in one exported wrapper those callers use, so every `WordParseError` for a word a row's shape matches carries `shape`; keep the browser-entry rule (no `node:*`, no `load*()` helper: the rows come from the tables). Add a test that calls `parseWord` on a reserved word (one of a shaped row's rejects) and asserts `shape.id`.
3. **`grammar-rows --render` takes a row file.** `scripts/grammar-rows.ts` throws *not a grammar page* (about lines 227 and 285) when given `src/grammar/<family>.ts`. Let `--render` take a `src/grammar/**/*.ts` path (or a row id) and print that file's rows the way a page's rows are rendered, shape included. `scripts/grammar-rows.ts` has no test file yet; add `scripts/grammar-rows.test.ts` with one test for this.
4. **`reserved.roleNonPart`'s note.** In `src/grammar/roles/parts.ts` (the row near line 210), the note *Role letter + `w` + reach + a consonant that is not a part + vowel(s) + ending has no reading.* does not cover its own reject `zweyual`, where the consonant is the part `y` but stands before two vowels. Reword the note to name both cases its `wordShape` already matches. The note is the row's text, so this changes what the rejection says (output): list the change in the plan's report.
5. **`reserved.hookCompound.threeLetterRoot` and the cite form.** Its `wordShape` (`src/grammar/hooks/joined.ts`, near line 16) requires a PoS letter (`min: 1`), so the cite form `analul` (no PoS letter) matches no row. Let the PoS position be optional (`min: 0`) if that adds no witness conflict (`npm run grammar-rows -- --check` reports one if another row's reject then matches), and add the cite form as a witness if the row's rejects take plain words. If the witness check fails, stop on that item and report it rather than weakening the check.

## Files

`src/grammar/check-word-shape.ts`, `src/grammar/check.test.ts`, `src/parse/word.ts` or `src/parse/parse-core.ts` (with `src/parse/inspect.ts` if its recompute becomes redundant), `scripts/grammar-rows.ts`, a new `scripts/grammar-rows.test.ts`, `src/grammar/roles/parts.ts`, `src/grammar/hooks/joined.ts`.

**Definition of Done:** `npm test -- src/grammar/check.test.ts`, `npm test -- scripts/grammar-rows.test.ts` and the tests the plan adds pass (one of them asserts that `wordShapeHit('analul')` names `reserved.hookCompound.threeLetterRoot`); `npm run grammar-rows -- --check` passes; `npm run grammar-rows -- --render src/grammar/hooks/joined.ts` prints the rows; `npm run engine-diff -- --diff` shows no difference (it records an error's class name, not the row); `npm run verify -- --changed` passes with no new errors.
