# Handoff: runner-machinery-follow-ups-2027-01-01

**Status:** IN PROGRESS, 2027-01-02, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

The runner's worktree is `/home/node/.local/state/story-runner/worktrees/ageben-runner-machinery-follow-ups-2027-01-01`. Paths with `runner:` are in it.

## Work map

- D1 (Part 1, each item fixed or dropped): C2, C3, C4, C5
- D2 (Part 1, each fix has a test): C2, C3, C4, C5
- D3 (`remove` still refuses unlanded work, by a test): C4
- D4 (Part 2, each item fixed or dropped): C6, C7
- D5 (Part 2, each fix of code has a test): C6
- D6 (`follow-ups-prune` lists an item of an earlier refill's `S.md`): C6
- D7 (the scenes recorded again in a commit of their own): C7
- D8 (Part 3, each item fixed or dropped): C1
- D9 (`optimization-ledger -- --check` exits 0, and a later commit can't leave `main`): C1
- D10 (each of the 16 fix commits on `main` or dropped): C1
- D11 (the runner's `npm run check` passes): C7
- D12 (`npm test` passes): C7
- D13 (`npm run verify -- --changed`): C7

Clusters, in order:

- C1 (D8, D9, D10), the ledger: landable. The 11 **Applied:** lines, later entries whose commit `main` lacks, and the lasting fix in the runner. Size ~51k.
- C2 (D1, D2), launches: landable. `npm_config_allow_scripts` out of the owner's environment; the runner's worktree made before each phase. Size ~85k whole, read by slices.
- C4 (D1, D2, D3), `unit-worktree` records what `merge` picked: landable. Size ~64k.
- C5 (D1, D2), the memory guard reports before it kills: landable. Size ~39k.
- C6 (D4, D5, D6), the prune, the handoff check, the closed pipe: landable. Size ~67k.
- C3 (D1, D2), the cloud: landable. The first-push wait, `--cancel --dead`, the doctor's fix for a missing worktree. Size ~134k whole, read by slices.
- C7 (D7, D11, D12, D13), scenes, rehearsal, whole checks: landable.

Forecast: 2 phases, as the story's `size` says, so no resize.

## Done items that hold

- D10: checked at preflight, below.

## Closed files

None yet.

## Clusters left

- C1 (D8, D9): `docs/meta/optimization-ledger.md`, `runner:src/optimization-ledger.ts`, `runner:src/optimize.ts`, their tests, `runner:docs/optimizations.md`
- C2 (D1, D2): `runner:src/conduct.ts`, `runner:src/lib/run-queue-taken-up.ts`, `runner:src/lib/run-queue-planning.ts`, `runner:src/lib/runner-story.ts`, their tests
- C4 (D1, D2, D3): `runner:src/unit-worktree.ts`, `runner:src/unit-worktree.test.ts`, `runner:src/lib/git-scenes/unit-worktree.ts`
- C5 (D1, D2): `runner:src/lib/mem-guard.mjs`, `runner:src/lib/mem-guard.d.mts`, `runner:src/lib/mem-guard.test.ts`
- C6 (D4, D5, D6): `runner:src/lib/backlog-standing.ts`, `runner:src/backlog.ts`, `runner:src/lib/handoff-check.ts`, `runner:src/story-runner.mjs`, `runner:src/lib/closed-pipe.ts`, their tests
- C3 (D1, D2): `runner:src/lib/run-story-watch.ts`, `runner:src/run-story.ts`, `runner:src/lib/run-story-launch.ts`, `runner:src/lib/run-story-session.ts`, `runner:src/lib/backlog-doctor.ts`, their tests, `runner:docs/cloud-runs.md`
- C7 (D7, D11, D12, D13): `runner:src/lib/run-recordings/scenes/`, then `npm run rehearse`, the runner's `npm run check` and the project's full `verify`

## Open files

None.

## Facts

- The seven `opt/*` branches are gone: the optimizer applied their tips again on 2027-01-02 between 00:13 and 01:52 and merged each, under new numbers. Each of the 16 commits is on a `main` in another form (the story's `## Dropped` has the pairs).
- 80 scenes ask for `token-report -- --story … --retro` and 1 has the `## Phase reports` line, so the scenes item holds.

## Decisions settled

- **How a later Applied commit is kept on `main`** (autonomous, code shape within what the item offers): both halves of the item. The rebase rewrites the hash, and `--check` refuses a commit that the checked-out branch does not hold. One alone is not enough: the check alone would stop every optimize after a rebase, and the rewrite alone misses a commit entered by hand.
