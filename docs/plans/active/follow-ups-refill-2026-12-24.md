# Follow-ups refill 2026-12-24 (handoff)

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (C1's stories quote items that C2 has not cleared yet).

The Definition of Done is `follow-ups.md#refill`'s. The story is docs-only, so no baseline runs and `verify -- --since main` stands for the full verify.

## Work map

- D1 (`S.md`, six sections, every item quoted), D2 (the clusters judged), D3 (the cap, 5 items each, size at most 2, no file shared), D4 (tiers), D5 (no item twice), D7 (each story's fields and body): C1, open.
- D6 (`## Items` cleared): C2, open.
- D8 (the backlog test and the scoped verify): C1 and C2, open.

- C1 (D1, D2, D3, D4, D5, D7, D8): not landable (the items it writes are still in `docs/backlog/follow-ups.md`).
- C2 (D6, D8): landable.

Items by their place under `## Items` (1 to 27), all `review`:

- `solver-interpreter-follow-ups-2026-12-24-2`: 11, 19 to 27.
- `parser-gloss-follow-ups-2026-12-24`: 7, 12, 14 to 18.
- `runner-tooling-follow-ups-2026-12-24`: 1 to 6, 8 to 10, 13.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7, D8): the three story files under `docs/backlog/stories/`, `docs/plans/run-state/follow-ups-refill-2026-12-24/S.md`.
- C2 (D6, D8): `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `follow-ups-prune --stale` lists 0 items and `--clusters` lists 0 files. No item is tagged urgent.

## Decisions settled

- Autonomous: a new story waits (`after`) only on an open story that edits a file its items name, or that an item names, and that is under way or has a priority; one with no priority is named in the body instead. The last refill did the same.
- Autonomous: the three runner items join the tooling and notes items, since each of the two groups is small and items 8 and 13 both change the retro pack's readers.
