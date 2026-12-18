**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight)

**Landable cut:** none (no cluster committed yet)

## Work map

- D1 (the drill respells a resume and a holder compound with its member): C1, open.
- D2 (an overlay word read as its job's code, the realizer spells it in the given inventory): C2, open.
- D3 (a discourse hook, a point-back hook and a pronoun read as their job's code, spelled in the given inventory): C3, open.
- D4 (`yel thur zazozon vowurol.` realizes with no `gap noSpell edge:force`): C4, open.
- D5 (`npm run forms -- --drill` reports every set row-driven, `src/forms/drill-baseline.json` saved from it, `forms --help` current): C5, open.
- D6 (parser, reader, solver and realizer run on a given inventory, the default when given none): C6, open (shown by the C6 test).
- D7 (a test runs two inventories in one process, after each other and interleaved, solver included): C6, open.
- D8 (`npm run engine-diff -- --diff` gives zero differences): C6, checked at each phase's end.
- D9 (`npm run verify -- --changed` passes): C6, checked with every cluster.

- C1 (D1): landable.
- C4 (D4): landable.
- C2 (D2): landable (parser and realizer halves land together; no grammar page changes).
- C3 (D3): landable, unless a set still differs only through `src/parse/word.peggy`, which stops for the user (story `forms-word-grammar` owns the word grammar).
- C5 (D5): landable.
- C6 (D6, D7, D8, D9): landable.

Forecast: C1 (~24k, a leaf), C4 (~10k), C2 (~70k), C3 (~60k), C5 (~15k), C6 (~35k), plus the map phase for work crossing the parser and the realizer: 3 phases, as `size` says.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1 (D1), a leaf: `src/forms/respell.ts`, `src/forms/respell.test.ts`, `src/forms/drill.ts`, `src/forms/drill.test.ts`.
2. C4 (D4): `src/realize/frames-stance.ts` (`standaloneJoinGloss`), `src/realize/frames-stance.test.ts`.
3. C2 (D2): `src/parse/word-codes.ts`, `src/parse/classify.ts` (the `overlay` rule of `CLASSIFY_RULES`), `src/realize/terms.ts` (`barWord` and each overlay site that spells from `root` and `ending`), `src/realize/words.ts`, `src/realize/terms-bar.test.ts`.
4. C3 (D3): `src/parse/classify.ts` (`classifiedShapeIn`), `src/parse/word-codes.ts`, `src/realize/terms-special.ts`, `src/realize/terms-pronoun.ts`, `src/realize/terms.ts` (`extraNoun` site), `src/parse/slot-match.ts`, `src/parse/morph-gloss-tables.ts`, their tests.
5. C5 (D5): `src/forms/drill-baseline.json`, `scripts/forms.ts` (help text at `:29`).
6. C6 (D6, D7, D8, D9): new `src/forms/inventory-isolation.test.ts`, and any engine file where it finds a leak; then `npm run engine-diff -- --diff` (D8) and `npm run verify -- --changed` (D9) over the whole branch.

## Open files

none

## Facts

- The tried overlay patch: `/workspaces/clarity-language/tmp/scratch/forms-by-id-overlay-code.patch` (main checkout): `overlaySetOf(kind)`, `overlayWordCode(kind, senseForm, inventory) → { stem, ending } | undefined` in `word-codes.ts`, and `overlayCodeShape` in `classify.ts` applied in the `overlay` rule.
- Act words are the pattern: `actWordCode`, `actCodeForm` (`src/parse/word-codes.ts`), `actWordShape` in `classify.ts`, realized by `actCodeForm(series, ending, tables.inventory)` (`src/realize/acts.ts:54`, `:69`).
- The realizer writes morph glosses, keyed through the gloss index built on `tables.inventory` (`src/realize/words.ts` `leaf`, `wordLeaf`).

## Decisions settled

none yet
