---
{
  "status": "done",
  "epic": null,
  "priority": null,
  "after": [],
  "related": [
    "runner-reload-after-story",
    "runner-hardening"
  ],
  "size": 2,
  "defer_until": null
}
---
When `parallel` is above `1`, stop the queue runner from reloading on its own because a merge changed the runner's code. Only a story marked `"reload": true` still forces a reload after it merges. The runner UI shows which stories carry that mark.

**Design authority:** none. This is runner tooling only. [queues.md](../../meta/procedures/queues.md) and [backlog.md](../../meta/procedures/backlog.md) change in the same commit as the code (see **Docs**).

## Why

A reload after a merge has two triggers: the merged story's `"reload": true` flag, and a merge commit whose diff touches a file in the runner's import closure. `reloadCheck` in `scripts/lib/run-queue-phases.ts` handles both, with `reloadReason` in `scripts/lib/run-queue-reload.ts`. At `parallel` above `1`, a reload is costly. `fill()` in `scripts/run-queue.ts` starts nothing in a free slot while `reloadAfter` is set. Every other story under way ends at its next phase (`reloadSlots`). Then the whole process starts again. A small runner fix that lands in one slot therefore drains every other slot. The story author knows best whether the new code must take over at once, so the flag decides.

## The change

1. **Merge-time check.** In `reloadCheck`, when the runner's `parallel` (the value it holds from the settings file at the merge) is above `1`, a code change alone does not set `tr.reloadAfter`. The story flag still sets it, and its reason names the flag and also any runner files the merge changed, as `reloadReason` words it now. At `parallel` `1`, nothing changes: either trigger reloads, as today.
2. **Log.** When a code change is skipped this way, the runner logs one line, worded like the reload reason, for example `run-queue: <id> changed the runner's code (scripts/run-queue.ts, …); no reload at parallel 3, so the runner goes on with its launch code until a reload (--reload or the runner UI)`. It lists the same five files and then a count, as `reloadReason` does.
3. **Stale-code note.** The runner records that its code is stale: the id of the first merge that skipped a reload, and the files changed so far. It records them where `--status` and the runner UI's status already read the runner's state (the lock, `scripts/lib/runner-lock.ts`, read through `scripts/lib/runner-status.ts`). `--status` prints a line such as `runner code changed since launch (by <id>: <files>); reload to pick it up`. The UI's status column shows the same line in amber, beside the `load` row. Any reload clears the note, because the new child starts with a fresh lock.
4. **UI mark for a reload story.** `BacklogStoryView` (`scripts/lib/run-queue-status.ts`, mirrored in `scripts/runner-ui/page.ts`) gets `reload: boolean`, set from `story.spec.reload === true`, alongside `cloudSafe`. A story with the flag that is not `done` shows a `reload` badge in two places: its backlog row and its slot card while under way. Each badge has the title *Reloads the runner after it merges*. The story viewer already prints the frontmatter, so it needs no change.

**Out of scope.** The settings file's `reload` key and `--reload` keep working as now, at any `parallel`. The runner does not reload by itself later, for example once the other slots are empty: the user decides when, from the stale-code note. Changing `parallel` after a merge does not bring back a reload that was skipped.

## Docs

- `docs/meta/procedures/queues.md`, the **Reload** bullet near the top and the settings file's `reload` bullet: a merge that changes the runner's code reloads only at `parallel` `1`, and a story's `"reload": true` reloads at any `parallel`. Also name the log line and the stale-code note.
- The same page, the [slots](../../meta/procedures/queues.md#slots) paragraph: its *a merge's reload* now means the flag only, whenever `parallel` is above `1`.
- The same page, [the runner UI](../../meta/procedures/queues.md#the-runner-ui) paragraph: the stale-code line in the status column and the `reload` badge on backlog rows and slot cards.
- `docs/meta/procedures/backlog.md#stories`, the `reload` bullet: the flag is how a story forces a reload when `parallel` is above `1`, where a code change alone does not.
- The header comment of `scripts/run-queue.ts` (its *Reload:* paragraph) and the doc comments of `reloadCheck` and `reloadReason`.

## Definition of Done

Each item below is a test that fails before the change.

- `scripts/run-queue-parallel.test.ts`, at `parallel` 2 with the fake world:
  - A merge whose diff touches a runner file, from a story without the flag: no `RELOAD_EXIT`, the other slot runs on, a free slot takes the next story, and the log has the skip line.
  - The same merge from a story with `"reload": true`: the run reloads as today.
- `scripts/run-queue.test.ts`, at `parallel` 1: the existing reload-on-code-change test still passes unchanged.
- `scripts/lib/run-queue-reload.test.ts` or the phases tests: the reason or skip result for each pair of (flag, code changed) × (`parallel` 1, above 1).
- `scripts/lib/runner-status.test.ts`: the stale-code note reaches `--status`'s text.
- `scripts/lib/run-queue-status.test.ts` and `scripts/runner-ui.test.ts`: `reload` is set from the frontmatter, and the page renders the badge for a flagged story and none for an unflagged one.
- `npm run verify` passes.
