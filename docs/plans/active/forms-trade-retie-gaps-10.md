# forms-trade-retie-gaps-10: handoff

**Status:** IN PROGRESS, 2026-12-29, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (the oracle passes the trade with no case changed; a dictionary compound's name label moves its join in the retie's morph lines): C1, proved in C3. Open.
- D2 (the patterns of `src/truth-check/pairs.ts` by job; a check fails on a closed word in a pattern of `src/truth-check/`): C2. Open.
- D3 (on a traded, retied scratch tree `src/truth-check/pairs.test.ts` and `scripts/lib/guess-test/ask.test.ts` pass with no hand edit): C2, proved in C3. Open.
- D4 (the lines of gaps 4 to 6 move, or are on a `review` line): C1, proved in C3. Open.
- D5 (the two examples of gap 7 are forms the parser accepts): C2. Open.
- D6 (a test per gap 1, 2, 4, 5 and 6; no assertion dropped; `docs/meta/procedures/retie.md#closed-forms` states what moves): C1, C2, C3. Open.

Clusters:

- C1 (D1, D4, D6): landable. The retie and the drill: a label's join, a row's syllable, a link's bare ending, a test title's bare ending, an ending after a payload.
- C2 (D2, D3, D5, D6): landable. The truth check's patterns, the lint that reads them, the guess test, the two wrong examples.
- C3 (D1, D3, D4, D6): landable. The trade in a scratch worktree, the oracle, the procedure page, the landing.

Forecast: 1 phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/name-labels.ts`, `src/forms/name-labels.test.ts`, `src/forms/drill.ts`, `src/forms/drill.test.ts`, `src/forms/retie.ts`, `src/forms/retie.test.ts`, `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/forms/bare-endings.ts`, `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts` (D1, D4, D6).
- C2: `src/truth-check/pairs.ts`, `scripts/lint-form-literals.ts`, `scripts/lint-form-literals.test.ts`, `scripts/lib/guess-test/ask.test.ts`, `scripts/lint-md-balance.mjs`, `docs/grammar/.vitepress/components/DigitPegs.vue`, `docs/meta/form-tables.md` (D2, D3, D5, D6).
- C3: `docs/meta/procedures/retie.md` (D1, D3, D4, D6).

## Open files

None.

## Facts

- `stemMoves` (`src/forms/moved-stems.ts`) gives each dictionary compound's stem whose join a move of the endings respells. `src/forms/name-labels.ts` is bundled by the site, so it may not import it: the stems go in as an argument.

## Decisions settled

- **One fix per gap, no general change** (autonomous). Gaps 1 to 7 have seven causes in different steps of the retie, and two of them (2, 3) are code and tests that spell a form by hand, so no one change settles them.
