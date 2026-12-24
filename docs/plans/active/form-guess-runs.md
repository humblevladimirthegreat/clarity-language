# Handoff: form-guess-runs

**Status:** IN PROGRESS (2026-12-24), phase 1, preflight.

**Landable cut:** none (no paid set has run yet).

## Work map

- D1 (`shortlist` ran and decided whether the others do): C1, open.
- D2 (`strong` and `possible` ran in full, or the story parked): C2 and C3, open.
- D3 (`guess-results.md`): C4, open.
- D4 (`00-summary.md` opens with the new shortlist): C4, open.
- D5 (no paid call outside the **Paid runs** line): every cluster, open.
- D6 (no grammar page, row or engine changed): every cluster, open.
- D7 (`npm run verify -- --since origin/main` passes): C4, open.

- C1 (D1): not landable (no results written up).
- C2 (D2): not landable (no results written up).
- C3 (D2): not landable (no results written up).
- C4 (D3, D4, D5, D6, D7): landable.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D5, D6): `npm run guess-test -- --set shortlist --story form-guess-runs`. No tracked file. Read the judge's misses, then taught against weak.
2. C2 (D2, D5, D6): `npm run guess-test -- --set strong --story form-guess-runs --over-cap`, only when C1 passes. No tracked file.
3. C3 (D2, D5, D6): `npm run guess-test -- --set possible --story form-guess-runs --over-cap`, only when C1 passes. No tracked file.
4. C4 (D3, D4, D7): `docs/backlog/ideas/unassigned-audit/guess-results.md` (new) and `docs/backlog/ideas/unassigned-audit/00-summary.md` (lines 1 to the end of `## A shortlist`).

## Open files

none

## Facts

- The replies and reports are in this worktree's `tmp/state/guess-test/` (gitignored): `replies.jsonl`, `shortlist.md`, `strong.md`, `possible.md`. A rerun of the same command pays only for replies it lacks. Never delete them, and never pass `--fresh`.
- Dry-run estimates of 2026-12-24: `shortlist` $83.13 (36 ideas, 10 not asked, 26 taught forms; 183 reader calls, 6 judge calls), `strong` $146.96 (322 asked, 35 not; 150 and 22 calls), `possible` $164.71 (383 asked, 50 not; 168 and 26 calls). Readers `claude-sonnet-5-5`, judge `claude-opus-5-5`.
- The 7-day window read 30% before C1; the runner's ceiling is 75%. Read it with `npm run usage-window` before each set.
- The story is docs-only: no start baseline, and its check is `verify -- --since origin/main`.

## Decisions settled

- **An estimate over twice the story's (Local).** `shortlist` is $83 against the story's $35, so the story asks for the cause before the run. There are two, and neither is a fault in the batches. Taught forms can't share a call, since each one's summaries stop before its own section (`fresh-reader.md#guess-test`, **Cost**), so 26 of them take 156 of the 180 calls that carry summaries. And the estimator counts about 226,000 tokens for the whole path's summaries, where the story counted 140,000; that alone explains `strong` and `possible`, which are 1.7 and 1.6 times the story's figures. The **Paid runs** line covers the sets and an estimate over the cap, so the runs go ahead.
