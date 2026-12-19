# tooling-follow-ups-2026-12-17: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`npm test -- scripts/verify.test.ts`): C1, open.
- D2 (`npm test -- scripts/lib/verify-snapshot.test.ts`): C1, open.
- D3 (`grep -c 'writeBaseline(cwd, env)'` prints 0): C1, open.
- D4 (`npm test -- scripts/hooks/diagnose-background.test.ts`): C2, open.
- D5 (`npm test -- scripts/hooks/procedure-at-edit.test.ts`): C2, open.
- D6 (`npm test -- scripts/lib/backlog-standing.test.ts`): C3, open.
- D7 (`grep -c 'grammar-simplification/count-rows.ts'` prints 0): C4, open.
- D8 (`build-job-reads` lists no job as not recorded): C4, open.
- D9 (`npm test -- scripts/lib/build-job-cache.test.ts`): C4, open.
- D10 (`npm test -- scripts/unit-worktree.test.ts`): C5, open.
- D11 (`npm test -- scripts/lib/token-report-parse.test.ts`): C6, open.
- D12 (`npm test -- scripts/lib/token-report-story.test.ts`): C6, open.
- D13 (`npm test -- scripts/runner-ui-done.test.ts`): C7, open.
- D14 (merge-lock test, `--test-name-pattern="sums its waits"`): C8, open.
- D15 (`npm test -- scripts/lib/run-queue-merge.test.ts`): C8, open.
- D16 (`npm test -- scripts/lib/page-readers.test.ts`): C9, open.
- D17 (`npm run page-readers` passes): C9, open.
- D18 (`npm test -- src/parse/lookahead-cache.test.ts`): C10, open.
- D19 (a parsing shard writes `tmp/cache/lookahead.json`): C10, open.
- D20 (`npm run verify -- --changed`): C10, open (the phase's last check).

Clusters (each part of the story is one cluster; no two share a file):

- C1 (D1, D2, D3): landable.
- C2 (D4, D5): landable.
- C3 (D6): landable.
- C4 (D7, D8, D9): landable.
- C5 (D10): landable.
- C6 (D11, D12): landable.
- C7 (D13): landable.
- C8 (D14, D15): landable.
- C9 (D16, D17): landable.
- C10 (D18, D19, D20): landable.

Forecast: all ten clusters together size about 108k by `outline --cluster`, one phase, as the story's `size` of 1 says. C5, C6, C7 and C10 go to leaves in unit worktrees; the owner takes C1 to C4, C8 and C9.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`, `scripts/lib/test-processes.tsv` (only if its row rises).
2. C2 (D4, D5): `scripts/hooks/diagnose-background.mjs`, `scripts/hooks/diagnose-background.test.ts`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.
3. C3 (D6): `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`.
4. C4 (D7, D8, D9): `scripts/lib/build-job-reads.json`.
5. C5 (leaf; D10): `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`.
6. C6 (leaf; D11, D12): `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-parse.test.ts`.
7. C7 (leaf; D13): `scripts/runner-ui.ts`, `scripts/lib/runner-done.ts`, `scripts/runner-ui-done.test.ts`.
8. C8 (D14, D15): `scripts/lib/git-scenes/run-queue-merge.ts`, `scripts/lib/run-queue-merge.test.ts`.
9. C9 (D16, D17): `scripts/lib/page-readers.ts`, `scripts/lib/page-readers.test.ts`.
10. C10 (leaf; D18, D19, D20): `scripts/test.mjs`, a new preload under `scripts/lib/`, `src/find/worker.ts`, `docs/meta/parser-pipeline.md`, `src/parse/lookahead-cache.test.ts`.

## Open files

None.

## Facts

- The story's parts settle each design choice; the owner follows them as written.

## Decisions settled

- None open at preflight: every part names its change and its choice. C10's two checks (whether `lookahead-cache.test.ts` is safe under the preload, whether a worker thread's `process` fires `exit`) are settled by the leaf as the story says (agent, local).

## Decisions for the user

None.
