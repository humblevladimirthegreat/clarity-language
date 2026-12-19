---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "dead-code",
  "audit": "review"
}
---
Delete the 13 exports under `scripts/` that nothing imports and their own file never uses, across 8 files, none of them on the epic's always-review list.

**Findings:**

- `dead-exports: scripts/echo-metric.ts:15: echo is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: loadPron is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: WEIGHTS is exported but nothing imports or uses it`
- `dead-exports: scripts/echo-metric.ts:15: Weights is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/full-runs-line.ts:28: Window is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/full-runs-line.ts:47: UnitLine is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/handoff-check.ts:26: USER_DECISIONS_SECTION is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/ledger-probe.ts:32: ProbeKind is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/page-readers.ts:23: READ_BY_OPEN is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/runner-api.ts:20: Stop is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/runner-api.ts:24: DecisionAnswer is exported but nothing imports or uses it`
- `dead-exports: scripts/lib/story-stage.ts:55: PhaseStep is exported but nothing imports or uses it`
- `dead-exports: scripts/optimization-ledger.ts:29: EntryStatusKind is exported but nothing imports or uses it`

**The change.**

1. For each name, confirm it is still unused: `npm run -s deps -- --uses NAME FILE` finds no reference outside its declaration, and `grep -rlw NAME docs` finds no page outside `docs/plans/` that names it. Leave a name that has gained a use.
2. Where the finding's line is a declaration, delete it with its doc comment: `Window` (`scripts/lib/full-runs-line.ts:28`) and `UnitLine` (`:47`), `USER_DECISIONS_SECTION` (`scripts/lib/handoff-check.ts:26`), `ProbeKind` (`scripts/lib/ledger-probe.ts:32`), `Stop` (`scripts/lib/runner-api.ts:20`) and `DecisionAnswer` (`:24`), `PhaseStep` (`scripts/lib/story-stage.ts:55`), `EntryStatusKind` (`scripts/optimization-ledger.ts:29`). A schema such a type is inferred from stays when the file still uses it. Where the line is an `export { … }` list that passes on imported names, delete the entries: `scripts/echo-metric.ts:15` (`echo`, `loadPron`, `WEIGHTS`, `Weights`, the whole line) and `scripts/lib/page-readers.ts:23` (`READ_BY_OPEN`, the whole line).
3. Remove an import the deletion leaves unused, when `npm run -s typecheck` reports one. Nothing else changes.

**Files:** `scripts/echo-metric.ts`, `scripts/lib/full-runs-line.ts`, `scripts/lib/handoff-check.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/page-readers.ts`, `scripts/lib/runner-api.ts`, `scripts/lib/story-stage.ts`, `scripts/optimization-ledger.ts`

## Definition of Done

- `npm run -s hygiene -- --check dead-exports` lists none of the story's files.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.

**Audit:** moved to review: `areas` names only `tooling`, but six of its eight files are `workflow`'s (`scripts/lib/full-runs-line.ts`, `handoff-check.ts`, `ledger-probe.ts`, `runner-api.ts`, `story-stage.ts`, `scripts/optimization-ledger.ts`) and `scripts/echo-metric.ts` is `learner`'s, and deleting exports is a major change by `backlog.md#areas`; all 13 findings reproduce.
