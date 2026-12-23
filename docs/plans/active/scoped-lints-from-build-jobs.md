# Handoff: scoped lints from the build's job table

**Status:** IN PROGRESS (2026-12-23, phase 1, preflight)

**Landable cut:** none (no cluster is committed yet)

## Work map

Forecast: 1 phase (one cluster, about 34k by `outline --cluster`), the story's `size`.

- D1 (the four test files pass): C1, open
- D2 (`verify --help` lists the left-out jobs with reasons): C1, open
- D3 (a hand edit of `unassigned-reserved.md` fails `verify --changed`): C1, open
- D4 (`npm test`): C1, open; the phase's full `verify` runs it
- D5 (`npm run verify -- --changed`): C1, open

- C1 (D1, D2, D3, D4, D5): landable. `LINT_JOBS` from `BUILD_JOBS` less `NOT_SCOPED`, one converter for both sites, the help, the tests.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/verify-reuse.test.ts`

## Open files

None yet.

## Facts

- `runJobs` (`scripts/verify.ts`) prints one status line a job; `splitJobs` keys results by that label.

## Decisions settled

- One table, or two lists: (a), by the user, 2026-12-23.
- When the four run: (a), always, by the user, 2026-12-23.
- `lint typed`, four scripts or the one job (autonomous, Code shape; high): the four scripts, by a table from part to script. Timed twice under load, the one job took 33 to 65 s and the four side by side 22 to 32 s.
