# Handoff: forms-trade-retie-gaps-2

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).

**Landable cut:** none (nothing built yet).

## Work map

- D1 (a quote moves with the page its anchor names, and a link in it with the page's link): C1, open.
- D2 (a claim's `said` moves with its quote): C1, open.
- D3 (a reject witness shows the same fault, or its row is named on a `review` line): C3, open.
- D4 (a capitalized word, an elided word and a hook compound's formula): C2, open.
- D5 (the two pages' tags): C4, open.
- D6 (`retie.md#closed-forms` states what moves): C5, open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C5, open.

Clusters:

- C1 (D1, D2): landable. The walk's quote readers and the source retie's `said`.
- C2 (D4): landable. The words of a page and a literal.
- C3 (D3): landable. The reject witnesses, by the row's `wordShape`.
- C4 (D5): landable. Two grammar pages, by hand.
- C5 (D6, D7): landable. The procedure page, a scratch trade that checks the whole, the landing.

Forecast: 1 to 2 phases, as the story's size of 2 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/forms/moved-text.ts`.
- C2: `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/forms/retie-source.ts`, `src/forms/retie-committed.test.ts`.
- C3: a new `src/forms/witness.ts` and its test, `src/forms/word-shape.ts`, `src/forms/word-shape-rows.ts`, `src/forms/respell.ts`, `src/forms/retie-source.ts`, `src/forms/retie-committed.test.ts`.
- C4: `docs/grammar/intermediate/place-name-roots.md`, `docs/grammar/beginner/numbers.md`.
- C5: `docs/meta/procedures/retie.md`.

## Open files

None.

## Facts

- A cite's page is keyed as `pageKeyOf` (`scripts/lib/link-rewrite.ts`) keys it: a bare name is the stage page, `cheat-sheets/x.md` the sheet.
- The scratch trade that checks the whole: `git worktree add --detach tmp/scratch/trial HEAD` with symlinks to the main checkout's `node_modules` and `.venv`; trade `concrete` and `named` in `src/grammar/forms/word-ending-constructions.ts`, `grammar-sets -- --write`, `generate:word`, commit, `forms -- --map HEAD~1`, `retie-docs -- --forms MAP --write`. Remove it at the end.

## Decisions settled

- Autonomous: the elided words, the formula and the witnesses each get one general rule (parts of a word, a shape's parts), not a list of cases.
- Autonomous: a witness whose respelled word the new grammar reads as another kind of word than the old one did, and whose fault no `wordShape` states (`theyonazozon`), is left as written with a `review` line that names its row, as the Definition of Done allows.
