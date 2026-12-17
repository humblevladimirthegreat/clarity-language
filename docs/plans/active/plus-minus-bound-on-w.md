# plus-minus-bound-on-w: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1 and C2 committed; C3 and C4 left).

## Work map

- **D1** (row `number.marker.errorBound` allows `rua` on `/w/` right before a `/ɡ/` or `/h/` number word, the three Design examples among its accepts, and the parser accepts them): cluster C1, holds.
- **D2** (`rua` on `/w/` before a word that is no number word, and digitless `wrual`, still rejected under `number.reserved.degreeCount`, a witness for each): cluster C1, holds.
- **D3** (decision 1 built as (a)): cluster C1, holds.
- **D4** (decision 2 built as (a), and a row holds the percent exception with a cite on the stacked-markers section): cluster C1, holds.
- **D5** (the stacked-markers section teaches the `/w/` bound, and `grammar-rows -- --render --write` has re-stamped it): clusters C1 and C2, holds; its style pass is C4.
- **D6** (`unassigned-reserved.md` lists each newly rejected spelling, and `design-decisions.md` has the entry): clusters C1 and C2, holds.
- **D7** (each new or changed construction row states its classification key, and the coverage test passes): cluster C1, holds.
- **D8** (`npm run cheat-sheet-blocks -- --write` has regenerated the numbers cheat sheet): cluster C2, holds.
- **D9** (`npm run grammar-rows -- --check`, `npm test` and `npm run build` pass): cluster C4, open until the last cluster's verify.
- **D10** (`npm run engine-diff -- --diff` shows changes only for the forms the items above name): cluster C4, open; not run yet.

## Done items that hold

- **D1, D2, D3, D4, D7:** `npm run grammar-rows -- --check src/grammar/numbers/roles.ts src/grammar/numbers/measures.ts` (0 findings) and `npm test -- src/grammar/check.test.ts src/parse/invalid-forms.test.ts` in phase 1.
- **D5, D6:** `npm run grammar-rows -- --render` says *up to date* after the three confirms; `npm run -s grammar-rows -- --prose stacked-markers.md` has 0 with no verdict.
- **D8:** the generator ran and wrote nothing to the sheet; its one cell that cites the bound is hand-written and was corrected to `wruagel` by hand.
- Phase 1's full `verify` passed (0 new), with 431 of 589 test files run and 158 taken from the result cache.

## Closed files

- `src/grammar/numbers/roles.ts`, `src/grammar/numbers/measures.ts`, `src/grammar/ids.generated.ts`
- `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/gloss-inverse.test.ts`
- `src/realize/numbers.ts`
- `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `docs/meta/grammar-exceptions.md`
- `docs/grammar/intermediate/number-roles.md`, `docs/grammar/intermediate/measures-and-percent.md`, `docs/grammar/cheat-sheets/numbers.md`
- `scripts/lib/test-doc-reads.json`

## Clusters left

1. **C3, round-trip and helper records.** Files: `src/round-trip/round-trip-ratchet.json`, `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/round-trip-ratchet-notes.tsv`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/generated/english-helper-baseline.json`, `src/generated/english-helper-baseline-items.json`. Run `npm run round-trip -- --check`, then `--lower`; `npm run round-trip -- --variants --check`, then `--lower`; regenerate the helper baseline per `english-helper.md` (its item for *Alazun sees three cars, give or take one* still names `gruabal`). Each tool's output is its own commit.
2. **C4, style tail and final checks** (D9, D10): the style pass on `docs/grammar/advanced/stacked-markers.md#stacked-markers` (`style-editor`), which may reword a cited sentence, so run `npm run grammar-rows -- --check` and `--confirm stacked-markers.md#stacked-markers` after it; `npm run engine-diff -- --diff`; the full `verify`.

## Open files

- `docs/grammar/advanced/stacked-markers.md`: only the style pass of C4 is left, on the prose of `#stacked-markers` (from *An error bound is a `/w/` word.* to the percent example). Rows quote eight of its sentences (see **Facts**).

## Facts

- **Rows** (`src/grammar/numbers/roles.ts`): `number.marker.errorBound` (allowed, `idKey: "wordFamily:number"`); `number.errorBoundHost` (partner, rejection `degreeNumber`: the word after a `/w/` `rua` number is a `ra` or `ru` number with digits on `/ɡ/` or `/h/`); `number.errorBoundPoints` (partner, rejection `boundPointsHost`: a bound with `yu` needs a figure with `yo`, the pair with a `yu` figure excepted); `number.reserved.boundOnG` (closed, D-99, rejection `boundOnG`: any `rua` number on `/ɡ/`); `number.reserved.degreeCount` has a fourth allowed slot, `rua` with digits and no digitless tail. `number.percentMarker` (`measures.ts`) names every letter but `w` on its `rua` slots.
- **Parser:** `enforceErrorBound(word, tokens, i, tables)` (`src/parse/enforce-word.ts`) runs the two partner rows, called from `src/parse/enforce.ts` after `enforceUnpicked`; `enforceWord` runs `number.reserved.boundOnG` before `number.percentMarker`, so `g+-2%` fails as `boundOnG`.
- **Cites:** the rows quote eight sentences of `#stacked-markers`. A style pass that rewords one changes that row's `quote` to match, in the numbers family's row files, which are closed for everything else.
- **Glosses:** `wruabal grazal` is `[w-plus-minus-1 | g-five]`; `wruadoyul g+40%` is `[w-plus-minus-2yu.spelled | g-40yo]`.
- **Realizer:** `numberDetailLeaf`, `measureLeaf` and `hNumberLeaf` (`src/realize/numbers.ts`) write a number whose details are plain `/w/` numbers as `[w-… | g-…]`, so the new examples and `wruwul grazal` round-trip `ok`.
- **Untouched:** `rua` on `/z/`, `/d/`, `/b/`, `/v/`, `/h/`, `/th/`, `/y/` and `/x/` parses with no page reading (`hruabal`), and with `yo` or `yu` fails under `number.percentMarker`. The story names only `/ɡ/` and `/w/`. What those forms should read, or whether they close, is a design choice, so it is no follow-ups item; phase 1's report names it.
- **Variant corpus:** `src/round-trip/variant-ratchet-ok.txt` holds 74 lines with `grua…`, which no longer parse and leave the corpus; a listed id that no longer occurs is no failure.
- The baseline and the `engine-diff` start record were saved at phase 1's start.

## Decisions settled

The story's two decisions are the user's (2026-12-17): 1 (a), 2 (a). The owner settled these in C1, each autonomous:

1. **Which number word the bound may stand before.** A `ra` or `ru` number with digits, on `/ɡ/` or `/h/`; before a rank, a label, a date or a digitless number it stays under `degreeNumber`. Following the grammar: the story's Design says *a count or amount*.
2. **The bound's own body.** Digits required, no digitless tail (`wrual` and `wruawal` stay rejected); a decimal point, an exponent with digits, `yo` and `yu` are allowed. Following the grammar.
3. **`w+-N%*` before a figure in neither percent nor points.** Its own row and rejection id, `boundPointsHost`, with a message that names the fix. Code shape.
4. **`g+-N%`.** Rejected by the closed row of decision 1, which runs before the percent row. Following the grammar.
5. **The earlier pages.** `number-roles.md#number-as-degree` and `measures-and-percent.md#percent-and-percentage-points` keep their prose; only their blocks and stamps changed. Writing.
6. **The realizer writes a `/w/` number before a number.** Without it the three new page examples were `gap:noRule` trips. Following the grammar.
