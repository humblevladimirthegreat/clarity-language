# Tooling notes follow-ups, 2026-12-24: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (Part 1 items): C1, C2; open.
- D2 (scoped check runs or names `word-shape.test.ts`): C2; open.
- D3 (one `grammar-sets -- --write` settles a new hook): C1; open.
- D4 (Part 2 items): C2, C3, C7; open.
- D5 (Part 2 fixes tested): C2, C3; open.
- D6 (the records list none of the named files and jobs): C7; open.
- D7 (Part 3 items): C4, C5; open.
- D8 (Part 3 fixes tested): C4, C5; open.
- D9 (typecheck): C4, C5; open.
- D10 (Part 4 items): C6; open.
- D11 (`scripts/backlog.test.ts`): C6; open.
- D12 (`verify -- --changed`): every cluster; open.

Clusters:

- C1 (D1, D3): landable.
- C2 (D1, D2, D4, D5): landable.
- C3 (D4, D5): landable.
- C4 (D7, D8, D9): landable.
- C5 (D7, D8, D9): landable.
- C6 (D10, D11): landable.
- C7 (D4, D6): landable.

The items are 21 separate small fixes, not cases of one recipe, so no approach check applies. Forecast: 2 phases or fewer, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3, D12), `grammar-sets -- --write` runs again in a new process until a run writes nothing: `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`.
2. C2 (D1, D2, D4, D5), what the scoped check selects and leaves out, and verify's failed log: `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`.
3. C3 (D4, D5), the test runner and the import scan: `scripts/test.mjs`, `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/lib/test-imports.ts`, `scripts/lib/test-imports.test.ts`.
4. C4 (D7, D8, D9), four scripts: `scripts/run-queue.ts`, `scripts/lib/live-locks.ts`, `scripts/lib/retie-inputs.ts`, `scripts/lib/token-report-clusters.ts` and their tests.
5. C5 (D7, D8, D9), `--summary-only` and `--by-section` removed: `scripts/grammar-rows.ts`, `scripts/grammar-rows.test.ts`, `scripts/lib/grammar-rows-own-text.ts`, `scripts/lib/grammar-rows-own-text.test.ts`, `src/grammar/summary-only.ts`, `src/grammar/summary-only.test.ts`, `docs/meta/grammar-tables.md`.
6. C6 (D10, D11), procedure pages: `docs/meta/procedures/session-builds.md`, `.claude/agents/auditor.md`, `docs/meta/procedures/conducting.md`, `docs/meta/procedures/backlog.md`, `.claude/agents/phase-owner.md`, `docs/meta/optimization-ledger.md`, `docs/backlog/epics/optimization.md`.
7. C7 (D4, D6), the records: `scripts/lib/test-doc-reads.json`, `scripts/lib/build-job-reads.json`; last, since it records what the others change.

## Open files

None.

## Facts

- `word-shape.test.ts` imports `word-shape.ts`, which imports `word-shape-fns.ts`: the scoped check follows direct imports only, and says nothing of the rest.

## Decisions settled

- The four optimization tips with a *Needs-user reason* are built: the story's text leaves them to the user's review of the story, and the runner takes only a story with a priority.
