# Handoff: full-check-refill-2026-12-27

**Status:** IN PROGRESS, 2026-12-28, phase 1.
**Landable cut:** none (C1 has only started the checks).

## Work map

- D1: C1 and C2, open. `S.md` gives each check a verdict, and every failure is under *Written* or *Left*.
- D2: C2, open. At most 6 stories, each with one cause.
- D3: C2, open. Every story written has no priority and `audit: "review"`.
- D4: C1, open. The passes file names this run's commit for each check that passed.
- D5: C2, open. `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.

- C1 (D1, D4): landable. The run of `npm run full-check`, `--blame` for each failure, the passes. Files: `scripts/lib/full-check-passes.json`.
- C2 (D1, D2, D3, D5): landable. The stories and the record of the run. Files: `docs/backlog/stories/`, `docs/plans/run-state/full-check-refill-2026-12-27/S.md`.

## Done items that hold

None.

## Closed files

None.

## Clusters left

- C1 (D1, D4): `scripts/lib/full-check-passes.json`.
- C2 (D1, D2, D3, D5): `docs/backlog/stories/`, `docs/plans/run-state/full-check-refill-2026-12-27/S.md`.

## Open files

None.

## Facts

- The run started on 574ba4c85, the tip of `main`, before any commit. Its results are in `tmp/logs/full-check.json` and `tmp/logs/full-check.txt` of the run worktree.
- Before this run `solver-laws` and `read-records` had never passed, so `--blame` has no range for either.
- No other story of `full-check.md` is open.

## Decisions settled

None.
