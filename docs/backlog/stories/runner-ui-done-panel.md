---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
The runner UI gets a **Done** panel under the Story pane: the 20 stories most recently done, one row each with the figures the run records keep, a row expanding into a per-step breakdown, and a button that opens the story in the Story pane. It reads only what is already recorded, so the runner writes nothing new.

**Design authority:** this body, settled with the user on 2026-12-18. Runner tooling only: no grammar page, `data/` file or site output changes. `docs/meta/procedures/queues.md#the-runner-ui` changes in the same commit as the code it describes.

## 1. Where the figures come from

- **The store's events:** each story's `done` event and its time, written when the runner merges the story or `npm run backlog -- done` marks it (`npm run backlog -- state-log <id>` shows them).
- **The store record** (`scripts/lib/run-queue-life.ts`): `spent` (each step's USD, window points, model, `shared`, `skipped`), `takenUp`, `stops`, and the size changes `firstEstimate` and `phasesRan` read (`scripts/lib/backlog-sizes.ts`).
- **The run lines** in the main checkout's `tmp/state/full-runs.jsonl` (`scripts/lib/full-runs-line.ts`): one line per top-level session of a story, with its `role`, `step`, `tag`, `start`, `end`, `wall_ms`, `cost_usd` and its change stats: `files_changed`, `lines_added`, `lines_removed`, `lines_modified`, `commits`, and `lines` by kind (code, test, grammar, meta, backlog, data, generated, other; each added, removed and moved). A worker's session is in its parent's `agents`, not a line of its own, so the panel never counts it twice.
- **Git:** the story's `<id>: merge run/<id>` commit on `main` (`mergeCommits`, `scripts/lib/backlog-areas.ts`). The story's change stats are the run lines' stats, computed by the same functions in `scripts/lib/git-line-stats.ts`, over the merge's change to `main` (the merge commit against its first parent), so lines `main` brought in by a rebase never count; its commits are those the merge brought in (`<merge>^1..<merge>^2`).

A story missing one source shows `—` for the figures that source gives. Nothing is backfilled.

## 2. Which stories, in what order

- The panel lists the 20 done stories most recently done, newest first. A story's done time is the time of its last `done` event in the store. A done story with no `done` event (one done before the store began, on 2026-12-10) is never listed; on 2026-12-18, 178 done stories had one. Neither git nor the file's modified time gives the done time.
- The server reads git and the run lines once per `HEAD` and per size of `full-runs.jsonl`, and reuses the result between polls; it reads git only for the 20 stories it lists.
- There are no sorting or filtering controls.
- The panel reads from a new GET route beside `/api/story` in `scripts/runner-ui.ts`, with its body type in `scripts/lib/runner-api.ts`, and refreshes on the page's backlog poll.

## 3. The row

One row per story, its cells in this order. A figure no source keeps shows `—`.

- **Story:** its id, with a small label when it is a refill story (its frontmatter has `standing`), a cloud run or a session build, as far as its file, record and run lines tell. A story whose kind they cannot tell gets no label.
- **Epic:** the epic's file name without `.md`, empty for a lone story.
- **Done:** its done time (section 2), as a date and time in the browser's local time.
- **Phases:** the phases it ran against its first estimate, as `3 / 3`. A rest phase counts, as refinement counts it.
- **Cost:** the sum of its `spent` USD in calculated points, formatted as the page's other costs are (`spend()` in `scripts/runner-ui/stage-view.ts`), with the count of unpriced steps when some have no USD. The dollars go in the cell's title.
- **Changes:** its change stats (section 1) as `14 files · +1,828 −312 ~290 · 9 commits`: files changed, lines added, removed and modified, and commits. The title gives its lines by kind.
- **Elapsed:** from `takenUp` to its done time, when both are known.
- **Model · effort:** from the story file. A file with no `model` reads as `opus`, as the runner reads it.
- **Stops:** the record's `stops`, empty for none.

The row also has an **Open** button that loads the story into the Story pane above, as a backlog click does; `/api/story` already serves a done story's file.

## 4. The expanded row

Clicking a row expands it, and clicking again collapses it. Several rows may be open at once, and a row stays open across polls. The breakdown opens with a table of the story's lines by kind (added, removed and moved per kind, generated included as its own row), then has one line per step, in the order the steps ran: phases and the other steps (rebase, gate, fix, audit, retro, optimize, and an older story's planning steps) alike. A rest phase and a second run merger session are lines of their own. Each `spent` entry is matched to its run line by step and order. Each line shows:

- the step's name, with its tag when the run line has one (a run merger's `verify`);
- its cost in calculated points, from `spent`, else the run line's `cost_usd`;
- its window points, when `spent` keeps them;
- its model, when kept;
- its duration, the run line's `wall_ms`;
- its change stats from its run line, in the row's format, its lines by kind in the title. On a rebase step these include `main`'s commits, so the line says so in its title; the row's **Changes** never sums the steps;
- a mark on a `shared` entry, whose title says its window reading covers another slot's work too;
- a skipped step's reason (`skipped`), in place of its cost.

A step with only one source shows what that source keeps. A story with neither `spent` entries nor run lines expands to one line saying no steps were recorded.

## Definition of Done

- The runner UI shows a **Done** panel under the Story pane listing the 20 done stories most recently done, newest first, by the time of their last `done` event in the store, a story with none left out; a test covers the order, the story with no event, and the limit.
- Each row shows the cells of section 3 in that order, with `—` for a figure no source keeps; a test renders a row from a story with a record, run lines and a merge commit, and one from a story with none of the three.
- The row's **Changes** gives files changed, lines added, removed and modified, commits, and lines by kind, over the merge's change to `main` only; a test whose rebase brought in `main`'s lines shows they are not counted.
- A row expands into the per-step lines of section 4 and collapses again, an open row stays open across a poll, and its **Open** button loads the story into the Story pane; a test covers each.
- The runner writes nothing new: no store schema, `spent` entry or run line changes.
- `docs/meta/procedures/queues.md#the-runner-ui` names the Done panel and what it reads, in the same commit as the code.
- `npm run typecheck` passes, and `npm run verify -- --changed` passes.
