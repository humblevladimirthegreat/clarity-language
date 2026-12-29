# Planning experiments for units to copy

**Status:** IDEA, 2026-12-05. The rest of an earlier version shipped on 2026-12-05 and is owned by [queues.md](../../../.runner/node_modules/story-runner/docs/queues.md): the planner's parallel research, small tickets, the scripted plan check in place of the plan checker, and no planner trial. User decision, 2026-12-05: keeping planning experiments is left out for now.
**Related:** [queues.md](../../../.runner/node_modules/story-runner/docs/queues.md#the-phase-owner), `.claude/agents/planner.md` and `scripts/lib/plan-check.ts` (both gone)

## Problem

When a ticket's units repeat one shape (a batch of rows per unit, a page per unit), each unit works the same pattern out for itself from the plan's prose. If the planner had tried the change on one case, that case could be the units' starting point.

Planners do not do this now, so there is nothing to keep. The 15 planner sessions recorded in `tmp/state/full-runs.jsonl` on 2026-12-05 (12 tickets, all grammar-tables) show two tickets that wrote probes, four scripts in all under `tmp/scratch/`, and each one counted or listed things to size the plan. No planner tried the change itself on a case.

## Sketch

When a ticket's units repeat one shape, the planner does the first instance as real work and commits it on the run branch: one row converted, one page restructured. Each unit's brief cites it by path: *do the same for these rows*. It has passed the build, units get it with the branch, and nothing needs storing or cleaning up. The planner's research units are read-only, so the worked case comes from the planner itself.

A measuring probe (a count, a listing, a tool's dry run) is not kept: its answer goes into the plan as a fact with its paths and line numbers.

## Open questions

1. **Is it worth asking planners to do this?** It adds source edits to planning, before any conductor or phase report. Worth another look once tickets of another kind than grammar-tables batches have run, or if retros show units of one phase each spending turns on the same pattern. No basis to choose yet.

2. **Does a committed worked case anchor the units on a wrong approach?** It was made at planning time, with less context than a unit has. The brief could say a unit that finds the case wrong fixes it and reports so. No basis to choose yet.

3. **Does the planner editing source need a limit?** Options: one instance per shape and no more; whatever the planner judges it needs to size the ticket. **Recommendation:** one instance per shape, **medium**. More than that is a unit's work, done without a brief or a phase report.
