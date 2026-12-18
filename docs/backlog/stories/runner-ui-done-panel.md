---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "reload": true,
  "areas": [
    "workflow"
  ]
}
---
The runner UI gets a **Done** panel under the Story pane: the 20 stories most recently done, one row each with the figures the run records keep, a row expanding into a per-step breakdown, and a button that opens the story in the Story pane. To feed it, the runner records more: a story's change stats at its merge, its test-slot and merge-lock waits, and each session's peak context. The panel reads only recorded data and never runs git or another process, and an older story shows the new figures blank. Each slot of a story under way also shows its lock waits as they happen.

**Design authority:** this body, settled with the user on 2026-12-18. Runner tooling only: no grammar page, `data/` file or site output changes. `docs/meta/procedures/queues.md#the-runner-ui` changes in the same commit as the code it describes.

**Why `xhigh`:** section 2 changes the slot code in `scripts/lib/heavy-lock.mjs` that every test run passes through, where a mistake can hang or crash runs across every checkout without any check failing.

## 1. Change stats recorded at merge

- A done story's life (`doneSchema`, `scripts/lib/run-queue-life.ts`) gains `changes`, optional so older records still parse: the merge's `files_changed`, `lines_added`, `lines_removed`, `lines_modified` and `commits`, and its `lines` by kind, the same fields and the same functions as a run line's (`scripts/lib/git-line-stats.ts`, `scripts/lib/full-runs-line.ts`).
- They measure the merge's change to `main`: the merge commit against its first parent, so lines `main` brought in by a rebase never count, and the commits it brought in (`<merge>^1..<merge>^2`).
- The runner computes them once its merge commit is made and records them with the command that sets the story done, so `toDone` takes them. A resumed end that is past the merge commit computes them from that commit in the same way. Every other path that merges a story's run branch into `main` and sets it done (a cloud run's landing, a session build's merge, wherever their code differs from the runner's) records them too. A story marked done with `npm run backlog -- done` has no merge of its own and records none.
- When git fails to give them, the merge has already landed: the runner logs a `note:` naming the failure and sets the story done without `changes`. It never records a guess.
- Nothing is backfilled, and `reload` is set so the runner records them from its next merge on.

## 2. Lock waits recorded

A run line already keeps `heavy_wait_ms`, the heavy-lock wait of the session's checkout and its unit worktrees (`heavyWaitMs`, `scripts/lib/run-line-join.ts`). Two waits are recorded nowhere yet:

- **Test slots.** A run of named test files that waits for a test slot (`scripts/lib/heavy-lock.mjs`) logs its run to the run log as a heavy run does, marked as a test run, so each kind's wait can be told apart. A run line gains `test_wait_ms`, joined as `heavy_wait_ms` is. Every reader of the run log that means heavy runs only (`heavy_wait_ms`, and any other the owner finds) leaves the test runs out.
- **The merge lock.** A done story's life gains `mergeWaitMs`, optional: how long the runner waited for the merge lock (`withMergeLock`, `scripts/lib/runner-lock.ts`) before its merge, summed over its rounds when there are several. It is recorded with `changes`.

## 3. Peak context recorded

- A run line gains `peak_context`: the largest context of any one call of the session's own (input plus cache read plus cache write), read from its transcript when the line is written, with the same measure as the context hook (`scripts/hooks/context-threshold.mjs`).
- Each entry of the line's `agents` gains the largest `peak_context` among the subagents of its type, from their own transcripts, as `token-report` reads a subagent's peak.
- A phase owner's line gains `context_warned: true` when the context hook warned that owner (its marker file under `tmp/cache/context-threshold/`), and leaves it out otherwise.
- A transcript that cannot be read leaves these fields out, as `agents` is left out today.

## 4. Where the figures come from

The server reads the store, the run lines file and the story files, and nothing else: no git and no other process.

- **The store's events:** each story's `done` event and its time, written when the runner merges the story or `npm run backlog -- done` marks it (`npm run backlog -- state-log <id>` shows them).
- **The store record** (`scripts/lib/run-queue-life.ts`): `changes` (section 1), `mergeWaitMs` (section 2), `spent` (each step's USD, window points, model, `shared`, `skipped`), `takenUp`, `stops`, and the size changes `firstEstimate` and `phasesRan` read (`scripts/lib/backlog-sizes.ts`).
- **The run lines** in the main checkout's `tmp/state/full-runs.jsonl` (`scripts/lib/full-runs-line.ts`): one line per top-level session of a story, with its `role`, `step`, `tag`, `start`, `end`, `wall_ms`, `heavy_wait_ms`, `test_wait_ms` (section 2), `peak_context` and `context_warned` (section 3), `cost_usd` and its change stats: `files_changed`, `lines_added`, `lines_removed`, `lines_modified`, `commits`, and `lines` by kind (code, test, grammar, meta, backlog, data, generated, other; each added, removed and moved). A worker's session is in its parent's `agents`, not a line of its own, so the panel never counts it twice.

A story missing one source shows `—` for the figures that source gives.

## 5. Which stories, in what order

- The panel lists the 20 done stories most recently done, newest first. A story's done time is the time of its last `done` event in the store. A done story with no `done` event (one done before the store began, on 2026-12-10) is never listed; on 2026-12-18, 178 done stories had one. Neither git nor the file's modified time gives the done time.
- The server reads the run lines again only when the size of `full-runs.jsonl` changes, and reuses them between polls.
- There are no sorting or filtering controls.
- The panel reads from a new GET route beside `/api/story` in `scripts/runner-ui.ts`, with its body type in `scripts/lib/runner-api.ts`, and refreshes on the page's backlog poll.

## 6. The row

One row per story, its cells in this order. A figure no source keeps shows `—`.

- **Story:** its id, with a small label when it is a refill story (its frontmatter has `standing`), a cloud run or a session build, as far as its file, record and run lines tell. A story whose kind they cannot tell gets no label.
- **Epic:** the epic's file name without `.md`, empty for a lone story.
- **Done:** its done time (section 5), as a date and time in the browser's local time.
- **Phases:** the phases it ran against its first estimate, as `3 / 3`. A rest phase counts, as refinement counts it.
- **Cost:** the sum of its `spent` USD in calculated points, formatted as the page's other costs are (`spend()` in `scripts/runner-ui/stage-view.ts`), with the count of unpriced steps when some have no USD. The dollars go in the cell's title.
- **Changes:** its recorded `changes` (section 1) as `14 files · +1,828 −312 ~290 · 9 commits`: files changed, lines added, removed and modified, and commits. The title gives its lines by kind.
- **Elapsed:** from `takenUp` to its done time, when both are known.
- **Waits:** the time it spent waiting on locks: its run lines' heavy-lock and test-slot waits plus its merge-lock wait, as one duration, each lock's share in the title. `—` when none of them is recorded.
- **Model · effort:** from the story file. A file with no `model` reads as `opus`, as the runner reads it.
- **Peak context:** the largest `peak_context` of its steps' run lines, in thousands of tokens (`182k`), marked when any phase owner's context crossed the threshold.
- **Stops:** the record's `stops`, empty for none.

The row also has an **Open** button that loads the story into the Story pane above, as a backlog click does; `/api/story` already serves a done story's file.

## 7. The expanded row

Clicking a row expands it, and clicking again collapses it. Several rows may be open at once, and a row stays open across polls. The breakdown opens with a table of the story's recorded lines by kind (added, removed and moved per kind, generated included as its own row; none for a story without `changes`), then has one line per step, in the order the steps ran: phases and the other steps (rebase, gate, fix, audit, retro, optimize, and an older story's planning steps) alike. A rest phase and a second run merger session are lines of their own. Each `spent` entry is matched to its run line by step and order. Each line shows:

- the step's name, with its tag when the run line has one (a run merger's `verify`);
- its cost in calculated points, from `spent`, else the run line's `cost_usd`;
- its window points, when `spent` keeps them;
- its model, when kept;
- its duration, the run line's `wall_ms`;
- its heavy-lock and test-slot waits, from its run line, when either is above zero;
- its peak context, marked when `context_warned`, with each agent type's peak in the title;
- its change stats from its run line, in the row's format, its lines by kind in the title. On a rebase step these include `main`'s commits, so the line says so in its title; the row's **Changes** never sums the steps;
- a mark on a `shared` entry, whose title says its window reading covers another slot's work too;
- a skipped step's reason (`skipped`), in place of its cost.

A step with only one source shows what that source keeps. The merge is a line of its own, after the last step, showing its merge-lock wait when recorded. A story with neither `spent` entries nor run lines expands to one line saying no steps were recorded.

## 8. Live lock waits

Each slot of a story under way in the runner UI shows its lock waits as they happen, read from files and never from git or another process:

- **Waiting now.** While the story's run worktree, or one of its unit worktrees, waits on the heavy lock or a test slot, the slot shows a marker naming the lock and how long it has waited so far. A waiting run's ticket file in the slots folder (`scripts/lib/heavy-lock.mjs`: its pid, when it asked, its checkout) tells it, and the holder files name what it waits behind, shown in the marker's title.
- **The merge lock.** While the runner waits for the merge lock (`withMergeLock`, `scripts/lib/runner-lock.ts`), it records in its runner lock, beside the step it records there, that the story waits for the merge lock and since when, and clears it once it has the lock. The slot shows that as a marker too.
- **The phase so far.** The slot shows the heavy-lock and test-slot waits of its current phase so far: the run log's entries for its checkouts asked since the phase began. It shows nothing when they are zero.
- The page refreshes them on its status poll.

## Definition of Done

- A story the runner merges records `changes` (section 1), also when its end resumes past the merge commit; a story marked done with `backlog done` records none; a record without `changes` still parses; and a git failure logs a `note:` and sets the story done without them. A test covers each, and one whose rebase brought in `main`'s lines shows they are not counted.
- A run of named test files that waited for a test slot is in the run log marked as a test run, a run line keeps `test_wait_ms`, `heavy_wait_ms` leaves test runs out, and a merged story records `mergeWaitMs`; a test covers each.
- A run line keeps `peak_context`, each `agents` entry its type's peak, and a phase owner's line `context_warned` when the hook warned it; a line whose transcript cannot be read leaves them out; a test covers each.
- The runner UI shows a **Done** panel under the Story pane listing the 20 done stories most recently done, newest first, by the time of their last `done` event in the store, a story with none left out; a test covers the order, the story with no event, and the limit.
- Each row shows the cells of section 6 in that order, with `—` for a figure no source keeps; a test renders a row from a story with `changes`, `spent` and run lines, and one from a story with none of the three.
- A row expands into the per-step lines of section 7 and collapses again, an open row stays open across a poll, and its **Open** button loads the story into the Story pane; a test covers each.
- A slot of a story under way shows a marker while its checkouts wait on the heavy lock, a test slot or the merge lock, with the time so far, and its current phase's waits so far; the runner records its merge-lock wait in its lock and clears it; a test covers each, from fixture ticket, holder and log files.
- The Done panel's route and the live waits run no git or other process; a test serves it from a checkout with no git.
- `docs/meta/procedures/queues.md#the-runner-ui` names the Done panel, the live waits and what they read, the merge step in `queues.md` names the `changes` and `mergeWaitMs` it records, and `planning.md#the-unit-cap` says test-slot waits are logged, each in the same commit as the code.
- `npm run typecheck` passes, and `npm run verify -- --changed` passes.
