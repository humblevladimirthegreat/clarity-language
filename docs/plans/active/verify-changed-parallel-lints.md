# verify-changed-parallel-lints

**Status:** IN PROGRESS, 2026-12-16, phase 1 done; the Definition of Done holds, and the next commit removes this handoff.

## Work map

- D1: C1, holds.
- D2: C1, holds.
- D3: C1, holds (below).
- D4: C1, holds (below).
- D5: C1, holds.
- D6: C1, holds.

## Done items that hold

- D1: one grammar page, one meta page and one scripts source edited; `vc-before.log` and `vc-after.log` show no difference (phase 1).
- D2: a broken `#anchor` in `docs/meta/hygiene-checks.md`: the log, the summary with its failure footer, and exit 1 are the same before and after (phase 1).
- D3: peak of one scoped check (`MEM_GUARD_PEAKS=1`, the D1 change set): 2.7 GB before, 2.5 GB at `VERIFY_LINT_JOBS=1`, 5.0 GB after. Lint step alone (a scripts change, 2 test files): 2.2 GB at 1 at once, 3.6 GB at 2, 4.9 GB at 4. Machine 31.2 GB less a full verify's 12.5 GB leaves 18.7 GB; times the leaf cap of 8 only 1 at once fits (17.6 GB). Cap chosen: 4 outside a wave, 1 while this run's unit worktrees exist (`verify-changed-parallel-lints-1` in the agent decisions ledger).
- D4: the D1 change set's lint step, wall time less the test job: about 50 s at 1 at once, about 19 s at the default 4 (phase 1).
- D5: the four test files pass (phase 1).
- D6: `verify --changed` passed on the change, then the full `verify` (phase 1).

## Closed files

- `scripts/verify.ts`
- `scripts/verify.test.ts`
- `scripts/lib/changed-scope.ts`

## Clusters left

None.

## Open files

None.

## Facts

- `runJobs(jobs, cwd, atOnce)` and `lintJobsAtOnce(wave, env)` are exported from `scripts/verify.ts`; `VERIFY_LINT_JOBS` overrides the cap.

## Decisions settled

1. **Where the test goes.** `scripts/verify.test.ts`, which already imports from `scripts/verify.ts`. Class: autonomous; the story names either file.
2. **The cap.** 4 outside a wave, 1 in a wave, from the measured peaks under D3. Class: review later, its own commit and ledger line `verify-changed-parallel-lints-1`.
