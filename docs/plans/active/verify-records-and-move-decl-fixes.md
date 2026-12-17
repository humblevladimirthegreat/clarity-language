# verify-records-and-move-decl-fixes: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1 done; the Definition of Done holds.

## Work map

- D1: C1, holds
- D2: C5, holds
- D3: C1, holds
- D4: C4, holds
- D5: C4, holds
- D6: C4, holds
- D7: C2, C3, holds
- D8: C2, holds
- D9: C3, holds, checked as **Decisions settled** says
- D10: C5, holds

## Done items that hold

- D1: `npm test` of the four Part 1 test files, phase 1 (74 tests pass).
- D2: `npm run -s test-times` after phase 1's full verify prints no `skipped` line. Pack comparison (Part 7 step 1 of `verify-and-test-tooling-fixes.md`) on that whole run of 580 files: measured seconds per shard 44 / 44 / 34 / 53 / 7 with the old rows, 41 / 40 / 39 / 54 / 7 with the new; the new rows pack it slightly worse by the slowest shard (54 s against 53 s), though more evenly (spread 15 s against 19 s). Predicted: 64 / 64 / 54 / 59 / 7 old, 83 / 84 / 84 / 73 / 7 new.
- D3: `grep -n 'not only this change' scripts/verify.ts` prints line 730.
- D4: `npm run -s test-doc-reads`: 580 of 580 recorded.
- D5: `npm run -s build-job-reads`: 28 of 28 recorded.
- D6: `grep -c 'agent-decisions.md' scripts/lib/build-job-reads.json` prints 0.
- D7: `npm test -- scripts/move-decl.test.ts scripts/lib/deps.test.ts`, 49 tests pass.
- D8: `deps --importers src/vowel-pitch.ts | tail -1` prints `Not imported anywhere: ALPHABET_VOWELS`.
- D9: the dry run with the consts `cli` reads is not refused and prints `+ tmp/scratch/backlog-cli.ts:8  import { defineCli } from "../../src/define-cli.mjs";`.
- D10: phase 1's full `npm run verify`: PASS, 0 new.

## Closed files

- `scripts/test-times.ts`
- `scripts/lib/test-shards.ts`
- `scripts/lib/test-shards.test.ts`
- `scripts/lib/verify.ts`
- `scripts/lib/verify.test.ts`
- `scripts/verify.ts`
- `scripts/lib/build-output.ts`
- `scripts/lib/build-output.test.ts`
- `scripts/test.mjs`
- `scripts/lib/deps.ts`
- `scripts/lib/deps.test.ts`
- `scripts/deps.ts`
- `scripts/lib/load-order.ts`
- `scripts/move-decl.ts`
- `scripts/move-decl.test.ts`
- `scripts/lib/test-doc-reads.json`
- `scripts/lib/build-job-reads.json`

## Clusters left

none

## Open files

none

## Facts

- `readRunTimes` returns `skippedEmpty` beside `skipped`; `testFailureClose(output, failedShards, log, root?, shardFiles = [])`; `readSiteAliases(root)` and `SiteAliases` in `scripts/lib/deps.ts`; `entryGuard` moved from `scripts/lib/load-order.ts` to `scripts/lib/deps.ts`.

## Decisions settled

- D9's check (blocking, Weaker checks; accepted at high confidence, ledger line `verify-records-and-move-decl-fixes-1`, flagged): the story's command moves `cli` alone, which would put a real load-time read across a cycle (`cli` reads `STORE_REFUSED`, `BY`, `wholeAbove0` and `priorityText` from `scripts/backlog.ts`), so `move-decl` rightly refuses it; the item is checked with `npm run -s move-decl -- scripts/backlog.ts cli,STORE_REFUSED,BY,wholeAbove0,priorityText tmp/scratch/backlog-cli.ts --dry-run`, after fixing `deps --split` reading a script's entry guard as load-time code.

## Decisions for the user

none
