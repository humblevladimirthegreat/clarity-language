**Status:** IN PROGRESS, 2026-12-21, phase 1 (preflight).

**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (`cloudCap` standing key, `--cloud-cap N`, a runner UI control, refused from a Claude Code session; settings tests): C1, the UI control in C4. Open.
- D2 (read at the `parallel` poll; raising fills within a poll, lowering starts none and stops none; tests): C3. Open.
- D3 (fill the cloud before the local slots through the slot pick, the launch's own code with the run's ceiling; the test world proves the fill to the cap and a held-back story passed over, launched later): C2 (the cloud pick), C3 (the fill). Open.
- D4 (a launch refused for its story logged once, passed over until its file changes; a missing `.env` key or a failed fire stops the cloud launches until `cloudCap` is set again; tests): C3. Open.
- D5 (with `cloudCap` above 0 a local slot passes over `"cloud": true` stories, taking one only when no other would start; unchanged at 0; tests): C2. Open.
- D6 (`--status`, `next --explain` and the runner UI name the runner's cloud stories, the count against `cloudCap`, and why its launches stopped; tests): C4. Open.
- D7 (`queues.md` *Standing keys*, *Slots*, *The runner UI*; `cloud-runs.md` *A story in the cloud*, *The launch*): C5. Open.

- C1 (D1 but the UI control): landable.
- C2 (D3's pick, D5): landable.
- C3 (D2, D3, D4): landable.
- C4 (D1's UI control, D6): landable.
- C5 (D7): landable.

Forecast: C1 ~78k, C2 ~26k, C3 ~89k, C4 ~80k, C5 ~29k (`outline --cluster`, × 3.25), no fixed phase (no engine, no grammar rows): 3 phases, the story's `size`; no resize.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, the setting** (D1 but the UI control):
   - `scripts/lib/run-queue-settings.ts`: `cloudCap` in `QueueSettings`, `StandingKeys`, `NO_STANDING`, `standingOf` (null and missing as 0), `standingKeys`, `settingsSchema` (`orNull` whole number 0 to `MAX_CLOUD_CAP`), `SETTINGS_REFUSALS`, `launchSettings` (keeps the stored value), `standingLine` (`cloudCap N` when above 0).
   - `scripts/lib/run-queue-settings.test.ts`: the range, null and missing as 0, the refusal message.
   - `scripts/lib/runner-settings-commands.ts`: `settings-set`'s writers take `user` beside `ui`.
   - `scripts/lib/runner-settings-commands.test.ts`: `cloudCap` set by `user` and `ui`, refused for `agent` (a Claude Code session) and out of range.
   - `scripts/lib/runner-settings-store.ts`: `askCloudCap(root, cap, by)`.
   - `scripts/lib/run-queue-args.ts`, `scripts/lib/run-queue-args.test.ts`: `--cloud-cap N`, mode `cloud-cap`.
   - `scripts/run-queue.ts`: `main()`'s dispatch of mode `cloud-cap` (`scripts/run-queue.ts:1271-1494`).
   - The type's ripple, `cloudCap: 0` in each settings literal: `scripts/lib/run-queue-world.ts:37-49` (`settingsOf`), `scripts/run-queue.test.ts`, `scripts/runner-ui.test.ts`, and any test whose `deepEqual` of the stored settings fails on the new key.
2. **C2, the picks** (D3's pick, D5): `scripts/lib/backlog-queue.ts` (`PickContext`, `pickStory`, `lastPick`, `focusPick`, `pickSettings`, a new `cloudPick`), `scripts/lib/backlog-queue.test.ts`.
3. **C3, the runner's cloud fill** (D2, D3, D4): `scripts/run-queue.ts` (`Deps`, `fill`, `raised`, the lock writes in `main`), a new `scripts/lib/run-queue-cloud.ts` and `scripts/lib/run-queue-cloud.test.ts`, `scripts/lib/run-queue-world.ts` (a fake cloud launch), `scripts/lib/run-story-launch.ts` (a structured outcome and a launch that never holds), `scripts/lib/run-story-launch.test.ts`, `scripts/run-story.ts` (`launchDeps`), `scripts/lib/runner-lock.ts` (the lock's cloud lines), `scripts/lib/runner-lock.test.ts`.
4. **C4, what shows it** (D1's UI control, D6): `scripts/lib/runner-status.ts`, `scripts/lib/runner-status.test.ts`, `scripts/lib/run-story-cloud.ts` (`CloudView`, `cloudLines`), `scripts/lib/run-story-cloud.test.ts`, `scripts/lib/backlog-views.ts` (`nextLines`), `scripts/lib/backlog.test.ts`, `scripts/runner-ui.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`.
5. **C5, the docs** (D7): `docs/meta/procedures/queues.md` (*The runner UI*, *Standing keys*, *Slots*), `docs/meta/procedures/cloud-runs.md` (*A story in the cloud*, *The launch*, *Limits*).

## Open files

none.

## Facts

- Planned names, for the clusters after C1: the key `cloudCap` (`QueueSettings.cloudCap: number`, 0 when null or missing), `MAX_CLOUD_CAP = 10`, `cloudCapRefusal(value)`, `askCloudCap(root, cap, by)`, the args mode `cloud-cap` with `cloudCap: number`.
- The runner's launch is `launch` in `scripts/lib/run-story-launch.ts` (`launch(root, args, deps): Promise<number>`, exit 2 refused, 1 a failed fire); `fireStory` returns code 2 for a missing `.env` key or a refused push, 1 for a failed fire; `launchDeps(root)` in `scripts/run-story.ts` builds the real deps. The store marks a story in the cloud with `cloud-launched` and `cloud-fired`.
- The store's settings events: `storeFor(root).events(SETTINGS_SUBJECT)`, each `{ seq, at, by, command }`; `SETTINGS_SUBJECT` is in `scripts/lib/backlog-store.ts`.
- The runner loop: `fill()` runs at the start, after each slot ends and at each idle poll; `raised()` polls every `PARALLEL_POLL_MS` while slots are busy; `this.mode.idles` is true only for the local runner.

## Decisions settled

1. **How `cloudCap` is written.** Autonomous (Code shape): by `settings-set`, its writers widened from `ui` to `user` and `ui`, so `--cloud-cap N` and the runner UI write it with no new command kind in the store.
2. **Set again.** Autonomous (Code shape): the runner's stopped cloud launches start again once the store holds a `settings-set` event later than the stop with `cloudCap` among its keys, whatever its value.
3. **The maximum.** Autonomous (Code shape): `MAX_CLOUD_CAP` is 10, a third of the routine's 30 fires an hour, so a full cap's launches and their `--again`s stay beneath it.
4. **Where the runner's launches are named.** Autonomous (Code shape): in the runner's lock, a `cloud-launched <id> …` line and a `cloud-stop <why>` line, carried over a reload, not in the store, whose record would need a store version raise; the cloud's count reads the store's cloud stories, held and by-hand launches included.
5. **A refused push.** Autonomous (following the epic's design): a refused push of `main` or `run/<id>` stops the runner's cloud launches as a failed fire does, since it says nothing of the story's file and the next launch would meet it too.
6. **What holds the cloud fill.** Autonomous (following the epic's design): the fill starts nothing while the run itself holds new starts (a `stories` limit at the stories busy, a pending reload, a raised store version, a passed `stopAt` or a fired `stopAfter`), and never while the run is ending; `parallel` does not hold it, since a story in the cloud takes no local room, so `parallel` 0 still fills the cloud.
7. **What the cloud pick takes.** Autonomous (following the epic's design): only a new start, through `pickStory`'s start pass (focus epic, area preference, last stories, the slot checks against every story under way), never a story it carries on, takes up again, or that `forceNext` names; a refill and a story the runner's launches refused, until its file's text changes, are passed over.
8. **The local pass-over's order.** Autonomous (following the epic's design): with `cloudCap` above 0 a slot's pick first passes over both last stories and cloud-safe ones, then lets the cloud-safe ones in, then the last ones, so a last story still waits while a cloud-safe one could start.
