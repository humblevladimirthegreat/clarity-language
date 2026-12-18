# optimization-refill-2026-12-18

**Status:** IN PROGRESS, 2026-12-18, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet)

A refill of `optimization.md`: its work is `optimization.md#refill`, with `{story}` read as `optimization-refill-2026-12-18`. Docs-only (every file is Markdown outside `docs/grammar/`), so no baseline; the phase's checks are `npm run verify -- --changed` and `npm run verify -- --since main`.

## Work map

- D1 (S1 speed file): C1, open.
- D2 (S2 lookup file): C2, open.
- D3 (S3 ledger file): C3, open.
- D4 (S4 tips file, follow-ups, deleted tips files): C4, open.
- D5 (at most 5 stories written): C5, open.
- D6 (ledger opportunities queued, `--check` passes): C5, open.
- D7 (`## Left out` of `optimization.md` kept): C5, open.
- D8 (`verify --changed` passes after the last edit): C5, open.

- C1 (D1): landable.
- C2 (D2): landable.
- C3 (D3): landable.
- C4 (D4): landable.
- C5 (D5, D6, D7, D8): landable.

C1 to C4 are read-only research leaves (`researcher`, run at once, each writing only its own scout file in this checkout); the owner applies C4's follow-up items and tips deletions from its file, then commits each scout file alone. C5 is the owner's synthesizer.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `docs/plans/run-state/optimization-refill-2026-12-18/S1.md`.
2. C2 (D2): `docs/plans/run-state/optimization-refill-2026-12-18/S2.md`.
3. C3 (D3): `docs/plans/run-state/optimization-refill-2026-12-18/S3.md`.
4. C4 (D4): `docs/plans/run-state/optimization-refill-2026-12-18/S4.md`, `docs/backlog/follow-ups.md`, tips files under `docs/backlog/ideas/optimization/` it deletes.
5. C5 (D5, D6, D7, D8): new files under `docs/backlog/stories/`, `docs/meta/optimization-ledger.md` (through `--set` only), `docs/backlog/epics/optimization.md` (`## Left out` only), tips files under `docs/backlog/ideas/optimization/` a story incorporates.

## Open files

None.

## Facts

- Forecast: 1 phase (four scout leaves at once, then the synthesizer in the owner's context; no fixed phases apply).
- Tips files with a `needs-user` sketch: 24 of 71 under `docs/backlog/ideas/optimization/`.

## Decisions settled

None yet.
