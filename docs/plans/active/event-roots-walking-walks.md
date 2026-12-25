# Event roots: *is walking* gives *walks*

**Status:** IN PROGRESS, 2026-12-25, phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (each row of the story's table is a test): C2, open.
- D2 (the column is filled, a test fails on a root without it): C1, open.
- D3 (the row in `src/grammar/predication/`, the section stamp confirmed): C2, open.
- D4 (`engine-diff -- --diff` changes only sentences with an event root on `/ɡ/`): C2, open.
- D5 (`round-trip -- --check`): C2, open.
- D6 (`npm run build`): C2, open.
- D7 (`npm test`): C2, open.
- D8 (`verify -- --changed`): C1 and C2, open.

- C1 (D2, D8): landable. The `event` column of `data/lexicon-published.csv`, its type and parse in `src/lexicon-search.ts`, its check in `src/lexicon-published-lint.ts`, the header fixtures, and its section in `docs/meta/procedures/lexicon.md`.
- C2 (D1, D3, D4, D5, D6, D7, D8): landable. The solver row, its module and tests, the grammar row and the page's stamp.

Forecast: 1 phase of work, inside the story's size of 2.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D2, D8): `data/lexicon-published.csv`, `src/lexicon-search.ts`, `src/lexicon-published-lint.ts`, `src/lexicon-published-lint.test.ts`, `scripts/lint-lexicon-published.ts`, `src/find/english.test.ts`, `src/english-helper/lexicon.test.ts`, `scripts/lib/git-scenes/lexicon-csv.ts`, `docs/meta/procedures/lexicon.md`
2. C2 (D1, D3, D4, D5, D6, D7, D8): `src/interpret/translate-under-way.ts`, `src/interpret/translate-under-way.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/solve-fns.ts`, `src/grammar/predication/core.ts`, `src/grammar/clause/modifiers.ts`, `docs/grammar/beginner/predication.md`

## Open files

none

## Facts

- `TranslateOptions.lexicon` (`StepLexicon`, with `published`) reaches the translator from every solver job; `Translator.finish` runs after `templateClaims`, when `tr.terms` holds every pooled claim.
- `asact(Q, A)` is written for any root an ability term names, a thing root too, so *is a dog* has an `asact` fact.

## Decisions settled

1. **The column's shape** (autonomous, code shape): one column, `event`, after `abstract`, with `none`, `concrete`, `abstract` or `both`, never empty, so a root nobody judged fails the check.
2. **Which senses are events** (autonomous, lexicon detail): a sense is an event when its label names something its doer does or goes through that can be under way (*walk*, *struggle*, *theft*), and the verb of the root reports that same event. A thing, a state, a trait, a feeling, a result, a field of work or an occasion is none, and so is a sense in doubt, since a wrong *event* gives a wrong *yes* and a wrong *none* only an *unknown*.
3. **A predicate of its own** (autonomous, code shape): the row's facts are `underway(Q, A)`, not the story's `asact(Q, A)`, since `asact` pairs thing roots too and the rule would then make a dog *dog*.
