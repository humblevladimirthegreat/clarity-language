**Status:** IN PROGRESS, 2026-12-26, phase 1 (landing).

**Landable cut:** C1: D1, D2, D3, D4, D5 and D6 hold through it.

## Work map

- D1 (the same lines with one process and with four): C1, holds.
- D2 (a test of an unnoticed word in any fork, and of a fork that throws): C1, holds.
- D3 (the build's job runs with the split, and its key holds the fork's code): C1, holds.
- D4 (time and peak memory, before and after; the job table's comment): C1, holds.
- D5 (`npm test` passes): C1, holds.
- D6 (`npm run verify -- --since origin/main` passes): C1, holds.

- C1 (D1, D2, D3, D4, D5, D6): landable.

## Done items that hold

- D1: `cmp` of the output with `--jobs 1` and `--jobs 4`, on the tree as it is (0 failures, the output of the code before the story too) and with a harmless entry taken out and an idle one put in (41 failures, 42 lines).
- D2: `scripts/lib/word-test-shard.test.ts` (any share's word, in order; a share that fails) and `scripts/lib/shares.test.ts` (a real fork that throws stops the other). Ending one fork of a real run by hand: exit 1, no fork left.
- D3: `scripts/lib/build-jobs.ts` (`--jobs 4`), `scripts/lib/build-job-cache.test.ts` (the entry imports the file it forks), and the job recorded again.
- D4: the numbers under **Facts**.
- D5, D6: the phase's full `verify`, with no cache.

## Closed files

- `scripts/word-test.ts`, `src/interpret/word-test.ts`, `scripts/lib/word-test-shard.ts`, `scripts/lib/word-test-shard.test.ts`
- `scripts/lib/shares.ts`, `scripts/lib/shares.test.ts`, `scripts/lib/truth-check-shard.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/forms-drill-shard.ts`
- `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `scripts/lib/build-job-cache.test.ts`
- `docs/meta/solver.md`, `docs/meta/test-caches.md`

## Clusters left

None.

## Open files

None.

## Facts

- **The job alone,** on a machine with other work under way (load 4 to 11): before 52.6, 41.4 and 35.3 s (the last two with the old parse cache put back); now with one process 31.7, 52.3 and 31.0 s; with four 24.3, 34.2 and 22.3 s. Its own peak: 1,990 MB before, 1,850 MB with one, 4,400 to 4,800 MB with four. The parent's walk is about 15 s of it, which no share takes over.
- **The job in a build with nothing cached:** 91 and 120 s before, 31 and 51 s after.
- **The build's peak with nothing cached,** as `guardJob` records it (the sum of `RssAnon`): 12,342 MB before, about 11,760 MB after. By stage, sampled from the guard's readings: the jobs before `npm test` 12,431 MB before and 11,759 MB after (the same commit's build without its test job, once each); `npm test` 9,941 MB, which the story does not change. The phase's full `verify` recorded 10,911 MB, but the `claims` job then had its own cache, so it is no fair "after".
- **Why it waits:** beside the other jobs, four processes took those jobs to 15,710 MB and two to 13,931 MB.

## Decisions settled

1. **Where the fork code lives.** Autonomous (code shape): `scripts/lib/shares.ts`, which imports nothing of ours, since the build job cache keys the word test on its import closure, and `engine-diff-shard.ts` would put the realizer in it.
2. **Four processes that wait, not fewer.** Autonomous (code shape): the story's remedy for a higher peak was fewer processes, but two still raised it by 1.5 GB. The job waits for `round-trip variants` instead (`after` in the job table), which lowers the peak and still ends before the solver's claims do.
