# doc-tools-and-hook-fixes

**Status:** IN PROGRESS, 2026-12-16, phase 1 preflight.

## Work map

Five clusters, one per part; no two share a file, so their order is free.

- D1 (Part 1, outline `--summaries` prints code lines): C1, open
- D2 (Part 1, `scripts/outline.test.ts`): C1, open
- D3 (Part 2, git-record tests): C2, open
- D4 (Part 2, `record-git --all --check` exits 0): C2, open
- D5 (Part 3, token-report tests): C3, open
- D6 (Part 3, distinct subagent start times): C3, open
- D7 (Part 4, retarget-id, page-refs, link-rewrite tests): C4, open
- D8 (Part 4, `page-refs` on a backlog epic): C4, open
- D9 (Part 5, procedure-at-edit tests): C5, open
- D10 (`npm run verify -- --changed`): every cluster, open

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `scripts/outline.ts`, `scripts/outline.test.ts`.
2. C2 (D3, D4): `scripts/lib/git-record.ts`, `scripts/lib/git-record.test.ts`.
3. C3 (D5, D6): `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-parse.test.ts`.
4. C4 (D7, D8): `scripts/lib/retarget-id.ts`, `scripts/lib/retarget-id.test.ts`, `scripts/page-refs.ts`, `scripts/page-refs.test.ts`.
5. C5 (D9, D10 last): `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.

## Open files

None.

## Facts

The story's *The change* steps give each part's design; nothing beyond them is needed.

## Decisions settled

- Part 5 item 51 (`run-queue --status` left out of `runNames`): the retro marked it needs-user, but the story was reviewed and states the change, so it is settled by the story. Class: settled upstream.
