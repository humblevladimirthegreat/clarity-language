# cloud-optimize-after-landing: handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 preflight.

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (a cloud session runs its retro or the gate's skip and no optimize; the watcher lands at `finishing` once its retro is recorded; tests prove both): C2. The watcher's half already holds (`landable` in `run-story-watch.ts`, test *lands at finishing with the retro recorded* in `run-story-land.test.ts`); C2 settles the cloud's half.
- D2 (after a landing has pushed `main` the watcher runs `npm run optimize -- <id>`, its output in `tmp/logs/queue/optimize-<id>.log`, recorded under `spent`): C3.
- D3 (a skipped retro gets no optimize; a failing launcher is logged and changes nothing else): C3.
- D4 (`optimize --in-place` takes `tmp/state/optimize.lock` in the main checkout; a test proves a second applier waits): C1.
- D5 (`cloud-runs.md` *In the session*, *The watcher and the landing*; `queues.md#retro-and-optimize`; `optimizations.md#launcher`): C4.

- C1 (D4): landable.
- C2 (D1): not landable (the cloud skips its optimize while no watcher applies its tips yet).
- C3 (D2, D3): landable.
- C4 (D5): landable.

Forecast: C1 ~22k, C2 ~14k, C3 ~26k, C4 ~8k by `outline --cluster`, about 70k in all: one phase, as `size` 1 says; no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. C1 (D4): `scripts/optimize.ts` (header 1-10, `Deps` 33-57, `optimize` 255-265, `--in-place` help 274-279, `main` 342-371), `scripts/optimize.test.ts`.
2. C2 (D1): `scripts/lib/run-queue-modes.ts` (`RunMode` 59-94, `LocalMode` 97-132, `CloudMode` 140-), `scripts/lib/run-queue-phases.ts` (`cloudFinish` 613-623, `optimize` 1152-1195), `scripts/run-queue-cloud.test.ts` (27-62), `scripts/run-story.ts` help line 76.
3. C3 (D2, D3): new `scripts/lib/run-story-optimize.ts` and its test, `scripts/lib/run-story-watch.ts` (header 1-15, `watchStory` doc 143-157, `watchBranch` 257-258), `scripts/lib/run-story-land.ts` (`WatchDeps` 36-75), `scripts/run-story.ts` (`watchDeps` 267-314), `scripts/lib/git-scenes/run-story-land.ts` (the fake `WatchDeps`).
4. C4 (D5): `docs/meta/procedures/cloud-runs.md` (53-77), `docs/meta/procedures/queues.md` (251-257), `docs/meta/procedures/optimizations.md` (231-251).

## Open files

none.

## Facts

- The runner's optimize is `optimize()` in `run-queue-phases.ts`, called from `mergePrep`, which `cloudFinish` calls in the cloud; the landing's `merge` skips the end steps because the cloud's journal is past them (`beginEnd(tr, id, "rebase")`).
- The log path is `optimizeLogPath(id, root)` of `scripts/lib/runner-lock.ts`; the runner runs the launcher with `tr.deps.runLogged(cwd, log, "npm", ["run", "-s", "optimize", "--", …])` and records it with `tr.begin(id, cwd, "optimize")` then `tr.spend(id)`; `spend(id, false)` hands the entry back unwritten.
- `spend-recorded` from `watcher` is taken for a story out of the cloud (`OWNED_BY_SESSION` refuses only while a cloud part or a claim holds it).

## Decisions settled

- The cloud's skip of the optimize is a `RunMode` field (`optimizes`: `LocalMode` true, `CloudMode` false), read in `optimize()`, since `RunMode` is where the two modes' steps differ. Autonomous, *Code shape*.
- The optimize after a landing runs in the watcher only, once `landStory` exits 0; a `--land` by hand runs none, as the story names the watcher. Autonomous, *Following the story* (medium).
- The watcher's optimize runs only after a retro recorded with exit 0, as the runner's `retroSucceeded`; a skipped or failed retro gets none. Like the watcher's landing, it ignores the local `skipRetro`. Autonomous, *Following the story*.
