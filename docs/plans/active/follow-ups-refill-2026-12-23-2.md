# Follow-ups refill 2026-12-23-2 (handoff)

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (C1's stories quote items that C2 has not cleared yet).

The Definition of Done is `follow-ups.md#refill`'s. The story is docs-only, so no baseline runs and `verify -- --since main` stands for the full verify.

## Work map

- D1 (`S.md`, six sections, every item quoted), D2 (the clusters judged), D3 (at most 6 stories, 5 items each, size at most 2, no file shared), D4 (tiers), D5 (no item twice), D7 (each story's fields and body): C1, open.
- D6 (`## Items` cleared): C2, open.
- D8 (the backlog test and the scoped verify): C1 and C2, open.

- C1 (D1, D2, D3, D4, D5, D7, D8): not landable (the items it writes are still in `docs/backlog/follow-ups.md`).
- C2 (D6, D8): landable.

Items by their place under `## Items` (1 to 55), all `review`:

- `solver-interpreter-follow-ups-2026-12-24`: 4 to 9, 21, 31 to 33, 35, 40 to 42, 53.
- `knowledge-realizer-follow-ups-2026-12-24`: 1, 2, 17 to 19, 24 to 26, 36, 37, 39, 45, 48.
- `tooling-notes-follow-ups-2026-12-24`: 3, 10 to 16, 20, 22, 23, 27 to 30, 34, 43, 46, 47, 49, 54.
- `learner-follow-ups-2026-12-24`: 38, 44, 50 to 52, 55.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7, D8): the four story files under `docs/backlog/stories/`, `docs/plans/run-state/follow-ups-refill-2026-12-23-2/S.md`.
- C2 (D6, D8): `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `follow-ups-prune` quotes 0 items, `--stale` lists 0, `--clusters` lists `scripts/test.mjs` (10, 11, 22) and `src/interpret/read.ts` (18, 19, 36), neither with a shared cause.

## Decisions settled

- Autonomous: a new story waits (`after`) only on an open story that edits a file its items name and is under way or has a priority; one with no priority is named in the body instead. The refill's last stories did the same (`forms-follow-ups-2026-12-23`), and waiting on `recall-check-back-on`, which has a decision open, would hold back the urgent item.
- Autonomous: the seven notes items join the tooling story, since items 10 and 13 both name `.claude/agents/phase-owner.md`.
