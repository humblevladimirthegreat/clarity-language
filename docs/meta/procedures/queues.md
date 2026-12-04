# Run queues (editors)

How to plan and run a series of proposals one after another without a session watching: `npm run run-queue` takes each entry of a queue file, has an agent write its ready plan, has another check it, runs it as a [full run](full-execution.md), merges it into `main`, and goes on to the next. It stops only for what needs the user. Read this page before writing a queue file or starting, stopping or resuming a queue.

## When to use one

Use a queue for work that splits into many plans of the same kind, where each plan can only be written once the one before it has landed, because it builds on that plan's code. Plans written all at once would go stale; a queue plans each one from the code as it stands. One plan on its own needs no queue: run it as [full-execution.md](full-execution.md) says.

## The queue file

A queue is a JSON file under `docs/proposals/queues/`, named for the work (`grammar-tables.json`). The script reads and writes it; edit it by hand only while the queue is not running (`--status` says).

```json
{
  "settings": {
    "standingRequest": { "date": "2026-12-04", "text": "Plan and run every entry; each plan is an audited run." },
    "planner": { "model": "opus", "effort": "high" },
    "reviewer": { "model": "opus", "effort": "high" },
    "phaseCost": 1.5,
    "target": 98,
    "trial": { "status": "pending", "models": ["opus", "fable"] }
  },
  "entries": [
    { "id": "grammar-tables-pronouns", "brief": "Migrate the pronoun family to rows, per the batch template in grammar-tables.md; sources: `grammar-tables-later-batches.md`.", "stage": "todo" }
  ]
}
```

- **standingRequest** is the user's word that every entry is to be planned and run, with its date. It stands in for *the user wants it built* in [ready to implement](proposal-plans.md#ready-to-implement), so a plan the queue writes is ready without the user moving it. Its text also carries anything that holds for every entry, such as *audited*.
- **planner** and **reviewer** are the model and effort of the planner and of the plan reviewer (also used for the run merger and the run reviewer).
- **phaseCost** is what one phase is forecast to cost, in points of the 7-day window, for the [whole-plan gate](#the-window). 1.5 unless the user sets another.
- **target** is the share of the 7-day window, in percent, that the queue may fill. `--target` overrides it for one run. A run must have a limit: `--plans`, `--target`, or this setting; with only `--plans`, the target is 98.
- **trial**, while `pending`, makes the next entry a [planner trial](#planner-trial). The script records the result here.
- Each **entry** has an `id` (the plan's file name without `.md`, which also names the run branch `run/<id>` and the run checkout `.claude/worktrees/<id>`), a `brief` that a planner with no other context can plan from (scope, sources by backtick filename, anything settled for this entry alone), and a `stage`: `todo` to start with. The script adds the rest: `planned`, `running`, `merging` or `done`, the phase list, the next phase, each phase's cost, the session ids, and a `stop` with its reason.

Writing the queue file is one sitting with the user: the order of the entries, the standing request, the target, and every decision that more than one plan would otherwise ask about, so that no run stops for it later.

## Starting, stopping, resuming

Start a queue from the main checkout, in a terminal, not from a session's background Bash call (which is killed after two hours):

```
nohup npm run run-queue -- grammar-tables [--target 90] [--plans 3] > tmp/logs/run-queue-grammar-tables.log 2>&1 &
```

- **`--plans N`** caps how many plans this run merges. Once N entries have merged, the queue exits 0 before it plans the next one, and it records no stop, so a later run starts there without `--resume`. A resumed entry counts once it merges, and so does a remainder entry. With `--target` or the queue file's `target` and no `--plans`, there is no cap, and the queue runs until [the window](#the-window) stops it. A run with none of the three refuses to start. The window always wins: when the target or the usage gate stops the queue first, it stops there even if fewer than N plans have merged.
- `npm run run-queue -- <queue> --status` prints each entry's stage and any stop, and whether the queue is running.
- **Graceful stop:** Ctrl-C in the queue's terminal, `kill -TERM <pid>`, or `npm run run-queue -- <queue> --stop` (which signals the pid in the lock file). The running phase, or the running planner or reviewer, finishes; a split phase also finishes its rest; then the queue records the stop and exits before starting anything new. A second signal ends every child process at once. The queue's children run in process groups of their own, so a Ctrl-C reaches only the queue.
- **Resume** with `npm run run-queue -- <queue> --resume`. It clears the current entry's stop and carries on from its stage. A stopped entry is never resumed without the flag.

## The loop

For each entry not done, in order:

1. **Checkout.** Makes the run checkout from `main`, as [running in a worktree](full-execution.md#running-in-a-worktree) steps 1 and 2 say, so the planner reads the code as the last run left it.
2. **Plan.** Takes a usage reading and starts the [planner](#the-planner) with its budget. With a trial pending, two planners run instead ([planner trial](#planner-trial)). A planner that reports a blocking decision stops the queue.
3. **Review.** Starts the [plan reviewer](#the-plan-reviewer). On `revise`, the planner revises once and the reviewer looks again; a second `revise` stops the queue. A passed plan's remainder, if any, goes into the queue right after this entry, and the plan is committed in the queue file as `planned`.
4. **Whole-plan gate.** See [the window](#the-window).
5. **Phases.** Runs each phase with `phase-exec` in the run checkout, doing what [full-execution.md](full-execution.md) has the runner do around it: the [usage gate](full-execution.md#usage-gate) before each phase, with its readings labeled `before` and `after`; the launcher's result line; the dirty-tree check of [after each phase](full-execution.md#after-each-phase) step 3; and the report's outcome: `DONE` goes on to the next phase, `SPLIT` runs the rest of the same phase with `--rest`, `STOPPED` stops the queue. Each executor runs on `opus` at `high`.
6. **Merge.** Once the plan has been deleted or turned back into an idea, does step 5 of [running in a worktree](full-execution.md#running-in-a-worktree): rebases onto `main` (on a conflict, the [run merger](#the-run-merger) settles it or stops), runs the full `npm run verify` when `main`'s new commits reach the build, merges with `--no-ff` into a `[skip-cd]` merge commit, folds the run state, and removes the checkout and the branch. Then it runs the `run-reviewer` agent in the main checkout and waits for it, so the next planner can read its idea.

The script commits only the queue file, alone, in the main checkout, at each change of stage and at each stop, and the stopping-early move on the run branch. Each agent and executor commits its own work.

## The window

Two limits apply, both on the account-wide 7-day window:

- **The target** (98% unless the queue file or `--target` says otherwise) caps whole plans. The planner's budget is the room under the target, in phases: (target − current use) ÷ phaseCost, rounded down. When the entry's scope does not fit, the planner plans the part that does and hands the rest back as a new entry. Before the run, the whole-plan gate forecasts the plan as its phase count × phaseCost; if current use plus that would pass the target, the plan goes back to the planner once to be split to the room left. When not even one phase fits, the planner still plans, for a fresh window (only a plan gives the forecast), and the queue then stops before the run, keeping the plan. Resume it once the window has room.
- **The usage gate** of [full-execution.md](full-execution.md#usage-gate) still runs before each phase: the phase's units × the median cost of a unit (this run's finished phases first, then the queue's earlier entries'), plus a quarter, or 1 point with no history, must stay under 99%.

## The planner

The `proposal-planner` agent (`.claude/agents/proposal-planner.md`) writes `docs/proposals/ready/<id>.md` in the run checkout and commits it alone. It reads [proposal-plans.md](proposal-plans.md) in full, the entry's brief and its sources as they stand now, and, when an entry ran before this one, that entry's phase reports, its `usage-window --deltas` lines and the run reviewer's idea about it. It plans at most its budget's phases and hands back any remainder with an id and a brief. A decision that blocks the first phase and is not the agent's to settle sends the draft to `ideas/` and stops the queue for the user.

## The plan reviewer

The `plan-reviewer` agent (`.claude/agents/plan-reviewer.md`) did not write the plan. It checks it against [ready to implement](proposal-plans.md#ready-to-implement) and [the plan section](proposal-plans.md#the-plan-section), that every phase parses with `npm run brief`, that every file, function and anchor it names exists in the checkout, that it stays within the budget, and that the entry's scope is either planned or in the remainder. Its verdict is `pass` or `revise` with the issues.

## Planner trial

While `settings.trial` is `pending`, the next entry is planned twice from the same commit, once by each of its two models, the second in a checkout of its own (`<id>-trial`). The reviewer compares the plans without being told which model wrote which, picks one, and reviews it. The queue keeps the winner's branch, deletes the other's, sets `planner.model` to the winner's model and records the trial as `done` with its reason. When only one planner writes a plan, that one wins.

## The run merger

The `run-merger` agent (`.claude/agents/run-merger.md`) runs only when a plain `git rebase main` of a finished run conflicts. It settles the conflicts as [rebase before the final check](proposals.md#rebase-before-the-final-check) says, and stops on a hand-written conflict that forces a choice.

## Stops

The queue stops, records why in the entry's `stop`, commits the queue file and exits 3, on any of these:

| Stop | What the user does before `--resume` |
|------|--------------------------------------|
| A blocking decision (the planner's, or a phase's `STOPPED`) | Answers it; the session the user talks to records the answer in the proposal, as [resuming a stopped run](full-execution.md#resuming-a-stopped-run) steps 1 to 3 say. The phase reruns with `--rest`. |
| The window (whole-plan gate or usage gate) | Waits for the window to have room. When `main` moved meanwhile, the kept plan is rebased and reviewed again before it runs. |
| A failed launch, an executor's nonzero exit, a missing report, a dirty run checkout | Looks at the log or the paths the stop names, as [after each phase](full-execution.md#after-each-phase) step 1 says. |
| A plan that fails review twice, or cannot be split to fit | Reads the reviewer's issues; fixes the plan by hand or rewrites the entry's brief. |
| A rebase that needs a choice, a failed verify, a refused merge or cleanup | Settles it in the run checkout. |
| A graceful stop | Nothing. |

A stop during a phase does the [stopping-early](full-execution.md#stopping-early) move on the run branch, so the phase reports are in `docs/proposals/run-state/<id>/`.

## Sessions and costs

Each agent's and executor's session id is in its entry's `sessions` and in the run checkout's `tmp/state/full-runs.jsonl` (with a `role` for the queue's own agents), which the merge folds into the main checkout's. `npm run token-report -- --session <ids>` gives a run's cost, and `npm run usage-window -- --deltas` each phase's and each planning's.

## Keeping in step

`scripts/run-queue.ts` does the runner's steps of [full-execution.md](full-execution.md) in code: the usage gate, the checks after each phase, stopping early, and the end of a run in a worktree. When one of those changes there, change the script in the same commit. The prompts are in `scripts/lib/run-queue-prompts.ts`, the gates and the queue file in `scripts/lib/run-queue-state.ts`.
