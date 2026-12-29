# forms-trade-retie-gaps-11: handoff

**Status:** IN PROGRESS, 2026-12-29, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (the site's three lines build the word by job; `lint form literals` reads a `.vue` template and an ending a gap chooses, each with a test): C1. Open.
- D2 (on a traded, retied scratch tree each line of gaps 2 to 4 moves or is on a `review` line): C3, proved in C4. Open.
- D3 (the two seam rows of gap 5 keep their meanings on that tree; the slot value `seam` names its endings by job): C2, proved in C4. Open.
- D4 (each line of gap 6 names its ending by job, moves, or is on a `review` line): C2, proved in C4. Open.
- D5 (`--leftovers` lists a bare ending no `review` line names, with a test; none of the lines of gaps 1 to 6 on the scratch tree): C3, proved in C4. Open.
- D6 (decision 1: the retie moves an ending in bold on a page): C3. Open.
- D7 (existing tests pass with no assertion dropped; `engine-diff -- --forms FILE` changes no case; `docs/meta/procedures/retie.md#closed-forms` states what moves now): C4. Open.

Clusters:

- C1 (D1): landable. The site's three lines and the lint.
- C2 (D3, D4): landable. The seam by job in rows and parser, and the tests that name an ending alone.
- C3 (D2, D5, D6): landable. The retie moves bare endings in a page's English, a code message and a row's `feature`; the leftovers list shows bare endings.
- C4 (D2, D3, D4, D5, D7): landable. The trade in a scratch worktree, the oracle, the procedure page, the landing.

Forecast: 1 phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `docs/grammar/.vitepress/components/LexiconSearch.vue`, `docs/grammar/.vitepress/components/WizardSandbox.vue`, `scripts/lint-form-literals.ts`, `scripts/lint-form-literals.test.ts`, `docs/meta/form-tables.md` (D1).
- C2: `src/grammar/numeric-prefixes.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/types.ts`, `src/grammar/render.ts`, `src/parse/slot-match.ts`, `src/parse/slot-match.test.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/classify.test.ts`, `src/parse/morph-gloss-labels.test.ts`, `src/realize/details-aside.test.ts`, `src/realize/details-island.test.ts`, `src/realize/frames-span.test.ts`, `data/claim-stamps.csv` (D3, D4).
- C3: `src/forms/bare-endings.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts` (D2, D5, D6).
- C4: `docs/meta/procedures/retie.md` (D2, D3, D4, D5, D7).

## Open files

None.

## Facts

- `respellBareEndings` swaps two traded endings, so a text it has moved must not go through it a second time.

## Decisions settled

- **Decision 1 of the story** (the user, 2026-12-29): (a), the retie moves an ending in bold on a page.
- **One change for gaps 2 to 4, not one per line** (autonomous). A bare ending in English text is one recipe: the retie moves it in every page's prose and in the text of `src/`, and lists it in `scripts/`, where `-n` may be an option of a command.
- **Gap 6 by job, not by the retie** (autonomous). A letter alone has nothing beside it to read it by, so each test names its ending by its job, as the lint asks of a pattern.

## Decisions for the user

None.
