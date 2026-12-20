**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (C1 not yet built).

## Work map

- D1 (`npm test` of the four named test files): C1, open.
- D2 (`npm test`): C1, open.
- D3 (`npm run verify -- --changed`): C1, open.
- C1 (D1, D2, D3): landable. The story's four steps share one test run and are about 30k tokens read (~96k by `outline --cluster`), so one cluster; its files: `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.test.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/lib/token-report-story.ts`, `scripts/lib/token-report-story.test.ts`, `scripts/lib/token-report-retro.ts`, `scripts/token-report.mjs`, `scripts/lib/git-scenes/token-report-retro.ts`, `scripts/lib/unit-baseline.ts`.

Forecast: one phase (C1 plus the landing), matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3): every file of the work map, in the story's step order: `heavy-lock.mjs` and its test, `engine-diff.ts` and its test, the token report files, then the `unit-baseline.ts` comment.

## Open files

None.

## Facts

- The story's settled choices stand as written: `parent-waits.jsonl` in the heavy-run log's folder, rows `kind: "parent"` from `logHeavyRun`; the *Phases* line gains `parent lock: …` and `shared holds: …` clauses.

## Decisions settled

None; the story settled its open questions.
