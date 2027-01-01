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
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-31 refill (scout S4, `tips-from_follow-ups-refill-2026-12-29.md` sketch 1): a scoped check of a change that touches only `docs/backlog/`, `docs/plans/` and `tmp/` runs the lints that read those folders and leaves out the rest.

**What the reviewer decides.** The sketch is for the user because "it leaves checks out of a scoped run", and the epic always sends that to review. The lints left out read none of these folders, so they can't fail on such a change. `npm run verify -- --baseline --reuse` already trusts the same list for the same folders. Two things do change: `--since main` no longer runs the `word test` and `claims for the solver` jobs for such a branch, where today it can be the first to run them on what two merges made together; and the result line gains a few words in this one case.

## The change

1. In `runChanged` (`scripts/verify.ts:516`), once the changed paths are known, ask whether any of them is `outsideReusable` (`scripts/lib/verify-reuse.ts:45`). When none is:
   - keep of the lint jobs only those of `READER_JOBS` (`verify-reuse.ts:43`): `lint anchors`, `lint meta docs` and `lint workarounds`;
   - leave out the jobs of `SINCE_BUILD_JOBS` (`verify.ts:587`);
   - run the tests the scope already picks, as today.
2. The jobs left out count as not checked against the baseline, as the jobs of a scoped check that did not run do now. They never count as resolved.
3. The result line says that the change is backlog-only and how many lint jobs were left out.
4. The help text of `--changed` and `--since` says so too, and so does `.runner/rules/conducting.md#docs-only`, which says what `--since main` runs.
5. Keep both waits for memory (`waitForMemory`). Dropping them for this case needs a measurement of what the three lints and the tests hold, which nobody has made.

Check first that `READER_JOBS` is still complete: run every job of `LINT_JOBS` with the build's read record (`scripts/lib/build-job-reads.json`, or a fresh recording) and list those that read a file under the three folders. Add any that is missing, which corrects `--reuse` too.

**Files:** `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/verify-reuse.ts` only if the list was not complete, and `.runner/rules/conducting.md`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-29/S4.md`, `## backlog-only-scoped-check`.

- In `follow-ups-refill-2026-12-29`, which changed only Markdown in these folders, three scoped checks took 62, 102 and 272 s. The retro puts about 6.5 of those 7.3 critical-path minutes down as avoidable.
- Measured in this refill, on a change to `docs/backlog/` alone: `npm run verify -- --changed --lints` ran 33 lint jobs in 157 s (196.6 s of user CPU) on a busy machine. The three jobs kept took 6.7 s of it together.
- Every refill of a standing epic pays this, two or three times a run.

## Definition of Done

- The commit message lists the lint jobs that read a file under `docs/backlog/`, `docs/plans/` or `tmp/`, found from a recording, and each is in `READER_JOBS`.
- On a backlog-only change, `npm run verify -- --changed` gives the same verdict and the same new errors before and after. With a broken link added in a story, and with a cite of a backlog section that does not exist, both still fail.
- `npm test -- scripts/verify.test.ts` passes, with cases for a backlog-only change under `--changed` and under `--since`, and for the same change with one script beside it, which runs every job.
- The commit message names the wall time of both commands on a backlog-only change before and after.
- `npm run verify` passes.
