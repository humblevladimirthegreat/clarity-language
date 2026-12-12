---
{
  "epic": null,
  "after": [],
  "related": [
    "runner-parallel-slots"
  ],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ],
  "cloud": true
}
---
Make `npm run backlog -- next` and the runner UI's **next** badge say which story starts **when each story under way ends**, one line per story under way, in place of one name that only holds once every story under way has finished.

**Design authority:** none. This is runner tooling only, and the runner's own pick (`pickStory`) does not change. `docs/meta/procedures/backlog.md` and `docs/meta/procedures/queues.md` change in the same commit as the code (see **Docs**).

## Today

`next` names the story the runner takes up **once the stories under way finish** (`nextUp` in `scripts/lib/backlog-queue.ts`; `nextLines` in `scripts/backlog.ts`). It counts every story under way as merged, then picks. With `parallel` above `1`, the slots don't all free at once, so that name is often not what the next free slot starts:

- The same-epic slot check holds back every story of the epic of a story still under way. With `fail-loudly-interpret` (epic `fail-loudly.md`) and `simplify-reference-binding` (epic `simplify-reference.md`) under way, `next` named `fail-loudly-data-site`. If `binding` ended first, though, the free slot could take no `fail-loudly.md` story while `interpret` runs, and would start a story of another epic.
- The area preference (`areaFirst`) lets a lower-priority story with free areas start before a higher one that shares an area with a story under way. `next` counts every story under way as finished, so it frees every area and never shows this. That is how `fail-loudly-interpret` (p7) started ahead of p4–p6 of its own epic, with no view having predicted it.
- `next --count` (`queueAhead`) and `next` disagree with no line saying why. Under `"prioritize": "largest"`, `--count` listed `simplify-reference-forms` (size 3) first. `next` skipped it because its `after` names `simplify-reference-binding`, still under way, and named `fail-loudly-data-site` instead. `next --count 2 --explain` shows the `prioritize` line, but plain `next` shows neither the skip nor its reason.

`next --slots` (`fillSlots`) shows a free slot's pick correctly, but when every slot is full it shows no pick at all.

## The change

### 1. One pick per story under way

A new function in `scripts/lib/backlog-queue.ts`, beside `nextUp`, returns one pick per story in a slot: the story `pickStory` returns with that story counted as merged (status `done`, as `queueAhead` counts it) and every other story under way still busy. That means the slot checks, the area preference with its fallback, `prioritize` and `after` all apply as the runner applies them when that slot frees. A held story that waits off a slot, a story in the cloud and an interactive claim stay under way in every case and get no line of their own, since they take no slot. A stopped story in a slot gets a line saying it frees only after `resume`, with no pick. Each pick keeps its `RankedNext` result and its fallback, so `--explain` can print its walk.

With no story in a slot, there is one pick, today's `pickStory` result. With a free slot, `next --slots` already shows its pick; `next` prints that pick first, marked as starting now, before the per-slot lines.

### 2. `next`

`next` prints one line per case:

```
when fail-loudly-interpret ends: fail-loudly-data-site (fail-loudly.md, p4)
when simplify-reference-binding ends: simplify-hooks-relations-readings (simplify-hooks-relations.md, p0.25), sharing area engine with fail-loudly-interpret
```

A pick the area preference fell back to names the shared area and the story that holds it, as `next --slots` does now. A pick `prioritize` took out of priority order gets its `prioritize` line. `--explain` prints each case's walk indented under its line (`explainLines`), and each story skipped through `after` on a story still under way, with that story. With nothing under way, `next` prints one bare line as today.

`nextUp` stays only where something still needs "once every story under way finishes". Otherwise it goes, along with its `after`-skip logic, which the per-case pick makes redundant: a story waiting on another story still under way is held by `pickStory`'s readiness in that case.

### 3. `next --count`

`--count N` lists N stories as today, but `under way:` lines and the list start from the per-case picks: it runs the case for the story under way that the forecast expects to end first (the one furthest through its phases, from the store; ties go to the earliest taken up), names that assumption on a line above the list, then goes on with `queueAhead` from there. Any rule that keeps `--count`'s first pick and `next`'s matching line the same is fine; the test is that they never disagree without a printed reason.

### 4. The runner UI

The **next** badge (`nextBadge` in `scripts/runner-ui/cards.ts`, set from `view.nextUp` in `scripts/runner-ui/backlog-panel.ts`) goes on each story picked in a case, with a title naming the story under way whose end starts it. Each slot card shows **next when this ends: `<id>`**. A story picked in more than one case gets one badge whose title names each case.

## Tests

In `scripts/lib/backlog-queue.test.ts`, on a backlog built in the test:

- two stories under way in different epics, each with a ready sibling: each case picks the story outside the epic of the story still under way;
- a ready higher-priority story that shares an area with the story still under way, and a lower one that doesn't: the case picks the lower one, and a case where every ready story shares an area names the fallback and its shared area;
- a story `after` one under way: it is picked in the case where that story ends and in no other;
- `prioritize` set: the case's pick and its `prioritize` line match `pickStory`'s;
- nothing under way: one pick, equal to `pickStory`'s;
- a stopped story in a slot: its line has no pick;
- `next --count 1`'s pick equals the `next` line for the story it names as ending first.

## Docs

- `docs/meta/procedures/backlog.md#ready-and-next` and the `next` row of `#commands-and-checks`: `next` prints one pick per story under way, what each case counts as merged and busy, and how `--count` picks its case.
- `docs/meta/procedures/queues.md#slots`: one sentence pointing to `next` for what each slot starts when it frees; the runner UI section: the badge's per-case title and the slot card's line.

## Definition of Done

- `npm run backlog -- next` prints one line per story in a slot, each naming the story that starts when that one ends, with its fallback area and `prioritize` reason when they apply, and one bare line with nothing under way.
- `next --explain` prints each case's walk and each story skipped for an `after` on a story still under way.
- `next --count N`'s first pick never differs from the matching `next` line without a printed reason.
- The runner UI shows the **next** badge per case with its title, and each slot card names the story that starts when it ends.
- The tests under **Tests** pass, and `npm run verify --changed` reports nothing new.
- `backlog.md` and `queues.md` say what the code does, in the same commit as the code.
