# Follow-ups refill 2026-12-25 (handoff)

**Status:** IN PROGRESS, 2026-12-28, phase 1.
**Landable cut:** none (C1's stories quote items that C2 has not cleared yet).

The Definition of Done is `follow-ups.md#refill`'s. The story is docs-only, so no baseline runs and `verify -- --since main` stands for the full verify.

## Work map

- D1 (`S.md`, six sections, every item quoted), D2 (the clusters judged), D3 (the cap, 5 items each, size at most 2, no file shared), D4 (tiers), D5 (no item twice), D7 (each story's fields and body): C1, open.
- D6 (`## Items` cleared): C2, open.
- D8 (the backlog test and the scoped verify): C1 and C2, open.

- C1 (D1, D2, D3, D4, D5, D7, D8): not landable (the items it writes are still in `docs/backlog/follow-ups.md`).
- C2 (D6, D8): landable.

Items by their place under `## Items` (1 to 169), every group `review`:

- `solver-wrong-answers-follow-ups-2026-12-28`: 23, 48 to 50, 66, 67, 74, 75, 77 to 79, 108, 114 to 116, 118, 124, 126, 131, 137, 138, 157, 161.
- `solver-unread-sentences-2026-12-28`: 2 to 6, 20 to 22, 24, 38 to 40, 43 to 45, 59 to 65, 81, 113, 117, 148.
- `parser-follow-ups-2026-12-28`: 1, 14 to 19, 33, 47, 83, 84, 110, 123, 134 to 136, 143 to 145, 147, 158, 159, 165, 166.
- `engine-follow-ups-2026-12-28`: 8, 11, 34 to 37, 41, 46, 52 to 54, 76, 85, 87 to 89, 91, 92, 121, 128, 129, 146, 149, 167, 168.
- `tooling-follow-ups-2026-12-28`: 7, 12, 13, 42, 51, 55, 57, 68, 70, 71, 73, 80, 82, 86, 90, 93, 95, 99, 107, 111, 119, 125, 130, 169.
- `runner-and-procedure-follow-ups-2026-12-28`: 9, 10, 25, 56, 58, 69, 72, 94, 96 to 98, 100 to 106, 112, 120, 122, 150 to 153, 160.
- Idea `reader-reads-every-part.md` (root cause): 26 to 32. Idea `solver-reads-taught-words.md`: 127, 132, 139, 154 to 156, 162, 163. Idea `solver-answers-what-pages-settle.md`: 133, 140 to 142, 164.
- Dropped: 109.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7, D8): the six story files under `docs/backlog/stories/`, the three ideas under `docs/backlog/ideas/`, `docs/plans/run-state/follow-ups-refill-2026-12-25/S.md`.
- C2 (D6, D8): `docs/backlog/follow-ups.md`.

## Open files

None.

## Facts

- `follow-ups-prune --clusters` lists 6 files, and `--stale` items 10 and 109. Item 10's file was moved to `docs/backlog/done/`, so the item stays; item 109's was deleted by `788bf1ef1`.

## Decisions settled

- Autonomous: a new story waits (`after`) only on an open story that edits a file its items name and that is under way, and names the others in its body, as the last refills did. So the runner story waits on `runner-project-settings` and not on the runner stories behind it, which would hold 21 procedure items with it.
- Autonomous: the seven reader items found by one check (26 to 32) are one root cause; the items that each list a page band's unread or unanswered sentences are over a phase each, so they become two ideas; those that list wrong answers stay in a story, since a wrong answer costs a reader more.

## Decisions for the user

None.
