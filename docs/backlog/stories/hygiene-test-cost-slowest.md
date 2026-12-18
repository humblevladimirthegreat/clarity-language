---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "areas": [
    "engine"
  ],
  "kind": "test-cost",
  "audit": "review"
}
---
Bring ten test files under the test cost budget: seven engine files over the 5 s file budget or with tests over half a second, and three that start more processes than their row allows.

**Findings:**

- `test-cost: src/forms/inventory-isolation.test.ts:1: 8.0 s, 14.4 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/interpret/solve-rounds.test.ts:1: 7.3 s, 12.7 s alone, over the 5 s file budget (recorded 4 s)`
- `test-cost: src/interpret/solve.test.ts:1: 6.8 s, 10.0 s alone, over the 5 s file budget (recorded 4 s)`
- `test-cost: src/realize/act-and-denial.test.ts:1: 6.2 s, 7.8 s alone, over the 5 s file budget (no recorded time)`
- `test-cost: src/realize/act-and-denial.test.ts:1: test "orders the body by the job the tables' inventory gives the written word, and spells it so" 3.4 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/realize/act-and-denial.test.ts:1: test "tells the statement act by its job, under a traded inventory too" 2.8 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/realize/terms-bar.test.ts:1: test "spells a bar the rows put on -r by its written form, under overlay rows that trade a plan's senses" 2.6 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/round-trip/round-trip.test.ts:1: test "realizes each kind of part in its preferred writing and order, to a text that reads the same" 1.9 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-because.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-links.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-holders.txt" 0.9 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/hooks/check-new-skills.test.ts:1: test "as a hook, warns once per session and only once a listing is in the transcript" 0.5 s, over the 0.5 s test budget (its file no recorded time)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-maybe.txt" 0.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: src/interpret/translate.test.ts:1: test "solve-hinges.txt" 0.5 s, over the 0.5 s test budget (its file recorded 2 s)`
- `test-cost: scripts/lib/heavy-lock.test.ts:1: started 55 process(es); its row in scripts/lib/test-processes.tsv allows 50 (where: npm run test-processes -- scripts/lib/heavy-lock.test.ts)`
- `test-cost: scripts/hooks/check-new-skills.test.ts:1: started 3 process(es); it has no row in scripts/lib/test-processes.tsv, so none is allowed (where: npm run test-processes -- scripts/hooks/check-new-skills.test.ts)`
- `test-cost: scripts/verify.test.ts:1: started 11 process(es); its row in scripts/lib/test-processes.tsv allows 8 (where: npm run test-processes -- scripts/verify.test.ts)`

The refill's full `npm test` ran beside another checkout's baseline (the suite took 269 s against a record of 87 s), so its times run high.

**The change.**

1. Read `docs/meta/testing.md#lean-tests` and `#test-cost`, then run a full `npm test` so the times are this commit's, on a quiet machine, and drop from the work a file the new run puts under budget.
2. **Slow files and tests.** In `src/interpret/translate.test.ts` (its `solve-*.txt` cases), `src/realize/act-and-denial.test.ts`, `src/forms/inventory-isolation.test.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/solve.test.ts`, `src/realize/terms-bar.test.ts` and `src/round-trip/round-trip.test.ts`, find where the time goes (building tables under traded overlay rows, a whole-corpus walk, a solver run per case) and make it cheaper by the lean tests rules: share one setup across a file's tests, test a sample instead of every row, keeping every bug the test catches. Where a file or test cannot be made cheaper without losing what it catches, give it a row in `scripts/lib/test-cost-allow.tsv` naming what it covers that a cheaper test could not.
3. **Processes.** For `scripts/lib/heavy-lock.test.ts` (55, row 50), `scripts/verify.test.ts` (11, row 8) and `scripts/hooks/check-new-skills.test.ts` (3, no row), find each spawn with `npm run test-processes -- FILE`; replace one with an in-process call or a fake where the test still catches the same bugs, and otherwise raise or add its row in `scripts/lib/test-processes.tsv` with the reason.
4. Run `npm test -- FILE` for each file changed and `npm run test-doc-reads -- --write FILE…` for the changed test files; then a full `npm test` so `hygiene` reads the new times.

**Files:** `src/interpret/translate.test.ts`, `src/realize/act-and-denial.test.ts`, `src/forms/inventory-isolation.test.ts`, `src/interpret/solve-rounds.test.ts`, `src/interpret/solve.test.ts`, `src/realize/terms-bar.test.ts`, `src/round-trip/round-trip.test.ts`, `scripts/lib/heavy-lock.test.ts`, `scripts/verify.test.ts`, `scripts/hooks/check-new-skills.test.ts`, `scripts/lib/test-cost-allow.tsv`, `scripts/lib/test-processes.tsv`

## Definition of Done

- `npm run -s hygiene -- --check test-cost` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
