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
**Design authority:** this story, from the user's answers of 2026-12-17: sizes are kept by the retro and scripts with no user step, and each size change is an event in the store.

## Problem

A story's `size` is set once, when it is written, and nothing corrects it. Of 200 done stories with a size, 89 ran exactly to it, 81 under and 30 over. The misses cluster: 13 ran two or more phases over, nearly all of them settling differences between pages and the engine or threading a change through many engine call paths (`rulings-hooks-and-joins` 4 → 11, `rulings-knowing-frames` 5 → 9, `gap-classes-row-checks` 2 → 5). When `prose-in-step-judge-beginner` ran 6 phases on size 3, its siblings kept their sizes until a session resized them by hand.

A resize by hand also overwrites the first estimate. The refinement report's `size against spent` then compares the phases with the corrected number, and the first estimate's error, which is what a writer learns from, is lost.

Two causes repeat in the overruns' phase reports. Phase 1's map fills the phase when the work crosses several engines or its work list is a scan's count rather than a tool's verdict (`forms-by-id`: about 140k before the first edit, and call chains the count did not show). And a closing phase follows when the rebase brings new row checks (`prose-in-step-judge-beginner`, phase 6).

## Goals

- A story that ran far from its size corrects the sizes of the open stories that do the same kind of work, with no user step.
- Every size change is an event in the store, so a story's first estimate, its final size and the phases it ran can each be read.
- A writer sizes a new story from finished stories like it and from the fixed phases its kind of work costs.

## Design

**The trigger.** A story *ran far from its size* when the phases it ran, counted as `size against spent` counts them (a rest phase included), differ from its `size` by two or more, or are at least twice it. A story with no size never triggers.

**The candidates.** `npm run backlog -- resize-candidates <id>` prints, for a story that ran far from its size, its size and the phases it ran, then each open story of its epic that is not under way, with its size and the size the ratio gives it (the size times the phases ran over the finished story's size, rounded up, at least 1). With `--all` it also lists every other open story not under way, with its epic and part line, so the same kind of work can be found outside the epic. For a story that did not run far, it says so. It writes nothing.

**Who resizes.** The retro. When the story triggered, the runner names the candidates in the retro's prompt. The retro reads them with the run's phase reports and resizes each open story that does the same kind of work as the finished one: the same Definition of Done over other pages or sets (a series), or the same cause of cost (settling differences on rows, threading a value through engine call paths, a hand judgment on each item of a large list). It may give another size than the ratio's, and leaves a story alone when the overrun came from an incident that story will not meet (a red gate, a rebase onto new checks, a crash). Its idea file names each story it resized or left alone, with a clause on why. It never resizes a story under way.

**The retro gate.** A story that ran far from its size counts as unusual in `retroGate` (`scripts/lib/retro-gate.ts`), so a story done in one phase on a size of 3 still gets its retro. `skipRetro`, on the story or in the settings, still skips it, and then nothing is resized.

**The command.** `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY]` is the one way to change a story's `size` once its file is on `main`. It changes the `size` line alone and commits the file alone on `main` through `commitFiles` (`scripts/lib/main-commit.ts`), as `decide` does, then records one `resize` event: the old and the new size, who made it (`--by` as `priority` takes it), the reason, and with `--after` that story with its size and the phases it ran. For the story whose run the caller is in, it changes the file in that run's checkout and commits it on the run branch instead, with the same event. A writer still sets the first `size` in the file when writing the story, with no event.

**Phase 1 sets an open size.** When phase 1's owner maps a story whose `size` is `null`, it sets the size from its map with `resize`, the reason naming the map.

**What the record shows.** `backlog show` prints each size change under `size`. `size against spent` gives each done story its first estimate (the old size of its first `resize` event, else its size), its final size, and the phases it ran, so the writer's error and the resizer's read apart.

**Sizing at the start.** The sizing rules gain the fixed phases: one for the map when the work crosses more than one engine or its work list is a scan's count rather than a tool's verdict, and one for the close when the story changes grammar rows. A story in a series whose first story is done is sized from the phases that one ran, per item. `npm run backlog -- size-hint <id>` prints the done stories of the same epic, and those with the same areas and effort, each with its first estimate and the phases it ran; `new` prints the hint after writing the story.

## Definition of Done

- `npm run backlog -- resize <id> <n> --reason TEXT [--after STORY]` changes the story's `size` line alone, commits its file alone on `main`, and records one `resize` event with the old and the new size, who made it, the reason, and the `--after` story with its size and phases; a test covers the commit and the event.
- `resize` is refused, with nothing written, for a story under way other than the caller's own run, a size below 1, a missing reason, and a story whose file is not on `main`; a test covers each refusal.
- For the story whose run the caller is in, `resize` commits the file on the run branch and records the same event; a test covers it.
- `npm run backlog -- show` prints a story's size changes, each with its old and new size, who made it, the `--after` story and the reason.
- `npm run backlog -- doctor` reports a story whose file's `size` differs from the new size of its last `resize` event.
- `npm run backlog -- resize-candidates <id>` prints the trigger's verdict, the open stories of the epic not under way with their sizes and ratio sizes, and with `--all` every other open story not under way; a test covers a story that ran over, one that ran under, one that did not run far, and a story under way left out.
- `retroGate` counts a story that ran far from its size as unusual, and `skipRetro` still skips it; a test covers both.
- The runner names the candidates in the retro's prompt when the story ran far from its size, and names none otherwise.
- `.claude/agents/retro.md` states the resize step (judging the same kind of work, `resize` with `--after`, leaving alone an overrun from an incident, never a story under way, each choice named in the idea file), and names `resize` as the one backlog write the retro makes.
- [Retro and optimize](../../meta/procedures/queues.md#retro-and-optimize) and [the retro gate](../../meta/procedures/queues.md#the-retro-gate) state the resize step and the new unusual case.
- The refinement report's `size against spent` gives each done story its first estimate, its final size and the phases it ran.
- `npm run backlog -- size-hint <id>` prints the done stories of the same epic, and those with the same areas and effort, each with its first estimate and the phases it ran, and `new` prints it after writing a story.
- [Sizing a story](../../meta/procedures/planning.md#phases) states the fixed phases for the map and the close, the series rule, the trigger, and that the retro keeps sizes from then on.
- [Frontmatter fields](../../meta/procedures/backlog.md#frontmatter-fields) says `size` changes only through `resize` once the story's file is on `main`, and [the store](../../meta/procedures/backlog.md#story-state-files) names the `resize` event.
- The phase owner's map step ([conducting](../../meta/procedures/conducting.md) and `.claude/agents/phase-owner.md`) says phase 1 sets a `null` size from its map with `resize`.
- A change to the record's schema raises the store's version with its upgrade step, and `npm run backlog -- migrate` (the dry run) passes.
- `npm run verify -- --changed` passes.
