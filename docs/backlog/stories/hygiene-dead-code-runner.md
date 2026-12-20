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
    "workflow",
    "engine",
    "tooling"
  ],
  "kind": "dead-code",
  "audit": "review"
}
---
Delete the 7 exports that nothing imports or uses, across 6 files under `src/` and `scripts/`; three of the files are on the epic's always-review list (`scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-state.ts`, `scripts/runner-ui/live-log-view.ts`), so the story is `review`.

**Findings:**

- `dead-exports: scripts/lib/checkouts.ts:71: mainCheckoutOf is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-park.ts:18: settled is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-state.ts:90: Limits is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/run-queue-state.ts:93: points is exported but nothing imports or uses it`
- `dead-exports: scripts/runner-ui/live-log-view.ts:10: LiveTurn is exported but nothing imports or uses it`
- `dead-exports: src/interpret/list-walk.ts:168: readingWords is exported but nothing imports or uses it`
- `dead-exports: src/lint/grammar-absolutes.ts:273: quotes is exported but nothing imports or uses it`


**The change.**

1. For each name, confirm it is still unused: `npm run -s deps -- --uses NAME FILE` finds no reference outside its declaration, and no page under `docs/` outside `docs/plans/` names it as code. Leave a name that has gained a use.
2. Where the finding's line is a declaration, delete it with its doc comment: `readingWords` (`src/interpret/list-walk.ts:168`), `quotes` (`src/lint/grammar-absolutes.ts:273`), `mainCheckoutOf` (`scripts/lib/checkouts.ts:71`), `settled` (`scripts/lib/run-queue-park.ts:18`), `Limits` (`scripts/lib/run-queue-state.ts:90`) and `points` (`:93`). The doc comment at `src/lint/grammar-absolutes.ts:277` links to `quotes` with `{@link quotes}`: reword it to say what the function does, with no link to the deleted name.
3. `scripts/runner-ui/live-log-view.ts:10` is an `export type { LiveSession, LiveTurn };` list that passes on imported names: delete the `LiveTurn` entry, keeping `LiveSession`, and its import when nothing else in the file uses it.
4. Remove an import or a type the deletions leave unused, when `npm run -s typecheck` reports one. Nothing else changes.

**Files:** `src/interpret/list-walk.ts`, `src/lint/grammar-absolutes.ts`, `scripts/lib/checkouts.ts`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-state.ts`, `scripts/runner-ui/live-log-view.ts`

## Definition of Done

- `npm run -s hygiene -- --check dead-exports` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` before the first edit and `npm run engine-diff -- --diff` after the last show no change.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
