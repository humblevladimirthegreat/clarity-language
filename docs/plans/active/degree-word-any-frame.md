# Degree word before any frame: handoff

**Status:** IN PROGRESS, 2026-12-26, phase 1

**Landable cut:** none (no cluster is committed yet)

## Work map

Forecast: 2 phases or fewer (three clusters, about 45k, 35k and 30k of files), as `size` says.

- D1 (every idea built): C1, C2, C3, open
- D2 (`frameDetails` names no frame family for a plain degree word): C1, open
- D3 (each row of the table of open cases is a test): C1 for rows 1 to 4, C3 for rows 5 and 6, open
- D4 (`npm run realize -- view` writes each sentence back with its degree word): C2, open
- D5 (a hedge on a frame other than a hinge is refused, its reason naming the word): C1, open
- D6 (decision 3 on `longer-chains.md#complex-chaining`, own commit, ledger line): C3, open
- D7 (`npm run engine-diff -- --diff` changes only sentences with a `/w/` word before a frame word): last cluster, open
- D8 (`npm run round-trip -- --check`): last cluster, open
- D9 (`npm run build`): last cluster, by the full verify, open
- D10 (`npm test`): last cluster, by the full verify, open
- D11 (`npm run verify -- --changed`): each cluster, open

- C1 (D2, D3, D5): landable. The reader's one rule, and a refusal of every hedge on a frame that no row takes.
- C2 (D4): landable. The realizer writes a frame's degree words in one place.
- C3 (D3, D6): landable. The solver's row for a hedge on a hinge, with the page that states it.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D2, D3, D5, D11): `src/interpret/read-units.ts` (`frameDetails`), `src/interpret/value.ts` (`hedgeOf`), `src/interpret/translate.ts` (`unrowed`), the consumers that refuse an unread word (`src/interpret/actions.ts`, `src/argument/sides.ts`, `src/game/engine.ts`, `src/plan/read-plan.ts`), `src/interpret/read-degree.test.ts`, `src/interpret/translate-dropped.test.ts`
2. C2 (D4, D11): `src/realize/frames.ts`, `src/realize/frames-hinge.ts`, `src/realize/frames-sake.ts`, `src/realize/frames-stance.ts`, `src/realize/frames-occasion.ts`, `src/realize/terms.ts` and the tests beside them
3. C3 (D1, D3, D6, D7, D8, D9, D10, D11): `src/interpret/translate-conditions.ts` (`because`, `hinge`), `src/interpret/translate-although.ts`, `src/interpret/translate-steps.ts` (`mayOverOf`), `src/grammar/dependents/hinges.ts`, `docs/grammar/intermediate/longer-chains.md`, `docs/meta/interpreter.md`, `docs/meta/solver.md`, `docs/backlog/agent-decisions.tsv`

## Open files

none

## Facts

- The idea holds: `node scripts/reading.mjs probe` on 2026-12-26 gave the table's *Today* column for all six rows.
- `hygiene-split-translate-read` has landed: `frameDetails` is in `src/interpret/read-units.ts`.
- `waburom hual` answers *yes* to `hual` today, since the reader keeps any degree word on a restrictor and the solver only marks it.
- `wruabal` before a frame word does not parse (number-roles.md#number-as-degree), so an error bound never reaches a frame.

## Decisions settled

- Decisions 1, 2 and 4 of the story, autonomous, and 3, review later: as the story picks them.
- *Almost* on a restrictor (`wruwul hual`) keeps its row and is not refused (autonomous, Following the grammar): `special-values.md#special-number-as-verb-and-adverb` gives it a reading, which decision 4 says to follow.
- `waburom` on a restrictor is refused like any other hedge (autonomous, Following the grammar): `very-and-slightly.md#grading-a-quality` says that it hedges, and that a restrictor is graded as an adverb is, so *sort of always* does not claim *always*.
- The mark of a hedge is `hedgeOf` of the detail itself, with no new value on the detail (autonomous, Code shape): a value would show in the meaning view and in equal readings.
- Each engine that refused the unread hedge refuses the hedged frame (autonomous, Code shape), so no command, method or permission is taken from a frame somebody held back from.
