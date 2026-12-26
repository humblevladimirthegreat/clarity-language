# Plan executor: running a plan, one checked step at a time

**Status:** READY, 2026-12-24. Written from the idea of 2026-12-14 at the user's request. Decided 2026-12-14 (user): an instantiated plan is walked as a state machine with XState, by whichever of versions 5 and 6 is stable when the work starts. Decided 2026-12-21 (user): tools are called through the generic UI's catalogue, and the executor stays in TypeScript. Decided 2026-12-24 (user): approving a plan approves its steps, for that exact text only, and a ban still wins, while a plan nobody approved needs permission for each step; a result that can't be confirmed is marked and the run goes on, and a result that contradicts what was expected stops it; it runs on the wizard world first, then on the read-only file tools. Story `plan-resume.md` landed 2026-12-26.  
**Related:** [Ageben Plan](../../meta/ageben-plan.md), whose reader and [machine](../../meta/ageben-plan.md#machine) are its input (`src/plan/`); the [evaluator](../../meta/interpreter-hosts.md#the-host) ([evaluate.ts](../../../src/interpret/evaluate.ts)); the [generic UI](../../meta/generic-ui.md) with its [gate](../../meta/generic-ui.md#the-gate) and [adapters](../../meta/generic-ui.md#adapters) ([host.ts](../../../src/generic-ui/host.ts)); [agent permissions](../../meta/agent-permissions.md); a [run's log](../../meta/knowledge-store.md#runs) ([runs.ts](../../../src/knowledge/runs.ts)). What this epic leaves out is in the idea `plan-executor-later.md`. The ideas `plan-planner.md`, `ageben-agent.md` and `tool-sandbox.md` build on it.  
**Areas:** `engine`, `tooling`  
**Design authority:** *none*. No form and no reading changes.

## Problem

A plan in Ageben can be read, checked and drawn as a state machine, and nothing runs it. The conversation loop comes nearest: it runs a paragraph of commands in one go. It can't run a wait or a set that reaches a later step, it keeps no record that outlives the program, and it takes a tool's *done* as the result. It also takes a call that timed out as a refusal, so a backup would run although the first act may have happened.

A person who hands over a plan needs more than the loop gives: to see what it will do before it starts, to know afterwards what really happened, and to be able to stop halfway and go on later without anything being done twice.

## Goals

- Before anything runs, a person sees every step, the permission each needs, what will be asked, and the most calls the plan can make.
- A run does what the text says and nothing else. Each call is permitted at the moment it is made.
- The record never says more than was observed. A result nobody could check is marked so.
- A run can end at any point, by choice or by a crash, and go on later. No act is done twice unless a person says so or repeating it is harmless.
- Any [host](../../meta/interpreter-hosts.md#the-host) can run plans, with no new code for its tools.

## Non-goals

- Making or repairing a plan, or choosing between methods: `plan-planner.md`.
- Deciding what to do at a stop. The run stops and says why, and a person or an agent decides: `ageben-agent.md`.
- Undo, two calls at the same moment, a check of a step's needs, and Effect: `plan-executor-later.md`. A tool refuses what it can't do, and its reason is the step's.
- Holding a tool to its description: `tool-sandbox.md`.
- Waking up by itself. A person or a scheduler resumes a run whose wait is over.
- A language model in any step.

## What runs it
<a id="driver"></a>

The machine that `planMachine` makes says where a run can go. A driver in `src/plan/` moves through it: it takes the state's step, does it through the host, and gives the machine the event that says how it went.

- **XState 5, by its pure functions.** `initialTransition` and `transition` take a position and an event and give the next position, and run nothing. The driver does the acts and owns the order of events, so the same events always lead to the same place. Tried on 2026-12-24 with 5.33.5: once the dots in the state ids were replaced, all 24 machines of `src/plan/fixtures/` loaded and ran to an end with every step succeeding. Other paths were not tried.
- **Not version 6.** It is in beta (6.0.0-beta.15 on 2026-12-24), and it refuses the machines, because its moves name their actions in functions and not in data. One small module turns `PlanMachine` into XState's configuration, so a later version changes that module alone.
- **A step is done by the evaluator's own code.** What refers a role, calls the handler and carries a found thing to the next step is `step` inside `evaluate`. It becomes a function that both the loop and the driver call, so that a command can't mean one thing in a conversation and another in a plan.
- **One call at a time.** Steps in either order are done in text order, as the loop does them. When one of them waits, for a time or an answer, the others go on.
- **A question in the plan** goes to the host first, as any question does, and to the person when the host has no answer or several.

## Rehearsal
<a id="rehearsal"></a>

`npm run plan -- check FILE --app wizard` calls no tool that acts. For *Carry the magnifier, and then give it to Alazun* it could say:

```
1  carry  magnifier                allowed if you approve    result can't be checked
2  give   magnifier -> Alazun      allowed if you approve    result can be checked
At most 2 calls. Nothing will be asked. Approve with: --approve 7f3a21
```

It lists, for each step in the machine:

- the call it would make, or what isn't known until an earlier step has run;
- the permission check's verdict now, with the rule behind a ban;
- whether [its result can be checked](#results), and which rule is missing when only a permission is;
- each wait, with the clock time it ends, and each question, which the person may answer ahead.

It gives the [most calls](../../meta/ageben-plan.md#bound) too, with a count for each member of a set whose size isn't known yet. Looking up which things a role names is a query, and a query the person didn't ask for runs only on *allow*, as it does today. Without that the rehearsal says *not known until it runs*.

## Permission
<a id="permission"></a>

Every call still goes through the host's gate at the moment it is made, so a permission taken back during a run holds from the next call on. The gate already has both rules this needs:

| The plan | A step runs | On silence |
|----------|-------------|------------|
| approved by a person | unless a ban holds, as that person's own command does | it runs |
| not approved | only on *allow* | the run asks *may I?* and waits |

- **An approval is for one run of one exact text.** `check` gives a short code made from the plan's text, and `run --approve CODE` refuses when the text no longer gives that code. A changed word needs a new approval. The approval is kept in the run's own record and counts for no other run, so running the plan again means approving it again.
- **An agent can't approve.** The command line refuses `--approve` in a Claude Code session, as the backlog refuses a session that writes as the user. An agent's plan can still run step by step.
- **A plan's own questions** follow the same table, since they are part of the text the person approved.
- **An approval doesn't cover looking up a result.** That is a query the plan didn't ask for, so it runs only on *allow*.

## What really happened
<a id="results"></a>

A tool's description says what its act brings about, in its `gives` lines: *If A gives O to E, that makes E hold O*. After a call that succeeded, the driver puts the step's own things into each line and asks the host whether that now holds.

| The host says | The record says | The run |
|---------------|-----------------|---------|
| yes | *seen* | goes on |
| can't say, or the lookup isn't allowed | *not confirmed* | goes on |
| no | *contradicted* | stops |

- **Only the application's own state counts,** the loop's `held` answers. The conversation's log doesn't, since the plan's own sentences are in it.
- **A denied result** (*that makes O not exist*) is asked as its positive claim and read the other way round.
- **Tried by hand on 2026-12-24 in the wizard world.** *Does Alazun hold the magnifier?* was answered *no* before the give step and *yes* after it, both from held state. After the box was opened, *is it open?* gave *can't say*, since no query lists what is open. So most results will be *not confirmed* until an application has a query for them, and the end of a run counts them.
- **The person decides at a contradiction:** go on as if the step was done, go on as if it was not (its backup then runs), or end the run.

## The record
<a id="record"></a>

A run's record is a file of lines, each added when it happens and never changed. It holds the plan's text, the approval, and each event: a call about to be made with its arguments, its answer, what a check of the result found, a condition's verdict, a set's members, a question and its answer, a wait and its end.

- **The position isn't saved.** It is worked out by taking the recorded events through the machine again. A plan is short and always ends, so this is quick, and no saved position can disagree with the record. A run resumes from the text in its record, not from the file, which may have changed.
- **The line before a call is written before the call.** So a record that ends there says that the act may have happened.
- **A run's log in Ageben** is made from the record in the form that `readRun` reads: what was used, and what was seen. A result that was not confirmed is no *seen* line. It has a goal line only when the caller gives a goal.

## Stopping and going on
<a id="stops"></a>

| What happens | The run |
|--------------|---------|
| a call is refused, by the tool or by the gate | goes on as the machine says: the backup, or the step is left undone |
| a result is contradicted | stops for the person |
| a call has no answer (a timeout, a crash, a lost connection) | stops for the person, unless the call may be repeated |
| a question, *which one?*, *may I?* | that step waits, and steps beside it go on |
| a wait | the same; when only waits of more than a minute are left, the program ends and says when to resume |
| the end | *done*, or *not done* with each sentence left undone and why |

- **No answer isn't a refusal.** The MCP adapter gives a timeout as a plain refusal today, with *it may still have happened* only in its words. Its result gets a field for it, so the driver never starts a backup on it.
- **Which calls may be repeated:** a tool marked `pure`, or one whose binding says so with a new key. The driver tries it once more and then stops. A server's own hint that a tool only reads isn't enough, since it is the server's claim about itself.
- **At a call with no answer** the person says that it happened, that it didn't (it is then made again), or that the run ends.
- **A wait for a time** needs a clock time, which nothing in the repo works out from *until tomorrow* yet. A small module does it for the times that the plan reader accepts, and the rehearsal shows the result before anyone approves. An hour for *morning* or *nightfall* is the tool's setting and no reading of the word.
- **A wait for an event** asks the host whether it has happened: at once, each minute while the program runs, and at each resume. At the deadline it counts as failed, as the machine has it.
- **One program at a time** may run a record. A second one is refused.

## Tests
<a id="tests"></a>

A plan's machine is finite, so its runs can be tried out completely with stub tools. For each fixture plan, sets at two members:

- **Every way it can go:** each step done or refused, each condition told either way or not at all. Where the loop can run the plan, the calls are the same as the loop's, in the same order.
- **Every place it can end:** the program is ended after each line of the record in turn, and resumed. The calls and the end are the same as without the break, except at a call with no answer, where the run stops as the table says.

## Stories
<a id="stories"></a>

In order, each after the one before:

| Story | Builds |
|-------|--------|
| `plan-rehearse` | [Rehearsal](#rehearsal), and the command line |
| `plan-run` | [The driver](#driver), [permission](#permission), [checked results](#results) and [the record](#record), on the wizard world. It refuses a plan with a wait |
| `plan-resume` | [Stopping and going on](#stops): waits, questions, timeouts and crashes |
| `plan-files` | The file server's reading tools as the first real application |

## Open decisions

None.
