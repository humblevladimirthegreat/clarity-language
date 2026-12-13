---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "language",
    "learner"
  ]
}
---
Trim the language and learner areas' tests aggressively under the lean tests rules: `lean-tests.md#trimming`. The learner area is small (36 files, about 12 s), so it rides with the language trim rather than taking a story of its own.

## Definition of Done

- Every test file whose path `areaOf` (`scripts/lib/story-areas.ts`) gives as `language` or `learner` has been read and meets `docs/meta/testing.md#lean-tests`: no existence, type or length assertion a later one makes redundant, no run of `match` calls one `deepEqual` replaces, no test that restates another or a type, no row-by-row table test.
- Each area's tests are cut by a third or more, or the handoff explains a smaller cut file by file (`lean-tests.md#trimming`).
- Node's test coverage over each area's test files, before and after, shows no line or branch of the area's non-test sources lost, except each one the handoff lists with why it needs no test (`lean-tests.md#trimming`).
- The handoff gives each area's `npm run test-times -- --areas` line before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
