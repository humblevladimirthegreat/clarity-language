# English helper: spell the closed forms, show the frame

**Status:** IN PROGRESS: Phases 1 to 3 done (Phase 3 on 2026-12-01, commit `8377d21`). Only the deferred step below is left, and it waits on Phase 1 of `english-helper-jev-selection.md` (IDEA, in `ideas/`). What shipped is described in [English helper quality](../../meta/procedures/english-helper.md): the closed-forms section and the order rule ([Next round](../../meta/procedures/english-helper.md#next-round)), the example selection and the size ceiling ([decisions](../../meta/procedures/english-helper.md#decisions)), *frame shown* ([free metrics](../../meta/procedures/english-helper.md#free-metrics)), and the 2026-12-01 paid batch ([batches](../../meta/procedures/english-helper.md#batches)). A cheat sheet cell naming two bands (`B / I`, `I–A`) counts as its lower one (agent, 2026-12-01).

**Depends on:** Phase 1 of `english-helper-jev-selection.md`, or that idea's rejection.

**Design authority:** none. The step removes tool code only.

## Deferred: strip the Phase 1 scaffolding

Remove from [`scripts/english-helper-recall.ts`](../../../scripts/english-helper-recall.ts) the dry measure (its *paradigm blocks, dry* report section and `english-helper-paradigm-reach.csv`), and from [`src/english-helper/paradigms.ts`](../../../src/english-helper/paradigms.ts) the `line` style and the `drop-largest` fill, with their tests. The frame breakdown stays. The dry measure reads both the full and the lean rendering and both fills, so none of the three can go before it does. `english-helper-jev-selection.md` Phase 1 reuses the dry measure, which is why this waits.

**Gate:** `npm test`, then `npm run english-helper-recall -- --check`. One session, no subagents, one commit. Then delete this proposal.

## Open decisions

None.
