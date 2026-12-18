# Handoff: runner-ui-done-panel

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (change stats recorded at merge, a resumed end past the merge commit, none on `backlog done`, old records parse, git failure notes): C1, open.
- D2 (test-slot runs logged and marked, `test_wait_ms`, `heavy_wait_ms` leaves test runs out, `mergeWaitMs`): the test-slot part in C2, `mergeWaitMs` in C1; open.
- D3 (`peak_context`, each `agents` entry's peak, `context_warned`, left out when the transcript cannot be read): C2, open.
- D4 (Done panel lists the 20 most recently done, newest first, by the last `done` event, none without one): C3, open.
- D5 (each row's cells in order, `—` for a missing figure): C3, open.
- D6 (a row expands into per-step lines and collapses, stays open across a poll, **Open** loads the Story pane): C3, open.
- D7 (the Done route runs no git or other process; a test serves it with no git): C3, open.
- D8 (`queues.md#the-runner-ui`, the merge step in `queues.md`, `planning.md#the-unit-cap`, each in its code's commit): the merge step in C1, the unit cap in C2, the runner UI in C3; open.
- D9 (`npm run typecheck` and `npm run verify -- --changed` pass): every cluster; open.

- C1 (D1, D2, D8): landable.
- C2 (D2, D3, D8): landable (a leaf, in its own worktree).
- C3 (D4, D5, D6, D7, D8): landable once C1 and C2 are on the branch.

Forecast: C1 ~68k and C3 ~61k in the owner's context on top of ~80k of mapping, C2 ~56k in a leaf: one phase, two at most; the story's `size` 2 stands.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1** (D1, D2, D8, D9), the owner's: the done record's `changes` and `mergeWaitMs`.
   - `scripts/lib/backlog-schemas.ts` (a `mergeChangesSchema` beside `stepCostSchema`, :77-101)
   - `scripts/lib/run-queue-life.ts:91-126` (finishing keeps `mergeWaitMs`, done keeps `changes` and `mergeWaitMs`), `:289-310` (`toDone` takes the changes; `markDone` records none), a new `addMergeWait`
   - `scripts/lib/backlog-commands.ts:110-116`, `:440-460` (`done` gains optional `changes`; a new `merge-waited` command)
   - `scripts/lib/backlog-store.ts:116-130`, `scripts/lib/backlog-store-version.json` (version 12, a step that changes nothing)
   - `scripts/lib/git-line-stats.ts` (a `mergeChanges(root, merge)` of `<merge>^1..<merge>` and the commits of `<merge>^1..<merge>^2`)
   - `scripts/lib/runner-lock.ts:218-283` (`withMergeLock` gives `fn` how long it waited)
   - `scripts/lib/run-queue-phases.ts:377-427` (`merge`), `:513-571` (`mergeCommit`)
   - tests: `scripts/lib/run-queue-life.test.ts`, `scripts/lib/runner-lock.test.ts`, `scripts/lib/backlog-commands.test.ts`, `scripts/lib/backlog-store-contract.ts`, `scripts/lib/git-scenes/run-queue-merge.ts` with its test file, `scripts/lib/git-scenes/git-line-stats.ts`
   - `docs/meta/procedures/queues.md:223-248` (the merge step names `changes` and `mergeWaitMs`)
2. **C2** (D2, D3, D8, D9), a leaf: test-slot runs in the run log, and the run line's `test_wait_ms`, `peak_context`, `context_warned` and agent peaks.
   - `scripts/lib/heavy-lock.mjs:468-482`, `:597-688`, `:861-883`, with `scripts/lib/heavy-lock.test.ts` and `scripts/lib/git-scenes/heavy-lock.ts`
   - `scripts/lib/token-report-story.ts:63`, `:352-360` and `scripts/lib/machine-load.ts:370` (the heavy-run readers leave test runs out)
   - `scripts/lib/run-line-join.ts` (`testWaitMs`), `scripts/lib/run-line.ts` (`endFields`), `scripts/lib/full-runs-line.ts:46-149` (the schema), `scripts/lib/session-agents.ts` (peaks), `scripts/hooks/count-calls.mjs` and `scripts/hooks/context-threshold.mjs` (the measure and the marker), `scripts/launch-driver.ts:84-130`, `scripts/conduct.ts` (its header and `--help` text), with their tests
   - `docs/meta/procedures/planning.md:126-137` (`#the-unit-cap` says test-slot waits are logged)
3. **C3** (D4, D5, D6, D7, D8, D9), the owner's: the Done panel.
   - `scripts/lib/runner-done.ts` (new: the rows, read from the store, the run lines and the story files)
   - `scripts/lib/runner-api.ts:255-293` (the `GET /api/done` body schema), `scripts/runner-ui.ts:482-538` (the route)
   - `scripts/runner-ui/done-panel.ts` (new), `scripts/runner-ui/page.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/style.css`, `scripts/runner-ui/story-viewer.ts`, `scripts/runner-ui/stage-view.ts:40-56` (`spend`)
   - tests: a new `scripts/runner-ui-done.test.ts`
   - `docs/meta/procedures/queues.md:53-80` (`#the-runner-ui`)

## Open files

none.

## Facts

- All three ways a story's run branch merges into `main` and sets it done (the runner, a cloud run's landing and a session build's `run-story --land`) go through `merge` in `scripts/lib/run-queue-phases.ts`; `backlog done` sends `marked-done`, which records no `changes`.
- A record's schema change raises the store version (`docs/meta/procedures/backlog.md`, *Versions*): 11 now, 12 with this story.
- The heavy-run log is the main checkout's `tmp/state/heavy-runs.jsonl`; its readers are `readHeavyRuns` in `scripts/lib/token-report-story.ts` (run lines, token report, run stats, retro) and in `scripts/lib/machine-load.ts` (machine load, runner status).

## Decisions settled

- **Which test runs are logged** (autonomous, code shape): a run of named test files is logged only when it waited for its slot (not taken on its first round), marked `"kind": "test"`; a heavy run's line keeps no `kind`. Logging every test run would fill the log with lines that add nothing to a wait.
- **`mergeWaitMs` over several rounds** (autonomous, code shape): each pass of `merge` that waited for the lock adds its wait to the finishing record with a `merge-waited` command once it holds the lock, and `toDone` carries the sum to the done record (0 when no pass waited); a stopped pass's wait is then not lost.
- **Store version 12** (autonomous, following the rule): the done record's `changes` and `mergeWaitMs` and the finishing record's `mergeWaitMs` are optional, so the step from 11 changes nothing; the raise keeps older code from refusing a record that holds them.
