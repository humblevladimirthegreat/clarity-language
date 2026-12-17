---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
Surfaces fixes made one case at a time to the user before they pile up: a listing of follow-up items that cluster on one source file, a refill step that turns a cluster with one cause into an idea, a phase-owner rule for the third fix of the same kind at one site, and a refinement section that shows both.

## Problem

On 2026-12-17 a review of `docs/backlog/follow-ups.md` found that about 25 of its 38 engine items came from seven causes, each one site that grows a case per shape. Examples: the solver's question handling in `solve-questions.ts`, the short-reply splices in `read-reply.ts`, and two label tables, the realizer's and the glosser's, drifting apart. Nothing in the workflow asked whether a fix was the same one made again:

- A follow-up item states its point fix (*extend row 28's pattern to a claim with a verb*).
- The follow-ups refill groups items by subsystem and writes one step per item.
- A phase owner never compares its fix with earlier ones.
- The retro measures tokens and time, and a repeated fix costs neither.

The user found the causes only by asking, after stories had been written for the point fixes. The signal was there earlier: on the follow-ups file of that morning (`git show 5bf173358^:docs/backlog/follow-ups.md`), two source files were each named by four items, `src/interpret/translate.ts` and `src/interpret/read-reply.ts`. Those are two of the causes the review found. No function name was shared by more than two items, so a match on functions would have missed both.

## Goals

1. A command lists the source files that three or more follow-up items name, so a refill and a refinement see a cluster as one thing.
2. The follow-ups refill writes a cluster whose items share one cause as an idea for the user, not as point stories.
3. A phase owner that makes the third fix of the same kind at one site still makes it, and also writes a root-cause idea and names it in its report.
4. The refinement report shows the user every root-cause idea and every cluster.

**Design authority:** *none*. No grammar, parser or engine change. It changes the follow-ups refill's steps, the phase report's lines, the conducting rules, and the refinement report.

## Design

**Clusters.** `npm run backlog -- follow-ups-prune --clusters` lists each hand-written source file under `src/` or `scripts/` that three or more items name in backticks (a path, with any `:line` cut off). It counts the items under `## Items` of the follow-ups epic's **Source:** file, and the items in the `**Items**` lists of stories not done (`storyQuotes`, `scripts/lib/backlog-standing.ts`). An item quoted by a story and still under `## Items` counts once. For each cluster it prints:
- the file;
- the names in backticks that the cluster's items share (functions, tables, rows);
- each item, as its number under `## Items` with its date and where it was found, or as the story that quotes it.

It writes nothing. It goes beside `--stale` in `pruneQuotedItems` and `staleItems` (`scripts/lib/backlog-standing.ts`) and their command spec, reusing their item parsing.

**The refill.** Before the owner splits the items into areas, it runs `--clusters` as it runs `--stale`. The checker of each cluster's area judges whether the cluster's items share one cause or only a busy file. A shared cause is one of:
- a list that grows a case per item;
- a splice or guard that each item extends;
- two tables that drift apart;
- a mechanism that each item works around.

A cluster with a shared cause is written as an idea in `docs/backlog/ideas/root-cause/`, by `ideas.md`:
- its Problem names the cause, with the items as evidence;
- its Sketch gives the general change;
- its Open questions include which open stories the change would trim.

Its items leave `## Items` as items made into an idea, and the refill's `S.md` lists such ideas first under *Ideas*. A cluster with no shared cause is grouped as before, and the checker's file says why it has none.

**Same fix again.** A phase owner whose fix adds another case to a site that grows one case per shape counts the earlier fixes of that kind at the site. Such a fix is any of:
- another row copying an existing row's pattern for another key;
- another entry in a list of allowed frames or keys;
- another exception to a guard;
- another branch of a splice.

The owner counts with `git log -L` on the site, `git log -S`, or `--clusters`. At the third, it still makes the fix, and it also writes a root-cause idea in `docs/backlog/ideas/root-cause/` naming the site, the earlier fixes with their commits or items, and the general change. Its phase report gains a line, `- Same fix again:`, naming each such idea, or `none`.

The runner reads the line as it reads *Inefficient* (`reportInefficient`, `scripts/lib/run-queue-state.ts`). It carries the line into the retro pack (`scripts/lib/token-report-retro.ts`) and the retro prompt (`scripts/lib/run-queue-prompts.ts`), beside *Inefficient*. A missing line reads as `none`, so reports written before the change still parse.

**Refinement.** `npm run backlog -- refine` gains a **shared causes** section. It lists each idea under `docs/backlog/ideas/root-cause/` that no epic names, whatever its age, and each cluster `follow-ups-prune --clusters` finds, for the user to turn into an epic or drop.

## Definition of Done

- `npm run backlog -- follow-ups-prune --clusters` lists each source file under `src/` or `scripts/` that three or more items name, with the shared names and the items, as the design says, and writes nothing; `--help` describes the flag.
- A test in `scripts/lib/backlog-standing.test.ts`: three items naming `src/interpret/read-reply.ts` give one cluster; two give none; a path under `docs/` gives none; an item under `## Items` that a story also quotes counts once.
- A test built from the items of `docs/backlog/follow-ups.md` at commit `5bf173358^` lists clusters at `src/interpret/translate.ts` and `src/interpret/read-reply.ts`.
- The refill section of `docs/backlog/epics/follow-ups.md` and `backlog.md#follow-ups-refill` say that the owner runs `--clusters` beside `--stale`, and that a cluster whose items share one cause becomes a root-cause idea, as the design says.
- `docs/meta/procedures/ideas.md` names `docs/backlog/ideas/root-cause/` and what goes in it.
- `docs/meta/procedures/conducting.md` states the same-fix-again rule in a section the owner's end-of-phase tasks print (`npm run -s procedure -- conducting hand-off` and `land-story` both show it).
- `docs/meta/procedures/runs.md#phase-report` and `.claude/agents/phase-owner.md` (*Phase report*) list the `- Same fix again:` line.
- The runner reads the line, with a missing line read as `none`, and the retro pack and retro prompt carry it beside *Inefficient*, with tests beside `reportInefficient`'s and in `scripts/lib/token-report-retro.test.ts`.
- `npm run backlog -- refine` prints the **shared causes** section, with a test in `scripts/lib/backlog-refine.test.ts`, and `backlog.md#refinement` lists the section.
- The header of `docs/backlog/follow-ups.md` asks an item to name the function and its source file in backticks.
- `npm run verify -- --changed` passes.
