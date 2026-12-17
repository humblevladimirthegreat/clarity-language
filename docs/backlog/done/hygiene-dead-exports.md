---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "workflow"
  ],
  "kind": "dead-code",
  "audit": "review"
}
---
Delete six exports that nothing imports or calls, across six files.

**Why review.** `scripts/lib/runner-status.ts` is on the always-review list; the deletion there is one unused function.

## Evidence

Found by the unused-export sweep of `optimization-refill-2026-12-16` (`S1.md`, `dead-exports-scripts-lib` and `dead-exports-spec-checks`): `npm run -s deps -- --importers FILE` over every non-test, non-generated `.ts` file under `src/` and `scripts/`, then `git grep -cw NAME -- src scripts` keeping the names whose only match is their declaration. Each count was still 1 on 2026-12-16, and no page under `docs/` outside `docs/plans/` names them.

- `formChecks`, `src/spec/check-form.ts`, and `solveChecks`, `src/spec/check-solve.ts`: arrays nothing reads; the runner `src/spec/check.ts` imports the single checks and builds `CHECKS` itself. `Check` stays used in both files.
- `export type LintHint`, `src/lint/hints.ts`.
- `sameLinks`, `scripts/lib/page-section.ts`.
- `storyStates`, `scripts/lib/runner-status.ts`; `storeReads` and `StoryState` stay used in the file.
- `failedSteps`, `scripts/lib/token-report-parse.ts`.

## The change

1. For each name, confirm it is still unused: `npm run -s deps -- --uses NAME` finds no reference outside its declaration. Leave a name that has gained a use.
2. Delete each declaration with its doc comment. Remove an import the deletion leaves unused, if `tsc` reports one. Nothing else changes.

## Files

`src/spec/check-form.ts`, `src/spec/check-solve.ts`, `src/lint/hints.ts`, `scripts/lib/page-section.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/token-report-parse.ts`.

## Definition of Done

- `npm run engine-diff -- --save --reuse` before the change, and `npm run engine-diff -- --diff` after: no difference.
- `npm run typecheck` passes.
- `npm run round-trip -- --check` shows no change.
- `npm test` passes.
- `npm run verify -- --changed` passes.
