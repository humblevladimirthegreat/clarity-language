# `AGENTS.md` edits for workflow-terminology

For the conductor to apply after the merge. Each edit is an exact old text, unique in `AGENTS.md`, and its new text; apply each with one Edit. The procedure table's file names and links are already the new ones (`6aae0a77`). The resume prompt *Continue the full run of `name.md`* (`d3.md` entry 23) is quoted nowhere in `AGENTS.md`; a memory note that quotes it follows by hand.

## 1. The sentence on plans (Procedures)

Old:

````text
A **plan** is a ready proposal (one under `docs/proposals/ready/`): the two words mean the same thing here, so "run the plan" and "run the ready proposal" are the same request.
````

New:

````text
A **plan** is not a proposal: a ready proposal (`docs/proposals/ready/`), or a part of one, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once the user wants it built, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).
````

## 2. Procedure row: planning

Old:

````text
| Turn an idea into a plan: what a proposal holds, when it is ready, phases and units, the plan section | `planning.md` |
````

New:

````text
| Turn an idea into a proposal, and a proposal into a plan: what each holds, cites, when each is ready, phases and units, the plan section | `planning.md` |
````

## 3. Procedure row: conducting

Old:

````text
| Orchestrate a plan as the session the user talks to: which decisions an agent may settle, subagents, gates, commits, phases, resuming, consolidating. A subagent running one unit skips it; its brief is complete | `conducting.md` |
````

New:

````text
| Conduct a plan as the session the user talks to: which decisions an agent may settle, workers, checks, commits, phases, resuming, consolidating. A worker running one unit skips it; its brief is complete | `conducting.md` |
````

## 4. Procedure row: runs (`d3.md` entry 21)

Old:

````text
| Run a whole proposal in one session, only when the user asks: runner, phase executors, usage gate, agent decisions | `runs.md` |
````

New:

````text
| Run a whole plan in one session, only when the user asks: runner, conductors, phase budget check, agent decisions | `runs.md` |
````

## 5. Procedure row: queues (`d3.md` entry 22)

Old:

````text
| Plan and run a series of proposals unattended (a run queue): the queue file, starting, stopping and resuming `npm run run-queue`, the window target | `queues.md` |
````

New:

````text
| Plan and run a series of plans unattended (a run queue): the queue file and its tickets, starting, stopping and resuming `npm run run-queue`, the ceiling | `queues.md` |
````

## 6. Quiet verification: the baseline's reuse

*Full run* here is a full verify, not a run.

Old:

````text
copies the last full run's keys instead
````

New:

````text
copies the last full verify's keys instead
````

The same sense again, later in the line:

Old:

````text
never a full run for a Markdown-only change
````

New:

````text
never a full verify for a Markdown-only change
````

## 7. Quiet verification: scoped tests

Old:

````text
and, outside a wave, the tests recorded
````

New:

````text
and, outside a phase's units, the tests recorded
````

## 8. Quiet verification: heavy-build lock

Old:

````text
runs at a time per orchestrator checkout
````

New:

````text
runs at a time per conductor's checkout
````

## 9. Quiet verification: run worktrees

Old:

````text
Separate run checkouts never wait on each other. A heavy build refuses to start inside a unit worktree: only the orchestrator runs one, in its own checkout.
````

New:

````text
Separate run worktrees never wait on each other. A heavy build refuses to start inside a unit worktree: only the conductor runs one, in its own checkout.
````

## 10. Unit worktrees: run worktree

Old:

````text
a run checkout's units are keyed
````

New:

````text
a run worktree's units are keyed
````

## 11. Unit worktrees: a phase's units

Old:

````text
[one wave per phase](docs/meta/procedures/conducting.md#running-with-subagents) (step 9)
````

New:

````text
[a phase's units at once](docs/meta/procedures/conducting.md#running-with-subagents) (step 9)
````

## 12. No links to proposals or plans

Old:

````text
- **Proposal pages:** never link to a page under `docs/proposals/` from anywhere; name it by filename in backticks ([folder and links](docs/meta/procedures/conducting.md#folder-and-links)).
````

New:

````text
- **Proposals and plans:** never link to a file under `docs/proposals/` or `docs/plans/` from anywhere; name it by filename in backticks, and cite a proposal's section as `` `name.md#id` `` ([folders and links](docs/meta/procedures/conducting.md#folder-and-links)).
````

## 13. Markdown that skips the build

Old:

````text
(`docs/meta/`, `docs/proposals/`, root files, `.claude/agents/`)
````

New:

````text
(`docs/meta/`, `docs/proposals/`, `docs/plans/`, root files, `.claude/agents/`)
````
