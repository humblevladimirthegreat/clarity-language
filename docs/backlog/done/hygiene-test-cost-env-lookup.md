---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Stop 32 test files from starting `git` each time they resolve a model word: one lookup in `scripts/lib/unit-cap.ts` is behind every one of these findings.

**Findings:**

- `test-cost: scripts/run-queue.test.ts:1: started 257 process(es); its row in scripts/lib/test-processes.tsv allows 1 (where: npm run test-processes -- scripts/run-queue.test.ts)`
- `test-cost: scripts/run-queue-parallel.test.ts:1: started 107 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-parallel.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-later.test.ts:1: started 80 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-later.test.ts)`
- `test-cost: scripts/lib/run-queue-merge.test.ts:1: started 63 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-merge.test.ts)`
- `test-cost: scripts/lib/run-queue-stops.test.ts:1: started 54 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stops.test.ts)`
- `test-cost: scripts/run-queue-driver.test.ts:1: started 47 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-driver.test.ts)`
- `test-cost: scripts/run-queue-cloud.test.ts:1: started 46 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-cloud.test.ts)`
- `test-cost: scripts/run-queue-stop-now.test.ts:1: started 45 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-stop-now.test.ts)`
- `test-cost: scripts/run-queue-park.test.ts:1: started 37 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-park.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-slots.test.ts:1: started 28 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-slots.test.ts)`
- `test-cost: scripts/run-queue-standing.test.ts:1: started 28 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-standing.test.ts)`
- `test-cost: scripts/lib/run-queue-fable.test.ts:1: started 24 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-fable.test.ts)`
- `test-cost: scripts/run-queue-usage.test.ts:1: started 21 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-usage.test.ts)`
- `test-cost: scripts/lib/run-queue-leftover.test.ts:1: started 20 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-leftover.test.ts)`
- `test-cost: scripts/lib/run-queue-resume.test.ts:1: started 12 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-resume.test.ts)`
- `test-cost: scripts/optimize.test.ts:1: started 11 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/optimize.test.ts)`
- `test-cost: scripts/run-queue-ceiling.test.ts:1: started 11 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-ceiling.test.ts)`
- `test-cost: scripts/lib/run-queue-events.test.ts:1: started 9 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-events.test.ts)`
- `test-cost: scripts/lib/run-queue-cloud-fill.test.ts:1: started 8 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-cloud-fill.test.ts)`
- `test-cost: scripts/lib/run-queue-settings.test.ts:1: started 8 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-settings.test.ts)`
- `test-cost: scripts/lib/run-queue-version.test.ts:1: started 7 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-version.test.ts)`
- `test-cost: scripts/lib/design-search/learner.test.ts:1: started 6 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/design-search/learner.test.ts)`
- `test-cost: scripts/lib/design-search/spending.test.ts:1: started 5 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/design-search/spending.test.ts)`
- `test-cost: scripts/run-queue-cut.test.ts:1: started 5 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-cut.test.ts)`
- `test-cost: scripts/conduct.test.ts:1: started 4 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/conduct.test.ts)`
- `test-cost: scripts/lib/design-search/audit.test.ts:1: started 4 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/design-search/audit.test.ts)`
- `test-cost: scripts/lib/design-search/structural.test.ts:1: started 4 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/design-search/structural.test.ts)`
- `test-cost: scripts/lib/run-queue-npm-ci.test.ts:1: started 4 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-npm-ci.test.ts)`
- `test-cost: scripts/runner-ui-park.test.ts:1: started 5 process(es); its row in scripts/lib/test-processes.tsv allows 1 (where: npm run test-processes -- scripts/runner-ui-park.test.ts)`
- `test-cost: scripts/lib/design-search/estimate.test.ts:1: started 4 process(es); its row in scripts/lib/test-processes.tsv allows 1 (where: npm run test-processes -- scripts/lib/design-search/estimate.test.ts)`
- `test-cost: scripts/lib/run-queue-rebase.test.ts:1: started 3 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-rebase.test.ts)`
- `test-cost: scripts/lib/run-queue-state.test.ts:1: started 1 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-state.test.ts)`

**The cause.** Traced on this refill's commit, by a stack at each spawn: every process of these files that their row does not allow is `git rev-parse --path-format=absolute --git-common-dir`, from `mainEnvFile` (`scripts/lib/unit-cap.ts:23-31`), called by `registryEnv` (`scripts/lib/models/registry.ts:93-96`). `registryEnv` runs for each tier or alias that `resolveAlias` or `resolveModelName` resolves with no `dotenv` given, and asks git anew where the main checkout is. The runner resolves several words a phase, so `scripts/run-queue-parallel.test.ts` alone starts 277 (the counts in the findings vary from run to run). `scripts/lib/runner-models.ts`, `scripts/optimize.ts`, `scripts/conduct.ts` and `scripts/lib/design-search/spending.ts` are the callers that reach it. The live runner pays the same spawn on each word.

**The change.**

1. In `scripts/lib/unit-cap.ts`, let `mainEnvFile` find the main checkout from the files git keeps, starting no process: walk up from `cwd` to the first `.git`; a folder is the common folder; a file's `gitdir:` line names the worktree's folder, whose `commondir` file names the common folder. Where a read finds none of these shapes, ask git as now. Keep the two results of today: the `.env` beside the common folder, and `cwd`'s own when `cwd` is in no checkout.
2. Keep the file read itself on every call: the live runner must go on seeing an edit of `.env` without a reload, so cache the main checkout's path at most, never the file's values.
3. `scripts/lib/unit-cap.test.ts` and its scenes (`scripts/lib/git-scenes/unit-cap.ts`) keep both results: a linked worktree's folder, and a folder that is no repository. Record the scenes again with `npm run record-git` if their git calls change.
4. Do not pass `dotenv` in the tests instead: the live spawns would stay, and the next test that resolves a word would start them again.
5. Run the full `npm test`, then the check, since it reads the last full run's counts. Where a file's count falls below its row in `scripts/lib/test-processes.tsv`, lower the row with `npm run test-processes -- --write FILE`.

`scripts/lib/heavy-lock.mjs`, `scripts/lib/checkouts.ts` and others ask git the same question once a run; they are not part of this story.

**Files:** `scripts/lib/unit-cap.ts`, `scripts/lib/unit-cap.test.ts`, `scripts/lib/git-scenes/unit-cap.ts`, `scripts/lib/git-answers/unit-cap.json`, `scripts/lib/test-processes.tsv`

## Definition of Done

- After a full `npm test`, `npm run -s hygiene -- --check test-cost` has no `started … process(es)` finding for any file of the story's findings.
- `npm run test-processes -- scripts/run-queue-parallel.test.ts` counts 0.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
