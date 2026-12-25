# hygiene-untangle-reports-find

**Status:** IN PROGRESS (2026-12-25), phase 1.
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`hygiene -- --check smells` lists none of the files): C1 for the three token-report files, C2 for the two find files; open.
- D2 (the saved token reports are identical): C1; open.
- D3 (`engine-diff` saved before the first edit, no change after): C2; open. The save is the start baseline's `--harness`.
- D4 (`round-trip -- --check`): C2; open.
- D5 (`npm test`): C2, by the full verify; open.
- D6 (`verify -- --changed`, once, last): C2; open.

Clusters:

- C1 (D1, D2): landable. `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-misses.ts`, `scripts/token-report.mjs`; about 81k by `outline --cluster`.
- C2 (D1, D3, D4, D5, D6): landable. `src/find/rewrite.ts`, `src/find/pass.ts`; about 38k by `outline --cluster`.

Forecast: one to two phases, against the story's size of 2, so it is not resized.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `scripts/lib/token-report-parse.ts:490-692` (`analyse`), `scripts/lib/token-report-misses.ts:262-418` (`transcriptMisses`), `scripts/token-report.mjs:311-541` (`tokenReport`). Settles D2 and its half of D1.
2. C2: `src/find/rewrite.ts:154-310` (`spliceWord`), `src/find/pass.ts:408-498` (`matchFile`). Settles D3 to D6 (D3, D4, D5, D6) and its half of D1.

## Open files

None.

## Facts

- `tmp/scratch/save-reports.sh DIR` writes each view of the token report (28 command lines, over the finished story `solver-wrong-answers`, the dates 2026-12-22 to 2026-12-23 and session `b551b6cf`) to DIR; `tmp/scratch/reports-before/` holds the output of the unedited code. Compare with `diff -r`.
- The smells limit is a cognitive complexity of 50 (`COMPLEXITY` in `scripts/lib/hygiene-linters.ts`).
- The findings' lines moved a little since the refill: `analyse` is at line 495, at 126.

## Decisions settled

- The two open follow-ups on these files (the `FAIL` pattern and `--agent` with `--story`) stay in `docs/backlog/follow-ups.md` (autonomous): each changes the report's output, and this story's proof is that no line of it differs.
