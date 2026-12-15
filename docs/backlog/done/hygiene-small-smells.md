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
    "engine"
  ],
  "kind": "smell",
  "audit": "auto"
}
---
Fix thirteen small sonarjs findings, each leaving behaviour unchanged.

**Findings:**

- `smells: src/english-helper/coverage.ts:121: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/find/walk.ts:68: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/game/gating.ts:49: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: src/game/gating.ts:51: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: src/interpret/translate-links.ts:374: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/parse/mark-context.ts:312: no-redundant-assignments: Review this redundant assignment: "next" already holds the assigned value along all execution paths.`
- `smells: src/parse/verbless.ts:94: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: src/parse/verbless.ts:99: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/english-helper-recall.ts:392: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/run-stats.ts:116: no-inverted-boolean-check: Use the opposite operator (<=) instead.`
- `smells: scripts/lib/token-report-parse.ts:448: no-commented-code: Remove this commented out code.`
- `smells: scripts/lib/token-report-parse.ts:449: no-commented-code: Remove this commented out code.`
- `smells: scripts/release.ts:89: no-redundant-assignments: Review this redundant assignment: "ahead" already holds the assigned value along all execution paths.`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. **no-collapsible-if:** merge each nested `if` into its parent's condition: `src/english-helper/coverage.ts:121`, `src/find/walk.ts:68`, `src/interpret/translate-links.ts:374`, `src/parse/verbless.ts:94` and `:99`, `scripts/english-helper-recall.ts:392`.
3. **no-inverted-boolean-check:** write `!(a <= b)` as `a > b` (and the like): `src/game/gating.ts:49` and `:51`, `scripts/lib/run-stats.ts:116`.
4. **no-redundant-assignments:** drop the assignment that gives a variable the value it holds already: `src/parse/mark-context.ts:312` (`next`), `scripts/release.ts:89` (`ahead`).
5. **no-commented-code:** remove the commented-out code at `scripts/lib/token-report-parse.ts:448-449`.
6. Run `npm test -- FILE` for each changed module's tests; `npm run grammar-check` for `mark-context.ts`; `npm run english-helper-recall -- --check` for `coverage.ts`.

**Files:** `scripts/english-helper-recall.ts`, `scripts/lib/run-stats.ts`, `scripts/lib/token-report-parse.ts`, `scripts/release.ts`, `src/english-helper/coverage.ts`, `src/find/walk.ts`, `src/game/gating.ts`, `src/interpret/translate-links.ts`, `src/parse/mark-context.ts`, `src/parse/verbless.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the findings above.
- `npm run grammar-check` passes.
- `npm run english-helper-recall -- --check` passes.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
