---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-git-mocks",
    "lean-tests-mock-clock",
    "lean-tests-cli-lint"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
Trim the workflow area's tests aggressively under the lean tests rules: `lean-tests.md#trimming`.

## Definition of Done

- Every test file whose path `areaOf` (`scripts/lib/story-areas.ts`) gives as `workflow` has been read and meets `docs/meta/code-layout.md#lean-tests`: no existence, type or length assertion a later one makes redundant, no run of `match` calls one `deepEqual` replaces, no test that restates another or a type, no row-by-row table test.
- The area's tests are cut by a third or more, or the handoff explains a smaller cut file by file (`lean-tests.md#trimming`).
- Node's test coverage over the area's test files, before and after, shows no line or branch of the area's non-test sources lost, except each one the handoff lists with why it needs no test (`lean-tests.md#trimming`).
- The handoff gives the area's `npm run test-times -- --areas` line before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
