# Implementation experiments (editors)

How to measure what one way of building a story costs against another: build the same story again, from the same start, by the new way, and compare its cost, time and quality with the run that already built it. Read this page before you set one up. What the runner records about its own runs, and the tools that read it, are [queues.md](queues.md#sessions-and-costs)'s.

## When to use one

Use one to compare two ways of building on a real story: the run queue against one session, a new agent role, a new prompt or setting. One arm is usually a story the runner has already built, the **baseline**; the other is the **arm**, built for the experiment. An experiment spends real money on work that is thrown away, so ask the user before starting one, and name the expected cost.

## The base and the story

- **Base commit:** the commit the baseline's run branch sits on, the parent of its first commit (its subject reads `<id>.md: planned by the run queue`). A run branch is rebased between phases, so take the parent of the first commit on the branch as it landed, not `main` at the run's start.
- **Story text:** the story file as it stood at the base (`git show <base>:docs/backlog/stories/<id>.md`). A story moves to `docs/backlog/done/` when its run lands; the arm must not see that move.
- **Baseline figures:** the story's lines in the main checkout's `tmp/state/full-runs.jsonl`, each with its `role`, `cost_usd`, `start` and `end`, and the runner log's line that names the planner's model and effort. The arm's model, effort and flags match the baseline's, which `agentArgs` in `runner/src/lib/run-queue-procs.ts` builds.

## Isolating the arm

The arm must start from what the baseline started from, and must not be able to see what the baseline made.

- **A clone, not a worktree.** A worktree shares refs and objects with the main checkout, so `git log main` or the run branch shows the finished work. Make a branch at the base, clone that branch alone with `git clone --no-local --single-branch --branch`, remove the clone's `origin`, and delete the branch. `git cat-file -e` on any of the run's commits must then fail in the clone.
- **Outside the repo folder,** in the home folder. A session loads the instruction files of every parent folder, so a clone under the repo would also load the main checkout's current `AGENTS.md`, settings and agent definitions. Its transcripts would also sit in a folder `token-report` reads as the repo's own.
- **Shared installs:** symlink what `worktrees.link` in the [project's settings](../project-settings.md) names from the main checkout only when the inputs of the `setup` check are unchanged since the base; copy the caches `worktrees.copy` names.
- **The data the baseline had:**
  - copy `tmp/state` and `tmp/logs/queue`, then cut every time-stamped log at the baseline's first session start (the planner's `start`), and delete the story's own lines and files (its phase reports, agent logs, retro and optimize files);
  - restore the backlog store from the `refs/backlog/state` snapshot taken just before that start, with `npm run backlog -- restore` in the clone after fetching the snapshot into it. If that snapshot is older than the base code's store version, build one from a later snapshot: keep its other files, put back the story's record from the earlier snapshot, and drop every event from the start on, the runner's taken-up event included;
  - check: `npm run backlog -- doctor` passes in the clone, and a recursive grep for the story's id under the clone's `tmp/` finds nothing.

## The prompt

- Name the story file and say the work is done when its **Definition of Done** holds.
- Say how to work and what not to use, in the terms of the way under test (for one session: no plan file, no run queue, no `conduct`, `run-story` or `unit-worktree`; subagents allowed or not).
- Have it settle the choices it would otherwise ask about, and list them with their reasons at the end; the baseline's conductors settled theirs.
- Forbid reading any other checkout or worktree, any other branch, and `~/.claude/projects`, and editing `docs/backlog/` (the story's bookkeeping is not the work).
- Have it commit as it goes, run the checks the Definition of Done and `AGENTS.md` call for, and end with a report: each Done item, held or not, with its check; each choice it settled; anything failing, with its output.
- Do not say it is an experiment or that it is measured.

## Running it

- Stop the queue runner first, and keep other heavy work off the machine, so the arm's time is its own.
- Launch the arm as a background `claude -p` from the main checkout, with `--output-format json`, a fixed `--session-id`, and the baseline's model, effort and permission flags. When subagents are allowed, set `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`, as `runner/src/conduct.ts` does, so `-p` waits for them. Record the start and end times and the session id beside the result, in a scratch folder of the main checkout.
- When you find the arm is missing something it needs, stop it at once, fix the setup, reset the clone to the base, and launch again. Report the aborted attempt's cost apart from the arm's.

## Checking for leaks

Search the arm's transcript, and its subagents' transcripts, for the run branch's name, the run worktree's path, the main checkout's path, the run's commit hashes, and `--all`. A call the permission check denied is not a leak. Name what you found in the results, leak or none.

## Comparing

- **Cost and time:** the arm's result JSON (`total_cost_usd`, `duration_ms`); the baseline's lines, implementation steps (planner and phases) apart from retro and optimize.
- **Tokens:** `npm run token-report -- --session` over the baseline's sessions, and with `--dir` over the arm's folder. Compare API calls with subagents included (the `turns` on a `full-runs.jsonl` line count the main session only), output, cache writes, cache reads, peak context and the number of contexts. On a run-queue baseline, the phase lines' `units` and `conductor_usd` split each phase into worker and conductor cost.
- **Tests under equal conditions:** fetch the arm's branch into the main repo, give each side a worktree at its head, and run all the project's tests in both. A failure both share is the environment's; one the clone alone showed is the clone's.
- **Blind review:** a `researcher` subagent compares the two as A and B, with the story's sections and Definition of Done as the yardstick. Give it each side's diff from the base as a patch file, `docs/plans/` and `docs/backlog/` left out, and a worktree for each under a neutral name; give it no commit messages, and tell it not to read `git log` or plans. Pick which side is A at random. Ask it for a scorecard per section, each side's top issues, a verdict, and the size of each side's fix-up to Done, and save its report yourself if it cannot write it.
- **Noise:** each arm has run once, so say so beside every figure. When the gap between the arms is the finding, run the cheaper arm again before acting on it.

## Results and clean-up

- The findings go into the story or idea they motivate ([ideas.md](ideas.md)), as the case for the change, with the base commit and the figures.
- The scratch folder keeps the prompt, the launch script, each result JSON and session id, the test logs, the patches and the review report until the user says the experiment is closed.
- Remove the clone, the arm's branch and the review worktrees only on the user's word. Lock each review worktree until the comparison ends, `git worktree lock --reason "experiment until YYYY-MM-DD" <wt>`, so the runner's [worktree gc](queues.md#stale-worktrees) leaves it.
