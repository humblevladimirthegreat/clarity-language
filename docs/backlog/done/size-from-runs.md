---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 4,
  "defer_until": null,
  "reload": true,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
**Design authority:** this story, from the user's answers of 2026-12-17: sizes are kept by the retro and scripts with no user step, and each size change is an event in the store; phase 1's owner corrects its own story's size from its map, and the retro alone resizes other stories.

## Problem

A story's `size` is set once, when it is written, and nothing corrects it. Of 200 done stories with a size, 89 ran exactly to it, 81 under and 30 over. The misses cluster: 13 ran two or more phases over, nearly all of them settling differences between pages and the engine or threading a change through many engine call paths (`rulings-hooks-and-joins` 4 → 11, `rulings-knowing-frames` 5 → 9, `gap-classes-row-checks` 2 → 5). When `prose-in-step-judge-beginner` ran 6 phases on size 3, its siblings kept their sizes until a session resized them by hand.

A resize by hand also overwrites the first estimate. The refinement report's `size against spent` then compares the phases with the corrected number, and the first estimate's error, which is what a writer learns from, is lost.

Two causes repeat in the overruns' phase reports. Phase 1's map fills the phase when the work crosses several engines or its work list is a scan's count rather than a tool's verdict (`forms-by-id`: about 140k before the first edit, and call chains the count did not show). And a closing phase follows when the rebase brings new row checks (`prose-in-step-judge-beginner`, phase 6).

Phase 1's map already sizes each cluster in tokens, so a large miss is often visible at phase 1, yet nothing reads that forecast. `forms-by-id`, size 3, ran until the phase cap parked it and was split there, after the phases a split at preflight would have saved.

## Goals

- A story that ran far from its size corrects the sizes of the open stories that do the same kind of work, with no user step.
- A story's own size is corrected from its map at phase 1, and a story whose map shows it will pass the phase cap raises its split at preflight, before any edit.
- Every size change is an event in the store, so a story's first estimate, its map forecast, its final size and the phases it ran can each be read, and the writer's error reads apart from the map's.
- A writer sizes a new story from finished stories like it and from the fixed phases its kind of work costs.

## Design

**The first estimate.** A story's *first estimate* is the old size of its first `resize` event, or, when that old size was `null`, the new size that event set; with no `resize` event it is the story's `size`. A phase-1 resize therefore never hides the writer's miss: a story written at 3, resized to 7 by its map and run in 7 still ran far from its first estimate.

**The trigger.** A story *ran far from its size* when the phases it ran, counted as `size against spent` counts them (a rest phase included), differ from its first estimate by two or more, or are at least twice it. A story with no first estimate never triggers.

**The candidates.** `npm run backlog -- resize-candidates <id>` prints, for a story that ran far from its size, its first estimate, its map forecast if phase 1 made one, and the phases it ran, then each open story of its epic that is not under way, with its size and the size the ratio gives it (the size times the phases ran over the finished story's first estimate, rounded up, at least 1). With `--all` it also lists every other open story not under way, with its epic and part line, so the same kind of work can be found outside the epic. For a story that did not run far, it says so. It writes nothing.

**Who resizes.** Phase 1's owner resizes its own story from its map (below), and nothing else. Every other story is resized by the retro. When the story triggered, the runner names the candidates in the retro's prompt. The retro reads them with the run's phase reports, phase 1's `- Resized:` line among them, and resizes each open story that does the same kind of work as the finished one: the same Definition of Done over other pages or sets (a series), or the same cause of cost (settling differences on rows, threading a value through engine call paths, a hand judgment on each item of a large list). It may give another size than the ratio's, and leaves a story alone when the overrun came from an incident that story will not meet (a red gate, a rebase onto new checks, a crash). When phase 1's map forecast came close to the phases run, the miss was the writer's, and the same kind of story is sized like it; when the map missed too, the cost the map could not see (call chains a count hid, a hand judgment per item) is what the retro looks for in the candidates. Its idea file names each story it resized or left alone, with a clause on why. It never resizes a story under way.

**The retro gate.** A story that ran far from its size counts as unusual in `retroGate` (`scripts/lib/retro-gate.ts`), so a story done in one phase on a size of 3 still gets its retro. `skipRetro`, on the story or in the settings, still skips it, and then nothing is resized.

**The command.** `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY]` is the one way to change a story's `size` once its file is on `main`. It changes the `size` line alone and commits the file alone on `main` through `commitFiles` (`scripts/lib/main-commit.ts`), as `decide` does, then records one `resize` event: the old and the new size, who made it (`--by` as `priority` takes it), the reason, and with `--after` that story with its size and the phases it ran. For the story whose run the caller is in, it changes the file in that run's checkout and commits it on the run branch instead, with the same event. A writer still sets the first `size` in the file when writing the story, with no event.

**Phase 1 forecasts from its map.** Once phase 1's owner has mapped the story, it forecasts the phases from its clusters' sizes (`outline --cluster`): the contexts its clusters need, plus the fixed phases that apply (*Sizing at the start*, below). It resizes its own story with `resize` when the `size` is `null`, or when the forecast differs from the `size` as the trigger measures (by two or more, or at least twice it); otherwise it leaves the size alone. The reason names the map: the clusters and their sizes, and the cost that drove the forecast. The event records that it came from phase 1 of the story's own run, which makes its new size the story's *map forecast*. Only phase 1 forecasts; a later owner's handoff carries the work left, and the retro reads the gap.

**A forecast past the cap.** When the forecast passes [`phaseCap`](../../meta/procedures/queues.md#standing-keys), phase 1's owner parks at preflight, before any edit, with one decision in the shape the phase cap's park takes: split the work into stories of its own, the recommendation naming which clusters each new story takes, or raise `phaseCap`. The map goes into the handoff, so the phase that follows the answer starts from it.

**The `- Resized:` line.** Phase 1's report gains a `- Resized:` line: the old and the new size and the cost the map found, or `none`. When it resized, the line also names each open story of the epic that the owner judges does the same kind of work, as a hint for the retro; the owner resizes none of them and reads no more of them than their titles and Definitions of Done.

**What the record shows.** `backlog show` prints each size change under `size`, a phase-1 resize marked as the map forecast. `size against spent` gives each done story its first estimate, its map forecast when phase 1 made one, its final size, and the phases it ran, so the writer's error, the map's and the resizer's read apart.

**Sizing at the start.** The sizing rules gain the fixed phases: one for the map when the work crosses more than one engine or its work list is a scan's count rather than a tool's verdict, and one for the close when the story changes grammar rows. A story in a series whose first story is done is sized from the phases that one ran, per item. `npm run backlog -- size-hint <id>` prints the done stories of the same epic, and those with the same areas and effort, each with its first estimate, its map forecast and the phases it ran; `new` prints the hint after writing the story.

## Definition of Done

- `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY]` changes the story's `size` line alone, commits its file alone on `main`, and records one `resize` event with the old and the new size, who made it, the reason, the `--after` story with its size and phases, and, from the story's own run, the phase it was made in; a test covers the commit and the event.
- `resize` is refused, with nothing written, for a story under way other than the caller's own run, a size below 1, a missing reason, and a story whose file is not on `main`; a test covers each refusal.
- For the story whose run the caller is in, `resize` commits the file on the run branch and records the same event; a test covers it.
- `npm run backlog -- show` prints a story's size changes, each with its old and new size, who made it, the `--after` story and the reason, a phase-1 resize marked as the map forecast.
- `npm run backlog -- doctor` reports a story whose file's `size` differs from the new size of its last `resize` event.
- `npm run backlog -- resize-candidates <id>` prints the trigger's verdict against the first estimate, the map forecast when there is one, the open stories of the epic not under way with their sizes and ratio sizes, and with `--all` every other open story not under way; a test covers a story that ran over, one that ran under, one that did not run far, one resized at phase 1 and run to its new size (still far from its first estimate), one whose `null` size phase 1 set (measured from that size), and a story under way left out.
- `retroGate` counts a story that ran far from its size as unusual, and `skipRetro` still skips it; a test covers both.
- The runner names the candidates in the retro's prompt when the story ran far from its size, and names none otherwise.
- `.claude/agents/retro.md` states the resize step (judging the same kind of work, `resize` with `--after`, leaving alone an overrun from an incident, never a story under way, each choice named in the idea file, phase 1's `- Resized:` line read as a hint and as the map's forecast), and names `resize` as the one backlog write the retro makes.
- [Retro and optimize](../../meta/procedures/queues.md#retro-and-optimize) and [the retro gate](../../meta/procedures/queues.md#the-retro-gate) state the resize step and the new unusual case.
- The refinement report's `size against spent` gives each done story its first estimate, its map forecast when phase 1 made one, its final size and the phases it ran.
- `npm run backlog -- size-hint <id>` prints the done stories of the same epic, and those with the same areas and effort, each with its first estimate, its map forecast and the phases it ran, and `new` prints it after writing a story.
- [Sizing a story](../../meta/procedures/planning.md#phases) states the fixed phases for the map and the close, the series rule, the trigger against the first estimate, that phase 1's map forecast corrects the story's own size, and that the retro keeps other stories' sizes from then on.
- [Frontmatter fields](../../meta/procedures/backlog.md#frontmatter-fields) says `size` changes only through `resize` once the story's file is on `main`, and [the store](../../meta/procedures/backlog.md#story-state-files) names the `resize` event.
- The phase owner's map step ([conducting](../../meta/procedures/conducting.md) and `.claude/agents/phase-owner.md`) says phase 1 forecasts the phases from its map and resizes its own story with `resize` when the size is `null` or the forecast differs from it as the trigger measures, the reason naming the clusters; parks at preflight, before any edit, with the split-or-raise decision when the forecast passes `phaseCap`, the map in the handoff; and resizes no other story.
- [The phase report](../../meta/procedures/runs.md#phase-report) and the phase owner's report template name phase 1's `- Resized:` line (the old and the new size and the cost the map found, or `none`, and the open stories of the epic the owner judges do the same kind of work), and the runner's report check accepts it; a test covers a phase-1 report with the line and one with `none`.
- A change to the record's schema raises the store's version with its upgrade step, and `npm run backlog -- migrate` (the dry run) passes.
- `npm run verify -- --changed` passes.
