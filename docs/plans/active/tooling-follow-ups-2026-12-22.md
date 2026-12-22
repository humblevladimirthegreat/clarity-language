# Handoff: tooling-follow-ups-2026-12-22

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight)
**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (Part 1 `npm test` of the four hook tests): C1, open.
- D2 (Part 1 `test-doc-reads -- --write` of the four hook tests): C6, open.
- D3 (Part 2 `npm test` of `doc-reads`, `verify`, `test-shards` tests): C2, open.
- D4 (Part 2 `npm run -s test-doc-reads` prints `N of N`): C6, open.
- D5 (Part 3 `english-helper-recall -- --write-baseline` exits 1 at once): C3, open.
- D6 (Part 3 `npm test` of `procedure-at-edit.test.ts`): C3, open.
- D7 (Part 4 `npm test` of `mem-guard.test.ts`): C4, open.
- D8 (Part 4 `test-doc-reads -- --write` of `mem-guard.test.ts`): C6, open.
- D9 (Part 5 `npm test` of `unit-worktree.test.ts`, `verify.test.ts`): C5, open.
- D10 (Part 5 no `Date.now` in `scripts/build.mjs`): C5, open.
- D11 (`npm run verify -- --changed`): C6, open.

- C1 (D1): landable.
- C2 (D3): landable.
- C3 (D5, D6): landable.
- C4 (D7): landable.
- C5 (D9, D10): landable.
- C6 (D2, D4, D8, D11): landable.

Forecast: one phase. C1 to C5 share no file and run as five leaves at once (sizes by `outline --cluster`: C1 ~32k, C2 ~36k, C3 ~45k, C4 ~31k, C5 ~27k); C6 is the owner's, after the merge. No fixed phase applies (no grammar rows, one engine). The story's `size` of 2 is within the trigger, so no resize.

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1, Part 1 (items 2, 5, 36, 39): `scripts/hooks/deny-generic-agent.mjs`, `scripts/hooks/deny-generic-agent.test.ts`, `scripts/hooks/deny-pattern-kill.mjs`, `scripts/hooks/deny-pattern-kill.test.ts`, `scripts/hooks/deny-stdin-read.mjs`, `scripts/hooks/deny-stdin-read.test.ts`, `scripts/hooks/diagnose-background.mjs`, `scripts/hooks/diagnose-background.test.ts`. Settles D1.
2. C2, Part 2 items 11 and 32: `scripts/test.mjs`, `scripts/lib/doc-reads.ts`, `scripts/lib/doc-reads.test.ts`, `scripts/test-doc-reads.ts`, `scripts/verify.ts`. Settles D3.
3. C3, Part 3 and Part 2's step 2 (the shared hook file): `scripts/english-helper-recall.ts`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`, `docs/meta/procedures/english-helper.md`. Settles D5, D6.
4. C4, Part 4: `scripts/lib/mem-guard.mjs`, `scripts/lib/mem-guard.test.ts`. Settles D7.
5. C5, Part 5: `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`, `scripts/lib/git-scenes/unit-worktree.ts`, `scripts/build.mjs`. Settles D9, D10.
6. C6, Part 2 item 17 and the records: `scripts/lib/test-doc-reads.json` (by `npm run test-doc-reads -- --write`, the owner's only, after the leaves merge). Settles D2, D4, D8, D11.

## Open files

none

## Facts

- Every change is spelled out in the story's `## The change` lists; no option is left open.
- Leaves never run `test-doc-reads -- --write`: every record goes to `scripts/lib/test-doc-reads.json`, which C6 writes once after the merge.

## Decisions settled

none

## Decisions for the user

none
