# Handoff: runner-tooling-follow-ups-2026-12-24

**Status:** IN PROGRESS (2026-12-24), phase 1, preflight done.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (Part 1, every item fixed or dropped): C1, C2; the host's sleep is under the story's `## Dropped`. Open.
- D2 (Part 1, a test for each fix): C1, C2. Open.
- D3 (Part 1's test files): C1, C2. Open.
- D4 (Part 2, every item fixed or dropped): C3, C4. Open.
- D5 (Part 2, a test for each fix): C3, C4. Open.
- D6 (Part 2's test files): C3, C4. Open.
- D7 (Part 3, every item fixed or dropped): C5. Open.
- D8 (Part 3's test files): C5. Open.
- D9 (`npm run verify -- --changed`): the last cluster. Open.

Clusters:

- C1 (D1, D2, D3): landable. The automatic reload with another slot busy.
- C2 (D1, D2, D3): landable. A resumed story's earlier reports reach its retro.
- C3 (D4, D5, D6): landable. The decision check reads **Source:** files, `--wait` says what it does not wait for, `compound-fill` sees closed words.
- C4 (D4, D5, D6): landable. A commit made through a script is seen by the hook and the token report.
- C5 (D7, D8, D9): landable. The refill step, the approach-check rule, the two ledger entries.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-reload.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/git-scenes/run-queue-parallel.ts`, `scripts/lib/run-queue-reload.test.ts`, `docs/meta/procedures/queues.md`.
2. C2 (D1, D2, D3): `scripts/lib/run-queue-park.ts`, `scripts/run-queue-park.test.ts`, `scripts/lib/git-scenes/run-queue-park.ts`, `scripts/run-queue.ts`.
3. C3 (D4, D5, D6): `scripts/lib/backlog-decision-check.ts`, `scripts/lib/backlog-decision-check.test.ts`, `scripts/backlog-data.test.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `src/compound-fill.ts`, `src/compound-fill.test.ts`, `scripts/compound-fill.ts`.
4. C4 (D4, D5, D6): `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`, `scripts/lib/token-report-clusters.ts`, `scripts/lib/token-report-clusters.test.ts`.
5. C5 (D7, D8, D9): `docs/backlog/epics/agent-ideas.md`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md`, `docs/backlog/agent-decisions.tsv`.

## Open files

None.

## Facts

- The reload is read in one place, `QueueRun.refreshLimits` (`codeChanged` makes `reload` true), and acted on in `checkStop` (`run-queue-taken-up.ts`), `fill`, `emptyEnd`, `mayStart` and `run-queue-cloud-fill.ts`.
- `conduct` takes a phase report only when its file is newer than the launch, so an older copy put back never passes for a new one.
- Forecast: 1 phase, as the story's `size` says. The clusters come to about 170k by `outline --cluster` and what is read already.

## Decisions settled

1. **When a reload that only `autoReload` asks for ends a slot.** Autonomous (medium). It ends a slot at a phase boundary only when no other story is in a slot, or when a free slot stands under `parallel`, so its next story waits for the reload. The second case keeps today's boundaries, since with three slots the free one would else wait until all but one story had merged.
2. **Which rule stands on a general fix at preflight.** Blocking (Process), recommendation high, so accepted and flagged: the choice before the work starts is the owner's, as `#decision-classes` says. Commit `611ef43bb` (2026-12-23) wrote that rule on the user's word, after `3915b870c` (2026-12-19) wrote *Preflight*'s.
