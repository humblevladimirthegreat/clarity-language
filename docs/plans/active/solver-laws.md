# Handoff: solver-laws

**Status:** IN PROGRESS, 2026-12-25, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

Each Done item of `docs/backlog/stories/solver-laws.md`, in order:

- D1: every law runs over its examples or pairs. C1, open.
- D2: a break that a rule of the grammar makes has an exception with a page quote, as typed data; one that covers nothing fails. C1 and C4, open.
- D3: each break is fixed with a solver test, or is a story of the epic. C2, C3 and C4, open.
- D4: a test for each law gives it a wrong answer and shows that it fails. C1, open.
- D5: `npm test` runs a short part, and the full run keeps its results. C1, open.
- D6: `docs/meta/solver.md` lists the laws and their exceptions. C5, open.
- D7: `npm run build` passes. C5, open.
- D8: `npm run verify -- --since origin/main` passes. C5, open.

Clusters, in order:

- C1 (D1, D2, D4, D5): landable. The laws, their cases, the two lists and the command.
- C2 (D3): landable. The *order* breaks: a second claim about the same people is not held, and a *while* clause after another hinge.
- C3 (D3): landable. The *same* breaks: a range said from either end, a number written two ways, a `gl-` adjective before its noun.
- C4 (D2, D3): landable. The *differ* pairs that no question tells apart, sorted into exceptions, faults and stories.
- C5 (D6, D7, D8): landable. The section of `solver.md`, the epic's line, the full checks.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D4, D5): new `src/solver-laws/` (laws, cases, lists, tests), `scripts/solver-laws.ts`, `scripts/lib/truth-check-run.ts`, `scripts/lib/truth-check-shard.ts`, `src/truth-check/ask.ts`, `package.json`.
- C2 (D3): `src/interpret/translate.ts`, `src/interpret/solve-questions.ts` and their tests.
- C3 (D3): `src/interpret/match.ts`, `src/interpret/normalize.ts` and their tests.
- C4 (D2, D3): `src/solver-laws/lists.ts`, new stories under `docs/backlog/stories/`.
- C5 (D6, D7, D8): `docs/meta/solver.md`, `docs/backlog/epics/solver-testing.md`.

## Open files

None.

## Facts

- A prototype asked 107,000 questions in 7 minutes on 8 processes. Over 2,510 statements: *names* 1,976 cases and 2 breaks, *more said* 2,510 and 0, *clashes* 2,015 and 0, *order* 7,418 and 77, *same* 146 and 13, *differ* 456 and 150 before those with a part reported left out are set aside.

## Decisions settled

- Which pairs a law speaks of (autonomous, a check's scope): *order* takes each example with the next three that share a root with it and whose readings are the same beside it as alone; *more said* takes each with the next that shares no root; *clashes* takes each with its own denial.
- One general check with one command, not one check for each law (autonomous): the five laws ask through the same call and keep their answers the same way.
