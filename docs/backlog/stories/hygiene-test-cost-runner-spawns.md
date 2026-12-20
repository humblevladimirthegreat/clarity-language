---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Make ten of the runner's test files start no process, or as few as what they test needs: each now spawns `git` through the runner's own git calls, past its row in `scripts/lib/test-processes.tsv` or with no row at all. The files are the runner's, so the story is `review`.

**Findings:**

- `test-cost: scripts/run-queue.test.ts:1: started 115 process(es); its row in scripts/lib/test-processes.tsv allows 1 (where: npm run test-processes -- scripts/run-queue.test.ts)`
- `test-cost: scripts/run-queue-parallel.test.ts:1: started 66 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-parallel.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-later.test.ts:1: started 40 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-later.test.ts)`
- `test-cost: scripts/lib/run-queue-stops.test.ts:1: started 28 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stops.test.ts)`
- `test-cost: scripts/run-queue-stop-now.test.ts:1: started 26 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-stop-now.test.ts)`
- `test-cost: scripts/run-queue-driver.test.ts:1: started 22 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-driver.test.ts)`
- `test-cost: scripts/run-queue-cloud.test.ts:1: started 16 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-cloud.test.ts)`
- `test-cost: scripts/lib/run-queue-stop-slots.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/lib/run-queue-stop-slots.test.ts)`
- `test-cost: scripts/run-queue-park.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-park.test.ts)`
- `test-cost: scripts/run-queue-standing.test.ts:1: started 14 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/run-queue-standing.test.ts)`


**The change.**

1. Name each file's spawn sites with `npm run test-processes -- FILE`. On this refill's commit every spawn of `scripts/run-queue-standing.test.ts` (14), `scripts/lib/run-queue-stops.test.ts` (28) and `scripts/run-queue-cut.test.ts` (2) was `scripts/lib/git-run.ts:83 spawnSync git`, so the runner's code reaches real `git` from tests whose world is otherwise faked. Find which runner call does (`git log -S` on the call, or a stack at the spawn), and whether the ten files share it.
2. When the call is one the tests' fake world should answer (a git read the runner makes at a step the scene does not set up), answer it in the fake the files share (`scripts/lib/run-queue-world.ts` or the scene under `scripts/lib/git-scenes/` the test uses), so the files start none, with every assertion kept.
3. When a file's test is about a real git repository (a scene built with real commits on purpose), keep the spawns and record the file's count with `npm run test-processes -- --write FILE`, the commit message saying what the real repository covers that a fake could not.
4. Run the full `npm test`, then `npm run -s hygiene -- --check test-cost`, since the check reads the last full run's counts.

**Files:** the ten test files of the findings, `scripts/lib/test-processes.tsv`, and the shared fake step 2 names (`scripts/lib/run-queue-world.ts` or a file under `scripts/lib/git-scenes/` other than `run-queue-state.ts` and `run-queue-stop-slots.ts`, whose copies finding no story holds)

## Definition of Done

- `npm run -s hygiene -- --check test-cost` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
