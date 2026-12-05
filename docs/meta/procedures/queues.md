# Run queues (editors)

How to plan and run a series of plans one after another without a session watching: `npm run run-queue` takes each ticket of a queue file, has the planner write a plan from the ticket's proposal, has the plan checker check it, runs it as a [run](runs.md), merges it into `main`, and goes on to the next. It stops only for what needs the user. Read this page before writing a queue file or starting, stopping or resuming a queue.

## When to use one

Use a queue for work that falls into many plans of the same kind, where each plan can only be written once the one before it has landed, because it builds on that plan's code. Plans written all at once would go stale; a queue plans each one from the code as it stands. One plan on its own needs no queue: run it as [runs.md](runs.md) says.

## The queue file

A queue is a JSON file under `docs/plans/queues/`, named for the work (`grammar-tables.json`). The script reads and writes it; edit it by hand only while the queue is not running (`--status` says).

```json
{
  "settings": {
    "standingRequest": { "date": "2026-12-04", "text": "Plan and run every ticket." },
    "phasePrice": 1
  },
  "tickets": [
    { "id": "grammar-tables-pronouns", "proposal": "grammar-tables-later-batches.md", "part": "the pronoun family, per the batch template in grammar-tables.md", "status": "todo" }
  ]
}
```

- **standingRequest** is the user's word that every ticket is to be planned and run, with its date. It stands in for the user's word that a proposal is to be built ([ready to implement](planning.md#ready-to-implement)), so the queue's planner writes each plan without the user asking for it. Its text also carries anything that holds for every ticket.
- **planner** and **checker** are the model and effort of the planner and of the plan checker (also used for the run merger and the retro). Left out, the planner is `{ "model": "opus", "effort": "high" }` and the checker `{ "model": "fable", "effort": "high" }`, the pair the planner trials settled on; the script writes them into the file when it next saves it.
- **phasePrice** is what one phase is forecast to cost, in points of the 7-day window, for the [plan budget check](#the-window). 1 unless the user sets another.
- **No ceiling.** The share of the window a queue may fill belongs to each run, in [the limits file](#the-limits-file), never to the queue file or a plan; the queue refuses a file with a `ceiling`.
- **trial** is off unless the user asks for one: a queue file has no `trial` by default. While `pending`, it makes the next ticket a [planner trial](#planner-trial). The script records the result here. With `"every": true` it makes every ticket one, and an optional `"judge": { "model", "effort" }` picks between the two plans in place of the checker's setting.
- Each **ticket** has an `id` (the plan's file name without `.md`, which also names the run branch `run/<id>` and the run worktree `.claude/worktrees/<id>`), a `proposal` (the file name of a proposal in `docs/proposals/accepted/`, which the planner plans from), an optional `part` (the part of that proposal to plan, in words a planner with no other context can plan from; the whole proposal when absent), and a `status`: `todo` to start with. The script adds the rest: the statuses `planned`, `running`, `merging` or `done`, the phase list, the next phase and whether it is a rest, whether the plan was trimmed, each phase's cost, the session ids, and a `stop` with its reason.

Writing the queue file is one sitting with the user: the order of the tickets, the proposal and part of each, and the standing request. Every proposal a ticket names is in `accepted/`, with no user decision open, so that no plan stops for one later; the queue refuses a ticket whose proposal is not.

## Starting, stopping, resuming

The user starts, resumes and stops a queue from the main checkout, in a terminal, never a session: a session's Bash call is killed after two hours. A hook (`scripts/hooks/deny-run-queue.mjs`) denies a session's call that starts, resumes or stops one; `--status` passes. A session that reaches this step gives the user the command instead:

```
npm run run-queue -- grammar-tables [--ceiling 90] [--plans 3]
```

A run stays in the foreground. The command makes its launch checks (already running, a usable limit), then starts the queue again as a child, prints its pid and the log's path (again when it exits), and copies everything the queue prints to the terminal and to the log, `tmp/logs/queue/<queue>.log`. Each launch appends to the log, after a line with the time and the command. It exits with the queue's code; closing the terminal ends the queue, so start it in `tmux` or `nohup` to outlive one. Ctrl-C is a graceful stop, a second Ctrl-C ends it at once.

- **`--ceiling PERCENT`** and **`--plans N`** only write [the limits file](#the-limits-file), which says what they mean. Either flag replaces the whole file, so a limit not passed is unset. With neither, the file's limits stand. A run with neither flag and no usable file refuses to start.
- `npm run run-queue -- <queue> --status` prints each ticket's status and any stop, the ledger's open opportunities ([the loop](#the-loop)), the limits in force, and whether the queue is running, with the plans this run has merged (the plans it may still merge are the limits' `plans … left`).
- **Graceful stop:** `npm run run-queue -- <queue> --stop [now|after-phase|after-plan]` (default `now`) edits the limits file: `now` sets `stop` to `true`, `after-phase` lowers `plans` to `0` and `after-plan` lowers it to `1` (never raising it), or edit the file by hand. `kill -TERM <pid>` still works as `stop`, and a second signal ends every child process at once. The queue's children run in process groups of their own, so a signal reaches only the queue. A queue started before the limits file existed has none; `--stop` then signals the pid in the lock file.
- **Resume** with `npm run run-queue -- <queue> --resume`. It clears the current ticket's stop and carries on from its status. A stopped ticket is never resumed without the flag.
- **Reload** after changing the runner's own code (`scripts/run-queue.ts` and what it imports): set the file's `reload`, by hand or with `npm run run-queue -- <queue> --reload`. The queue starts again on the new code at its next phase or ticket ([the limits file](#the-limits-file)). Changes to `conduct`, the agents and the scripts a phase runs need no reload, since each phase starts them fresh. The launcher itself is not reloaded: a change to the launch block at the end of `main()` takes effect only at the next launch by hand.

## The limits file

`tmp/state/queues/<queue>.limits.json`, next to the queue's lock, holds the running queue's limits. It is not in git. The queue reads it again at each point that checks a limit, so an edit takes effect at the next one; nothing needs restarting.

```json
{
  "ceiling": 90,
  "plans": 3,
  "stop": false,
  "reload": false
}
```

- **`ceiling`** is the share of the 7-day window, in percent, that this run may fill, and the only ceiling a queue has. `null` means the run's default: its 7-day use at launch plus 20, at most 98, fixed for the whole run (a reload keeps it) and logged at launch. It caps the planner's budget and the plan budget check ([the window](#the-window)), and also each phase: a phase whose forecast would take the window past it does not start, so lowering it stops a running plan at its next phase.
- **`plans`** is how many more plans this run may merge, the running one included; `null` means no cap, and the queue runs until [the window](#the-window) stops it. At each merge the queue lowers it by one in the file and logs how many are left, so the file always shows the run's current state. In each case the queue exits 0 and records no stop, so a later launch carries on where it ended without `--resume`; it needs `--plans N`, since the file has none left.
  - `1`: the running plan goes on and merges, then the count reaches `0` and the queue exits before it plans the next ticket.
  - `0`: no new phase starts. Steps that are not phases go on (planning, the plan check, the retro, the merge), so a plan whose last phase is done still merges; otherwise the queue exits before the next phase or the run's budget check, after a `PARTIAL` phase's rest. The queue file holds the ticket at that phase, and the next launch starts it.

  A resumed ticket counts once it merges, and so does a carryover ticket. Raising it mid-run lets the run take more plans. A file that does not parse when a plan merges is left as it is; the count drops only in the limits the queue kept. The window always wins: when a budget check stops the queue first, it stops there even if fewer plans have merged.
- **`stop`**, when `true`, stops the queue between any two steps: the running step finishes (a phase, the planner, the plan checker, the retro), and a `PARTIAL` phase also finishes its rest. Then the queue records the stop and exits 3 before starting anything new, so the next launch needs `--resume`. Between two tickets nothing is half done, so a `stop` there exits 0 and records none. To end without a recorded stop, lower `plans` instead.
- **`reload`**, when `true`, has the queue start again on the runner's code as it now stands. The queue waits where `plans` `0` would (before the next phase or the run's budget check, after a `PARTIAL` phase's rest), or until the next ticket. It records no stop. The queue file already holds the ticket at its next phase, so the child process exits, and the launcher starts a new one in the same terminal and log, with no flags. The new child keeps the limits file's `ceiling`, `plans` and `stop`, clears `reload`, and takes `plans` as the file holds it, already lowered for the plans merged before the reload. A ticket that is stopped waiting for `--resume` is left as it is. When the new code fails to start, the launcher exits with its code; fix the code and launch by hand, without `--resume`.

A file must set `ceiling` or `plans`. Every key is optional; a missing one reads as `null` (`false` for `stop` and `reload`, and so does a `stop` of `null`), and an unknown key is ignored, so a queue running older code still reads a file that newer code wrote. Every launch clears `stop` and `reload`, except that a launch made by a reload keeps `stop`. When the file does not parse or holds a bad value, the queue logs why and keeps the last good limits; it also logs each change it picks up. Besides a launch, `--stop` and `--reload`, only the queue's count of `plans` writes the file. A session never writes the file: the hook `scripts/hooks/deny-run-queue.mjs` denies an Edit or Write to it and a Bash command that writes it. A session gives the user the edit or the `--stop` command instead.

## The loop

For each ticket not done, in order:

1. **Worktree.** Makes the run worktree from `main`, as [running in a worktree](runs.md#running-in-a-worktree) steps 1 and 2 say, so the planner reads the code as the last run left it.
2. **Plan.** Takes a usage reading and starts the [planner](#the-planner) with its budget. With a trial pending, two planners run instead, each with its own check ([planner trial](#planner-trial)), and step 3 is already done. A planner that meets a decision the user must settle stops the queue.
3. **Check.** Starts the [plan checker](#the-plan-checker). On `revise`, the planner revises once, going on with the session that wrote the plan (`claude -p --resume`), and the checker looks again; a second `revise` stops the queue. A phase over the [unit cap](planning.md#the-unit-cap) counts as a `revise` without starting the checker. A passed plan's carryover ticket, if any, goes into the queue right after this ticket, and the ticket is committed in the queue file as `planned`.
4. **Plan budget check.** See [the window](#the-window).
5. **Phases.** Runs each phase with `npm run conduct` in the run worktree, doing what [runs.md](runs.md) has the runner do around it: the [phase budget check](runs.md#phase-budget-check) before each phase, with its readings labeled `before` and `after`; the launcher's result line; the dirty-tree check of [after each phase](runs.md#after-each-phase) step 3; and the report's outcome: `DONE` goes on to the next phase, `PARTIAL` runs the rest of the same phase with `--rest`, `BLOCKED` stops the queue. Before each phase but a rest, when `main` has moved, it does the [rebase between phases](runs.md#rebase-between-phases): `git rebase main` in the run worktree, the [run merger](#the-run-merger) on a conflict, and no verify. A tracked change left in the worktree puts it off to a later phase. Each conductor runs on `opus` at `high`.
6. **Retro and optimize.** Once the plan has been deleted, still in the run worktree and before the rebase, runs the `retro` agent there and waits for it, with every session the ticket started, planners and plan checkers included, and each step's share of the window, so it covers planning as well as the phases. Its idea sits on the run's branch and reaches the next planner with the merge. When the retro exits 0, runs `npm run optimize -- --in-place <id>` in the same worktree and waits for it, its output in `tmp/logs/queue/optimize-<id>.log`: the launcher's applier commits its fixes on the run's branch, with no worktree of its own and no landing ([applying retro optimizations](optimizations.md)). A retro that fails starts no launcher; a launcher that fails is logged and does not stop the queue. Each step is recorded in the ticket's `spent`, and a resumed ticket skips one already recorded.
7. **Merge.** Does step 5 of [running in a worktree](runs.md#running-in-a-worktree), carrying the retro's and the applier's commits: rebases onto `main` (on a conflict, the [run merger](#the-run-merger) settles it or stops), runs the full `npm run verify` when `main`'s new commits reach the build, merges with `--no-ff` into a `[skip-cd]` merge commit, folds the run state, and removes the worktree and the branch. The next ticket starts only after the merge. The queue's own git writes in the main checkout (its commits, the merge) retry up to three times, two seconds apart, while git reports another process's `index.lock`, since a hand-run launcher may be landing at that moment.

The queue's log names the running step. Every agent (planner, plan checker, run merger, retro) logs a `starts` line with its model, effort and log path, `tmp/logs/queue/<id>-<role>.log` in the main checkout even for an agent in a run worktree (`tail -f` it) and a `finished` line with its exit and elapsed time; every `npm run` the queue makes (the verify, `fold-run-state`) logs when it runs and `PASS` or `FAIL` with its time; and each phase's conductor logs when it finishes. After each phase's outcome a `left:` line counts what remains: the phases of the current plan (a `PARTIAL` phase counts as left), then the plans after it, with the phases of those already planned and how many are not planned yet, and a note when the plans limit ends the run sooner. Between those, one line marks each step: planning, the trial, each plan check round and revision, the plan budget check and any trim, each phase's start (`phase P2 of 4 starts`, counted against the plan as accepted) with its units and forecast, its cost, and the rebase, merge and cleanup. Agent and npm lines come from `QueueRun.logged` in `scripts/run-queue.ts`, so a new launch is covered without its own line.

`--status`, and the queue when it exits, end with the [optimization ledger](../optimization-ledger.md)'s open opportunities, one line each under `opportunities:`, or `opportunities: none`. Read the launcher's lines in its log: its summary line, each `optimize: opportunity` line, and on `optimize: FAIL` the branch and the worktree it kept.

The script commits only the queue file, alone, in the main checkout, at each change of status and at each stop, and the stopping-early move on the run branch. Each agent and conductor commits its own work.

## The window

Two limits apply, both on the account-wide 7-day window:

- **The ceiling** (the [limits file](#the-limits-file)'s `ceiling`, or the run's default) caps whole plans. The planner's budget is the room under the ceiling, in phases: (ceiling − current use) ÷ phase price, rounded down. When the ticket's part does not fit, the planner plans the part that does and hands the rest back as a carryover ticket. Before the run, the plan budget check forecasts the plan as its phase count × the phase price; if current use plus that would pass the ceiling, the plan goes back to the planner once to be trimmed to the room left, the rest becoming a carryover ticket. When not even one phase fits, the planner still plans, for a fresh window (only a plan gives the forecast), and the queue then stops before the run, keeping the plan. Resume it once the window has room.
- **The phase budget check** of [runs.md](runs.md#phase-budget-check) still runs before each phase: the phase's units × the pooled cost of a unit (the finished phases' deltas summed ÷ their units summed: this run's, or the queue's earlier tickets' while this run's still reads 0), plus a quarter, or 1 point when both read 0, must stay under 99% and must not pass the ceiling. The window reads in whole points, so a single phase often reads 0; pooling evens that out.

## The planner

The `planner` agent (`.claude/agents/planner.md`) writes `docs/plans/ready/<id>.md` in the run worktree and commits it alone. It reads [planning.md](planning.md) in full, the ticket's proposal and part as they stand now, and, when a ticket ran before this one, that ticket's phase reports, its `usage-window --deltas` lines and the retro's idea about it. A landed plan is gone from the tree. Read one the queue planned with `git show $(git log --all --format=%h -1 --grep='^<id>.md: planned'):docs/plans/ready/<id>.md`. A plan from before the queue has no such commit, so use the last batch the queue planned instead. It plans at most its budget's phases and hands back what does not fit as a carryover ticket: an id and a `part` naming what is left of the same proposal. A decision the user must settle it writes into the proposal's **Open decisions**, leaves the file uncommitted where it is, and reports `blocked`; the queue then moves the proposal to `draft/` on `main` and stops for the user ([a blocked proposal](#a-blocked-proposal)).

## The plan checker

The `plan-checker` agent (`.claude/agents/plan-checker.md`) did not write the plan. It checks it against [ready to implement](planning.md#ready-to-implement) and [the plan section](planning.md#the-plan-section), that every phase parses with `npm run brief` and its cites resolve with no `cite` warning, that every file, function and anchor it names exists in the worktree, that it stays within the budget, and that the ticket's part is either planned or in the carryover ticket. Its verdict is `pass` or `revise` with the issues, each naming where it is, the evidence the checker found and the fix it suggests, so the planner fixes it without searching again.

The checker does not revise the plan itself: the planner owns the plan's rules (budget, carryover, a blocking decision), the second check stays one of a plan the checker did not write, and a trial credits the winning plan to its planner's model alone. The revision resumes the planner's session, which holds what it read to write the plan, so the revising planner reads the issues and the plan's own reasons, not the sources again. A plan checked again after a stop, once main has moved and the plan has been rebased, gets a fresh planner session instead, since the old one read the tree as it was. A resumed session keeps its id: the ticket's `sessions` and `tmp/state/full-runs.jsonl` hold it once, and that line's end and exit are the revision's.

## Planner trial

While `settings.trial` is `pending`, the next ticket is planned twice from the same commit, the second in a worktree of its own (`<id>-trial`). Each side pairs the two models: on side A the first model plans and the second checks, on side B the second plans and the first checks, both sides at once. Each side's check is step 3 of [the loop](#the-loop) with the other model as checker, at the checker's effort: on `revise` its own planner revises once, and a second `revise` puts that side out instead of stopping the queue. The judge then compares the two checked plans without being told which model wrote or checked which, and picks one; it does not check it again. The queue keeps the winner's branch, deletes the other's, sets `planner.model` to the winner's planner model (`checker` stays as it was) and records the trial as `done` with its reason. When only one side's plan passes, that one wins; when neither does, the queue stops.

With `every`, the trial stays `pending` and every ticket is planned this way. The two models swap sides A and B from one trial to the next, so neither is always plan A, and each outcome is added to `results` (the ticket, the planner on each side, `checkedBy` with the checker of plans A and B, `rounds` with the check rounds each plan took to pass or null, the winner, the judge, the date and the reason; the judge is `none` when only one plan passed). `judge`, when given, is the model and effort that compares the two plans; without it the judge is `checker`. To stop trialling, delete `every`, `judge` and `results`, or set the trial to `done`.

## The run merger

The `run-merger` agent (`.claude/agents/run-merger.md`) runs only when a plain `git rebase main` of a run's branch conflicts, between phases or at the merge. It settles the conflicts as [rebasing onto `main`](conducting.md#rebasing-onto-main) says, and stops on a hand-written conflict that forces a choice.

## Stops

The queue stops, records why in the ticket's `stop`, commits the queue file and exits 3, on any of these:

| Stop | What the user does before `--resume` |
|------|--------------------------------------|
| A blocking decision (the planner's, or a phase's `BLOCKED`) | Answers it; the session the user talks to records the answer in the proposal and moves it back to `accepted/`, as [resuming a stopped run](runs.md#resuming-a-stopped-run) steps 1 to 4 say. A planner's ticket is planned again; a phase reruns with `--rest`. |
| A ticket whose proposal is not in `accepted/` | Settles the proposal's open decisions and moves it to `accepted/`, or fixes the ticket's `proposal`. |
| The window (plan or phase budget check) | Waits for the window to have room. When `main` moved meanwhile, the kept plan is rebased and checked again before it runs. |
| A failed launch, a conductor's nonzero exit, a missing report, a dirty run worktree | Looks at the log or the paths the stop names, as [after each phase](runs.md#after-each-phase) step 1 says. |
| A plan that fails the plan checker twice, or cannot be trimmed to fit | Reads the checker's issues; fixes the plan by hand or rewrites the ticket's `part`. |
| A phase over this machine's [unit cap](planning.md#the-unit-cap), planned where `MAX_WORKERS` was higher | Resumes where the cap allows the phase, or splits the phase in the plan by hand. |
| A rebase that needs a choice, a failed verify, a refused merge or cleanup | Settles it in the run worktree. |
| A graceful stop | Nothing. |

A stop during a phase does the [stopping-early](runs.md#stopping-early) move on the run branch, so the phase reports are in `docs/plans/run-state/<id>/`.

### A blocked proposal

When the planner reports `blocked`, the queue moves the proposal to `docs/proposals/draft/` on `main`, with the Open decisions the planner wrote, in a commit of that move alone (like its queue-file commits), and only then stops. The run branch carries neither the move nor the planner's edit. On `main` the folder then says the proposal waits on the user, so no later queue plans it, and a resumed queue stops at its ticket until the user settles the decisions and moves the proposal back to `accepted/`. The kept run worktree, which has no commits, catches up with `main` before the planner runs again.

A conductor that returns `BLOCKED` moves the proposal to `draft/` on the run branch `run/<id>`, beside the run's other changes, and the stop names the phase report.

## Sessions and costs

Each agent's and conductor's session id is in its ticket's `sessions` and in the run worktree's `tmp/state/full-runs.jsonl` (with a `role` for the queue's own agents), which the merge folds into the main checkout's. The optimization applier's session, which the launcher starts, is in the launcher's worktree's `full-runs.jsonl` under the role `optimization-applier`, and the launcher folds it into the main checkout's when it lands. `npm run token-report -- --session <ids>` gives a run's cost in tokens.

The queue measures each step's share of the 7-day window with a reading before and after it: planning (with its plan check), a plan check on resume, a trim, each phase, the retro, the optimize, and each rebase onto `main` that was needed (`rebase before phase <N>` between phases, `rebase` at the merge). Each step's points go in its ticket's `spent` (null when a reading failed or the window reset during the step) and in the log. After the retro the queue logs the ticket's total and each step's share, and commits the queue file. When the queue ends, stops, or reaches `--plans`, it logs the total over every ticket in the queue file. The window is account-wide, so other work done meanwhile counts toward the step it overlaps. `npm run usage-window -- --deltas` lists the same readings in pairs.

## Keeping in step

`scripts/run-queue.ts` does the runner's steps of [runs.md](runs.md) in code: the phase budget check, the checks after each phase, stopping early, and the end of a run in a worktree, with the retro and the `npm run optimize -- --in-place` run before its rebase. When one of those changes there, change the script in the same commit. The prompts are in `scripts/lib/run-queue-prompts.ts`, the budget checks and the queue file in `scripts/lib/run-queue-state.ts`.
