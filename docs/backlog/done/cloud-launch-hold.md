---
{
  "status": "done",
  "epic": null,
  "priority": 0,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
A held cloud launch. Today `npm run run-story -- <id> --cloud`, or **Run in cloud** in the runner UI, refuses a story the slot checks hold back beside a story under way. For example, it exits 2 with `same epic as X` when a sibling of the same epic runs locally or in the cloud (`launchBlock` in `scripts/lib/run-story-launch.ts`, which ends in `slotBlock` from `scripts/lib/run-queue-slots.ts`). This story turns that refusal into a **hold**. The launch writes the story's cloud record unfired, the story's watcher fires the routine once the slot checks let the story start, and until then the card in the runner UI shows **held**. Because a held story already has a cloud record, the local runner never takes it up: `inCloud` skips it in `pick`.

**Design authority:** none. Runner tooling only. The rules are [a story in the cloud](../../meta/procedures/cloud-runs.md#a-story-in-the-cloud) and [slots](../../meta/procedures/queues.md#slots), which this story extends.

## Spec

**1. The held record.** When `launchBlock`'s only block is a `slotBlock` reason (same epic, an `after` path either way, a refill), the launch does not refuse. It writes `tmp/state/queues/cloud/<id>.json` with `session`, `url` and `fired` set to null and a new field:

```ts
held?: { by: string[]; why: string; since: string; ceiling: number | null }
```

`by` is the ids of the stories it waits for, so `slotBlock` (or a sibling function the launch calls) also returns the ids of the stories that block, not only the reason. `ceiling` keeps `--ceiling N` for the later fire. The launch pushes nothing and fires nothing. It starts the watcher and exits 0 with a line such as `run-story: <id> held for X (same epic as X); the watcher fires it once X lands`. Every other block still exits 2 as now: no such story, done, not cloud-safe, already in the cloud, or not ready. So does a missing `.env` key, since the later fire would fail on it.

**2. The watcher fires it.** While the record has `held`, `run-story --watch <id>` checks once a minute, locally (no fetch): it runs `launchBlock` again, with the story's own held record not counted as *already in the cloud*.

- **Still held back by the slot checks:** it stays held. It rewrites `by` and `why` when they changed and logs the change.
- **Refused for another reason** (done, not ready, no longer cloud-safe): it writes the reason into the record's `stop`, logs it and exits 3, without firing.
- **Clear:** it runs the launch's steps 2 to 4: push `main` when ahead, fire once with the stored ceiling, fill `session`, `url` and `fired`, and drop `held`. Then it goes on as the usual 5-minute branch watcher. A failed fire is written into `stop`, never retried (a fire has no idempotency key), and exits 3.

The launch and the watcher share one function for steps 2 to 4, so the two paths cannot drift apart.

**3. A held record keeps its epic's place.** A held record counts as under way for the slot checks of the local runner (`pick`, and the end-of-queue check that reports stories waiting on the cloud) and of other launches. When X merges, the runner therefore cannot start another story of the same epic before the watcher's next check. The one exception: a held record never holds back a story named in its own `by`. Without it, a parked blocker resumed through `pick`'s `back` path would meet `slotBlock` against the held record, and neither would ever start. The carry path does not call `slotBlock`, but a test covers it as well.

**4. What the launch counts as under way.** The launch's `underWay` counts the lock's stories only while the runner runs. Widen it so the hold lifts exactly when the runner itself would let the story start: also count each local story the runner would carry on when it starts again (open, past `todo` or stopped, and not parked), as `next --slots` already does. A parked blocker lifts the hold, matching the runner, which starts a sibling beside a parked story. Note that this also changes a plain launch: with the runner stopped and a sibling half done, a launch now holds where today it fires at once.

**5. The commands.**

- `run-story --status` and the runner's `--status` print a held record as `held for X (<why>) since <time>`, with no session URL.
- `--land` refuses a held record (exit 2, "not fired yet").
- `--again` refuses a held record with no stop ("still held"). A held record whose fire failed or which stopped (point 2) is a stopped record, and `--again` runs it as any other: it launches afresh, and that launch may hold again.
- New: `npm run run-story -- <id> --cancel` deletes the record when it never fired (`fired` null), and ends its watcher's process group. It refuses (exit 2) a record that fired, since a session is running.
- The hook that keeps sessions from launching denies `--cancel` as it denies `--cloud`.

**6. The runner UI** (`scripts/runner-ui.ts`, `scripts/runner-ui/page.ts`).

- The backlog view gains `cloudBlock: string | null`, the `slotBlock` reason a launch would hold on now. **Run in cloud**'s confirm then asks *Hold Y and run it in the cloud once X merges?* instead of *Run Y in the cloud?*. The launch's answer shows `held for X` where it now shows the session's URL, and the page copes with an answer that has no URL.
- `cloudStep` gives `["held", "warn"]` for a record with `held` and no stop. The cloud card shows rows `held for: X (same epic)` and `since`, with a **Cancel** button that posts a new `cancel` action, confirmed first like the others.
- The backlog row reads `in cloud, held`. `liveStories` leaves held records out, so a held story does not read **running**, and the epic summary does not count it as running.
- **Cancel** also replaces **Run in cloud** wherever `cloudButton` draws it: the backlog row and the shown story's actions. The backlog view's `cloud` gains `"held"` for this, and `cloudButton` returns a **Cancel** button for a held story, confirmed as *Cancel Y's held cloud run?*. After a cancel, the story's row offers **Run in cloud** again.
- The status poll already restarts a dead watcher for a record with no stop, held ones included. Keep that.

**7. Naming.** In the story state file, `held` already means a story waiting on another's footprints (`queues.md#footprints`, the `off slot` cards). The record's field lives in the cloud record, not the state file, and the UI shows it only on the card labelled `cloud`. Keep the name `held` in the record. Code that reads both says which one it means.

## Docs

- [cloud-runs.md § a story in the cloud](../../meta/procedures/cloud-runs.md#a-story-in-the-cloud): launch step 1 holds instead of refusing on a slot check, plus a paragraph *A held launch* covering the record, the watcher's minute check and its three outcomes, the epic's place and its exception, `--cancel`, and the widened under-way count. Bring *The watcher and the landing* and *Status, landing by hand, and again* in line.
- [queues.md § the runner UI](../../meta/procedures/queues.md#the-runner-ui): the held card, its Cancel button and the confirm's wording.
- [backlog.md § ready and next](../../meta/procedures/backlog.md#ready-and-next): a held story has a cloud record, so `next` passes it over with `in cloud` as now. Say that it covers held records too.

## Tests

In `scripts/run-queue-cloud.test.ts`, `scripts/lib/run-story-record.test.ts`, `scripts/lib/run-queue-slots.test.ts` and `scripts/runner-ui.test.ts`, with the fire and git stubbed as the existing launch tests do:

- A launch blocked only by the same epic writes a held record, fires nothing, pushes nothing and exits 0. A launch blocked for any other reason still exits 2.
- The watcher stays held while X is under way, fires once X is done (push, one fire, record filled, `held` gone), writes `stop` and exits 3 when the story turns not ready, and writes `stop` on a failed fire without retrying.
- `pick` never takes up a held story. It does not start another story of the held story's epic. It does resume a parked blocker named in `by` and carries on an unparked one.
- With the runner stopped and a sibling past `todo`, a launch holds. With the sibling parked, it fires.
- `--cancel` deletes an unfired record and refuses a fired one. `--land` and `--again` refuse a held record as point 5 says.
- The page: the held card's badge, rows and Cancel button. The backlog row's `in cloud, held`. `liveStories` leaves out held records.

**Definition of Done:** the tests above pass. `npm run verify -- --since origin/main` passes. `npm run backlog -- next --explain` shows a held story as `in cloud`. Both procedure pages are in line with the code.
