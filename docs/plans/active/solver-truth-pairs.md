# solver-truth-pairs: handoff

**Status:** IN PROGRESS, 2026-12-25, preflight of phase 1.
**Landable cut:** none (no cluster is built yet).

## Work map

- D1, the full run builds every pair of truth rules, inside or after, and counts the refused by rejection: C1, open.
- D2, a sentence runs once, and the run prints pairs tried, differences and gaps: C1, open.
- D3, differences grouped by cause, each fixed or a story: C2, C3, open.
- D4, a pair that turns on a reach rule no page settles is a question for the user: C1 (the check tells it apart), C3 (the questions written), open.
- D5, a result kept for each pair, with a test that a changed rule runs only its pairs: C1, open.
- D6, `npm run build` passes: C4, open.
- D7, `npm run verify -- --since origin/main` passes: C4, open.

Clusters:

- C1 (D1, D2, D4, D5): landable. The pairs: `src/truth-check/pairs.ts` (new), the counting in `world.ts` made to search instead of list, the run and its kept answers, their tests, `docs/meta/solver.md#truth-check`.
- C2 (D3): landable. The causes a small change to one rule or one solver function fixes, each with a solver test in `src/interpret/`.
- C3 (D3, D4): landable. A mark for each cause left, a story for each in `solver-testing.md` with one reproduction line, and the questions for the user.
- C4 (D6, D7): landable. The build, the scoped verify, the epic's story table.

Forecast: C1 about 60k, C2 about 100k, C3 about 30k, C4 with the landing about 30k, so 2 to 3 phases. The story's size of 3 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D4, D5): `src/truth-check/world.ts`, `src/truth-check/rules.ts`, `src/truth-check/compare.ts`, `src/truth-check/truth-check.test.ts`, `scripts/truth-check.ts`, `scripts/lib/truth-check-run.ts`, `scripts/lib/truth-check-run.test.ts`, `docs/meta/solver.md`.
2. C2 (D3): the solver files the causes name, found by C1's run.
3. C3 (D3, D4): `src/truth-check/known.ts`, `docs/backlog/stories/`, `docs/backlog/epics/solver-testing.md`.
4. C4 (D6, D7): the handoff, the epic's table.

## Open files

None.

## Facts

- There are 40 truth rules in 9 rows; the check as it stands asks 7,532 questions in about 100 seconds with nothing kept, with no difference and 75 gaps.

## Decisions settled

- **What *one inside the other* means** (autonomous, code shape). No rule has a gap for a sentence, so the inner rule's sentence goes in with the part a gap stands for taken out: a rule `{A} …` gives its act phrase to an act gap, and a rule `… {P}.` its person phrase to a person gap. The truth is the outer rule's, with the inner rule's put where the outer one says that the person does the act.
- **How a reach question is told from a difference** (autonomous, code shape). The same sentence is often built two ways, one for each order of covering. Where both words follow text order in the grammar rows (`traits.order`, a form that reaches the clause), the earlier covers the later (`word-reach.md#earlier-covers-later`). Where no row gives the order, both truths are kept: an answer that neither gives is a difference, and one that only one of them gives is a question.
