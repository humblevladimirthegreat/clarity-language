---
{
  "epic": "lean-tests.md",
  "after": [
    "lean-tests-budgets"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow",
    "engine"
  ]
}
---
Replace the `--help` spawn test with a lint, and delete the `--help` and usage tests: `lean-tests.md#help-tests`.

## Definition of Done

- A lint run by the build fails on a `package.json` script whose entry does work before its `defineCli` parse, or that has no `defineCli` and is not a listed non-CLI; each case has a test (`lean-tests.md#help-tests`).
- `scripts/script-help.test.ts` is deleted.
- No test file outside `src/define-cli.test.ts` holds a test whose subject is `--help`, a usage error or an exit code on a bad flag, and no script's test file spawns it more than once without a reason in a comment (`docs/meta/code-layout.md#lean-tests`).
- `docs/meta/code-layout.md#script-arguments` names the lint where it named the help test.
- The handoff gives tooling's and workflow's `npm run test-times -- --areas` lines before and after.
- The story's full runs (`npm test`, `npm run build`, `npm run verify -- --baseline`) set `TEST_BUDGETS=1`, so the per-test and suite warnings show, and no test the story added or changed is in their per-test warnings (`lean-tests.md#budgets`).
- `npm run verify -- --since main` passes.
