# standing-epic-notes-fixes

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1, D2, D3: C1 (Part 1, `recall-baseline.md` key order), open
- D4, D5, D6: C2 (Part 2, the units epic's decisions), open
- D7, D8, D9, D10, D11: C3 (Part 3, Status notes to the ledger, hygiene effort column, refill clause), open
- D12: every cluster, checked at the phase's end, open

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `docs/backlog/stories/recall-baseline.md` (rewritten by `npm run backlog -- areas recall-baseline --set learner`); settles D1, D2, D3.
2. C2: `docs/backlog/epics/units.md` (line 3 Status, lines 38-49 `## Decided` and `## Open decisions`); settles D4, D5, D6.
3. C3: `docs/backlog/agent-decisions.tsv` (append six lines), `docs/backlog/epics/optimization.md` (line 3, step 3 of its refill), `docs/backlog/epics/follow-ups.md` (line 3, step 5 of its refill), `docs/backlog/epics/hygiene.md` (`## Kinds` table, refill step 4); settles D7, D8, D9, D10, D11, and D12 with the phase-end check.

## Open files

None.

## Facts

- The ledger's `commits` cell names each commit by its subject, never its hash (`backlog.md#agent-decisions`). The six landing merges: `engine-diff-reuse-plan-only: merged (landing finished by hand after the branch -d stop)` (2026-12-07), `brief-empty-wave-error: merge run/brief-empty-wave-error` (2026-12-07), `word-shape-leftovers: merge run/word-shape-leftovers` (2026-12-07), `reader-fixes: merge run/reader-fixes` (2026-12-08), `browser-checks: merge run/browser-checks` (2026-12-09), `trait-badges-followups: merge run/trait-badges-followups` (2026-12-09).

## Decisions settled

1. **The ledger's commits cell.** The story asks for each merge's hash; `backlog.md#agent-decisions` says the cell names a commit by its subject, since the runner rebases. Class: autonomous (the written rule decides it). The six lines carry the merge subjects.
