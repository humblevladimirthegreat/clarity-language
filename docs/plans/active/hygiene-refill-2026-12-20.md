# hygiene-refill-2026-12-20 handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).
**Landable cut:** none (C1 not yet built: no story or `S.md` written).

## Work map

- D1 (`S.md` quotes every finding written, counts the rest, committed with the stories): C1, open.
- D2 (at most 6 stories, one kind each, `size` at most 2, no file under two stories' **Files:**): C1, open.
- D3 (every story `priority: null`, an allowed `audit`, its findings quoted, a proof-command Definition of Done; no `auto` story on the always-review list): C1, open.
- D4 (`npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit): C1, open.
- C1 (D1, D2, D3, D4): landable.

Forecast: one phase (C1 writes six short story files and one run-state file; no code). Docs-only story: every file is Markdown outside `docs/grammar/`.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1 to D4 as D1, D2, D3, D4): `docs/backlog/stories/hygiene-split-translate.md`, `docs/backlog/stories/hygiene-split-run-queue.md`, `docs/backlog/stories/hygiene-dead-code-runner.md`, `docs/backlog/stories/hygiene-trim-tool-pages.md`, `docs/backlog/stories/hygiene-test-cost-runner-spawns.md`, `docs/backlog/stories/hygiene-meta-doc-engine-pages.md` (all new, by `npm run backlog -- new`), `docs/plans/run-state/hygiene-refill-2026-12-20/S.md` (new).

## Open files

None.

## Facts

- `npm run -s hygiene -- --json` after a full `npm test` on this commit: 327 findings (`source-size` 3, `soft-target` 31, `dead-exports` 15, `meta-size` 92, `meta-content` 75, `copies` 5, `test-cost` 46, `smells` 60). No open story of `hygiene.md` quotes any; *Turned down* is empty.
- The six stories, in rank order: `hygiene-split-translate` (split, auto, `--after solver-taught-rows`, which edits `src/interpret/translate.ts`), `hygiene-split-run-queue` (split, review), `hygiene-dead-code-runner` (dead-code, review, 7 findings), `hygiene-trim-tool-pages` (trim, review, 5 findings), `hygiene-test-cost-runner-spawns` (test-cost, review, 10 runner test files whose spawns are all `scripts/lib/git-run.ts:83 spawnSync git`), `hygiene-meta-doc-engine-pages` (meta-doc, auto, 9 findings).
- Left out: findings in files open stories edit (`src/grammar/types.ts`, `docs/meta/grammar-tables.md` and `grammar-exceptions.md` by `grammar-exceptions-audit.md`; `docs/meta/grammar-docs.md` by `forms-fragment-check.md`; `scripts/lib/design-search/estimate.ts` by `design-search-spend-measure.md`), `SCOPE_REACH_LEVELS` (named on `grammar-tables.md`), the `atn.ts` constants (a numbered set), `sets.generated.ts` (generated), the three `copies` findings dropped by the 2026-12-18 refill for the same reasons, procedure-page findings.
- Approach check: no signal (six stories of six kinds, no repeated recipe).

## Decisions settled

None.
