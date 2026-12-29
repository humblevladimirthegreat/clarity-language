# The queue runner as a package of its own

**Status:** READY, 2026-12-27. Written at the user's request. Decided 2026-12-27 (user): the runner works for any project, in any programming language, with its checks as settings; any project that uses it can improve it; it is a package in a private Git repository, which each project installs at a pinned commit; it stays TypeScript, and whether to port it is decided once it is separate. Taken from the agent's proposals of 2026-12-27, with no objection from the user: everything moves, with cloud runs optional; it is separated inside this repo first; projects on one machine share its limits; the new repository is named `story-runner` and starts with a fresh history.

**Related:** [run-queue.ts](../../../.runner/node_modules/story-runner/src/run-queue.ts), [conduct.ts](../../../.runner/node_modules/story-runner/src/conduct.ts), [run-queue-life.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-life.ts), [run-queue-phases.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-phases.ts), [run-queue-settings.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-settings.ts), [run-queue-world.ts](../../../.runner/node_modules/story-runner/src/lib/run-queue-world.ts), [backlog-store.ts](../../../.runner/node_modules/story-runner/src/lib/backlog-store.ts), [plan-paths.ts](../../../.runner/node_modules/story-runner/src/lib/plan-paths.ts), [story-areas.ts](../../../.runner/node_modules/story-runner/src/lib/story-areas.ts), [heavy-lock.mjs](../../../.runner/node_modules/story-runner/src/lib/heavy-lock.mjs), [runner-lock.ts](../../../.runner/node_modules/story-runner/src/lib/runner-lock.ts), [.claude/settings.json](../../../.claude/settings.json), [.claude/agents/](../../../.claude/agents/), [queues.md](../../../.runner/node_modules/story-runner/docs/queues.md), [conducting.md](../../../.runner/node_modules/story-runner/docs/conducting.md), [backlog-store.md](../../../.runner/node_modules/story-runner/docs/backlog-store.md)

**Areas:** `workflow`, `tooling`

**Design authority:** *none*. Tooling only: no form or reading changes.

## Problem

The queue runner can only run this repo's stories, though little of it is about Ageben. Its commands and everything they import are 213 files and about 51,000 lines, and about three quarters of those files never name the language. What ties it here:

1. **The checks.** The gate and the merge call `npm run verify -- --since main --reuse`, `npm test` and the forms drill by name, and read their logs by this repo's formats.
2. **The project's facts.** The areas and their paths, the merge-safe files, the branch `main`, the folders of the backlog and the plans, `npm ci` and the folders a worktree links are constants in the code.
3. **The instructions.** The agents and the procedure pages mix how to own a phase, which holds anywhere, with how to edit a grammar page.
4. **Shared helpers.** 590 files outside the runner import from what it imports: the command-line helper, the git wrapper, the paths. Some of the runner's own imports reach the grammar site's code.

Its faults are mostly in two places, by a reading of the last two months' fixes and the open follow-ups:

- **What may follow what.** [`Life`](../../../.runner/node_modules/story-runner/src/lib/run-queue-life.ts) types the statuses of a story, but nowhere is it written which event may take a story from one place to another, or what a restart does in each. A phase cut off by a restart of the machine was launched as a first one.
- **Whether a process is alive.** A zombie counts as alive, and a drifting clock made a live lock look dead.

## Goals

- A project in any language runs its stories through the runner with a settings file, a pinned version and its own rules, and no change to the runner.
- A story of any project can change the runner, and no change made for one project breaks another.
- Every place a story can be in, and every way out of it, is in one table, a restart included.
- The runner's behavior is recorded in a form that a port to another language could be held to.
- This repo's queue keeps running throughout, with its store and its stories as they are.

## Non-goals

- A port to Rust or Go. [The last story](#verdict) brings the evidence, and the user decides.
- A second agent runtime. `provider-agnostic.md` is built after this epic.
- Publishing: no registry, no public repository, no numbered releases.
- A host other than Linux (WSL and containers included), or version control other than Git.
- One backlog over several projects. Each project keeps its own store, stories and runner process.

## What moves
<a id="what-moves"></a>

| Moves to the runner | Stays in the project |
|---------------------|----------------------|
| The loop, the phases, the gate, the merge, `land`, run and unit worktrees | The checks themselves: here `verify`, `build`, `npm test`, `engine-diff`, the forms drill |
| The backlog: its store, its commands, its doctor, standing epics and refills | The stories, epics, ideas, handoffs and follow-ups, and the text of each standing epic |
| The runner page, the status, the logs, the spend reports | The settings file and the pin |
| The machine's locks, load samples and memory guard | Caches of the project's own checks |
| Retro, optimize and the optimization ledger's tool | The ledger entries about the project's own tools |
| The general agents: phase owner, worker, researcher, retro, auditor, merger, applier | The project's agents: here `checkpoint-writer` and `style-editor` |
| The hooks that guard the runner, the store and the shell | The hooks about the project: here `deny-release` and `deny-prettier` |
| The procedure pages on running, planning and the backlog | The procedure pages on the project's work |
| Cloud runs, off unless the settings turn them on | The cloud routine's address and secrets |

**Shared helpers.** The runner takes its own copy of the few small helpers it needs (the command-line spec, assertions, the git wrapper, the paths), and this repo keeps its own. A script here that reads the backlog or a run record calls the runner's command or its exported functions, never a file inside it.

## The project's settings
<a id="settings"></a>

`.runner/project.json`, tracked in Git and checked by one schema, says what the runner may not assume. The runner's own settings (`parallel`, `ceiling` and the rest) stay in the store, since they change while it runs.

- **Names and folders:** the project's name, the main branch, the folders of the backlog, the plans and the run state, and the attribution line of a commit.
- **Areas:** each area with its path patterns, the paths that belong to none, and the merge-safe paths. A project may have a single area.
- **Worktrees:** what a new worktree links or copies from the main checkout, and the files whose change means the packages are out of step.
- **Checks:** [below](#checks).
- **Cloud:** absent, or the routine it fires.

A setting the file leaves out has a default, or the runner refuses to start and names it. A later version may add a setting with a default. It may rename or drop one only with an upgrade step, as the store's versions have, so that a project that updates late still can.

### Checks
<a id="checks"></a>

A check is a command line, run in a worktree. It passed when it exits 0, and the runner keeps its output as a log. No check has to be written for Node.

| Check | When it runs | When it's missing |
|-------|--------------|-------------------|
| `setup` | A new worktree, and when a file it depends on changed | Nothing is set up |
| `quick` | A phase owner checks a cluster | The owner runs `full` |
| `full` | The gate after a phase, and the merge | The runner refuses to start |
| `failures` | After a failed `full`: prints the failed tests or files, one a line, from its log | The whole failure is one item |
| `rerun` | Runs the named failures again, in the branch and on the main branch's commit | `full` runs on the main branch's commit instead |
| `extra` | The merge, when the branch changes a path it names | None |

- **Placeholders** in a command line are filled by the runner: `{main}`, `{worktree}`, `{files}`, `{log}`. Each is passed as one argument, never joined into a shell string.
- **A failure that the main branch has too** is not the branch's. It is logged and does not hold the story, as today.
- **A check that says more** may write a result file at `{result}`: errors by file, and whether it reused an earlier pass. This repo's `verify` writes one, so the gate keeps what it does today: an error in a file that a later cluster owns doesn't fail it, and a reused full run isn't run again.
- **Each check has a time limit,** a weight (`heavy` takes one of [the machine's slots](#machine)) and an environment.

## States and restarts
<a id="states"></a>

One table holds every place a story's run can be in, every event, and for each pair the next place and what the runner then does. It is data, in JSON, so that a page, a test and a port can read it. One pure function applies it, and every change of a story's `life` goes through that function: the runner's, a user's cut, pause or abort, a cloud landing's and a session build's.

- **Finer than the status.** A place is what the runner is doing: taking up, rebasing, in a phase, in the gate, in a fix, waiting for a slot, waiting for the usage limit, parked, stopped, each step of the merge, the retro, the optimize.
- **A restart is an event.** Each place where a process can die says what a new runner does there: go on, do the step again, or stop for the user. A step that can't be done twice has a journal entry before it, as the merge's steps have today.
- **Every pair is answered.** A pair of a place and an event is a row, or is listed as impossible with its reason. A test fails on a pair that is neither, and on a place that nothing reaches or leaves.
- **An impossible event stops that story** with the pair in its message, and nothing else.
- **One module says whether a process is alive,** by its id, its start and its host. A zombie is dead. A length of time is read from a clock that never jumps. Every lock, lease and pid file asks this module.

## Recorded runs
<a id="recordings"></a>

A recording is a JSON Lines file: the settings, the stories at the start, then each event the runner met (a phase's report, a check's result, git's answer, a user's command, the time) and each act it took. A replay feeds the events and compares the acts.

- They are made before the states are rewritten, so the table is held to today's behavior. Where today's is a fault, the recording is changed by hand, with a line saying why.
- They come from the runner's own test scenes and from this repo's store, whose event log and run records hold real runs. Prompts, transcripts and code are left out.
- They name no TypeScript type, function or file, so a port in another language replays them as they are.

## Instructions
<a id="instructions"></a>

- **Pages.** Each general procedure page moves with the runner and names no project. A project's `.runner/rules/<page>.md` adds its own rules, with the same task tags, and `procedure` prints them after the general ones. A rule of the project wins, and says which general rule it replaces.
- **Agents.** `.runner/agents/<name>.md` does the same for an agent.
- **Setup writes what Claude Code reads.** Claude Code finds agents and hooks only inside a project, so `story-runner setup` writes `.claude/agents/` and the runner's entries in `.claude/settings.json` from the package and the project's files. It leaves the project's own entries alone and marks each file it writes. A run refuses to start while they differ from what setup would write.
- **`AGENTS.md`** stays the project's. Setup prints the lines to add, and never edits it.

## The package
<a id="package"></a>

- **The repository** is private, with a fresh history. Its first commit names the commit of this repo that it was copied from. `"private": true` in its `package.json` makes npm refuse to publish it.
- **The pin.** A project's `.runner/package.json` names the package by its Git address and a full commit, and its lockfile is tracked. `node_modules` there is not. The project needs Git access to the repository and Node at the runner's version, and nothing else of Node's.
- **One version at a time.** A project's runner, its hooks and every agent's commands use the main checkout's install, which each worktree links. So two versions never write one store.
- **Updating** is `story-runner update [<commit>]`. It moves the pin, installs, runs `setup`, upgrades the store and commits. While a story is under way, the runner does it at its next reload, by the rule a raised store version has today.
- **Starting a project** is `story-runner init`. It writes the settings file with the questions it can't answer marked, the folders and the pin. `story-runner doctor` then says what is missing.

A trial on 2026-12-27 with a throwaway local repository showed that npm installs such a package by commit, that its TypeScript runs through `tsx` from `node_modules`, that a project with no Node code of its own can run it, that a worktree runs it through a link, and that a changed pin changes the version. It was not tried against GitHub, nor in a cloud session.

## One machine, several projects
<a id="machine"></a>

Two projects' runners may be up at once. Today's slots for heavy checks sit in the clone's Git folder, so another project's runner would not see them.

- The heavy slots, the test slots, the free-memory floor and the load samples move to one folder for the user on the machine. A settings key names another folder, for projects whose containers share one by a mount.
- A waiting check is told which project holds the slot.
- The usage limit is the account's, so each runner's reading counts what the others spent. Each keeps its own ceiling.
- The status and the runner page name the other runners on the machine. Neither controls another project's runner.

## Changing the runner from any project
<a id="changes"></a>

A story whose `target` is `runner` changes the runner. It stays in the backlog of the project that found the need.

1. **Two worktrees.** Beside its run worktree, it gets one of the runner's clone on this machine, whose path is a setting of the machine and not of the project. The branch has the project's name in it, so two projects never take the same one. The clone is a lasting one, outside any temporary folder, and its login to push outlives a rebuild of the container.
2. **Tried where it was needed.** The story can run its own project's checks and a rehearsal with the changed runner before anything lands. For that its run worktree gets an install of its own, made from the runner's worktree, in place of the link to the main checkout's. The main checkout's install, which the runner and every other worktree use, is not touched, so the runner that is running the story stays on its pin. The backlog's store stays with the pinned version too: the changed runner is tried on a copy.
3. **The runner lands first.** Its branch is rebased, passes the runner's own checks and is pushed to the runner's main branch, under that clone's merge lock. The story then merges into its project as any other does, with the pin as it was. If that merge stops, the runner's change stands.
4. **The pin moves last,** by `update` to the commit that landed, which the runner asks for once the story has merged. No story's branch moves the pin: only `update` also installs the version, runs `setup` and upgrades the store, and a pin moved by a merge alone would keep the runner from its next start. The update waits for the stories under way, as any does. So the project's part of the story has to work with the version before as well. A part that can't, such as a value for a setting that the change adds, is a story of its own after the update.
5. **Other projects** get the change when they update.

**Nobody edits an installed runner.** Every worktree reaches the main checkout's install through a link, so an edit there changes the runner that is running, and Git doesn't show it. A hook refuses it and names the runner's clone.

**What keeps it general.** The runner's own checks run a story from start to merge in each [sample project](#samples), replay every recording, and fail on a file that names a project. A behavior that one project wants and another might not is a setting, with today's behavior as its default.

**Follow-ups and optimizations.** A fault in the runner is logged in the project that met it. An optimization that changes the runner lands the same way, its ledger entry in the runner's own ledger; one that changes the project's tools stays in the project's.

### Sample projects
<a id="samples"></a>

Small projects in the runner's tests, each with a backlog of a few stories and a stand-in for the agent, so no run costs anything: one in Python, one with nothing but shell scripts and a single area, and one in TypeScript with a `quick`, `failures` and `rerun` check. Between them they cover a story of two phases, a failed gate and its fix, a failure the main branch has too, a parked story and its answer, a conflict at the merge, and a restart in the middle of a phase and of a merge.

## Moving this repo over
<a id="move"></a>

- **Inside first.** Until the last step, everything happens in this repo, where the runner that runs the stories is the one being changed. Each story leaves it working and lands in the usual way.
- **Then a folder of its own,** `runner/`, with a check that nothing in it imports from outside and that nothing outside imports past what it exports. Once that holds, the move is a copy.
- **The switch** is made with no story under way and the runner stopped, in a session the user is in, since the running runner would otherwise lose its own code at its next reload. It is rehearsed on a second clone of this repo first. The store is not changed. The old commands (`npm run run-queue`, `npm run backlog`) stay as short names for the package's.

## Whether to port it
<a id="verdict"></a>

Once two projects have used the package, a report gives the user what the choice rests on: each fault of the runner since the state table landed, by cause (a missing or wrong transition, a data race, a judgment about a process, a type hole, or none that a language would catch); how long the hooks take to start and the runner's memory; what a port would have to rebuild; and how much of the behavior the recordings cover. It recommends staying, or a port to Rust or Go, and asks.

## Order
<a id="order"></a>

`provider-agnostic.md` changes the same agents, hooks and launches, so it is built after this epic, its parts about the runner as stories with the target `runner`. `effect-v4.md` names the runner as its main reason. Its pilot can go first or later, and any move of the runner to Effect waits for [the verdict](#verdict).

## Stories
<a id="stories"></a>

In order, each after the one before, but `runner-any-project` and `runner-machine-limits`, which both come after `runner-own-folder`, in either order:

| Story | Builds |
|-------|--------|
| `runner-recordings` | [Recorded runs](#recordings) of today's behavior, and their replay |
| `runner-state-table` | [States and restarts](#states), and the one module on live processes |
| `runner-project-settings` | [The settings file](#settings) and [the checks](#checks), with this repo as the first project |
| `runner-own-rules` | [Instructions](#instructions) split into general and project, and `setup` |
| `runner-own-folder` | The runner in [a folder of its own](#move), with its own helpers and nothing imported past its edge |
| `runner-any-project` | [Sample projects](#samples) run from start to merge, `init` and `doctor` |
| `runner-machine-limits` | [One machine, several projects](#machine) |
| `runner-repository` | [The package](#package), and this repo switched to it |
| `runner-changes-anywhere` | [Changing the runner from any project](#changes) |
| `runner-language-verdict` | [Whether to port it](#verdict) |

## Open decisions

None.
