# hygiene-dead-code-tooling: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

**Landable cut:** none (C1 not started).

## Work map

- D1 (`hygiene --check dead-exports` lists none of the story's files): C1, open.
- D2 (`npm test` passes): C1, open.
- D3 (`npm run verify -- --changed` passes, run once, last): C1, open.
- C1 (D1, D2, D3): landable.

Forecast: one cluster of eight small edits, well under one phase; the story's `size` of 2 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): delete the 13 dead exports. Files: `scripts/echo-metric.ts`, `scripts/lib/full-runs-line.ts`, `scripts/lib/handoff-check.ts`, `scripts/lib/ledger-probe.ts`, `scripts/lib/page-readers.ts`, `scripts/lib/runner-api.ts`, `scripts/lib/story-stage.ts`, `scripts/optimization-ledger.ts`.

## Open files

None.

## Facts

- All 13 names were confirmed unused at preflight (`deps --uses`: 0 references; doc hits are English words or done stories only).
- `scripts/echo-metric.ts:15` and `scripts/lib/page-readers.ts:23` are re-export lines of names the file still uses itself; only the `export { … }` line goes, the import stays.

## Decisions settled

None.
