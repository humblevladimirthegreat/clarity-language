# Definition of Done: a verify line that still runs once the work is committed

**Status:** IDEA (2026-12-20). From two follow-ups of the retro of `tooling-follow-ups-2026-12-17.md`, taken up by the refill `follow-ups-refill-2026-12-20` (area 4).

**Related:** [conducting](../../../.runner/node_modules/story-runner/docs/conducting.md#commits) (the phase's checks), [planning](../../../.runner/node_modules/story-runner/docs/planning.md#what-a-plan-holds); code `scripts/lib/verify.ts` (`cleanTreeLine`), `scripts/verify.ts`.

## Problem

Most stories end their **Definition of Done** with `npm run verify -- --changed`. A phase owner commits each cluster as it goes, so by the time it runs the Definition of Done before it reports `DONE`, the tree is clean, and `verify --changed` fails by design: `cleanTreeLine` (`scripts/lib/verify.ts:338`) prints `verify --changed: FAIL, nothing uncommitted, so there is nothing to check` and points to `npm run verify -- --since main`. That fail was the user's request of 2026-12-14 (commit `d085bbaaf`), so a scoped check never prints a PASS that checked nothing. The owner then lets the phase's full `verify` stand in for the line, which no procedure says it may.

The line keeps coming back because the writers of stories put it there:

- The refill steps of the standing epics `follow-ups.md` (synthesizer step 3, "and `npm run verify -- --changed` once, last"), `hygiene.md` and `optimization.md`, and the stories of `agent-ideas.md`.
- 18 open stories carry it today as a Definition of Done bullet, `recall-baseline.md` (line 35) among them; the four stories the first follow-up named (`engine-`, `grammar-`, `procedure-` and `realizer-follow-ups-2026-12-17.md`) are done.

A refill may not edit its own epic, so the epics' steps are the user's to change.

## Sketch

Pick one line that holds after the phase's commits, then change the writers and the open stories in one pass:

- **(a) `npm run verify -- --since main`** in every Definition of Done, and in each standing epic's synthesizer step. It checks the branch's commits, scoped as `--changed` is, so it passes or fails on the story's own work.
- **(b) The full `verify`, named once.** The phase's end already runs it (`conducting.md#commits`), so the Definition of Done names none and says the full run is its check.
- **(c) `verify --changed` checks the branch on a clean tree.** With nothing uncommitted and HEAD past main, it runs as `--since main` and says so, instead of failing. This reverses part of the 2026-12-14 request, which asked only that it never PASS on nothing; it would still fail with HEAD at main.

## Open questions

1. Which line? (a), (b) or (c). **Recommendation:** (a), medium: it keeps a scoped check the owner can rerun cheaply, needs no change to `verify`, and the user's rule for `--changed` stands. (b) loses the scoped rerun; (c) changes a behaviour the user set.
2. Who changes the epics' steps and the 18 open stories? The epics are the user's; the stories could be one `meta-doc` pass (about 20 files, past that kind's 5-file cap, so `other`, `review`).
