---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "review"
}
---
Have `verify --changed` run its lint jobs side by side, as the full build does, with a cap on how many run at once, then its test job alone as today. From the tips file `tips-from_rulings-comparatives-relations.md`, sketch 1, shape (b).

**Why review.** The sketch is `needs-user`: "needs-user: it drops a check step before a commit". That reason was for shape (a), skipping the last scoped check, which is the ledger opportunity `scoped-verify-before-full-verify` and not this story. Shape (b) drops no check, but it is a change to `scripts/verify.ts` that adds load to a check that runs beside other leaves' scoped checks.

## Evidence

- The retro measured about 8.5 critical-path minutes of scoped checks per run: scoped `verify --changed` runs of 2.8, 1.5, 2.1 and 2.1 minutes, each longer than a full build of 57 to 89 s, because `--changed` runs its lint jobs one at a time.
- `runJobs` (`scripts/verify.ts`, about line 396) runs its jobs in a `for` loop through `exec` → `sh` (`spawnSync`, about line 213). Its callers: `runChanged` for the lints (about line 379) and the test job alone (about 386), and `rerunReaders` (about 467). The `--help` text says "It runs build.mjs's lint jobs one at a time" (about line 139). The full build runs the same jobs at once (`scripts/build.mjs`, `run` with async `spawn` and `Promise.all(jobs)`).
- Two recent scoped runs' `✓` lines: 21 lint jobs summing 51.3 s, the longest 8.3 s (`lint meta docs`), then `test` 14.3 s; and 21 summing 66.0 s, the longest 10.2 s, then `test` 13.2 s. Side by side, the lint step takes about the longest job plus contention, about 12 to 20 s: about 35 to 50 s saved per scoped check, about half of a scoped run.

## The change

1. In `scripts/verify.ts`, give `runJobs` an async variant that starts each job with `child_process.spawn`, with the same command, env, cwd and output merge as `sh` (`sh -c "<cmd> 2>&1"`, `FORCE_COLOR=0`, `VERIFY_JOB_ENV=1`, ANSI stripped).
2. Collect each job's output and seconds, then join them in the jobs' original order, each job's output then its `✓`/`✗ label (N.Ns)` line, so the text is today's apart from the seconds.
3. Run only the lint jobs this way. The `test` job stays last and alone, after `waitForMemory`, as today. Split `rerunReaders`'s jobs the same way.
4. Cap the jobs running at once (`os.availableParallelism()` or a small constant such as 6): a scoped check takes the heavy lock shared, so several leaves' checks run side by side, and about 21 `tsx` processes per check unbounded could crowd the machine. A `waitForMemory` before the lint step is the other lever; the owner chooses.
5. Make `runChanged` and `rerunReaders` async as needed (the top level already `await`s `runChanged`).
6. Update the `--help` sentence ("one at a time") and the doc comments on `runChanged` and `runJobs`.
7. Add a test in `scripts/lib/verify.test.ts` (or `scripts/verify.test.ts`): three fake jobs that end in reverse order come back in job order, with a `✗` line for the one that fails.

## Files

`scripts/verify.ts`, `scripts/lib/verify.test.ts` or `scripts/verify.test.ts`.

## Definition of Done

- Output unchanged: with one edited `docs/meta/` page and one edited `scripts/` source in the tree, `npm run verify -- --changed` and `sed -E 's/ \([0-9.]+s\)$//' tmp/logs/verify-last.log > tmp/scratch/vc-before.log` before the change, the same into `vc-after.log` after it; `diff` shows no difference.
- The same pair with one lint made to fail (a broken `#anchor` in a `docs/meta/` page): the summary, the failure footer and the exit code are the same before and after.
- The `✓ … (Ns)` lines show the scoped check's lint step down from about 50 to 66 s to about 20 s or less.
- `npm test -- scripts/lib/verify.test.ts scripts/verify.test.ts scripts/lib/changed-scope.test.ts scripts/lib/verify-reuse.test.ts` passes.
- `npm run verify -- --changed` passes on the story's own change, then the full `npm run verify`.
