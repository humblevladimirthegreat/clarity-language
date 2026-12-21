# Handoff: runner-follow-ups-2026-12-20

**Status:** IN PROGRESS (2026-12-21, phase 1 preflight)

**Landable cut:** none (no cluster's commits are on the branch yet)

## Work map

- D1 (Part 1, `npm test -- scripts/run-queue.test.ts`): C1, open.
- D2 (Part 1, `npm test -- scripts/run-queue-driver.test.ts`): C1, open.
- D3 (Part 1, `npm test -- scripts/lib/run-queue-merge.test.ts`): C2, open.
- D4 (Part 2, `npm test -- scripts/conduct.test.ts`): C3, open.
- D5 (Part 3, `npm test -- scripts/runner-ui.test.ts scripts/runner-ui-read-only-page.test.ts`): C4, open.
- D6 (Part 4, `npm test -- scripts/lib/backlog-store-clone.test.ts scripts/lib/backlog-snapshot.test.ts`): C5, open.
- D7 (Part 4, `npm run record-git -- backlog-store-clone backlog-snapshot --check`): C5, open.
- D8 (Part 5, `npm run lint:meta-docs`): C6, open.
- D9 (Part 6, `npm test -- scripts/backlog.test.ts scripts/lib/backlog-decide.test.ts`): C6, open.
- D10 (`npm run verify -- --changed`): every cluster, open; the phase's full `verify` checks it.

- C1 (D1, D2): landable.
- C2 (D3): landable.
- C3 (D4): landable.
- C4 (D5): landable.
- C5 (D6, D7): landable.
- C6 (D8, D9): landable.

Forecast: 1 phase (the story's `size`). Sizes by `outline --cluster`: C1 ~43k, C2 ~16k, C3 ~26k, C4 ~24k, C5 ~20k, C6 ~14k; no fixed phase applies (no grammar rows, one engine). The six clusters share no file, so all six run as leaves at once (leaf cap 8), and the owner's context holds only their reports.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (Part 1, steps 1 to 3: the `takenUp` after an abort, the driver wait under a watched step, *Waiting in a slot*): `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue-driver.test.ts`, `docs/meta/procedures/queues.md`. Settles D1, D2.
2. **C2** (Part 1, step 4: the merge-lock test): `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/git-scenes/run-queue-merge.ts`, `scripts/lib/git-answers/run-queue-merge.json` and `scripts/lib/runner-lock.ts` when the cause is there. A cause in `scripts/lib/run-queue-phases.ts` (C1's file) is reported as an edit and applied by the owner after C1's merge. Settles D3.
3. **C3** (Part 2): `scripts/conduct.ts`, `scripts/conduct.test.ts`. Settles D4.
4. **C4** (Part 3): `scripts/runner-ui/stop-controls.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/page.ts`, `scripts/backlog.ts` (a comment only), `scripts/lib/runner-ui-test-dom.ts`, `scripts/runner-ui-read-only-page.test.ts`, `scripts/runner-ui.test.ts`. Settles D5.
5. **C5** (Part 4): `scripts/lib/backlog-snapshot.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-store-clone.test.ts`, `scripts/lib/git-scenes/backlog-store-clone.ts`, `scripts/lib/git-answers/backlog-store-clone.json`. Settles D6, D7.
6. **C6** (Parts 5 and 6): `docs/backlog/epics/agent-ideas.md`, `scripts/lib/backlog-decide.test.ts`, `docs/backlog/follow-ups.md` (the Part 6 item, added after the refill, comes out). Settles D8, D9, and D10 once every cluster is in (the phase's full `verify`).

## Open files

None.

## Facts

- Part 6, step 2 edits no story: all four stories it names (`decisions-agent-context`, `decisions-fork-point-and-merge`, `rulings-knowing-channels`, `rulings-placement-and-cites`) are `done` and sit in `docs/backlog/done/` (`backlog show`, 2026-12-21), outside the step's condition.
- The Part 6 item still sits in `docs/backlog/follow-ups.md` (the 2026-12-20 *user* item on `decide`); the other items of Parts 1 to 5 left that file at the refill.
- Approach check: not called for; the six parts are different fixes, not cases of one recipe.

## Decisions settled

None yet. The story leaves no decision open: each part names its way chosen.
