# Handoff: forms-trade-retie-gaps-7

**Status:** IN PROGRESS, 2026-12-28, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

**Files:** `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `scripts/lib/retie-inputs.ts`, `src/forms/retie.ts`, `src/forms/retie-source.ts`, `src/forms/lone-words.ts`, `src/forms/retie.test.ts`, `src/forms/retie-source.test.ts`, `docs/meta/procedures/retie.md`, `docs/backlog/ideas/root-cause/ageben-marked-in-test-literals.md`.

## Work map

- D1 (the two tests of the retie pass on the traded tree): C3, open.
- D2 (a name's label moves in a cell, a span and a literal): C1, open.
- D3 (each case under 3 moves or is a `review` line that names the word): C2, open.
- D4 (`--leftovers` lists an old name label): C1, open.
- D5 (English is never respelled, the review counts): C3, open.
- D6 (`retie.md#closed-forms`, `engine-diff -- --diff`): C3, open.

Clusters:

- C1 (D2, D4): landable.
- C2 (D3): landable.
- C3 (D1, D5, D6): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D2, D4): `src/forms/retie.ts` (`respellEnglishNames`), `src/forms/retie-source.ts` (the names of a Markdown literal), `scripts/lib/retie-forms.ts` (`respellMorphNameLabels`, `formsLeftovers`), and their tests.
- C2 (D3): `src/forms/retie.ts` (`listBareWords`), `src/forms/lone-words.ts`, `src/forms/retie-source.ts`, `scripts/lib/retie-inputs.ts`, and their tests.
- C3 (D1, D5, D6): the two tests of item 1, `docs/meta/procedures/retie.md`, the root-cause idea, the run on the traded tree, the landing.

## Open files

None.

## Facts

- `src/retie/follow.ts` has the general rule for a name in code already: `followProse` moves a pair of its `house` map inside a code span too, less a payload `<…>`. The lexicon retie uses it, the closed-form retie does not.
- The traded tree is `tmp/scratch/trial` (a detached worktree of the branch's first commit, one commit on it for the trade, the map in its `tmp/state/forms-map.json`). The dry run there, before any change of this story: 221,313 respellings, 3,770 lines to review; `--leftovers`: 289 lines the retie changed, 500 it left whole.

## Decisions settled

- **Case by case, or the general change** (autonomous). The general change for tests is `ageben-marked-in-test-literals.md`: a mark in the test. It has two open questions that are the user's, and of this story's cases it reaches only the test literals. For the name labels (most of the cases) this story makes the general change: one rule, a name moves in code as in English. The rest of item 3 is five separate kinds, each a rule of the reader and not a case of one recipe.
