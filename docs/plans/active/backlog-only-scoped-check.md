# Backlog-only scoped check: handoff

**Status:** IN PROGRESS, 2027-01-01, phase 1

**Landable cut:** none (C1 is not built yet)

## Work map

- D1 (the jobs that read the three folders, from a recording): C1, open
- D2 (same verdict and new errors before and after; a broken link and a missing cite still fail): C1, open
- D3 (cases in `scripts/verify.test.ts`): C1, open
- D4 (wall times of both commands before and after): C1, open
- D5 (`npm run verify` passes): C1, open

- C1 (D1, D2, D3, D4, D5): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5): a fresh recording of every job of `LINT_JOBS` and `SINCE_BUILD_JOBS`, the timings before, the change, its tests, its docs, the timings after, the full check. Files: `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/test-doc-reads.json`, `.runner/rules/conducting.md`.

## Open files

None.

## Facts

- `scripts/lib/build-job-reads.json`, which the story names, no longer exists: a job's read record is made on each build (`openRecording` in `scripts/lib/build-job-cache.ts`), so D1 takes a fresh recording.

## Decisions settled

None yet.
