**Status:** IN PROGRESS, 2026-12-21, phase 1 done (C1, C2).

**Landable cut:** C2: no Done item holds in full through it yet (D1 waits on C4's UI control, D3 and D5 on C3's runner), but the branch holds no half-made change.

## Work map

- D1 (`cloudCap` standing key, `--cloud-cap N`, a runner UI control, refused from a Claude Code session; settings tests): C1 done; the UI control left in C4.
- D2 (read at the `parallel` poll; raising fills within a poll, lowering starts none and stops none; tests): C3. Open.
- D3 (fill the cloud before the local slots through the slot pick, the launch's own code with the run's ceiling; the test world proves the fill to the cap and a held-back story passed over, launched later): C2 done (`cloudPick`); the fill left in C3.
- D4 (a launch refused for its story logged once, passed over until its file changes; a missing `.env` key or a failed fire stops the cloud launches until `cloudCap` is set again; tests): C3. Open.
- D5 (with `cloudCap` above 0 a local slot passes over `"cloud": true` stories, taking one only when no other would start; unchanged at 0; tests): C2 done (the pick and its two tests); C3 passes `cloudCap` to the runner's own pick.
- D6 (`--status`, `next --explain` and the runner UI name the runner's cloud stories, the count against `cloudCap`, and why its launches stopped; tests): C4. Open.
- D7 (`queues.md` *Standing keys*, *Slots*, *The runner UI*; `cloud-runs.md` *A story in the cloud*, *The launch*): C5. Open.

- C1 (D1 but the UI control): landable.
- C2 (D3's pick, D5's pick): landable.
- C3 (D2, D3, D4, D5's runner pick): landable.
- C4 (D1's UI control, D6): landable.
- C5 (D7): landable.

Forecast: C3 ~89k and C4 ~80k in phase 2, C5 ~29k with the landing in phase 3 (or phase 2 when it fits): 3 phases, the story's `size`.

## Done items that hold

none in full yet (see the work map for each item's part done).

## Closed files

- `scripts/lib/run-queue-settings.ts`
- `scripts/lib/run-queue-settings.test.ts`
- `scripts/lib/runner-settings-commands.ts`
- `scripts/lib/runner-settings-commands.test.ts`
- `scripts/lib/runner-settings-store.ts`
- `scripts/lib/run-queue-args.ts`
- `scripts/lib/run-queue-args.test.ts`
- `scripts/lib/backlog-queue.ts`
- `scripts/lib/backlog-queue.test.ts`

## Clusters left

1. **C3, the runner's cloud fill** (D2, D3, D4, D5's runner pick):
   - `scripts/run-queue.ts`: `Deps` (`scripts/run-queue.ts:133-210`) gains the cloud launch and the lock's cloud write; `raised()` (`scripts/run-queue.ts:650-673`) runs the cloud fill at each poll; `fill()` (`scripts/run-queue.ts:685-753`) runs it first, only while `this.mode.idles` and the run's own holds allow (decision 6); `pickRead` (`scripts/run-queue.ts:957-970`) passes `cloudCap: this.settings.cloudCap`; `main()` wires the real deps.
   - a new `scripts/lib/run-queue-cloud-fill.ts` (the fill's state: the stories the runner launched, the refused stories by their file's text, the stop with the `cloudCapSetSeq` it read) and `scripts/lib/run-queue-cloud-fill.test.ts` (the test world: a fill to the cap, a held-back story passed over and launched at a later poll, raising and lowering `cloudCap`, a refusal logged once until the file changes, a stop until `cloudCap` is set again).
   - `scripts/lib/run-queue-world.ts`: a fake cloud launch that marks the story in the store's cloud (`cloud-launched`, `cloud-fired`) and can refuse, stop or fail.
   - `scripts/lib/run-story-launch.ts`: `launch` (`scripts/lib/run-story-launch.ts:309-344`) split into a structured outcome (fired, held, refused for its story, stopped) and a runner's launch that never holds; `scripts/lib/run-story-launch.test.ts`.
   - `scripts/run-story.ts`: `launchDeps(root)` (`scripts/run-story.ts:253-268`) for the runner's real launch.
   - `scripts/lib/runner-lock.ts`: the lock's `cloud-launched <id> …` and `cloud-stop <why>` lines (doc comment `scripts/lib/runner-lock.ts:14-31`, schema `:41-56`, the read near `readLockChecked` `:350`, `lockText` `:389-430`), carried over a reload; `scripts/lib/runner-lock.test.ts`.
2. **C4, what shows it** (D1's UI control, D6): `scripts/lib/runner-status.ts` (`RunnerStatus.cloud` near `:134` and `:402`, the status text near `:521-538`), `scripts/lib/runner-status.test.ts`, `scripts/lib/run-story-cloud.ts` (`CloudView`, `cloudLines`), `scripts/lib/run-story-cloud.test.ts`, `scripts/lib/backlog-views.ts` (`nextLines`, `:39`), `scripts/lib/backlog.test.ts`, `scripts/runner-ui.ts` (the settings handler near `:341-361`), `scripts/lib/runner-api.ts` (`:530-550`), `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/settings-form.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui.test.ts`.
3. **C5, the docs** (D7): `docs/meta/procedures/queues.md` (*The runner UI* `:76-133`, *Standing keys* `:169-180`, *Slots* `:291-315`), `docs/meta/procedures/cloud-runs.md` (*A story in the cloud* `:13-19`, *The launch* `:25-38`, *Limits* `:110-114`).

## Open files

- `scripts/run-queue.ts`: C1 added `main()`'s dispatch of mode `cloud-cap` (after the `parallel` mode's, near `:1330`) and the `askCloudCap` import; C3's edits above are left.
- `scripts/lib/run-queue-world.ts`: C1 added `cloudCap: 0` to `settingsOf` (`:37-50`); C3's fake cloud launch is left.

## Facts

- `QueueSettings.cloudCap: number`, 0 when the store's row is null or missing (`standingOf`); `MAX_CLOUD_CAP = 10`, `cloudCapRefusal(value: unknown): string`, `isCloudCap(value: unknown): value is number`, all in `scripts/lib/run-queue-settings.ts`; `standingLine` ends with `, cloudCap N` when above 0; a launch keeps the stored value.
- `scripts/lib/runner-settings-store.ts`: `askCloudCap(root, cap: unknown, by: Who): { ok, message }` sends `settings-set` with `{ keys: { cloudCap } }`; `setsCloudCap(command: unknown): boolean`; `cloudCapSetSeq(root): number`, the `seq` of the last settings event that set `cloudCap`, 0 with none. `settings-set`'s writers are `user` and `ui`. This module must not import `backlog-store.ts` (`backlog-store-scan.test.ts` limits the store's importers): it names the subject as `{ kind: "settings", id: "runner" }`.
- `scripts/lib/run-queue-args.ts`: mode `"cloud-cap"`, `QueueArgs.cloudCap?: number`; `main()` sends it through `askCloudCap` with `settingsWriter()`, exit 2 on a refusal.
- `scripts/lib/backlog-queue.ts`: `PickContext.cloudCap?: number` (0 when left out); `pickSettings(root)` returns `cloudCap` too, so `next`, `next --explain`, `--status`'s next lines and the UI's next badge already pass cloud-safe stories over; `cloudPick(backlog, ctx: PickContext, passOver: (s: Story) => string | null = () => null): StoryPick` (`start` or `none`; never carries on, takes up again or takes `forceNext`'s story); `cloudSafe(s)` (`"cloud": true` and not a refill); the reasons `NOT_CLOUD_SAFE`, `CLOUD_WAITS`, `CLOUD_TAKEN`. The runner's own `QueueRun.pickRead` does not pass `cloudCap` yet (C3).
- `launch` in `scripts/lib/run-story-launch.ts` returns an exit code (2 refused, 1 a failed fire); `fireStory` returns code 2 for a missing `.env` key or a refused push, 1 for a failed fire; its store writes go as `writer()`, `agent` under `CLAUDECODE` else `user` (`:55`). `launchDeps(root)` in `scripts/run-story.ts` builds the real deps.
- `scripts/run-queue-cloud.test.ts` and the git scene `run-queue-cloud` already exist (the cloud run's `CloudMode`), so the new module is `run-queue-cloud-fill`.
- A settings key change needs `npm run record-git -- --all --check` before the full verify; C1 recorded `backlog-store-backup` and `run-queue-cloud` again for `cloudCap`.
- The runner loop: `fill()` runs at the start, after each slot ends and at each idle poll; `raised()` polls every `PARALLEL_POLL_MS` while slots are busy; `this.mode.idles` is true only for the local runner; the run's ceiling is `this.limits.ceiling` (`ceiling ?? defaultCeiling`).

## Decisions settled

1. **How `cloudCap` is written.** Autonomous (Code shape): by `settings-set`, its writers widened from `ui` to `user` and `ui`, so `--cloud-cap N` and the runner UI write it with no new command kind in the store.
2. **Set again.** Autonomous (Code shape): the runner's stopped cloud launches start again once the store holds a `settings-set` event later than the stop with `cloudCap` among its keys, whatever its value (`cloudCapSetSeq`).
3. **The maximum.** Autonomous (Code shape): `MAX_CLOUD_CAP` is 10, a third of the routine's 30 fires an hour, so a full cap's launches and their `--again`s stay beneath it.
4. **Where the runner's launches are named.** Autonomous (Code shape): in the runner's lock, a `cloud-launched <id> …` line and a `cloud-stop <why>` line, carried over a reload, not in the store, whose record would need a store version raise; the cloud's count reads the store's cloud stories, held and by-hand launches included.
5. **A refused push.** Autonomous (following the epic's design): a refused push of `main` or `run/<id>` stops the runner's cloud launches as a failed fire does, since it says nothing of the story's file and the next launch would meet it too.
6. **What holds the cloud fill.** Autonomous (following the epic's design): the fill starts nothing while the run itself holds new starts (a `stories` limit at the stories busy, a pending reload, a raised store version, a passed `stopAt` or a fired `stopAfter`), and never while the run is ending; `parallel` does not hold it, since a story in the cloud takes no local room, so `parallel` 0 still fills the cloud.
7. **What the cloud pick takes.** Autonomous (following the epic's design): only a new start, through `pickStory`'s start pass (focus epic, area preference, last stories, the slot checks against every story under way), never a story it carries on, takes up again, or that `forceNext` names; a refill and a story the runner's launches refused, until its file's text changes, are passed over.
8. **The local pass-over's order.** Autonomous (following the epic's design): with `cloudCap` above 0 a slot's pick first passes over both last stories and cloud-safe ones, then lets the cloud-safe ones in, then the last ones, so a last story still waits while a cloud-safe one could start.
9. **The focus pass with `cloudCap` above 0.** Autonomous (following the epic's design): the focus pass tries the focus epic's stories that are not cloud-safe first, then its cloud-safe ones, so the focus still goes before every story outside it.
