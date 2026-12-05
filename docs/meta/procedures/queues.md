# Run queues (editors)

How to run the stories of the product backlog one after another without a session watching: `npm run run-queue` asks [`next`](backlog.md#ready-and-next) for the story to run, has the planner write a plan from it, has the plan checker check it, runs it as a [run](runs.md), merges it into `main`, and asks again. It stops only for what needs the user. Read this page before starting, stopping or resuming the runner or changing its settings. Writing stories, priorities and standing epics is [backlog.md](backlog.md)'s.

## When to use one

Use the runner for work that falls into many plans, where each plan can only be written once the one before it has landed, because it builds on that plan's code. Plans written all at once would go stale; the runner plans each story from the code as it stands. One plan on its own needs no runner: run it as [runs.md](runs.md) says.

## Queue settings
<a id="the-queue-file"></a>

The runner's settings sit in `docs/backlog/queue.json`, which holds nothing else ([the queue](backlog.md#the-queue)): which stories run is set by their priorities ([who sets a priority](backlog.md#who-sets-a-priority)). There is one queue, so no command takes a queue name. The runner reads the file before each story.

```json
{
  "phasePrice": 1
}
```

- **planner** and **checker** are the model and effort of the planner and of the plan checker (also used for the run merger and the retro). Left out, the planner is `{ "model": "opus", "effort": "high" }` and the checker `{ "model": "fable", "effort": "high" }`, the pair the planner trials settled on.
- **phasePrice** is what one phase is forecast to cost, in points of the 7-day window, for the [plan budget check](#the-window). 1 unless the user sets another.
- **No ceiling.** The share of the window the runner may fill belongs to each run, in [the limits file](#the-limits-file), never to `queue.json` or a plan; the runner refuses a file with a `ceiling`.
- **trial** is off unless the user asks for one: `queue.json` has no `trial` by default. While `pending`, it makes the next story a [planner trial](#planner-trial). With `"every": true` it makes every story one, and an optional `"judge": { "model", "effort" }` picks between the two plans in place of the checker's setting.

The runner writes the story's status and its state file ([story state files](backlog.md#story-state-files)), a [refill](backlog.md#refill) story and its plan, and in `queue.json` only a trial's outcome.

## Starting, stopping, resuming

The user starts, resumes and stops the runner from the main checkout, in a terminal, never a session: a session's Bash call is killed after two hours. A hook (`scripts/hooks/deny-run-queue.mjs`) denies a session's call that starts, resumes or stops it; `--status` passes. A session that reaches this step gives the user the command instead:

```
npm run run-queue -- [--ceiling 90] [--plans 3]
```

A run stays in the foreground. The command makes its launch checks (already running, a usable limit), then starts the runner again as a child, prints its pid and the log's path (again when it exits), and copies everything the runner prints to the terminal and to the log, `tmp/logs/queue/runner.log`. Each launch appends to the log, after a line with the time and the command. It exits with the runner's code; closing the terminal ends the runner, so start it in `tmux` or `nohup` to outlive one. Ctrl-C is a graceful stop, a second Ctrl-C ends it at once. The lock is `tmp/state/queues/runner.lock`.

- **`--ceiling PERCENT`** and **`--plans N`** only write [the limits file](#the-limits-file), which says what they mean. Either flag replaces the whole file, so a limit not passed is unset. With neither, the file's limits stand. A run with neither flag and no usable file refuses to start.
- `npm run run-queue -- --status` prints the product backlog by top-level item, in priority order, with each story's status and block and any stop; then the limits in force, the ledger's open opportunities ([the loop](#the-loop)), and whether the runner is running, with the plans this run has merged (the plans it may still merge are the limits' `plans … left`).
- **Graceful stop:** `npm run run-queue -- --stop [now|after-phase|after-plan]` (default `now`) edits the limits file: `now` sets `stop` to `true`, `after-phase` lowers `plans` to `0` and `after-plan` lowers it to `1` (never raising it), or edit the file by hand. `kill -TERM <pid>` still works as `stop`, and a second signal ends every child process at once. The runner's children run in process groups of their own, so a signal reaches only the runner.
- **Resume** with `npm run run-queue -- --resume`. It clears the stopped story's stop and carries on from its status before it asks `next` again. A stopped story is never resumed without the flag.
- **Reload** after changing the runner's own code (`scripts/run-queue.ts` and what it imports): set the file's `reload`, by hand or with `npm run run-queue -- --reload`. The runner starts again on the new code at its next phase or story ([the limits file](#the-limits-file)). Changes to `conduct`, the agents and the scripts a phase runs need no reload, since each phase starts them fresh. The launcher itself is not reloaded: a change to the launch block at the end of `main()` takes effect only at the next launch by hand.

With no open story in the backlog, the runner exits 0. With open stories but none ready, it prints each one's block, as `next --explain` does, and exits 3. Nothing is half done then, so it records no stop, and once the blocks are settled the next launch needs no `--resume`.

## The limits file

`tmp/state/queues/runner.limits.json`, next to the runner's lock, holds the running runner's limits. It is not in git. The runner reads it again at each point that checks a limit, so an edit takes effect at the next one; nothing needs restarting.

```json
{
  "ceiling": 90,
  "plans": 3,
  "stop": false,
  "reload": false,
  "skipRetro": false
}
```

- **`ceiling`** is the share of the 7-day window, in percent, that this run may fill, and the only ceiling the runner has. `null` means the run's default: its 7-day use at launch plus 20, at most 98, fixed for the whole run (a reload keeps it) and logged at launch. It caps the planner's budget and the plan budget check ([the window](#the-window)), and also each phase: a phase whose forecast would take the window past it does not start, so lowering it stops a running plan at its next phase.
- **`plans`** is how many more plans this run may merge, the running one included; `null` means no cap, and the runner runs until [the window](#the-window) or the backlog stops it. At each merge the runner lowers it by one in the file and logs how many are left, so the file always shows the run's current state. In each case the runner exits 0 and records no stop, so a later launch carries on where it ended without `--resume`; it needs `--plans N`, since the file has none left.
  - `1`: the running plan goes on and merges, then the count reaches `0` and the runner exits before it plans the next story.
  - `0`: no new phase starts. Steps that are not phases go on (planning, the plan check, the retro, the merge), so a plan whose last phase is done still merges; otherwise the runner exits before the next phase or the run's budget check, after a `PARTIAL` phase's rest. The story's state file holds the story at that phase, and the next launch starts it.

  A resumed story counts once it merges, and so does a carryover story. Raising it mid-run lets the run take more plans. A file that does not parse when a plan merges is left as it is; the count drops only in the limits the runner kept. The window always wins: when a budget check stops the runner first, it stops there even if fewer plans have merged.
- **`stop`**, when `true`, stops the runner between any two steps: the running step finishes (a phase, the planner, the plan checker, the retro), and a `PARTIAL` phase also finishes its rest. Then the runner records the stop and exits 3 before starting anything new, so the next launch needs `--resume`. Between two stories nothing is half done, so a `stop` there exits 0 and records none. To end without a recorded stop, lower `plans` instead.
- **`reload`**, when `true`, has the runner start again on its code as it now stands. The runner waits where `plans` `0` would (before the next phase or the run's budget check, after a `PARTIAL` phase's rest), or until the next story. It records no stop. The story's state file already holds the story at its next phase, so the child process exits, and the launcher starts a new one in the same terminal and log, with no flags. The new child keeps the limits file's `ceiling`, `plans` and `stop`, clears `reload`, and takes `plans` as the file holds it, already lowered for the plans merged before the reload. A story that is stopped waiting for `--resume` is left as it is. When the new code fails to start, the launcher exits with its code; fix the code and launch by hand, without `--resume`.

A file must set `ceiling` or `plans`. Every key is optional; a missing one reads as `null` (`false` for `stop` and `reload`, and so does a `stop` of `null`), and an unknown key is ignored, so a runner on older code still reads a file that newer code wrote. Every launch clears `stop` and `reload`, except that a launch made by a reload keeps `stop`. When the file does not parse or holds a bad value, the runner logs why and keeps the last good limits; it also logs each change it picks up. Besides a launch, `--stop` and `--reload`, only the runner's count of `plans` writes the file. A session never writes the file: the hook `scripts/hooks/deny-run-queue.mjs` denies an Edit or Write to it and a Bash command that writes it. A session gives the user the edit or the `--stop` command instead.

## The loop

Before each story, the runner asks [`next`](backlog.md#ready-and-next) which story to run and logs any item it passed over, with each story's block. It runs that story under the settings in `queue.json`:

1. **Worktree.** Makes the run worktree from `main`, as [running in a worktree](runs.md#running-in-a-worktree) steps 1 and 2 say, so the planner reads the code as the last run left it.
2. **Plan.** Takes a usage reading and starts the [planner](#the-planner) with its budget. With a trial pending, two planners run instead, each with its own check ([planner trial](#planner-trial)), and step 3 is already done. A planner that meets a decision the user must settle stops the runner. When `next` names a [refill](backlog.md#refill), the runner writes the refill story and its plan from the standing epic's `## Refill` section instead, with the plan header lines and `{story}` filled in, starts no planner and no plan checker, and commits the story as `planned`; step 3 does not run.
3. **Check.** Starts the [plan checker](#the-plan-checker). On `revise`, the planner revises once, going on with the session that wrote the plan (`claude -p --resume`), and the checker looks again; a second `revise` stops the runner. A phase over the [unit cap](planning.md#the-unit-cap) counts as a `revise` without starting the checker. A passed plan's carryover, if any, is written as a [carryover story](backlog.md#carryover-stories), and the story is committed as `planned`.
4. **Plan budget check.** See [the window](#the-window).
5. **Phases.** Runs each phase with `npm run conduct` in the run worktree, doing what [runs.md](runs.md) has the runner do around it: the [phase budget check](runs.md#phase-budget-check) before each phase, with its readings labeled `before` and `after`; the launcher's result line; the dirty-tree check of [after each phase](runs.md#after-each-phase) step 3; and the report's outcome: `DONE` goes on to the next phase, `PARTIAL` runs the rest of the same phase with `--rest`, `BLOCKED` stops the runner. Before each phase but a rest, when `main` has moved, it does the [rebase between phases](runs.md#rebase-between-phases): `git rebase main` in the run worktree, the [run merger](#the-run-merger) on a conflict, and no verify. A tracked change left in the worktree puts it off to a later phase. Each conductor runs on `opus` at `high`.
6. **Audit.** For a refill story only, starts the [auditor](backlog.md#auditor) in the run worktree on the stories the refill added, and waits for it. It gives each `auto` story that passes a priority and turns each that fails to `review`; the runner records the refill's outcome (`written`, `auto`) in the refill story's state file, which the back-off reads. An auditor that fails leaves every new story with no priority; it is logged and does not stop the runner.
7. **Retro and optimize.** Once the plan has been deleted, still in the run worktree and before the rebase, runs the `retro` agent there and waits for it, with every session the story started, planners, plan checkers and the auditor included, and each step's share of the window, so it covers planning as well as the phases. Its idea sits on the run's branch and reaches the next planner with the merge. When the retro exits 0, runs `npm run optimize -- --in-place <id>` in the same worktree and waits for it, its output in `tmp/logs/queue/optimize-<id>.log`: the launcher's applier commits its fixes on the run's branch, with no worktree of its own and no landing ([applying retro optimizations](optimizations.md)). A retro that fails starts no launcher; a launcher that fails is logged and does not stop the runner. Each step is recorded under `spent` in the story's state file, and a resumed story skips one already recorded.
8. **Merge.** Does step 5 of [running in a worktree](runs.md#running-in-a-worktree), carrying the auditor's, the retro's and the applier's commits: rebases onto `main` (on a conflict, the [run merger](#the-run-merger) settles it or stops), runs the full `npm run verify` when `main`'s new commits reach the build, merges with `--no-ff` into a `[skip-cd]` merge commit, folds the run state, removes the worktree and the branch, marks the story `done` ([Definition of Done](backlog.md#definition-of-done)), and sets the story's ledger opportunity, if it names one, to `done`. The next story starts only after the merge. The runner's own git writes in the main checkout (its commits, the merge) retry up to three times, two seconds apart, while git reports another process's `index.lock`, since a hand-run launcher may be landing at that moment.

The runner's log names the running step. Every agent (planner, plan checker, auditor, run merger, retro) logs a `starts` line with its model, effort and log path, `tmp/logs/queue/<id>-<role>.log` in the main checkout even for an agent in a run worktree (`tail -f` it) and a `finished` line with its exit and elapsed time; every `npm run` the runner makes (the verify, `fold-run-state`) logs when it runs and `PASS` or `FAIL` with its time; and each phase's conductor logs when it finishes. After each phase's outcome a `left:` line counts what remains: the phases of the current plan (a `PARTIAL` phase counts as left), then the ready stories after it, with the phases of those already planned and how many are not planned yet, and a note when the plans limit ends the run sooner. Between those, one line marks each step: planning, the trial, each plan check round and revision, the plan budget check and any trim, each phase's start (`phase P2 of 4 starts`, counted against the plan as accepted) with its units and forecast, its cost, and the rebase, merge and cleanup. Agent and npm lines come from `QueueRun.logged` in `scripts/run-queue.ts`, so a new launch is covered without its own line.

`--status`, and the runner when it exits, end with the [optimization ledger](../optimization-ledger.md)'s open opportunities, one line each under `opportunities:`, or `opportunities: none`. Read the launcher's lines in its log: its summary line, each `optimize: opportunity` line, and on `optimize: FAIL` the branch and the worktree it kept.

The script commits a story's file and its state file alone, in the main checkout, at each change of status and at each stop, and the stopping-early move on the run branch. Every other story, every epic and `queue.json` stay free to edit while it runs. Each agent and conductor commits its own work.

## The window

Two limits apply, both on the account-wide 7-day window:

- **The ceiling** (the [limits file](#the-limits-file)'s `ceiling`, or the run's default) caps whole plans. The planner's budget is the room under the ceiling, in phases: (ceiling − current use) ÷ phase price, rounded down. When the story's part does not fit, the planner plans the part that does and hands the rest back as a carryover story. Before the run, the plan budget check forecasts the plan as its phase count × the phase price; if current use plus that would pass the ceiling, the plan goes back to the planner once to be trimmed to the room left, the rest becoming a carryover story. When not even one phase fits, the planner still plans, for a fresh window (only a plan gives the forecast), and the runner then stops before the run, keeping the plan. Resume it once the window has room.
- **The phase budget check** of [runs.md](runs.md#phase-budget-check) still runs before each phase: the phase's units × the pooled cost of a unit (the finished phases' deltas summed ÷ their units summed: this run's, or earlier stories' while this run's still reads 0), plus a quarter, or 1 point when both read 0, must stay under 99% and must not pass the ceiling. The window reads in whole points, so a single phase often reads 0; pooling evens that out. A window stop stops the runner; it never reaches for a smaller story instead.

## The planner

The `planner` agent (`.claude/agents/planner.md`) writes `docs/plans/ready/<id>.md` in the run worktree and commits it alone. It reads [planning.md](planning.md) in full, the story and its epic as they stand now (a lone story's body is its whole spec), and, when a story ran before this one, that story's phase reports, its `usage-window --deltas` lines and the retro's idea about it. A landed plan is gone from the tree. Read one the runner planned with `git show $(git log --all --format=%h -1 --grep='^<id>.md: planned'):docs/plans/ready/<id>.md`. A plan from before the runner has no such commit, so use the last batch the runner planned instead. It plans at most its budget's phases and hands back what does not fit as a carryover: an id and the words for what is left of the same part, which the runner writes as a [carryover story](backlog.md#carryover-stories). A decision the user must settle it writes into the epic's **Open decisions** (a lone story's into the story's body), leaves the file uncommitted where it is, and reports `blocked`; the runner then stops for the user ([a blocked epic](#a-blocked-epic)).

**Research.** The planner does not survey the code in turn. It lists the questions its plan depends on, each answerable without the others, and starts one read-only research unit per question at once: `Explore` subagents of its own session, at most the [unit cap](planning.md#the-unit-cap) of them. Each returns a short answer with the paths and line numbers behind it. The planner writes the plan from the answers and reads source itself only where two answers disagree or one lacks a number the plan must state. The units are subagents of the planner's session, so their cost is part of the planning step.

The `plan-checker` agent (`.claude/agents/plan-checker.md`) did not write the plan. It checks it against [Definition of Ready](planning.md#definition-of-ready) and [the plan section](planning.md#the-plan-section), that every phase parses with `npm run brief` and its cites resolve with no `cite` warning, that every file, function and anchor it names exists in the worktree, that it stays within the budget, and that the story's part is either planned or in the carryover. Its verdict is `pass` or `revise` with the issues, each naming where it is, the evidence the checker found and the fix it suggests, so the planner fixes it without searching again.

The checker does not revise the plan itself: the planner owns the plan's rules (budget, carryover, a blocking decision), the second check stays one of a plan the checker did not write, and a trial credits the winning plan to its planner's model alone. The revision resumes the planner's session, which holds what it read to write the plan, so the revising planner reads the issues and the plan's own reasons, not the sources again. A plan checked again after a stop, once main has moved and the plan has been rebased, gets a fresh planner session instead, since the old one read the tree as it was. A resumed session keeps its id: the story's state file and `tmp/state/full-runs.jsonl` hold it once, and that line's end and exit are the revision's.

The plan check is a script and uses no model: `npm run -s plan-check -- PLAN` runs it by hand, and prints each issue and note or `ok`. A plan passes when it has no issue.

While `queue.json`'s `trial` is `pending`, the next story is planned twice from the same commit, the second in a worktree of its own (`<id>-trial`). Each side pairs the two models: on side A the first model plans and the second checks, on side B the second plans and the first checks, both sides at once. Each side's check is step 3 of [the loop](#the-loop) with the other model as checker, at the checker's effort: on `revise` its own planner revises once, and a second `revise` puts that side out instead of stopping the runner. The judge then compares the two checked plans without being told which model wrote or checked which, and picks one; it does not check it again. The runner keeps the winner's branch, deletes the other's, sets `planner.model` in `queue.json` to the winner's planner model (`checker` stays as it was), records the trial there as `done` with its reason, and puts the result in the story's state file. When only one side's plan passes, that one wins; when neither does, the runner stops.

With `every`, the trial stays `pending` and every story is planned this way. The two models swap sides A and B from one trial to the next, so neither is always plan A, and each outcome goes in its story's state file (the planner on each side, `checkedBy` with the checker of plans A and B, `rounds` with the check rounds each plan took to pass or null, the winner, the judge, the date and the reason; the judge is `none` when only one plan passed). `judge`, when given, is the model and effort that compares the two plans; without it the judge is `checker`. To stop trialling, delete `every` and `judge`, or set the trial to `done`.

## The run merger

The `run-merger` agent (`.claude/agents/run-merger.md`) runs only when a plain `git rebase main` of a run's branch conflicts, between phases or at the merge. It settles the conflicts as [rebasing onto `main`](conducting.md#rebasing-onto-main) says, and stops on a hand-written conflict that forces a choice.

## Stops

The runner stops, records why under `stop` in the story's state file, commits that file and exits 3, on any of these:

| Stop | What the user does before `--resume` |
|------|--------------------------------------|
| A blocking decision (the planner's, or a phase's `BLOCKED`) | Answers it; the session the user talks to records the answer in the epic and moves it back to `ready/` (for a lone story, in the story's body), as [resuming a stopped run](runs.md#resuming-a-stopped-run) steps 1 to 4 say. A planner's story is planned again; a phase reruns with `--rest`. |
| A resumed story whose epic is still in `refining/`, or a lone story with a decision still open | Settles the decisions and moves the epic to `ready/`, or clears the lone story's open decision. |
| The window (plan or phase budget check) | Waits for the window to have room. When `main` moved meanwhile, the kept plan is rebased and checked again before it runs. |
| A failed launch, a conductor's nonzero exit, a missing report, a dirty run worktree | Looks at the log or the paths the stop names, as [after each phase](runs.md#after-each-phase) step 1 says. |
| A plan that fails the plan checker twice, or cannot be trimmed to fit | Reads the checker's issues; fixes the plan by hand or rewrites the story's part. |
| A phase over this machine's [unit cap](planning.md#the-unit-cap), planned where `MAX_WORKERS` was higher | Resumes where the cap allows the phase, or splits the phase in the plan by hand. |
| A rebase that needs a choice, a failed verify, a refused merge or cleanup | Settles it in the run worktree. |
| A graceful stop | Nothing. |

A stop during a phase does the [stopping-early](runs.md#stopping-early) move on the run branch, so the phase reports are in `docs/plans/run-state/<id>/`.

Open stories with none ready also end the runner with exit 3, but no story is stopped: the runner prints each block ([starting, stopping, resuming](#starting-stopping-resuming)). Settle what the blocks wait on, usually in a [refinement](backlog.md#refinement), and launch again without `--resume`.

### A blocked epic
<a id="a-blocked-proposal"></a>

When the planner reports `blocked`, the runner moves the epic to `docs/backlog/epics/refining/` on `main`, with the Open decisions the planner wrote, in a commit of that move alone (like its story commits), and only then stops. The run branch carries neither the move nor the planner's edit. On `main` the folder then says the epic waits on the user, so `next` passes its stories over, and a resumed runner stops at the story until the user settles the decisions and moves the epic back to `ready/`. The kept run worktree, which has no commits, catches up with `main` before the planner runs again.

For a lone story, the runner commits the decision the planner wrote into the story's body, alone, on `main`; that open decision keeps the story from being ready until the user settles it.

A conductor that returns `BLOCKED` moves the epic to `refining/` on the run branch `run/<id>`, beside the run's other changes (for a lone story, it writes the decision into the story's body there), and the stop names the phase report.

## Sessions and costs

Each agent's and conductor's session id is under `sessions` in its story's state file and in the run worktree's `tmp/state/full-runs.jsonl` (with a `role` for the runner's own agents), which the merge folds into the main checkout's. The optimization applier's session, which the launcher starts, is in the launcher's worktree's `full-runs.jsonl` under the role `optimization-applier`, and the launcher folds it into the main checkout's when it lands. `npm run token-report -- --session <ids>` gives a run's cost in tokens.

The runner measures each step's share of the 7-day window with a reading before and after it: planning (with its plan check), a plan check on resume, a trim, each phase, the retro, the optimize, and each rebase onto `main` that was needed (`rebase before phase <N>` between phases, `rebase` at the merge). Each step's points go under `spent` in its story's state file (null when a reading failed or the window reset during the step) and in the log. After the retro the runner logs the story's total and each step's share, and commits the story's state file. When the runner ends, stops, or reaches `--plans`, it logs the total over the stories it ran. The window is account-wide, so other work done meanwhile counts toward the step it overlaps. `npm run usage-window -- --deltas` lists the same readings in pairs.

## Keeping in step

`scripts/run-queue.ts` does the runner's steps of [runs.md](runs.md) in code: the phase budget check, the checks after each phase, stopping early, and the end of a run in a worktree, with the retro and the `npm run optimize -- --in-place` run before its rebase. When one of those changes there, change the script in the same commit. The prompts are in `scripts/lib/run-queue-prompts.ts`, the budget checks and the story state in `scripts/lib/run-queue-state.ts`, and the backlog's stories, readiness and `next` in `scripts/lib/backlog.ts`.
