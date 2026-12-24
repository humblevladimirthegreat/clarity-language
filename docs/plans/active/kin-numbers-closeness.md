# Kin numbers by closeness: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 done: the map, C3 and C4.
**Landable cut:** none (C3 and C4 teach and record closeness while the kin page and the engines still hold birth order).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | closeness on `/ɡ/ /z/ /d/ /b/`, a count on `/x/ /h/ /v/` and `/y/` without `-n`, held by rows of their own | C1 | open |
| D2 | a test of the fifteen words; `growubayabal` = `growubal`, `x#1e-1` ≠ `x#e-1` | C1 | open |
| D3 | `zrowubal`, `drowubal`, `browubal` a relative, `zragel` an amount, side by side in a test | C1 | open |
| D4 | `zrowubal blazozon vowurol.` refused, the message names `zeyel growubal blazozon` | C1 | open |
| D5 | `g#-1e0` / `g#0e0` refused with advice, `x#-1e2` / `x#0e0` read, `unassigned-reserved.md` lists them open | C1 | open |
| D6 | `-m`, `-n`, `-r` on a kin number, a test each, `yrowuban` a call, `yrowubal` a shouted place | C1 | open |
| D7 | `generations.md` rewritten, Practice too | C2 | open |
| D8 | `kin-words` on `say-people-places.md` | C3 | holds |
| D9 | `parts-of-speech-on-numbers` on `number-markers.md` | C2 | open |
| D10 | no page, cheat sheet, review or corpus line with the old rule | C2 | open; the corpus and `kin-words` are done |
| D11 | the English helper's kin answers and cases | C3 | holds |
| D12 | **Not chosen** in `design-decisions.md`, D-22 unchanged, **Kin pairs** bullet gone | C4 | holds |
| D13 | `engine-diff -- --diff` changes only kin texts | C5 | open |
| D14 | `round-trip -- --check` and `build` pass | C5 | open |
| D15 | `verify -- --since origin/main` passes | C5 | open |

- C1 (D1, D2, D3, D4, D5, D6): not landable (the reading and the refusals without their pages).
- C2 (D7, D9, D10): landable.
- C3 (D8, D11): not landable (its recipe teaches forms the kin page still reads as birth order).
- C4 (D12): not landable (it records the design before the kin page and the engines hold it).
- C5 (D13, D14, D15): landable.

Forecast from the map: 3 phases, the story's size: this one, C1 with C2, and the close.

## Done items that hold

- D8: phase 1, C3 (the `kin-words` table and its prose).
- D11: phase 1, C3 (each of the six words run through `scripts/english-helper.mjs`; the rank before the kin number is a test in `analyze.test.ts`, a case in `cases.tsv` holds the kin number).
- D12: phase 1, C4 (`docs/meta/design-decisions.md` § Kin numbers; D-22's row is untouched).

## Closed files

- `docs/meta/syntax-test-corpus.md`
- `docs/meta/syntax-test-results.md`
- `docs/meta/procedures/lexicon.md`
- `docs/meta/design-decisions.md`
- `data/design-search-backtest.json`
- `docs/grammar/say-people-places.md`
- `src/english-helper/cases.tsv`
- `src/english-helper/analyze.ts`
- `src/english-helper/analyze.test.ts`

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6), rows and engines. Do it in one phase with C2: the forms it refuses are examples on C2's pages, so the tree is not green between the two.
   - Rows: a new `src/grammar/numbers/generations.ts` (imported in `src/grammar/index.ts:41-45`), then `src/grammar/numbers/exponents.ts` (row `number.exponent`), `src/grammar/numbers/special-values.ts:45-215`, `src/grammar/numbers/roles.ts:15-50,199`, `src/grammar/numbers/measures.ts:273-301` (prose verdicts of the kin page), `src/grammar/clause/core.ts:287-319,366-425`.
   - Parser: `src/parse/enforce-word.ts:190-240,390-440`, `src/parse/construction-trace.ts:68-95`, `src/parse/scope.ts:400-425` (`newMemberHead`, `memberNoun`).
   - Reader and solver: `src/interpret/read-context.ts:60-107,144-165,455-465,664-707`, `src/interpret/read-terms.ts:296-303`, `src/interpret/value.ts`, `src/interpret/equal.ts:320-352,590-612`, `src/interpret/match.ts:350-404`, `src/interpret/translate-helpers.ts:75-100`, `src/interpret/translate.ts:320-338`.
   - Realizer: `src/realize/terms.ts:145-185,637,717`, `src/realize/numbers.ts:159-200`, `src/realize/frames-binder.ts:22`.
   - Tests with forms that change: `src/parse/invalid-forms.test.ts:150`, `src/realize/terms-number.test.ts:72-78`.
2. C2 (D7, D9, D10): `docs/grammar/advanced/generations.md` (whole, Practice by a `checkpoint-writer`), `docs/grammar/intermediate/number-markers.md` (`parts-of-speech-on-numbers`), `docs/grammar/advanced/special-values.md` (`zero-exponent`, the paragraph on ranks), `docs/grammar/advanced/review-advanced.md:140-147`, `docs/grammar/cheat-sheets/numbers.md:467-487`.
3. C5 (D13, D14, D15): the checks, and no file of its own.

## Open files

None. C1 and C2 have not been started.

## Facts

**Forms and how they read today** (probed with `scripts/reading.mjs`):
- `g#e-1` has no digit group (`digitlessExp` `e-1`, id `number.exp.bareOom`); `g#1e-1` has one (`exponentSign`, `exponentDigits`, `mantissa`, id `number.exponent`). `wordValue` gives the first no value and the second the rank 0.1, so `sameNumberWord` tells them apart.
- `zrowubal` is a `number` term with no `slot:newMember` frame. The predicate `growubal` is already a `thing` term with number values, and `equal.ts` and `match.ts` (`termNumber`) already handle such a thing.
- `yrowuban` already reads as a call, `yrowubal` as a shouted word, `zrowubar` resumes `zrowubal`, `zrowubalx` is refused by `numberPlural`, and `gruowamol` by `specialValueMarker` on every letter.
- `y@#-1e0` and `y@#0e-1` read as calls today.

**What the rows can state.** `NumberBody` holds both refusals with no new field: from the end is `{ markers: ["ruo"], exponent: {}, groupCount: { max: 1 } }`, the digit zero is `{ markers: ["ro"], exponent: {}, digit: { min: 0, max: 0 } }`. `enforceWordRow` runs such a row; its place is beside `number.reserved.fromEndSpecial`.

**What sees no role letter.** `numberFeatures(stem)`, `numberValue(stem)` and the realizer's meaning view hold the stem alone, so the reader has to write the generation and the closeness into the values of a kin number.

**Witnesses and text the refusals break:** in `exponents.ts` `zeyel g#-1e2 vowurol.` and its `same` pair; in `special-values.ts` `zazozon g#0e0 vayebel.`, `zazozon g#0e-1 vayebel.`, the cite and the summary sentence on *the zeroth of the current generation*, and on `number.reserved.fromEndSpecial` the witnesses `g#-3e3`, `gruowamoyabal` and the advice that recommends `g#-3e3`; in `roles.ts` `zanal g#-2e3 vuzuvem.`.

**The `bl-` message.** `ConstructionError(id, detail)` prints `detail`, then the summary of the id's row. The story keeps the id `blNoHost`, so the kin hint goes in `detail`, or in a rejection of its own if the row check asks for the text on a row. The site is `enforce-word.ts:237`, where `before` is the word before.

**Words the recipe page uses,** for C2 to match: `zawayol` *woman*, `zamayol` *man*, `zeyel` *person*, `zohoyol` *child*, `blovobuyel gohuyam` *spouse of*. Its glosses write a spoken kin number with a digit as `g-#2e-1.spelled`.

**The helper's recall baseline** (`src/generated/english-helper-baseline-items.json`) was not rewritten: `english-helper-recall -- --write-baseline` refuses without `--unchecked` while its check is deferred, and no recall was measured here. No check failed over it.

**Design-decisions anchor:** `design-decisions.md#kin-numbers`.

Approach check: preflight: kept, the clusters are different work, not cases of one recipe.

## Decisions settled

- **What a kin noun reads as** (autonomous, *Following the grammar*): a thing that brings in a new member, as `zeyel` does, not a number term; with `-n` a name. A number term is one constant value, so *a parent walks* and *a parent doesn't walk* would clash.
- **Which words are kin numbers** (autonomous, *Following the grammar*): a rank with one exponent and at most one whole digit group. A rank with a comma (`g#2,3e1`) or a point (`g#1.5e1`) keeps its reading of today, since the story gives it none.
- **`/y/` with `-n`** (autonomous, *Following the grammar*): `y@#-1e0` and `y@#0e0` are refused as on a noun letter, since the digit is closeness there too.
- **The first kitten of the litter** (autonomous, *Writing*): STC-100 says `grobal growabal`, the first child, with whose left unsaid.
- **Backtest tag of *Kin numbers*** (review later): `not encodable`; ledger line `kin-numbers-closeness-1`.

## Decisions for the user

None.
