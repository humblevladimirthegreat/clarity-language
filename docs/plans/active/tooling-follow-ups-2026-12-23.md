# Handoff: tooling-follow-ups-2026-12-23

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (Part 1, token report tests): C1, open
- D2 (Part 2, move-decl and engine-diff tests): C2, open
- D3 (Part 3, `afterMount.test.ts`, failing with `afterMount` returning `source`): C3, open
- D4 (Part 3, `npm run typecheck`): C3, open
- D5 (Part 3, Chromium on the built site: 10 loads, no hydration message, query box enabled): C3, open
- D6 (Part 3, Chromium on `npm run dev` with an empty Vite cache: a search ends with no reload): C3, open
- D7 (`npm run verify -- --changed`): C3, open (run for every cluster)

- C1 (D1): landable, ~64k by `outline --cluster`.
- C2 (D2): landable, ~40k.
- C3 (D3, D4, D5, D6, D7): landable, ~7k and the browser proofs.

Forecast: one phase, as the story's size says.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1): `scripts/lib/agent-tree.ts`, `scripts/lib/live-log.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-clusters.test.ts`
2. C2 (D2): `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `scripts/engine-diff.ts`, `scripts/lib/engine-diff-base.ts`, `scripts/lib/engine-diff-base.test.ts`
3. C3 (D3, D4, D5, D6, D7): `docs/grammar/.vitepress/composables/afterMount.ts`, `docs/grammar/.vitepress/composables/afterMount.test.ts`, `docs/grammar/.vitepress/composables/useClassifyTables.ts`, `docs/grammar/.vitepress/config.ts`

## Open files

none

## Facts

none yet

## Decisions settled

none: the story leaves no decision open.
