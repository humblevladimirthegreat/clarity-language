---
{
  "status": "running",
  "epic": null,
  "priority": 0.3,
  "after": [],
  "related": [],
  "size": null,
  "defer_until": null,
  "reload": true,
  "global": true
}
---
One stage word for a story across the runner UI and `--status`, and the story status `merging` renamed to `finishing`.

**Design authority:** none (runner tooling only; no grammar or site output changes). The settled design is this story's body, agreed with the user on 2026-12-08.

## The problem

Each view of the runner shows where a story is in its own way, from three sources: the story file's `status` (`todo`, `planned`, `running`, `merging`, `done`), the end step (`audit`, `retro`, `optimize`, `merge`, from the runner lock for a story in a slot, from `spent` via `nextEndStep` in `scripts/lib/runner-status.ts` for one with no slot), and overlays (stop, park, held, no slot, cloud). So the same story reads differently from place to place:

- the slot card's badge (`slotStep`, `scripts/runner-ui/page.ts`) reads `retro` while its `status` row reads `merging`;
- the no-slot card reads `goes on at retro`;
- the backlog row reads `running (merging)`: **running** for any story under way, then the file's status;
- the epic summary (`epicSummary`) counts every story under way as `running`;
- the cloud card (`cloudStep`, `scripts/runner-ui/cloud-view.ts`) shows the branch's raw status, `merging`, and never the end step;
- `--status` prints `(merging, goes on at retro)`.

`running` also means two things: the file status, and "under way" in the backlog's badge and row.

## The design

1. **One function decides the stage.** A new browser-safe module, `scripts/lib/story-stage.ts` (no Node APIs: the page bundles it, as it does `cloud-view.ts`), exports `storyStage(input)`. Its input is a story's status, end step, phase and phases, rest, stop, held, idle and cloud facts. It returns the stage word, its tone (`ok`, `warn` or none) and a hover title. Every view calls it: the slot, off-slot, no-slot and cloud cards, the backlog status cell, the epic summary, and the `--status` lines. No view shows the raw file status beside the stage word, and no other mapping from status to word stays in the page or in `runner-status.ts`.
2. **Only the detail is shown.** Every detail word implies its status, so the status prefix is left out:

   | Story | Stage word |
   |---|---|
   | `todo`, being planned | `planning` |
   | `planned`, before its first phase | `starting` |
   | `planned`, held for another story | `held` (title: for X: paths) |
   | `running` | its phase: `P2`, `P2 (rest)` |
   | `finishing` | `auditing`, `retro`, `optimizing`, `merging` |
   | any, stopped | `stopped at P2`, `stopped at retro` (amber) |
   | any, parked | `parked at P2` (amber) |
   | no slot (idle) | `goes on at retro`, plus `on the next launch` while no runner runs (amber) |
   | unreadable file | `unreadable` (amber) |

   The hover title of every stage badge names the file's status, for example `status: finishing`, so the badge can be checked against the story's front matter. The slot card drops its `status` row. The backlog status cell shows the stage word plus `(in cloud)` / `(in cloud, held)` where that applies, in place of `running (<status>)`. A story that is not under way shows its file status as today (`todo`, `planned`, `done`).
3. **"Under way", not "running".** The epic head's badge and the row highlight for a story under way say **under way**. The epic summary counts stories by stage: a story under way counts under its stage word, any other story under its file status (`1 retro, 2 todo`).
4. **Cloud cards show the end step.** When the watcher records `seen` (`scripts/lib/run-story-watch.ts`), it also records `step`: for a branch whose status is `finishing`, the first end step its state file's `spent` does not record, by the same rule `nextEndStep` uses (share that function; do not copy it). `cloudStep` goes through `storyStage` and so reads `retro` like a local story.
5. **Rename the status `merging` to `finishing`.** The status covers the audit, retro, optimize and merge, but `merging` reads as "the merge is happening", and the stage word `merging` now names only the merge step. Rename it in the `StoryStatus` type and everything that writes, reads or tests it (`scripts/run-queue.ts`, `scripts/run-story.ts`, `scripts/lib/run-queue-*.ts`, `scripts/lib/runner-status.ts`, `scripts/lib/run-story-watch.ts`, `scripts/lib/backlog*.ts`, `scripts/runner-ui/`, and their tests), and in the docs that name it (`docs/meta/procedures/queues.md`, `docs/meta/procedures/backlog.md`'s `status` bullet, `docs/meta/procedures/runs.md` if it names it). The word *merging* stays wherever it means the act of merging, not the status.
   - **Stories in flight.** The story is `global`: it starts only with `parallel` at 1 and no other story under way (cloud records, held ones included, count), and while it runs nothing starts beside it and every cloud launch is held. So when it lands, no other story file and no `run/*` branch says `merging`, and the watcher and `run-story -- --land` need no alias. Only the story's own file needs one. The runner that runs this story is the old code, which writes `merging` into the story's file in the run worktree after the last phase, and the verify before the merge runs the new backlog check on that file (the check rejects a status that is not in `STORY_STATUSES`, `scripts/lib/backlog.ts`). So the story-file reader reads `merging` as `finishing`, with a comment saying why; `STORY_STATUSES` and the `StoryStatus` type do not list `merging`. Writers write only `finishing`. Add a follow-up item (`docs/backlog/follow-ups.md`) to drop the reader alias: once this story is `done`, no file carries `merging`.
   - The story is `reload: true`, so the runner reloads on the new code after it merges.
6. **Docs.** The runner UI paragraph in `docs/meta/procedures/queues.md` (`#the-runner-ui`) lists the step words in three places (slot cards, no-slot cards, cloud cards) and the backlog's **running** reading. Replace them with one description of the stage word and its table, and say that the badge's title gives the file status. Update the `--status` line formats the page quotes.

## Definition of Done

- A table test for `storyStage`, one case per row of the table above, including a cloud story at `finishing` with `retro` unrecorded.
- No view, `--status` included, renders a story's raw `status` next to its stage word. A test over `page.ts`'s slot card and backlog cell output, or over the API's view model, shows this for a `finishing` story in its retro.
- `grep -rn '"merging"' scripts/` finds only the read alias and its tests.
- A story file that says `merging` still loads, as `finishing`, and the backlog check passes it (one test).
- `npm test` and `npm run typecheck` pass.

## Notes

- Not cloud-safe. The story renames the status a cloud watcher's landing check reads, and its own cloud watcher would run the old code.
- `global` is set so that the only file the old runner can leave saying `merging` is this story's own (the `global` field in `docs/meta/procedures/backlog.md#stories`). To start it, lower `parallel` to 1.
- The runner's machinery is on the always-review list. This story is the user's request, with its priority set by the user.
