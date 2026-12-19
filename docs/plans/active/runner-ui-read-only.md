**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (one `node` process, `npm run runner-ui` the same command): C2.
- D2 (every child on `process.execPath --import tsx`, no `node_modules/.bin/tsx` in what the server imports): C1 (the libs), C2 (`runStory`, `runDoctor` in `scripts/runner-ui.ts`).
- D3 (`--read-only` answers 405 to every method but GET and HEAD, handler never reached, test over each control route): C2.
- D4 (`/api/status` starts no watcher, carries `readOnly`, version mismatch exits 1): C2.
- D5 (signals end the server and its children, both modes, real-process test): C2.
- D6 (a read-only server whose starter exits ends itself, real-process test): C2.
- D7 (idle exit and longest run, tests with short values and a stub clock): C2.
- D8 (the hook lets the read-only start alone through, tests): C3 (leaf).
- D9 (one read-only server per checkout, instance file): C2.
- D10 (the page's read-only banner and disabled write controls): C4 (leaf).
- D11 (`queues.md#the-runner-ui`, the header comment and `cli` help): C2 (header, `cli`), C5 (`queues.md`).
- D12 (the RSS measurement, plain and npm, in the handoff then `queues.md`): C2 measures it at its end, C5 writes it.

- C1 (D2, its libs): landable.
- C2 (D1, D3, D4, D5, D6, D7, D9, D2's and D11's parts in `scripts/runner-ui.ts`): landable.
- C3 (D8): landable once C2 is on the branch (it lets through a mode only C2 makes).
- C4 (D10): landable once C2 is on the branch (it reads C2's `readOnly` field).
- C5 (D11's `queues.md` part, D12): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D2's libs), owner. Files: new `scripts/lib/tsx-child.ts` (the command and args of a child script under `process.execPath --import tsx`), `scripts/lib/runner-launch.ts` (`launchRunner`, line 69), `scripts/lib/runner-launch.test.ts` (lines 97, 207: the real-spawn test leans on there being no `node_modules/.bin/tsx` under its temp root), `scripts/lib/run-story-launch.ts` (`startWatcher`, line 169), `scripts/lib/run-story-launch-flow.test.ts` (line 235), `scripts/lib/verify-snapshot.ts` (`DEFAULT_BUILD`, `DEFAULT_SAVE`, lines 47-48). Size ~12k.
2. **C2** (D1, D2's rest, D3, D4, D5, D6, D7, D9, D11's header and `cli`), owner. Files: `scripts/runner-ui.ts` (all of it: `runStory` 151, `runDoctor` 162, `status` 537, `read` 571, `handle` 679, `createRunnerUi` 723, `requestWatch` 800, `cli` 837, `main` 889, header 1-54), `scripts/lib/runner-api.ts` (`statusBodySchema`, 192-240: a `readOnly` field), `package.json` (line 96, the `runner-ui` script), new `scripts/lib/runner-ui-lifetime.ts` and `scripts/lib/runner-ui-lifetime.test.ts` (signals, the child registry, the starter watch, idle, longest run, the instance file), new `scripts/runner-ui-read-only.test.ts` (in process: the 405s, the watcher, `readOnly`, the version mismatch), new `scripts/runner-ui-process.test.ts` (`// test-process: own`; real process: signals with the doctor child, the starter's exit), `scripts/lib/test-processes.tsv` (the new files' rows); the GET routes' side effects are audited in `scripts/lib/backlog-store-for.ts` and the readers `read` calls, opened only where a GET writes. `scripts/runner-ui.test.ts` is 1457 lines, by the 1500-line ceiling: new tests go in new files. Size ~100k by `outline --cluster` with the new files guessed; split at the lifetime module if it runs over.
3. **C3** (D8), a leaf, started with C4 once C2 is committed. Files: `scripts/hooks/deny-run-queue.mjs` (`startsUi` 281, `UI_REASON` 337, `denial` 351), `scripts/hooks/deny-run-queue.test.ts`. Size ~29k.
4. **C4** (D10), a leaf, started with C3. Files: `scripts/runner-ui/status-panel.ts`, `scripts/runner-ui/server.ts` (`post` 199), `scripts/runner-ui/page.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/cards.ts`, `scripts/runner-ui/story-menu.ts`, `scripts/runner-ui/agent-selects.ts`, `scripts/runner-ui/backlog-panel.ts`, `scripts/runner-ui/parks.ts`, `scripts/runner-ui/index.html`, `scripts/runner-ui/style.css`, a new DOM test `scripts/runner-ui-read-only-page.test.ts` on `scripts/lib/runner-ui-test-dom.ts`. Size ~50k with slices.
5. **C5** (D11's `queues.md`, D12), owner. Files: `docs/meta/procedures/queues.md` (`### The runner UI`, lines 76-128). Size ~10k.

## Open files

None.

## Facts

- Forecast: one phase. My context holds C1, C2 and C5 (~125k with the map), C3 and C4 run as leaves, against a `contextThreshold` of 300k; it may run to two. The story's `size` is 2, within the trigger, so no resize. No fixed phase applies (no engine, no grammar row).
- The server's import graph (175 files) names `node_modules/.bin/tsx` in `scripts/runner-ui.ts`, `scripts/lib/runner-launch.ts`, `scripts/lib/run-story-launch.ts` and `scripts/lib/verify-snapshot.ts`, which comes in through `scripts/lib/run-queue-procs.ts` for `seedWorktree` and runs its two commands under `sh -c`. `scripts/lib/changed-scope.ts` and `scripts/lib/sweep-base.ts` name it too but are outside the graph.
- The server serves `REPO_ROOT` (`main`, `scripts/runner-ui.ts`); its tmp paths come from `tmpPath` (`src/tmp-paths.ts`), fixed to this checkout's `tmp/`.
- `freshProcessRestart` respawns with `process.execPath` and `process.execArgv`, so it keeps the loader.
- The hook's `scriptWordIndex` already skips a `tsx` or `--import tsx` loader before the script word.
- Tests: a script's own tests spawn it once for its wiring, a test file that starts processes records them in `scripts/lib/test-processes.tsv` (`npm run test-processes -- --write FILE`), a file that starts many short ones says `// test-process: own`, and a test file whose child runs git says `// test-git: real: <why>` (`docs/meta/testing.md`).

## Decisions settled

- **The runner and the cloud watcher stay detached** (autonomous, following the story's design, high). The cleanup's children are the ones `scripts/runner-ui.ts` starts and waits on: the doctor and the `run-story` calls of `cloud`, `cancel` and `release`, which the story's Problem lists. `launchRunner` and `startWatcher` start processes meant to outlive the UI (the header of `scripts/lib/runner-launch.ts`, `cloud-runs.md`), and the read-only mode starts neither; they still move to `process.execPath --import tsx` for D2.
- **D2 reaches `scripts/lib/verify-snapshot.ts`** (autonomous, code shape, high). The server imports it, so D2's rule covers it: its `DEFAULT_BUILD` and `DEFAULT_SAVE` become `node --import tsx …`, the same command without the launcher; the environment overrides stay.
