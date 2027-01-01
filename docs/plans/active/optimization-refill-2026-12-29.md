# Handoff: optimization-refill-2026-12-29

**Status:** IN PROGRESS, 2026-12-31, phase 1.
**Landable cut:** none (no cluster is committed yet)

The story's spec is `optimization.md#refill`, with `{story}` read as `optimization-refill-2026-12-29`. It is docs-only: no baseline and no full verify; its check is `npm run verify -- --since main`.

## Work map

- D1: S1, speed; cluster S1; open.
- D2: S2, lookup; cluster S2; open.
- D3: S3, ledger; cluster S3; open.
- D4: S4, tips; cluster S4; open.
- D5: at most 5 stories written; cluster Y; open.
- D6: each ledger opportunity taken is queued, `--check` passes; cluster Y; open.
- D7: `## Left out` of `optimization.md` is current; cluster Y; open.
- D8: `npm run verify -- --changed` passes after the last edit; cluster Y; open.

Clusters:

- S1 (D1): landable. A read-only scout; writes `docs/plans/run-state/optimization-refill-2026-12-29/S1.md`.
- S2 (D2): landable. The same, `S2.md`.
- S3 (D3): landable. The same, `S3.md`.
- S4 (D4): landable. A worker; writes `S4.md`, deletes sorted tips files, appends to `docs/backlog/follow-ups.md`.
- Y (D5, D6, D7, D8): landable. Takes S1 to S4; writes the stories, the ledger's queued lines, `## Left out`, and lands the story.

Forecast: 1 phase. The scouts run in their own contexts, side by side; the owner reads four short files and writes at most 5 stories.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. S1, S2, S3, S4 (D1, D2, D3, D4), in parallel: `docs/plans/run-state/optimization-refill-2026-12-29/`, `docs/backlog/ideas/optimization/`, `docs/backlog/follow-ups.md`.
2. Y (D5, D6, D7, D8): `docs/backlog/stories/`, `docs/meta/optimization-ledger.md`, `docs/backlog/epics/optimization.md`, `docs/backlog/ideas/optimization/`.

## Open files

None.

## Facts

- No story of the epic is open but this one, so nothing is covered by an open story.
- `## Left out` holds five lines at the start: `word-test-seeds` (S1), `word-rows-by-word-sort` and `lint-ageben-line-and-ending-tables` (S2), `scoped-check-more-shards` and `forms-drill-named-sets-no-slot` (S4).
- The runner's code is another repository's, installed in `.runner/node_modules/story-runner/`. Two runner stories are parked until the installed version is updated.

## Decisions settled

- S1 to S3 run as `researcher` subagents and S4 as a `worker`, each in a unit worktree (autonomous: the spec allows it, and it keeps the measurements and 52 tips files out of the owner's context).
- A repeated computation under `src/` that S1's profiles lead to is S2's: S1 names it in one line and does not prototype it (autonomous: both scouts prototyped the same hot spot in the last refill, `tips-from_optimization-refill-2026-12-25.md` sketch 2).
