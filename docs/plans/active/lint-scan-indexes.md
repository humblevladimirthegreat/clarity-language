# Lint scan indexes: handoff

**Status:** IN PROGRESS (2026-12-23, phase 1, preflight).
**Landable cut:** none (C1 not yet committed).

## Work map

- D1: C1, open. The cheat sheet lint's output is unchanged, and both word tests agree on every call.
- D2: C1, open. The meta docs lint's output is unchanged.
- D3: C1, open. Old and new closure code give each target the same key.
- D4: C1, open. The three named test files pass, with the new case.
- D5: C1, open. `npm run verify -- --changed` passes.

- C1 (D1, D2, D3, D4, D5): landable. About 23k by `outline --cluster`.

Forecast: 1 phase, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `scripts/lint-cheat-sheets.ts`, `scripts/lib/script-specs.ts`, `scripts/lib/script-specs.test.ts`.

## Open files

None.

## Facts

- `occursIn` is called only in `scripts/lint-cheat-sheets.ts`; `sourceClosure` only by `repoSpecs` and its test.
- The outputs from before the change are in `tmp/scratch/lsi/`.

## Decisions settled

None: the story leaves none open.
