# Recorded runs (editors)

A **recorded run** is a file that says what the [queue runner](procedures/queues.md) met and what it did about it, in order. A replay gives the same events to a runner and checks that it does the same things. The recordings hold the runner to its behavior while its code changes, and would hold a port in another language to it, so nothing in them depends on how the runner is written.

## The runner in short
<a id="the-runner"></a>

The runner takes the stories of a backlog one after another, or several at once in **slots**. For each it makes a **run worktree**, a second checkout of the project on a branch of its own (`run/<story>`). There it starts an agent, the **phase owner**, for each **phase** of the story. The owner writes a **report** whose first line is `DONE`, `HANDOFF` (another phase follows) or `PARKED` (the user must decide something), and between phases a **handoff** file. After a handoff the runner runs the project's checks, the **gate**. After `DONE` it runs a last agent that looks back at the cost (the **retro**), rebases the branch onto `main`, merges it, folds the run's files away, and removes the worktree. What it knows of each story is a **record** in a store that outlives the process.

## The file
<a id="the-file"></a>

A recording is a JSON Lines file, one object a line. [`schema.json`](../../scripts/lib/run-recordings/schema.json) describes every line, with a word on each field.

1. The first line has the format's version (`recording`), the recording's `name`, what it `shows`, and whether it is `from` a `scene` or the `store` ([real runs](#real-runs)).
2. The second is the `start`: the time, the runner's settings, each story's and each epic's record, and the files of the main checkout.
3. Each other line is an **event**, something the runner met, or an **act**, something it did. The key `event` or `act` names its kind.

| Event | Says |
|-------|------|
| `launch`, `died` | The runner is started; its process dies on the spot, right after the act before it. |
| `answered` | A call that took time has ended: its `call` is the act's. `result` is what it came to, and `files` what was written meanwhile, such as a phase's report. |
| `git-answered` | How the git command just before ended, when that was not a plain success. |
| `git-says`, `usage`, `costs`, `driver`, `code-changed`, `time` | What the runner will read from here on when it asks git that question, how full the usage window is, what a story's sessions cost, whether an agent can be started, which files changed on `main`, and the clock. |
| `command`, `files` | Someone else, such as the user, changes the store or writes files. |
| `signal`, `poll-due` | The runner is asked to stop; a wait it began is over. |

| Act | Does |
|-----|------|
| `record` | Changes a story's record or a setting. |
| `worktree`, `git` | Makes a run worktree; runs a git command that changes something. |
| `phase`, `agent`, `check`, `install`, `process`, `cloud` | Starts a phase owner, another agent, a check, a package install, another process or a cloud session. Each has a `call`, and ends with the `answered` that has the same one. |
| `end-step` | Ends the step a story has under way. |
| `step`, `waiting` | Shows the user which step a story is in, or that the runner waits. |
| `exit` | The runner ends, with this code. |

In a text, `{main}` stands for the main checkout's folder and `{runs}` for the folder of the run worktrees. A file of the runner itself is named by a mark too, such as `{runner file 1}`. An agent's prompt and the runner's log are never recorded, since their wording is not behavior.

## Replaying one
<a id="replaying"></a>

Set up the start, then go through the lines in order:

- **An event** is given to the runner once it has nothing left to do but wait. An event that only changes what a later question is answered (`git-says`, `usage`, `costs`, `driver`, `code-changed`) holds as soon as the lines before it are through.
- **An act** must be the runner's next one, with the same fields. `call` is not compared: it only ties an act to its answer. `{measured}` stands for a length of time the runner measured itself, which may be any.
- **The first difference** ends the replay, which names the line, what the recording has there and what the runner did. An act the runner never takes is a difference too.
- **Git and the files** are kept by the replay. A commit, a move, a removal and a merge change the files as git would. A question no `git-says` line answers gets a quiet repository's answer: the command succeeds and prints nothing, the branch holds all of `main`, `main` holds a branch only once it was merged, and each path asked about is tracked.
- **After `died`,** nothing the dead process waited for ever comes, and a lock it held names a process that is gone.

`scripts/lib/run-replay.test.ts` replays every recording in `npm test`, and starts no process.

## A known fault
<a id="faults"></a>

Where the runner does the wrong thing today, a line before it, written by hand, says so: `fault` is what is wrong, `today` how many of the lines after it are the fault, and `should` the lines that belong in their place. Today's runner is held to the lines as they stand. A replay with `fixed` is held to `should`. The change that mends the fault puts `should` in place of the lines and takes the mark out.

## The scenes
<a id="scenes"></a>

The recordings under `scripts/lib/run-recordings/scenes/` come from the runner's test world, where the agents, git and the checks are stand-ins. `scripts/lib/run-recording-scenes.ts` has each scene. After a change that is meant to change what the runner does, record the scenes again with `npm run record-runs -- --all` and read the diff: each changed line is a changed behavior. `--all` leaves a recording that marks a fault as it is.

Two scenes mark a fault: when the runner dies while a phase owner runs (`restart-phase`, `restart-phase-2`), the next one starts the phase as if it had never run.

## Real runs
<a id="real-runs"></a>

The recordings under `scripts/lib/run-recordings/real/` are runs of this repo's own queue, taken from the [store](procedures/backlog-store.md#story-state-files), which logs each change of a story's record.
