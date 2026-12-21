# Max cloud: the runner keeps every cloud-safe story it can in the cloud

**Status:** READY, 2026-12-21. Written at the user's request. User decisions, 2026-12-21: the ceiling stays the user's to keep low, with no new guard for many sessions at once; cloud sessions rebase between phases, after a probe of whether the git proxy takes a force push (Part 1, Part 2); local slots take stories that are not cloud-safe first, and a cloud-safe one only when no other story is ready; how many stories the runner keeps in the cloud is a setting, `cloudCap`; a cloud session skips the optimize, and the local launcher applies each landed story's tips, one applier at a time (Part 3); batching landings is the idea `merge-train.md`.

**Related:** [cloud-runs.md](../../meta/procedures/cloud-runs.md) (*The launch*, *In the session*, *The watcher and the landing*, *What the design rests on*, *Limits*), [queues.md](../../meta/procedures/queues.md#slots) (*Standing keys*, *Slots*, *Retro and optimize*, *The runner UI*), [runs.md](../../meta/procedures/runs.md#rebase-between-phases) (*Rebase between phases*), [optimizations.md](../../meta/procedures/optimizations.md#launcher) (*The launcher*), [backlog.md](../../meta/procedures/backlog.md#frontmatter-fields) (`cloud`), [standing-epics.md](../../meta/procedures/standing-epics.md#refill-work) (*The refill's work*), [`scripts/run-queue.ts`](../../../scripts/run-queue.ts), [`scripts/lib/run-queue-slots.ts`](../../../scripts/lib/run-queue-slots.ts), [`scripts/lib/backlog-queue.ts`](../../../scripts/lib/backlog-queue.ts), [`scripts/lib/run-queue-settings.ts`](../../../scripts/lib/run-queue-settings.ts), [`scripts/lib/run-queue-phases.ts`](../../../scripts/lib/run-queue-phases.ts) (`optimize`), [`scripts/run-story.ts`](../../../scripts/run-story.ts), [`scripts/lib/run-story-launch.ts`](../../../scripts/lib/run-story-launch.ts), [`scripts/lib/run-story-watch.ts`](../../../scripts/lib/run-story-watch.ts), [`scripts/lib/run-story-land.ts`](../../../scripts/lib/run-story-land.ts), [`scripts/optimize.ts`](../../../scripts/optimize.ts), [`scripts/lib/backlog.ts`](../../../scripts/lib/backlog.ts), [`scripts/runner-ui.ts`](../../../scripts/runner-ui.ts). Ideas `merge-train.md` (batched landings) and `check-admission-queue.md` (which check runs first on the machine).

**Areas:** `workflow`

**Design authority:** *none* (runner, cloud runs, the optimize launcher, a backlog field and their procedures; no grammar).

## Problem

The local machine caps how many stories run at once. On 2026-12-21 `run-queue --status` held `parallel` at 2, because the heavy builds' wait (p90 1m 15s) was over its limit. A cloud session uses no local memory, but the runner never starts one: each cloud run is a `run-story <id> --cloud` the user types, one story at a time, and the runner only counts it as under way.

Four things stand in the way of running many stories in the cloud at once:

1. **Nobody launches them.** The runner has no setting that sends a story to the cloud.
2. **Cloud branches go stale.** A cloud session never rebases between phases ([in the session](../../meta/procedures/cloud-runs.md#in-the-session)), because a branch already pushed would need a force push. A story launched early builds on an old `main` and lands across every merge since, and the more stories run at once, the more merges that is.
3. **Appliers collide.** Each cloud session runs its optimize in place, beside every other applier. On 2026-12-07 `simplify-page-fixes`'s landing stopped because `main` and the branch had each applied the same retro optimization in different words.
4. **Few stories are marked.** 5 of the 20 open story files carry `"cloud": true`. A story with no mark never goes to the cloud, and nothing asks whoever writes a story to decide.

The cloud path itself is not yet proven end to end: [what the design rests on](../../meta/procedures/cloud-runs.md#what-the-design-rests-on) says the first real run since the record moved onto the branch is still owed.

## Goals

- With `cloudCap` above 0, the runner keeps up to `cloudCap` stories in the cloud: it launches each ready cloud-safe story the slot checks let start, with no launch by hand.
- Local slots take the stories that are not cloud-safe first.
- A cloud branch takes in `main` before each fresh phase, as a local run does.
- No two optimization appliers work at once, and each starts from a `main` that holds the fixes before it.
- Every open story says whether it is cloud-safe.

## Non-goals

- **A ceiling guard for many sessions.** Each cloud session's own [ceiling check](../../meta/procedures/queues.md#the-window) before each phase stays as it is; the user keeps the ceiling low enough for the stories in flight.
- **Batched landings.** Landings still go one at a time under the merge lock; batching them is `merge-train.md`.
- **A priority for landings among heavy builds.** A landing's full verify waits for the heavy slot as any other. Who goes first on the machine is `check-admission-queue.md`'s priority question.
- **Held launches from the runner.** The runner launches only a story that is clear now. `run-story <id> --cloud` by hand keeps its [held launch](../../meta/procedures/cloud-runs.md#a-held-launch).
- **New pick orders.** `prioritize`, the focus epic, the area preference and last stories work as they do now; `prioritize blocking` stays the user's choice.

## Design

### Part 1: the proxy probe and the first real run

One story, marked cloud-safe and launched by the user with `run-story <id> --cloud`, proves the cloud path end to end and finds out whether the cloud's git proxy takes `git push --force-with-lease`. Its one phase owner, in the cloud session:

- pushes a probe commit to a scratch branch, never `run/<id>`, so a refused push leaves nothing on the branch that lands; then rewrites that commit and pushes it again with `--force-with-lease`;
- writes what the proxy did into [what the design rests on](../../meta/procedures/cloud-runs.md#what-the-design-rests-on): taken or refused, the date, and a refusal's message. The same sentence names any scratch branch left on `origin` for the user to delete, since the proxy deletes no branch;
- replaces that section's sentence that the first real run is owed with one naming this story as that run. The sentence reaches `main` only if the landing passes, so it is true wherever it is read.

### Part 2: rebase between phases in the cloud

Before each fresh phase (not a rest), the in-cloud runner runs `git fetch origin main`. When `origin/main` has commits the branch lacks, it brings them in, by what Part 1 recorded:

- **The proxy takes `--force-with-lease`:** it rebases onto `origin/main`, as [rebase between phases](../../meta/procedures/runs.md#rebase-between-phases) already does for a checkout on a branch. It settles conflicts as the [run merger](../../meta/procedures/queues.md#the-run-merger) does, and the next push of the branch is `--force-with-lease`, never `--force`.
- **The proxy refuses it:** it merges `origin/main` into the branch (`git merge --no-edit origin/main`), which pushes as usual. The landing ([the watcher and the landing](../../meta/procedures/cloud-runs.md#the-watcher-and-the-landing), step 3) then merges `main` into a cloud branch in place of the rebase, so the conflicts the earlier merges settled are not replayed.

Everything else stays as it is: the rebase waits while a dirty path is in the tree, a conflict the merger cannot settle is a stop, no verify follows, and the watcher reads a rewritten tip as any new tip. The runner pushes `main` after every merge, so `origin/main` is current.

### Part 3: tips applied locally after landing

A cloud session runs its retro, or the retro gate's skip, and no optimize. The watcher's landing condition becomes `finishing` with the retro recorded. Once the landing has pushed `main` (its step 4), the watcher runs the plain launcher, `npm run optimize -- <id>` ([the launcher](../../meta/procedures/optimizations.md#launcher)). The landing has just put the retro's tips file on `main`, which the launcher needs, and the launcher's worktree and landing do the rest. The launcher's output goes to `tmp/logs/queue/optimize-<id>.log`, and the step is recorded under `spent` in the story's record as the runner records an optimize. A story whose retro the gate skipped, or found nothing, gets none. A launcher that fails is logged and changes nothing else, as now.

**One applier at a time.** `npm run optimize -- --in-place`, the runner's optimize in a run worktree, takes the launcher's lock too, `tmp/state/optimize.lock` in the main checkout, so a local story's applier and a cloud story's never work at once. Each applier starts from a `main` that holds the earlier ones' fixes and ledger entries, so a second retro that names the same cause key finds it applied. The runner's rule that a local story's optimize is skipped while another slot is busy stays as it is.

### Part 4: the cloud cap and the runner launches

**The setting.** `cloudCap` is a [standing key](../../meta/procedures/queues.md#standing-keys): how many stories the runner keeps in the cloud, a whole number from 0 up to a maximum set in code beneath the routine's 30 fires an hour ([limits](../../meta/procedures/cloud-runs.md#limits)). Missing or `null` reads as 0, which launches nothing: today's behaviour. `npm run run-queue -- --cloud-cap N` and a runner UI control set it, under the settings' usual rules: the store refuses a Claude Code session's write. The runner reads it at the poll that reads `parallel` (`PARALLEL_POLL_MS`). Raising it fills the new room within a poll. Lowering it starts no new launch while the cloud holds as many stories as it allows, and stops no session under way.

**Filling the cloud.** At each such poll and whenever a story ends, the runner fills the cloud before the local slots. While the stories in the cloud (held launches and launches by hand included) number fewer than `cloudCap`, it asks `next` for a ready story marked `"cloud": true`, through the pick it uses for a slot: the three slot checks against every story under way, local or in the cloud, then the focus epic, the area preference and last stories. It launches that story with the launch's own code ([the launch](../../meta/procedures/cloud-runs.md#the-launch), steps 1 to 6), with the run's ceiling as `--ceiling`, so each story gets its watcher as a launch by hand does.

**What the runner never does.** It never holds a launch: a story the slot checks keep back is passed over and asked again at the next poll. A launch refused for its story (an uncommitted story file) is logged once and passed over until the file changes. A missing `.env` key or a failed fire stops the runner's cloud launches for that runner process, logged once, until `cloudCap` is set again, since the next fire would fail too and a fire is never retried.

**The local slots.** While `cloudCap` is above 0, a local slot's pick passes over stories marked `"cloud": true` first, and takes one only when no other story would start: the way it passes over [last stories](../../meta/procedures/queues.md#last-stories). Since the cloud fills first, a cloud-safe story reaches a local slot only when the cloud is full or its launches have stopped. A story in the cloud still takes no local room.

**What shows it.** `run-queue --status`, `next --explain` and the runner UI name each story the runner launched into the cloud, the cloud's count against `cloudCap`, and why the runner's cloud launches stopped when they have. When the runner stops, its stories in the cloud run on, and their watchers land them.

### Part 5: every open story says whether it is cloud-safe

`cloud` becomes `true` or `false` on every story not done, decided by the rule of [the field](../../meta/procedures/backlog.md#frontmatter-fields). `npm test`'s [story checks](../../meta/procedures/backlog.md#story-checks) fail on an open story that has neither, as they fail on one with no `effort`. `npm run backlog -- new` takes `--cloud` or `--no-cloud` and refuses a story with neither. A refill's work names the value for each story it writes ([the refill's work](../../meta/procedures/standing-epics.md#refill-work)). Each open story gets its value by that rule, read from its own Definition of Done.
