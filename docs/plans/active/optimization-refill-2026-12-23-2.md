# optimization-refill-2026-12-23-2: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).
**Landable cut:** none (no cluster has landed yet).

The spec is `optimization.md#refill`, with `{story}` read as `optimization-refill-2026-12-23-2`. Scout files go in `docs/plans/run-state/optimization-refill-2026-12-23-2/`.

## Work map

- D1 (S1, speed): C1, open.
- D2 (S2, lookup): C2, open.
- D3 (S3, ledger): C3, open.
- D4 (S4, tips): C4, open.
- D5 (at most 5 stories): C5, open.
- D6 (ledger opportunities set to queued): C5, open.
- D7 (`## Left out` kept): C5, open.
- D8 (`npm run verify -- --changed`): C5, open.

- C1 (D1): landable.
- C2 (D2): landable.
- C3 (D3): landable.
- C4 (D4): landable.
- C5 (D5, D6, D7, D8): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1), C2 (D2) and C3 (D3), at once, each a read-only `researcher` leaf: `docs/plans/run-state/optimization-refill-2026-12-23-2/S1.md`, `S2.md`, `S3.md`.
2. C4 (D4), at the same time, a `worker` leaf in a unit worktree: `docs/plans/run-state/optimization-refill-2026-12-23-2/S4.md`, `docs/backlog/follow-ups.md`, `docs/backlog/ideas/optimization/tips-from_*.md`.
3. C5 (D5, D6, D7, D8), the synthesizer, once the four files are written: `docs/backlog/stories/`, `docs/backlog/epics/optimization.md` (`## Left out` only), `docs/meta/optimization-ledger.md` (through `--set` only), the tips files a story takes.

## Open files

None.

## Facts

- No story of the epic is open; the last refill, `optimization-refill-2026-12-23`, left its scout files in `docs/plans/run-state/optimization-refill-2026-12-23/`.

## Decisions settled

None yet. The story leaves no decision open at preflight.
