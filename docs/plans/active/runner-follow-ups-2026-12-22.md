# runner-follow-ups-2026-12-22: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`wc -l scripts/run-queue.ts` under 1500): C1, open.
- D2 (*Standing keys* of `queues.md` under 1500 tokens): C1, open.
- D3 (Part 1's runner tests): C1, open.
- D4 (Part 2's tests, `run-queue-cloud.test.ts` and `run-queue-park.test.ts`): C1, open.
- D5 (Part 3, `run-queue.test.ts` with the world's header): C2, open.
- D6 (Part 4, `run-queue-merge.test.ts`): C1, open.
- D7 (Part 5's tests, `backlog-decide.test.ts` and `backlog.test.ts`): C3, open.
- D8 (Part 5, `test-doc-reads --write scripts/lib/backlog-decide.test.ts`): C3, open; the owner writes the record at the phase's end.
- D9 (Part 6, the `#sum` sentence in `design-search.md`): C4, open.
- D10 (Part 6, S4's `worker` in `optimization.md`): C4, open.
- D11 (Part 6, the `main checkout` sentence in `conducting.md#open-decisions`): C4, open.
- D12 (`npm run verify -- --since main`): the phase's end, open.
- D13 (`npm run verify -- --changed`): the phase's end, open.

- C1 (D1, D2, D3, D4, D6): landable; Parts 1, 2 and 4 share `run-queue-phases.ts`, `run-queue-park.ts`, `run-queue-planning.ts` and `queues.md`, committed one part at a time, each commit green.
- C2 (D5): landable.
- C3 (D7, D8): landable.
- C4 (D9, D10, D11): landable once C3's commits are in (its approach-check text says `decide` prints the `cut` command).

Forecast: one phase. C1 is about 92k by `outline --cluster` and C2 about 2k, both the owner's; C3 (about 20k) and C4 (about 17k) go to `worker` leaves; no fixed phase applies (no grammar rows, one area). The story's `size` of 2 is not far from it by the trigger, so no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

The leaves C3 and C4 start together, before C1.

1. **C3** (D7, D8), a `worker` leaf: `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-decide.test.ts`, `scripts/backlog.ts` (about line 688), reading `scripts/lib/backlog-decisions.ts` (`fileDecisions`).
1. **C4** (D9, D10, D11), a `worker` leaf: `docs/meta/procedures/conducting.md` (`#open-decisions` lines 121-157, `#settling-a-decision` tag line 221, `#approach-check` lines 408-431), `docs/meta/design-search.md` (`## Moves`, lines 160-192), `docs/backlog/epics/optimization.md` (`### The scouts`, about line 70).
2. **C1** (D1, D2, D3, D4, D6), the owner's: Part 1, then Part 2, then Part 4.
   - Part 1: `scripts/run-queue.ts` (methods at lines 1099-1260), `scripts/lib/run-queue-taken-up.ts`, the callers `scripts/lib/run-queue-phases.ts` (46 calls), `scripts/lib/run-queue-planning.ts` (10), `scripts/lib/run-queue-stop-now.ts` (11), `scripts/lib/run-queue-park.ts` (4), `scripts/lib/run-queue-split.ts` (2), `scripts/lib/run-queue-taken-up.ts` (2), `scripts/run-story.ts` (1), `scripts/run-queue.test.ts` (4), `scripts/run-queue-park.test.ts` (1, `new QueueRun(…).park(…)`), `scripts/lib/run-queue-run-state.test.ts` (4, `run.stop(…)`); the lint `scripts/lint-unused-results.ts` (lines 86-145, 190-210) and `scripts/lint-unused-results.test.ts`; `docs/meta/code-layout.md` line 26 (`return tr.stop(...)`); `docs/meta/procedures/queues.md` *Standing keys* (lines 171-183, about 2100 tokens), peeled with `npm run peel-headings`.
   - Part 2: `scripts/lib/run-queue-modes.ts` (lines 80-150, 230-290), `scripts/lib/run-queue-park.ts` `carryDecision` (line 53), `scripts/lib/run-queue-planning.ts` line 172 (also reads `rebasesOnResume`), `scripts/run-queue-cloud.test.ts`, `docs/meta/procedures/cloud-runs.md` `#in-the-session` (lines 55-63).
   - Part 4: `scripts/lib/run-queue-phases.ts` `verifyAfterRebase` (line 928, called at 875), `scripts/lib/run-queue-merge.test.ts`, `docs/meta/procedures/queues.md` `#the-merge` (lines 281-293, about 1475 tokens, so the new sentence keeps the section under 1500).
3. **C2** (D5), the owner's: `scripts/lib/run-queue-world.ts` line 1, the header.
4. **The phase's end** (D12, D13): merge the leaves, `test-doc-reads --write` on the changed tests, the full `verify`, the handoff.

## Open files

none.

## Facts

- `scripts/lint-unused-results.ts` matches its run-queue rule by declaration: `QueueRun` methods `stop`, `halt`, `giveUpSlot` of `scripts/run-queue.ts` and the function `blocked` of `scripts/lib/run-queue-park.ts`. `halt` is already a function of `scripts/lib/run-queue-taken-up.ts` (moved by `hygiene-split-run-queue` C1), so the rule no longer sees it.
- A rest after a park reads the user's answers from the story file: `scripts/conduct.ts` (the rest prompt, about line 357) says "A decision the user settled is recorded in the story file under its **User decision** line", and `decide` commits that line on `main` (`decideParked`, `scripts/lib/backlog-decide.ts:118`). A cloud story's answers reach its record through `run-story -- <id> --cloud --again`, which writes the store's record onto the branch; the story file's answers do not, so Part 2's step 2 is built.
- The cloud landing merges through the runner's `merge` (`scripts/run-story.ts:291`, `merge` of `run-queue-phases.ts`), so `verifyAfterRebase`'s drill step covers it; `scripts/lib/run-story-land.ts` runs no verify of its own (no `npm(` call), and Part 4's step 3 adds nothing there.
- Approach check: no signal at preflight (the parts are different work, not one recipe).

## Decisions settled

- **The lint and the moved stops** (autonomous, Code shape, high): move all nine methods, and teach `lint-unused-results.ts`'s run-queue rule the top-level functions `stop`, `halt` and `giveUpSlot` of `scripts/lib/run-queue-taken-up.ts`, so the rule keeps every check it had and gets `halt`'s back. Keeping `stop` and `giveUpSlot` as methods would leave `halt` unchecked and the *Order taken up* group split.
- **Leaves** (autonomous, Code shape): C3 and C4 share no file with C1 or C2, so they go to `worker` leaves; C1 stays with the owner, since its tool rewrites (`move-decl`, the call-site script, `peel-headings`) are fenced by commits only the owner makes.
