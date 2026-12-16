# verify-changed-parallel-lints

**Status:** IN PROGRESS, 2026-12-16, phase 1 preflight.

## Work map

One cluster, C1: `scripts/verify.ts` and `scripts/verify.test.ts`.

- D1 (output unchanged, three edited files): C1; before log taken before the change, after log after it. Open.
- D2 (one lint made to fail: same summary, footer, exit code): C1. Open.
- D3 (peak memory before and after, the cap chosen, in this handoff): C1. Open.
- D4 (lint step down to about 20 s or less): C1. Open.
- D5 (`npm test` on the four verify test files passes): C1. Open.
- D6 (`verify --changed` on the change, then the full `verify`): C1. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, settles D1, D2, D3, D4, D5, D6: `scripts/verify.ts:213-238` (`sh`, `exec`), `scripts/verify.ts:356-405` (`runChanged`, `runJobs`), `scripts/verify.ts:444-539` (`reuseLastFull`, `rerunReaders`, `reuseSince`, async ripple), `scripts/verify.ts:547-548` (`decideSnapshot`), `scripts/verify.ts:594-607` (`main`), `scripts/verify.ts:139` (`--help` sentence); `scripts/verify.test.ts` (new test of the job runner).

## Open files

None.

## Facts

- `snapshotBaseline`'s `decide` already accepts a `Promise<SnapshotNeeds>`, so `decideSnapshot` may turn async.
- `pad spoiler blanks` is the first job of `scopedJobs` when grammar pages are in scope; `test` is the last.

## Decisions settled

1. **Where the test goes.** `scripts/verify.test.ts`, which already imports from `scripts/verify.ts`; the runner is exported from there. Class: autonomous; the story names either file.
2. **The cap.** Start at 4 (`VERIFY_LINT_JOBS` overrides), lowered only if the measured peak times the leaf cap does not fit. Class: autonomous; the story sets the rule.
