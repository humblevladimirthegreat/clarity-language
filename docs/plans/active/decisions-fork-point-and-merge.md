**Status:** IN PROGRESS, 2026-12-21, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`npm test`): all clusters; checked by the phase's full verify.
- D2 (`test-doc-reads` lists no `not recorded` file): C3.
- D3 (`verify --since main` passes, and fails on a scratch branch that adds a test file with no record): C1 (the check), C3 (the record), shown at the phase's end.
- D4 (`phase-gate.test.ts` covers shared, branch-only and same-file failures): C2.
- D5 (a test finds the fork-point record again for another commit with the same engine-inputs key): C1.
- D6 (`optimization-ledger -- --check`): C4.
- D7 (`verify --changed`): every cluster's scoped check.
- C1 (D3, D5, D7): landable.
- C2 (D4, D7): landable.
- C3 (D2): landable.
- C4 (D6): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 (D3, D5, D7), verify's fork-point record and its checks** (leaf `C1`): `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/shared-store.ts`, new `scripts/lib/variant-fork-record.ts` and `scripts/lib/variant-fork-record.test.ts`. The story's *The change* items 1, 2 and the `scripts/verify.ts` half of item 4. Model the record on `scripts/lib/sweep-base.ts` and `scripts/lib/engine-diff-base.ts`.
2. **C2 (D4, D7), OPT-104 in the gate** (leaf `C2`): `scripts/lib/run-queue-phases.ts` (`phaseGate`, 466-489), `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`. The story's item 3, less the ledger.
3. **C3 (D2, D3), the doc-reads record** (owner, after the leaves' merge): `scripts/lib/test-doc-reads.json`, by `npm run test-doc-reads -- --write` on every `not recorded` file (64 on 2026-12-21) and on the leaves' new and changed tests, committed alone.
4. **C4 (D1, D6, D7), docs and the phase's full verify** (owner): `docs/meta/procedures/conducting.md` (quiet verification, 55-64; the driver paragraph, 77; *The handoff* step 1, 387), `docs/meta/test-caches.md#result-cache` (line 15), `.claude/agents/phase-owner.md` (the *Driver worktree* bullet, 81), `docs/meta/optimization-ledger.md` (OPT-104, 4252-4279).

## Open files

None.

## Facts

- Forecast: one phase. C1 ~70k and C2 ~26k by `outline --cluster` go to leaves started in one message; the owner keeps C3 and C4, which are small.
- All five decisions are the user's, settled on 2026-12-20 in the story; none is open.

## Decisions settled

None by an owner.
