---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries",
    "backlog-store-folders",
    "backlog-store-types"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Remove what the cloud end no longer needs: the flush `cloudFinish` repeats before the push, and the cloud state `unusable` with its `cloudError`, which nothing produces now that the status reads the store.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-10 (`backlog-store-cloud.md` P2): `cloudFinish` (`scripts/lib/run-queue-phases.ts` lines 373-375) still calls `tr.flush(id)` before the push, which `CloudMode.push` now does itself, and its comment names the story's `cloudLog`; drop the call and bring the comment in line.
- 2026-12-10 (`backlog-store-cloud.md` P3): the cloud state `"unusable"` and the field `cloudError` are never produced now that `storyView` reads the store (`BacklogStoryView`, `scripts/lib/run-queue-status.ts` lines 135-137 and 185); delete them with their readers in `scripts/runner-ui/cloud-view.ts` (`CloudState` line 30, lines 174 and 220) and `scripts/runner-ui/page.ts` (lines 101 and 769-770), and their tests in `scripts/runner-ui.test.ts` (lines 918-920) and `scripts/lib/run-queue-status.test.ts`.

**State at the refill (2026-12-11):** `cloudFinish` is at `scripts/lib/run-queue-phases.ts` line 423, its `tr.flush(id)` at line 427 under the comment *Logged before the flush, so the story's cloud log file ends with it*; `CloudMode.push` flushes at `scripts/lib/run-queue-modes.ts` line 200. The dead state sits at `scripts/lib/run-queue-status.ts` lines 133-140 and 197, `scripts/runner-ui/cloud-view.ts` lines 35, 200 and 246, `scripts/runner-ui/page.ts` lines 134-135 and 972-973, `scripts/runner-ui.test.ts` lines 1061-1063, and `scripts/lib/run-queue-status.test.ts` lines 238 and 419. Line numbers have moved since the items were written; find each by name.

**The change.**

1. In `cloudFinish`, drop `tr.flush(id)` and rewrite its comment: the log line goes before the push, which flushes the story's log itself (`CloudMode.push`). Keep the log call where it is.
2. Remove `"unusable"` from the `cloud` union of `BacklogStoryView` and the field `cloudError` with its doc comment, and the `cloudError: null` that `backlogView` sets.
3. In `scripts/runner-ui/cloud-view.ts`, remove `"unusable"` from `CloudState` and the branches that read it (the `cloud record unusable` text and the `unusable` test in the launch-button check); in `scripts/runner-ui/page.ts`, remove `cloudError` from the page's story type and the `error` class and title it sets. Update the `stage-view.ts` doc comment that names `cloud record unusable` (line 132).
4. Remove the tests of the dead state in `scripts/runner-ui.test.ts` and the `cloudError` reads in `scripts/lib/run-queue-status.test.ts`.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/runner-ui/cloud-view.ts`, `scripts/runner-ui/page.ts`, `scripts/runner-ui/stage-view.ts`, `scripts/runner-ui.test.ts`.

## Definition of Done

- `grep -rn 'cloudError\|cloud record unusable' scripts` prints nothing.
- `npm test -- scripts/runner-ui.test.ts`
- `npm test -- scripts/lib/run-queue-status.test.ts`
- `npm run verify -- --changed`
