---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `auto`), from the 2026-12-26 refill (scout S1): the build job `claims for the solver` deals its claims among processes, as `word test` deals its sentences, so the tests start sooner after a change to the engine. No output changes.

It saves time on the clock and costs CPU: with four processes the job ended in less than half the time and used about 60% more user CPU.

## The change

1. Give `scripts/claims.ts` a `--jobs N` flag, a positive whole number, default 1, taken only with `--solver` (another use is refused, as `--every-word` with `--solver` is). Follow `scripts/word-test.ts` and `scripts/lib/word-test-shard.ts`.
2. In `runClaims` (`scripts/lib/claims-run.ts:83`), the parent still works out each claim's `quick` and `key` and passes over the kept ones. Collect the claims left, get their `ClaimRun`s through a function that the caller passes (by default, `by.run` on each in turn), then go over them in claim order. So the failures, the passes, their order and the summary line are as today, and the parent alone writes `tmp/cache/claims-solver.json`.
3. A new child entry, `scripts/lib/claims-shard.ts`, builds its own tables and `bySolver` answerer (`scripts/lib/claims-solver.ts:26`) and returns the `ClaimRun` of each claim it is sent. Name a claim by its place in `claimsOf(GRAMMAR_SOURCES)`. Use `dealShares`, `forkJob` and `mergeShares` (`scripts/lib/shares.ts`), and yield to the event loop between claims, as `word-test-shard.ts` does, so that a fork whose parent has gone ends.
4. Start no fork when only a few claims are left to try, since each fork loads the tables and builds its word pool. Measure where forks begin to pay, and name the bound in a comment.
5. **How many processes.** Pass `--jobs` in the job's row (`scripts/lib/build-jobs.ts:196`): the fewest of 2, 3 and 4 with which the job ends before `docs:publish` does, in a full build with nothing cached. Fewer cost less CPU and memory. The jobs before `test` peak at 11.1 GB now, by the note above `word test`. When the choice takes that peak over 13 GB, take one process fewer, or start the job after `lint ageben`, as `word test` does. Write the figures into the row's comment, and correct the note above `word test`.
6. When two processes save under 20 s of the job's time, land nothing and report the figures.
7. Refresh the job's read record with `npm run build-job-reads`, since its command changes.

Leave the plain `claims` job as it is: in four processes it used 103 s of user CPU against 43 s, for 28 s on the clock against about 34 s.

**Files:** `scripts/claims.ts`, `scripts/lib/claims-run.ts`, the new `scripts/lib/claims-shard.ts` and its test, `scripts/lib/build-jobs.ts`, and `scripts/lib/build-job-reads.json`, which its command writes.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-25/S1.md`, `## claims-solver-in-shares`. `node --import tsx scripts/claims.ts --solver --no-cache`, one run each, one after the other:

| Run | User CPU | Wall |
|---|---|---|
| one process, as today | 145.8 s | 143.8 s |
| four processes, each with every fourth claim | 232.9 s | 66.3 s |

- The four processes peaked at 1.08 to 1.26 GB each. Together they tried the same 89 claims on the same 12,269 words, with no failure.
- `test` starts once every other job has ended. In the one full build log with every time, this job took 160.9 s and the next longest, `docs:publish`, 122.4 s: that build would gain about 38 s (estimate). In five other logs where the job had claims to try it took 96 to 120 s.
- One process waits by turns for the solver's worker and for itself. Asking several questions at once inside it was no faster (197 against 213 s, with more CPU).

## Definition of Done

- `npm run claims -- --solver --no-cache` gives the same output and exit code before the change, after it with `--jobs 1`, and with the job's `--jobs`, apart from the seconds; `tmp/cache/claims-solver.json` is identical in all three (`cmp`).
- The same holds for the output with two claims made false in a scratch edit, undone after: the same failures, in the same order.
- `npm test -- scripts/lib/claims-run.test.ts scripts/lib/claims-solver.test.ts scripts/lib/claims-shard.test.ts scripts/lib/shares.test.ts scripts/lib/build-jobs.test.ts` passes, with cases for the order of failures across shares, for few claims starting no fork, and for `--jobs` without `--solver` refused.
- The commit message names the job's time and user CPU, and the build's peak memory before `test`, for one process and for each count tried.
- `npm run verify` passes.
