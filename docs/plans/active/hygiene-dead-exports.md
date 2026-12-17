# hygiene-dead-exports: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight).

## Work map

One cluster, C1: delete the six unused exports. Every Done item is a check over it.

- D1: engine-diff, no difference. C1, open.
- D2: typecheck passes. C1, open.
- D3: round-trip check shows no change. C1, open.
- D4: npm test passes. C1, open.
- D5: verify --changed passes. C1, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/spec/check-form.ts`, `src/spec/check-solve.ts`, `src/lint/hints.ts`, `scripts/lib/page-section.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/token-report-parse.ts`. Settles D1, D2, D3, D4, D5.

## Open files

None.

## Facts

- On 2026-12-17 each of `formChecks`, `solveChecks`, `LintHint`, `sameLinks`, `storyStates`, `failedSteps` matches only its declaration in `src`, `scripts` and `docs`.

## Decisions settled

None open: the story leaves no decision.
