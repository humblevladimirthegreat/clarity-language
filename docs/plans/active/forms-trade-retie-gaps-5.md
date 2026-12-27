# forms-trade-retie-gaps-5: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (no Ageben word unsaid beside one that moves; tests of a label, signs, `=`, a `.tsv` cell): C1, open.
- D2 (bare hooks of a row's `message` or `advice`; a test): C1, open.
- D3 (English never respelled, existing tests kept, `review` count before and after): C1, open.
- D4 (the 2 tests pass on a traded tree, the other cases respelled or listed): C1, open.
- D5 (`retie.md#closed-forms`, `engine-diff -- --diff` clean): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. One rule in `respellLoneWords`, its callers in the same file, its tests and its paragraph, then the scratch trade.

Forecast: 1 phase (about 100k by `outline --cluster`, already read whole at preflight), as the story's size says; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `docs/meta/procedures/retie.md`, `docs/backlog/ideas/root-cause/ageben-marked-in-test-literals.md` (its line on this story), `docs/backlog/epics/forms-from-rows.md` (the story's line)

## Open files

None.

## Facts

- The scratch trade follows the steps of `forms-tree-trade-trial-5.md`: a detached worktree under `tmp/scratch/trial`, the two endings traded in `src/grammar/forms/word-ending-constructions.ts`.

## Decisions settled

- **One rule or nine cases** (autonomous, build order). One rule: a text no grammar reads whole is split at its signs (a label's colon, `=`, `>`, `|`, a comma, a bracket, a backtick), and each stretch between two signs is read as a literal of its own. All nine cases are such a stretch. Marking Ageben in tests (`ageben-marked-in-test-literals.md`) stays an idea: it reaches neither the rows' messages nor the `.tsv` file.
- **The three messages of `src/grammar/hooks/core.ts`** (autonomous): respelled where they stand, by the same rule, so the next message written bare moves too; no backticks added.
