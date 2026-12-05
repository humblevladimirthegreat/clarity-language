# Parallel planning in the run queue

**Status:** IDEA, 2026-12-05. User decisions, 2026-12-05: the planner trial is dropped as part of this; keeping planning experiments for units is left out for now; the planner fans out the research itself; a small ticket is one that fits one phase with no ordering between its units, and it runs through `npm run conduct` on a minimal one-phase plan; the model plan check is dropped and the scripted checks stay; research units are capped at the unit cap.
**Related:** `queues.md` (the loop, the planner, the plan checker, planner trial), `planning.md`, `runs.md`, `.claude/agents/planner.md`, `.claude/agents/plan-checker.md`, `scripts/run-queue.ts`

## Problem

Planning a ticket is one long serial stretch before any unit runs. A single planner session reads the proposal, surveys the code, writes the plan, and then waits on a checker that did not see what it read. Three costs follow:

- **The survey is serial.** The planner reads each area the ticket touches in turn, in one context. The questions are mostly independent (which shapes exist, which rows a file holds, where a rule is implemented), so they could be answered at once, and the planner would keep only the answers.
- **A small ticket pays for a whole run.** A ticket that turns out to be a few units still gets a full plan, a check, a plan budget check, a conductor and a phase report. The overhead can cost more than the work.
- **The check delays every plan to catch a few.** The checker reads the plan and the code again, and a `revise` adds a planner round and a second check. A wrong plan that slips through costs a `BLOCKED` phase or a follow-up ticket, which the queue already knows how to handle.

## Sketch

1. **Parallel research.** The planner starts by listing the questions the plan depends on, then sends them out through its own Agent tool as read-only research units at once, at most the [unit cap](../../meta/procedures/planning.md#the-unit-cap) of them. Each returns a short answer with the paths and line numbers behind it, written to a file the planner reads. The planner writes the plan from the answers and reads source itself only where two answers disagree.

2. **Small tickets are built at once.** A ticket is small when its units fit one phase under the unit cap and need no ordering between them. For one, the planner writes a minimal one-phase plan (the units and their briefs, without the rest of a plan's prose), and the queue hands it to `npm run conduct` straight away, with no plan budget check. The conductor's rules, its phase report and the phase budget check work as now.

3. **No model plan check.** The queue goes from the planner's commit to the first phase. The mechanical part of the check stays as a script with no model: every phase parses with `npm run brief`, cites resolve, named paths exist, the unit cap holds. The `plan-checker` agent is removed. Before the trial's data goes (item 4), its `rounds` results in the queue file are read once, to confirm that the issues the checker raised were mostly ones the script catches.

4. **No planner trial.** The trial goes with the check: each of its sides relies on the other model checking its plan, and it plans every ticket twice. The queue plans each ticket once, with the model `planner.model` names. `settings.trial`, the trial worktree, the judge and the `results` list are removed from the queue file, the script and `queues.md`.

**Example:** the `grammar-tables-close-tables` ticket was planned as four shapes, 27 rows, in 7 phases. With this idea, one research unit per shape surveys its rows at the same time, and the planner writes the plan from their answers. A ticket for one shape of five rows would get a one-phase plan and run at once.

## Open questions

None open.

## Not yet

- **Keeping planning experiments for units to copy.** The 15 planner sessions recorded in `tmp/state/full-runs.jsonl` (12 tickets, all grammar-tables) show nothing worth keeping: two tickets wrote probes, four scripts in all under `tmp/scratch/`, and each one counted or listed things to size the plan. No planner tried the change itself on a case. Worth another look if planners start doing that, or once tickets of another kind have run.

## Non-goals

- Planning several tickets at once. Each ticket is still planned from `main` as the last run left it, so the next ticket's planning waits for the merge.
