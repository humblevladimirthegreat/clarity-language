---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-cli-lint",
    "lean-tests-mock-clock",
    "lean-tests-recorded-git"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling"
  ]
}
---
Trim the tooling area's tests aggressively under the lean tests rules: `lean-tests.md#trimming`.

## Definition of Done

- Every test file whose path `areaOf` (`scripts/lib/story-areas.ts`) gives as `tooling` has been read and meets `docs/meta/testing.md#lean-tests`: no existence, type or length assertion a later one makes redundant, no run of `match` calls one `deepEqual` replaces, no test that restates another or a type, no row-by-row table test.
- Node's test coverage over the area's test files, before and after, shows no line or branch of the area's non-test sources lost, except each one the handoff lists with why it needs no test (`lean-tests.md#trimming`).
- The handoff gives the area's `npm run test-times -- --areas` line before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.

## Result

Built in session (no handoff); this section stands in for the handoff's record.

- `npm run test-times -- --areas`, tooling line, before: `tooling 128 1450 14.4 7.0`; after: `tooling 128 1381 13.8 7.0` (files, tests, seconds, over 0.5 s).
- Coverage: Node's test coverage over the area's 128 test files, run in one process before and after, compared per line and branch over the area's non-test sources: no line or branch lost, so no exceptions.
- Per-test budget warnings after (`TEST_BUDGETS=1`): two in `scripts/outline.test.ts`, both on tests the story did not change and both warned before it.
