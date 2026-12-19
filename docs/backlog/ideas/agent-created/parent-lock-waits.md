# Count a unit worktree's waits on its parent's lock

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from one follow-up item that needs a new row kind in a shared log.

**Related:** [`scripts/engine-diff.ts`](../../../../scripts/engine-diff.ts) (`waitForParentLock`), [`scripts/lib/heavy-lock.mjs`](../../../../scripts/lib/heavy-lock.mjs) (`logHeavyRun`), [`scripts/lib/token-report-story.ts`](../../../../scripts/lib/token-report-story.ts) (`phaseLines`, `HeavyRun`).

## Problem

- 2026-12-18 (retro of `prose-in-step-judge-intermediate-1.md`): the *Phases* line of `token-report --story` (the `heavy` filter near line 651 of `scripts/lib/token-report-story.ts`) gave "heavy lock: waited 1.8 min over 22 runs" for this story, while its leaves' `engine-diff -- --diff` and `verify --changed` calls in unit worktrees printed `waiting for a build or checks in the parent checkout to finish` and C11g's four diffs took 21 minutes for about 3 minutes of running; the count seems to leave out the unit worktrees' waits on the parent's lock.

The cause, on 2026-12-18: `phaseLines` (line 637) counts the rows of `tmp/state/heavy-runs.jsonl` whose checkout is the run worktree or one of its unit worktrees (`runCheckout`, line 625), so a unit's own waits on the heavy lock are counted. The wait that prints that line is another one: `waitForParentLock` (`scripts/engine-diff.ts:369`, called at lines 503 and 553) takes the parent checkout's lock shared with a plain `flock` and logs nothing. Only `logHeavyRun` (`heavy-lock.mjs:873`) writes the log, for runs that take the heavy lock.

## Sketch

`waitForParentLock` times its blocking `flock` and appends a row for it to the heavy-run log, through a function `heavy-lock.mjs` exports beside `logHeavyRun`; `phaseLines` adds `parent lock: waited N min over M waits` to the *Phases* line. A test in `scripts/engine-diff.test.ts` (the fake `FlockRun` at line 391) and one in `scripts/lib/token-report-story.test.ts`.

## Open questions

1. **The row's shape.** Seven files read `heavy-runs.jsonl` (`token-report-story.ts`, `token-report-around.ts`, `machine-load-report.ts`, `live-locks.ts`, `run-stats-backfill.ts`, `heavy-lock.mjs`, `token-report.mjs`), and `readRunLog` (`token-report-story.ts:366`) throws on any `kind` but `test`. (a) A row `kind: "parent"` with `waitedMs` and `ranMs: 0`, each reader taught to skip or count it; (b) a log of its own, `tmp/state/parent-waits.jsonl`, read only by the token report. **Recommendation:** (b): no reader of the heavy-run log changes, and the token report is the one consumer (confidence: medium).
2. **The `verify --changed` wait.** The item says the scoped checks printed the line too; only `engine-diff` prints it today. Whether a scoped check in a unit worktree waits on the parent's baseline in silence (`readUnitBaseline`, `scripts/lib/unit-baseline.ts:75`) and needs the same count.
