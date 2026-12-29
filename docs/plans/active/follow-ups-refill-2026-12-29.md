# Follow-ups refill 2026-12-29: handoff

**Status:** IN PROGRESS, 2026-12-29, phase 1.
**Landable cut:** none (no cluster is committed yet)

The Done items are those of `follow-ups.md#refill`, *Definition of Done*, in their order. The branch is docs-only: no baseline, and `npm run verify -- --since main` is its full check.

## Work map

88 items are under `## Items`. By `follow-ups-prune --stale`, four are likely obsolete, but `e19ab3339` moved their files into `runner/`, so they stay.

- D1 (`S.md` holds its six sections and every item): C1, open
- D2 (each cluster judged): C1, open
- D3 (at most 6 stories, 5 items or more, no shared file): C1, open
- D4 (no `auto` story holds a `review` group): C1, open
- D5 (no item quoted twice): C1, open
- D6 (`## Items` cleared of what `S.md` placed): C2, open
- D7 (each story's fields and sentences): C1, open
- D8 (the backlog's tests and `verify -- --changed`): C1 and C2, open

- C1 (D1, D2, D3, D4, D5, D7, D8): landable. Six stories, one idea and `S.md`.
- C2 (D6, D8): landable. The clean-up of `docs/backlog/follow-ups.md`.

The stories, all `review`:

1. The runner's gates, hooks and commands: items 24, 27, 38, 39, 40, 42, 44, 62, 63, 70, 73, 75
2. Checks and tooling of this repo: items 32, 34, 43, 45, 46, 76, 88
3. The solver and the reader: items 29, 30, 47, 55, 58, 64, 65, 66, 74, 78 to 87
4. The parser, the realizer, plans and the English helper: items 28, 31, 33, 36, 48, 49, 52, 53, 54, 57
5. The runner's reports and the backlog's tools: items 1, 2, 25, 26, 37, 41, 59, 60, 61, 68, 69, 71
6. Claims that say less than their sentence: items 35, 50, 56, 67, 72, 77

Not in a story: items 3 to 9 (an open story quotes them), 11 (a done story quotes it), 10 and 12 to 23 (two ideas quote them), 51 (a ruling, to a new idea).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7, D8): `docs/backlog/stories/`, `docs/backlog/ideas/`, `docs/plans/run-state/follow-ups-refill-2026-12-29/S.md`
- C2 (D6, D8): `docs/backlog/follow-ups.md`

## Open files

None.

## Facts

- The pinned runner (`eeeef65`) refuses the story key `target`. The version on its `main` (`87a1fef`) knows it, and wants `"target": "runner"` on a story that changes the runner. The two runner stories say so in their text.

## Decisions settled

- **The runner's items in two stories** (autonomous, Scope): 24 items are more than one story of size 2 holds well beside the push to a second repository, so they split by subsystem.
- **The solver's items in one story** (autonomous, Scope): the last refill's story of 29 such items ran 2 phases.
