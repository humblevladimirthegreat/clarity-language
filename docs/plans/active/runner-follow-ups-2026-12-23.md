# Runner follow-ups, 2026-12-23: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1.
**Landable cut:** none (no cluster is committed yet)

## Work map

Done items, in the order of the story's bullets:

- D1 (Part 1: the merge, dirty-file and prompt tests): C1, open.
- D2 (Part 1: the runner tests on the recorded answers): C1, open.
- D3 (Part 2: the unit-worktree test): C2, open.
- D4 (Part 3: the two hook tests): C3, open.
- D5 (Part 4: the runner UI tests): C4, open.
- D6 (Part 4: typecheck): C4, open.
- D7 (Part 5: the verify, phase-gate and run-queue tests): C5, open.
- D8 (`npm run verify -- --changed`): each cluster's check, open.

Clusters, in the order they are built. C5 comes right after C1, since both edit `scripts/lib/run-queue-phases.ts` and `docs/meta/procedures/queues.md`:

- C1 (D1, D2), Part 1, ~60k: landable.
- C5 (D7), Part 5, ~45k: landable.
- C2 (D3), Part 2, ~38k: landable.
- C3 (D4), Part 3, ~36k: landable.
- C4 (D5, D6), Part 4, ~6k: landable.

Forecast: ~185k in one owner's context of 300k, no fixed phase applies, so one phase; the story's `size` of 1 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2): `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/run-queue-dirty.test.ts`, `scripts/lib/git-scenes/run-queue-dirty.ts`, `scripts/lib/git-answers/`, `docs/meta/procedures/queues.md`, `docs/meta/grammar-tables.md`
2. C5 (D7): `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/phase-gate.ts`, `scripts/lib/phase-gate.test.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue.test.ts`, `.claude/agents/phase-owner.md`, `docs/meta/procedures/queues.md`
3. C2 (D3): `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`, `scripts/lib/git-scenes/unit-worktree.ts`, `scripts/lib/git-answers/unit-worktree.json`
4. C3 (D4): `scripts/hooks/deny-stdin-read.mjs`, `scripts/hooks/deny-stdin-read.test.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`
5. C4 (D5, D6, D8): `scripts/runner-ui/agent-selects.ts`, `scripts/runner-ui/agent-options-view.ts`, `scripts/runner-ui/backlog-panel.ts`, `scripts/runner-ui-agent-options.test.ts`

## Open files

None.

## Facts

- The journal's steps (`JOURNAL_STEPS`, `scripts/lib/backlog-schemas.ts`) run `rebase`, `verify`, `merge`; there is none for the drill compare, which today runs under `verify`.

## Decisions settled

All autonomous, each a detail the story's Part 1 leaves open:

- **A merge stopped at `verify` owes the compare too.** The story's words (*no journal entry past `rebase`*) would skip it on that resume, but the compare runs after the verify, so a merge stopped in its verify has not run it. `drillOwed` starts false only when `merge` was begun and the tip has not moved since.
- **The drill's fix begins `verify` in the journal before it starts.** Otherwise a merge stopped during or after that fix, with no verify owed before it, would go on with commits no verify has seen.
- **A verify fix that moves the tip owes the compare again, and a second drill fix since the last rebase stops the story.** No compare has passed on the new tip, and without the stop the two fixes could undo each other for ever.
