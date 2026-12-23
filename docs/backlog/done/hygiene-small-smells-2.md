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
    "tooling"
  ],
  "kind": "smell",
  "audit": "review"
}
---
Fix the five small `smells` findings, one condition each, behaviour unchanged.

**Findings:**

- `smells: src/parse/slot-match.ts:307: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/calculated-points.ts:65: no-inverted-boolean-check: Use the opposite operator (<=) instead.`
- `smells: scripts/lib/live-locks.ts:78: no-inverted-boolean-check: Use the opposite operator (>) instead.`
- `smells: scripts/lib/run-queue-planning.ts:173: no-collapsible-if: Merge this if statement with the nested one.`
- `smells: scripts/lib/spelling-boundary.ts:201: no-collapsible-if: Merge this if statement with the nested one.`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `src/parse/slot-match.ts:307-309`: merge `if (slot.holderKind)` with the `if` inside it, `slot.holderKind` tested first, so that `holderKind` and `tablesFor` still run only for a slot that names one.
3. `scripts/lib/calculated-points.ts:65`: `!(sum > 0)` becomes `sum <= 0`. The two agree here, since `sum` adds only finite numbers over 0 and is never `NaN`.
4. `scripts/lib/live-locks.ts:78`: **do not** take the rule's own suggestion. `!(now - Date.parse(sample.t) <= SAMPLE_FRESH_MS)` is true for a time that does not parse (`NaN`), so such a sample counts as stale; `>` would count it as fresh. Compute the age first and return `null` when it is `NaN` or over `SAMPLE_FRESH_MS`.
5. `scripts/lib/run-queue-planning.ts:173-174`: merge the two `if`s of `startRun` into one condition, in the same order, so the rebase still runs only when `main` is not an ancestor of the run branch. The comment and the body stay.
6. `scripts/lib/spelling-boundary.ts:201`: merge the two `if`s on that line, the three operator tests in parentheses.

The story is `review` for `scripts/lib/run-queue-planning.ts`, which is the runner's.

**Files:** `src/parse/slot-match.ts`, `scripts/lib/calculated-points.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/spelling-boundary.ts`

## Definition of Done

- `npm run -s hygiene -- --check smells` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
