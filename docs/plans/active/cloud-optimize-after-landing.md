# cloud-optimize-after-landing: handoff

**Status:** IN PROGRESS, 2026-12-21, phase 1 done but for the landing: parked, blocked on the full verify, which the memory guard stopped.

**Landable cut:** C4: D1, D2, D3, D4 and D5 hold through it.

## Work map

- D1 (a cloud session runs its retro or the gate's skip and no optimize; the watcher lands at `finishing` once its retro is recorded; tests prove both): C2, holds.
- D2 (after a landing has pushed `main` the watcher runs `npm run optimize -- <id>`, its output in `tmp/logs/queue/optimize-<id>.log`, recorded under `spent`): C3, holds.
- D3 (a skipped retro gets no optimize; a failing launcher is logged and changes nothing else): C3, holds.
- D4 (`optimize --in-place` takes `tmp/state/optimize.lock` in the main checkout; a test proves a second applier waits): C1, holds.
- D5 (`cloud-runs.md` *In the session*, *The watcher and the landing*; `queues.md#retro-and-optimize`; `optimizations.md#launcher`): C1 (`optimizations.md`) and C4, holds.

- C1 (D4, D5's `optimizations.md#launcher`): landable.
- C2 (D1): not landable (the cloud skips its optimize while no watcher applies its tips yet).
- C3 (D2, D3): landable.
- C4 (D5): landable.

## Done items that hold

- D1: phase 1, `scripts/run-queue-cloud.test.ts` (*runs a todo story to finishing … with the retro, no optimize and no merge*) and `scripts/lib/run-story-land.test.ts` (*lands at finishing with the retro recorded, then runs the plain optimize launcher*: no landing at the tip with the retro unrecorded).
- D2: phase 1, `scripts/lib/run-story-land.test.ts` (the same test: the launcher's command line, its log, after the landing's lines, and the `spent` entry).
- D3: phase 1, `scripts/lib/run-story-land.test.ts` (*… a skipped retro recorded … and no optimize runs*) and `scripts/lib/run-story-optimize.test.ts` (no optimize after a retro that did not exit 0; a launcher that fails or does not start only logged).
- D4: phase 1, `scripts/optimize.test.ts` (*in place takes the main checkout's lock too: a second applier waits until the first is done*).
- D5: phase 1, the C1 and C4 commits.

## Closed files

- `scripts/optimize.ts`
- `scripts/optimize.test.ts`
- `scripts/lib/run-queue-modes.ts`
- `scripts/lib/run-queue-phases.ts`
- `scripts/run-queue-cloud.test.ts`
- `scripts/lib/git-answers/run-queue-cloud.json`
- `scripts/lib/run-story-optimize.ts`
- `scripts/lib/run-story-optimize.test.ts`
- `scripts/lib/run-story-watch.ts`
- `scripts/lib/run-story-land.ts`
- `scripts/lib/run-story-land.test.ts`
- `scripts/lib/run-story-watch-fakes.ts`
- `scripts/lib/git-scenes/run-story-land.ts`
- `scripts/lib/git-answers/run-story-land.json`
- `scripts/lib/run-story-cloud.ts`
- `scripts/lib/story-stage.ts`
- `scripts/run-story.ts`
- `scripts/runner-ui.test.ts`
- `docs/meta/procedures/cloud-runs.md`
- `docs/meta/procedures/queues.md`
- `docs/meta/procedures/optimizations.md`

## Clusters left

none. Only the landing is left: the full `verify`, then the last commit `git rm`s this handoff (the story has no run-state folder), and the report is `DONE`.

## Open files

none.

## Facts

- The full `verify` of phase 1 did not run: the memory guard stopped it (a full verify holds about 12 GB), because some 40 processes of `npm run run-story -- --watch cloud-push-probe`, which the runner UI keeps starting while that story's launch is held, held about 11 GB. That leak is a follow-up item (2026-12-21, urgent). Every cluster's `verify --changed` passed, C3 and C4's under `HEAVY_MIN_FREE_MB=6000`, and `npm run -s typecheck` passed.
- `RunMode.optimizes`: `LocalMode` true, `CloudMode` false; `optimize()` in `run-queue-phases.ts` logs `run-queue: <id> runs no optimize in the cloud; its watcher runs it once the landing has pushed main` and returns.
- `optimizeLanded(root, id, deps: { log; optimize: LandedOptimizeDeps })` and `noOptimize(spent)` in `scripts/lib/run-story-optimize.ts`; `LandedOptimizeDeps` is `{ runLogged(cwd, log, command, args), measure(id, cwd): () => NewStepCost | null }`, a required `WatchDeps.optimize`. The watcher calls it after `landStory` exits 0 with `deps.push` not false.
- `optimize.ts`'s `Deps.main` is the main checkout whose lock every launcher takes; `main()` sets it from `mainCheckout()`, in place too.
- `nextEndStep(refill, spent, skipRetro, optimizes = true)`; `seenOf` in `run-story-cloud.ts` passes `false`, so a cloud story's seen step reads `merge` once its retro is recorded.
- Approach check: none called for (no recipe repeated across cases).

## Decisions settled

- The cloud's skip of the optimize is a `RunMode` field (`optimizes`), read in `optimize()`, since `RunMode` is where the two modes' steps differ. Autonomous, *Code shape*.
- The optimize after a landing runs in the watcher only, once `landStory` exits 0 having pushed `main`; a `--land` by hand runs none, as the story names the watcher, and `cloud-runs.md` says to run `npm run optimize -- <id>` after one. Autonomous, *Following the story* (medium).
- The watcher's optimize runs only after a retro recorded with exit 0, as the runner's `retroSucceeded`; a skipped or failed retro gets none. Like the watcher's landing, it ignores the local `skipRetro`. A launcher that fails still has its step recorded in `spent`, as the runner's. Autonomous, *Following the story*.
- A cloud story's seen step no longer names the optimize (`nextEndStep`'s `optimizes`), since its session runs none. Autonomous, *Code shape*.

## Decisions for the user

none: the park is the blocked full verify (see **Facts**), not a decision.
