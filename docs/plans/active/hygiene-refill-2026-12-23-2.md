# hygiene-refill-2026-12-23-2: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (C1 writes every story at once)

## Work map

- D1 (`S.md` quotes and counts): C1, open.
- D2 (stories within the cap, one kind each, no shared file): C1, open.
- D3 (no priority, a label its tier allows, quoted findings, proof commands): C1, open.
- D4 (`backlog.test.ts` and `verify -- --changed` pass): C1, open.

- C1 (D1, D2, D3, D4): landable.

Findings at 6b111e572 (`npm run -s hygiene -- --json` after a full `npm test`), 419: `source-size` 1, `soft-target` 34, `dead-exports` 10, `meta-size` 89, `meta-content` 77, `copies` 8, `smells` 70, `test-cost` 130. No open story of `hygiene.md`, and nothing under its *Turned down*.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): read the evidence, write at most 6 stories in `docs/backlog/stories/` and `docs/plans/run-state/hygiene-refill-2026-12-23-2/S.md`.

## Open files

None.

## Facts

- The story is docs-only (`conducting.md#docs-only`): no baseline and no full verify; `npm run verify -- --since main` is the phase's last check.

## Decisions settled

None.
