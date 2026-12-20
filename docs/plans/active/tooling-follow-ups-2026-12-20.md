**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (Part 1 tests of test-files, test-cache, git-record): C1, open.
- D2 (Part 1 newly matched folders pass): C1, open.
- D3 (Part 1 `test-doc-reads` records the newly matched files): C1, open (run after the leaves merge, since every leaf adds tests).
- D4 (Part 1 `record-git -- --all --check` summary line): C1, open.
- D5 (Part 2 hook tests): C2 (`procedure-at-edit`) and C3 (`deny-run-queue`), open.
- D6 (Part 3 design-search cost tests): C4, open.
- D7 (Part 4 token-report tests): C5, open.
- D8 (Part 5 fold-run-state and fire-log tests): C6, open.
- D9 (Part 6 verify-snapshot test): C7, open.
- D10 (`npm run verify -- --changed`): every cluster, open.

- C1 (D1, D2, D3, D4): landable.
- C2 (D5): landable.
- C3 (D5): landable.
- C4 (D6): landable.
- C5 (D7): landable.
- C6 (D8): landable.
- C7 (D9): landable.

Forecast: one phase (~224k by `outline --cluster` across the seven clusters; C2 to C7 go to leaves in worktrees, C1 stays with the owner), matching `size` 1.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (owner): `scripts/lib/test-files.ts`, `scripts/lib/test-files.test.ts`, `scripts/lib/test-cache.ts`, `scripts/lib/test-cache.test.ts`, `scripts/lib/design-search/program.test.ts`, `scripts/lib/git-record.ts`, `scripts/lib/git-record.test.ts`, `scripts/record-git.ts`, `scripts/lib/test-doc-reads.json`, `scripts/lib/test-cost-allow.tsv` (only if needed). Settles D1, D2, D3 and D4, and D10 once every leaf has merged.
2. C2 (leaf): `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`. Settles D5 in part.
3. C3 (leaf): `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/deny-run-queue.test.ts`. Settles D5 in part.
4. C4 (leaf): `scripts/lib/design-search/cost.ts`, `scripts/lib/design-search/cost.test.ts`, any design-search test whose expected cost moves. Settles D6.
5. C5 (leaf): `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-meta-reads.ts`, `scripts/lib/token-report-meta-reads.test.ts`, `scripts/lib/token-report-misses.ts`, `scripts/lib/token-report-misses.test.ts`. Settles D7.
6. C6 (leaf): `scripts/fold-run-state.ts`, `scripts/fold-run-state.test.ts`. Settles D8.
7. C7 (leaf): `scripts/lib/verify-snapshot.ts`, `scripts/lib/verify-snapshot.test.ts`. Settles D9.

## Open files

none.

## Facts

- `scripts/lib/test-doc-reads.json` is written only by the owner, after the leaves merge, for every test file the story adds or edits.
- Leaves never edit `.claude/` or `AGENTS.md`.

## Decisions settled

none yet. Open decisions at preflight: none; each part names its change, and the leaves settle only choices inside it.
