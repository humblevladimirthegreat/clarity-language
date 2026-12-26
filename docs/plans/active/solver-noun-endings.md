# Solver: a noun on `-m` is another thing than on `-l`

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1: C1, open. Solver tests in `src/interpret/sense.test.ts` for the bomb pair, the role word and the resumes.
- D2: C1, open. The two marks of this story in `KNOWN_BREAKS`, and the full laws.
- D3: C2, open. `npm run verify -- --since origin/main`.

Clusters:

- C1 (D1, D2): landable. `sensedRoot` names the abstract sense of every word, and `match()` tells the senses of every pair apart.
- C2 (D3): landable. `docs/meta/solver.md`, the epic's lines, the adjective follow-up, the landing.

The general change that settles every case: `sensedRoot` (`src/interpret/sense.ts`) drops its part-of-speech test, so nouns, role words and adjectives take the name `R_m` that verbs have, and `told` in `src/interpret/match.ts` drops its own.

Forecast: one phase, two at most, as the story's `size` says; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/interpret/sense.ts`, `sense.test.ts`, `match.ts`, `translate-numeric.ts`, `translate.ts`, `translate-under-way.ts`, `src/interpret/fixtures/*.lp`, `src/solver-laws/lists.ts`, and the tests that spell an abstract noun's term.
- C2: `docs/meta/solver.md`, `docs/meta/interpreter.md`, `docs/backlog/epics/solver-testing.md`, `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `solver-verb-senses` chose the name: the abstract sense of a root `R` is `R_m`, the everyday one `R`.
- `senseOf(word)` gives a resume the sense of the word it reaches, or the one it pins (`dodozerl`), and none for a name.

## Decisions settled

- Adjectives come along (autonomous, following the grammar): the urgent follow-up of 2026-12-26 on an adjective on `-m` has the same cause, and the general change settles it.
