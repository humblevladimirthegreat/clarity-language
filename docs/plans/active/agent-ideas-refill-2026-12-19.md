# agent-ideas-refill-2026-12-19: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

The story is the `## Refill` section of `agent-ideas.md`, with `{story}` read as `agent-ideas-refill-2026-12-19`. It is docs-only: every file it writes is Markdown under `docs/backlog/` or `docs/plans/`, so no baseline runs and the phase's full check is `npm run verify -- --since main`.

## Work map

- D1 (`S.md` names every idea read, committed with the stories): C1, open.
- D2 (at most 12 stories, one kind each, grouped stories at `size` 2 or less, no two sharing a file under **Files:**): C1, open.
- D3 (each story `priority: null`, an allowed `audit`, Problems quoted, a recommendation per decision, a proof-command Definition of Done; no `auto` story on the always-review list): C1, open.
- D4 (every idea under *Written*, *Stale* or *Root cause* removed from `docs/backlog/ideas/agent-created/`, every one under *Left* kept): C2, open.
- D5 (`npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit): C1 and C2, open.

- C1 (D1, D2, D3, D5): not landable (the ideas its stories take are still in the folder until C2).
- C2 (D4, D5): landable.

Forecast: one phase. 23 idea files (about 18k tokens, read whole at preflight); the stale check goes to read-only `researcher` leaves, five groups of about five ideas; the stories, `S.md` and the clean-up are small Markdown writes. The story had no `size`, so it is resized to 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the stories.** `docs/plans/run-state/agent-ideas-refill-2026-12-19/R1.md` to `R5.md` (researcher reports), `docs/plans/run-state/agent-ideas-refill-2026-12-19/S.md`, the new stories under `docs/backlog/stories/` (`npm run backlog -- new`), any root-cause idea under `docs/backlog/ideas/root-cause/`, and probes in `tmp/scratch/`. Settles D1, D2, D3 and D5; commit `agent-ideas-refill-2026-12-19 S: write N stories from M ideas`.
2. **C2, the clean-up.** `git rm` of each idea file under *Written*, *Stale* or *Root cause* in `docs/backlog/ideas/agent-created/` (23 files there today), and any link to them outside `docs/backlog/` and `docs/plans/` that `npm run page-refs` finds. Settles D4 and D5; commit `agent-ideas-refill-2026-12-19 C: remove N ideas the stories took`.

## Open files

None.

## Facts

- The 23 idea files at the start: `act-words-with-no-body.md`, `baseline-variants-at-fork.md`, `design-search-spend-estimate.md`, `driver-owner-hands-own-clusters.md`, `engine-readings-awaiting-rulings.md`, `failures-inherited-from-main.md`, `helper-summaries-effect.md`, `hosted-h-relations-usual-place.md`, `knowing-rows-rulings.md`, `lookup-chain-detection.md`, `member-claims-beyond-own-term.md`, `page-rulings-2026-12-18.md`, `parent-lock-waits.md`, `recall-baseline-write-gate.md`, `self-answer-as-the-speaker.md`, `sentence-terms-for-denied-and-joined-clauses.md`, `signed-offset-on-other-words.md`, `solver-readings-to-rule.md`, `solver-rows-taught-readings.md`, `test-doc-reads-at-merge.md`, `unsaid-part-terms.md`, `worker-context-cap.md`, `zone-channel-hosted-words.md`.
- `helper-summaries-effect.md` is named by the open story `recall-baseline.md` (its *State at the refill* line), so step 1 of the refill drops it; it stays in the folder and `S.md` lists it under *Left*.
- `agent-ideas.md#turned-down` is empty.

## Decisions settled

- **The idea an open story names** (class: Autonomous): `helper-summaries-effect.md` is dropped by step 1 and kept in the folder under *Left*, not *Stale*, since its Problem is not shown fixed and only the open story's naming takes it out of this refill.

## Decisions for the user

None.
