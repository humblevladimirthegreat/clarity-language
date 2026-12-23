# Untangle the translator's condition, say-word and reply functions: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`npm run -s hygiene -- --check smells` lists none of the story's files): C1, C2, C3; open.
- D2 (the start record, and `npm run engine-diff -- --diff` with no change after the last edit): C3; the record is saved by the baseline's `--harness`; open.
- D3 (`npm run round-trip -- --check`): C3; open.
- D4 (`npm test`): C3; open.
- D5 (`npm run verify -- --changed`, once, last): C3; open.

- C1 (D1): landable. `because` and `hinge` of `src/interpret/translate-conditions.ts`, about 27k.
- C2 (D1): landable. `clauseFor` of `src/interpret/reply-clause.ts`, about 23k.
- C3 (D1, D2, D3, D4, D5): landable. `wrapOf` of `src/interpret/translate-say.ts`, about 23k, then the story's checks.

Forecast: one phase, the three clusters in one context. The story's size of 2 stands, since one phase does not run far from it.

## Done items that hold

None yet.

## Closed files

- `src/interpret/translate-body.ts`: no edit. `universalBody` is at 50 or less since `solver-universal-set-step`, so the smells check no longer lists it, and the story's step 6 leaves it.

## Clusters left

1. C1 (D1): `src/interpret/translate-conditions.ts`.
2. C2 (D1): `src/interpret/reply-clause.ts`.
3. C3 (D1, D2, D3, D4, D5): `src/interpret/translate-say.ts`.

## Open files

None.

## Facts

- No exported name, signature or output changes: each step is a function beside the one it leaves.

## Decisions settled

None: the story leaves no decision open.
