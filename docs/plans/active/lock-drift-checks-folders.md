# Handoff: lock-drift-checks-folders

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`node-modules-sync.test.ts` with the new cases): C1, open.
- D2 (`verify.test.ts`, `run-story-deps.test.ts`, `runner-launch.test.ts`, with the refusal case): C1, open.
- D3 (a whole checkout: no drift, the baseline as before): C1, open.
- D4 (`queues.md#dependency-sync` says what the check reads): C1, open.
- D5 (`npm run verify` passes): C1, open.

- C1 (D1, D2, D3, D4, D5): landable. `lockDrift` and its helpers move to `scripts/lib/lock-drift.ts`, gain the folder check, and `verify -- --baseline` asks it first.

Forecast: one phase, C1 at about 99k by `outline --cluster`, as the story's size of 1 says.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1 (D1, D2, D3, D4, D5): `scripts/lib/lock-drift.ts` (new), `scripts/lib/node-modules-sync.ts`, `scripts/lib/node-modules-sync.test.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-deps.test.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/runner-launch.test.ts`, `scripts/lib/reload-commands.test.ts`, `scripts/lib/git-scenes/run-queue-npm-ci.ts`, `scripts/lib/story-areas.ts`, `scripts/lib/verify.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `docs/meta/procedures/queues.md`.

## Open files

none

## Facts

- The main checkout is whole again: all 440 entries of its hidden lockfile have a folder.

## Decisions settled

- **Refuse, or run and file nothing.** The story's step 2 says refuse, so `--baseline` refuses. Autonomous: the story spells it out.
- **What the refusal asks.** `lockDrift` also returns `missing`, the changed packages with no folder, and the baseline refuses on those alone. A package at another version still builds, as today, since the story refuses only when a package is missing. Autonomous (code shape).
