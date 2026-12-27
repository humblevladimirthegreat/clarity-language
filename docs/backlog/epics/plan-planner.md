# Plan planner: from a goal to a plan that works

**Status:** READY, 2026-12-26. Written from the idea of 2026-12-14 at the user's request. Decided 2026-12-14 (user): the planner comes after the plan's shape and the executor. Decided 2026-12-26 (user): the planner works out which tools together bring about the goal, and never guesses; among tools or methods that do the same job it takes the most specific; it looks ahead on a trial copy of the facts, with today's solver, and the first story tries that; standing instructions belong to this epic, in a later story; the executor's record is all that *log* asks for; a method never pins a tool, and only a finished plan does.  
**Related:** [Ageben Plan](../../meta/ageben-plan.md), whose [plans](../../meta/ageben-plan.md#plans) are its output and whose [methods](../../meta/ageben-plan.md#methods) it uses; the [plan executor](../../meta/plan-executor.md), which rehearses and runs what it makes; the [generic UI](../../meta/generic-ui.md), with its [gate](../../meta/generic-ui.md#the-gate) and its way to [foresee a step](../../meta/generic-ui.md#foresee); [action descriptions](../../meta/interpreter.md#action-descriptions); the [solver's jobs](../../meta/solver-jobs.md); the [knowledge store](../../meta/knowledge-store.md) ([candidates](../../meta/knowledge-store.md#candidates), [rule map](../../meta/knowledge-store.md#rule-map), [taxonomy](../../meta/knowledge-store.md#taxonomy), [hash](../../meta/knowledge-store.md#hash)). What this epic leaves out is in the idea `plan-planner-later.md`. The idea `ageben-agent.md` builds on it.  
**Areas:** `engine`, `tooling`  
**Design authority:** *none*. No form and no reading changes.

## Problem

The executor runs a plan that somebody wrote out in full. Nothing works one out. A tool's description says what its act needs and what it brings about, and a method says which acts together do a task, but no code puts those together to reach a goal.

The solver can't do it alone. It answers over one state of things, with no before and after, so it can't say that picking the magnifier up is what makes giving it possible.

## Goals

- From a goal in Ageben, a plan in Ageben that the executor can rehearse, approve and run as it stands.
- Every plan is shown to work before anyone sees it: each step's needs hold when its turn comes, and the goal holds at the end, by what the descriptions say.
- *No plan* is an answer and not a shrug. It says how many calls were tried, and what stands in the way.
- What isn't known is said to be unknown. It is never taken as true, and never as false.
- Any application the generic UI can call can be planned for, with no code of its own.

## Non-goals

- Running a plan, or changing anything while planning. The planner calls no tool that acts.
- Deciding whether the goal is worth it, or what to do when a run stops: `ageben-agent.md`.
- Holding a tool to its description: `tool-sandbox.md`. A plan is only as right as the descriptions, and the executor checks each result as it runs.
- Sums, budgets and deadlines: `various-interpreter-applications.md`.
- Learning methods, repairing them, and a list of what no method covers: `plan-planner-later.md`.
- A language model in any step.

## Looking ahead
<a id="look-ahead"></a>

The planner keeps a **trial copy** of the facts. To try a step, it asks the solver whether the step's needs hold in the copy, then changes the copy by the step's results, and goes on from there. The real facts are never touched.

- **Where the facts come from.** What the applications answer now, by the queries that the gate allows, and what the log says. When the two differ, the application's own state counts, as it does for [a step's results](../../meta/generic-ui.md#results).
- **A need is a question.** *A gives O to E only if A holds O* already answers *no* when A is known not to hold O (tried on 2026-12-26 with `reading.mjs probe`).
- **A result replaces a fact, and isn't added beside it.** Tried the same day: after *Azozon holds the notes*, *Azozon gives Alazun the notes* and *Alazun holds the notes*, the solver says that both hold them. With *Azozon does not hold the notes* added as well, the log clashes. So the fact that stopped being true has to leave the copy.
- **What stops being true must be stated.** No line of the wizard's descriptions says that whoever gives a thing no longer holds it, or that whoever goes somewhere is no longer where they were. A few lines do say such things (*If A sleeps, that makes A not sit*). A planner that doesn't know this makes false plans: it would give one magnifier to two people.

**The first story tries this on every verb of the wizard's world,** and measures its time and the size of its programs. If the copy can't be kept right, the story parks with what it found, and the choice is the user's: the other way is to number the steps and put time into the solver's own rules.

## Finding the tools
<a id="search"></a>

The planner solves for the plan. It works back from the goal: which tools, or which methods, bring this about, what does each need, and what brings that about. Then it plays the result forward on the trial copy, and only a sequence that reaches the goal there is a plan.

- **Every combination up to a number of calls is covered,** the shortest first. So *no plan with N calls or fewer* is known and not supposed. N has a default, which the story sets from its measurements, and a flag.
- **A forbidden step is in no plan.** The gate is asked about each step, and the search goes round a ban. When every way runs into one, the answer names the ban.
- **A step that needs approval is no obstacle,** since approving the plan approves its steps ([permission](../../meta/plan-executor.md#permission)).
- **Steps with no order between them** are joined as steps in either order. A step comes before another only when the second needs what the first brings about, or when the first would undo what the second needs.
- **The plan is read back.** Its text goes through the plan reader and the rehearsal, and each step must name the very things the planner meant. When a noun would fit two things, the plan describes the one it means, and where nothing tells them apart, the planner says so and gives no plan.

## Which way when several work
<a id="most-specific"></a>

Only ways that reach the goal are compared, in this order:

1. **The most specific tool or method wins.** One is more specific than another when it does the same job and everything it takes, the other takes too, but not the other way round: a tool for files before a tool for things. The [taxonomy](../../meta/knowledge-store.md#taxonomy) says which kind is inside which, and a further need or role narrows it too. A pack's order ranks nothing.
2. **Then the fewest calls that act.**
3. **Still level:** the planner gives each of them, and the person picks. It doesn't choose for them, since nothing it knows does.

## Methods
<a id="methods"></a>

A method is a way that somebody has already worked out. The planner treats it as one more thing that brings a result about: it puts the method's steps in the place of the task, and goes on until every step is a call. This ends, because [no method uses itself](../../meta/ageben-plan.md#method-cycles).

- **A method is checked like any other plan.** Its steps are played on the trial copy, and one whose needs don't hold gets the calls that make them hold, or is left out.
- **An order that the method states is kept,** and so are its backups and the steps not to take.
- **A method names no exact tool.** The planner picks the tool for each step, so a better tool serves an old method at once. The finished plan records each tool and method it used, by [hash](../../meta/knowledge-store.md#hash). `check` and `run` refuse a plan when one of them has changed since, because the plan was worked out from what it said then.

## What isn't known
<a id="unknown"></a>

A need can hold, not hold, or be untold. *Refused* and *beyond* from the solver count as untold.

| What is missing | The plan |
|-----------------|----------|
| a query or an act can tell | finds out first, and the step after it stands under that condition |
| nothing can tell, and only the person can say | asks, as a [hole](../../meta/ageben-plan.md#plans) that later steps use |
| nothing can tell, but a refusal does no harm and another way exists | takes the step with the other way as its backup |
| none of these | no plan, and the answer names what isn't known |

- **Something that may be so** counts only when the plan works whether it is so or not. `follows` over all the worlds of a MAY says that.
- **What was only heard** is looked at before an act rests on it, when a query can.

## Standing instructions
<a id="standing"></a>

*Whenever you give something away, tell Ahelan* holds for every plan made while it stands. The planner adds the step to the plan it is making. Stored methods are never changed, so withdrawing the instruction needs no edit.

- **How it is said.** A requirement over the whole thought: `hwovol zazozon vowurol thohem blarl zalazun vezuvel.` is *It is a rule: Azozon walks if Alazun sleeps*. The [say word comes first and covers the *if*](/permission-consent#say-words), so it doesn't say that walking alone is required. Tried on 2026-12-26: the solver holds the whole sentence, and gives *unknown* for *must Azozon walk?* even when Alazun sleeps, which is what the section says.
- **So it is a test of the plan.** The planner plays the plan on the trial copy and asks whether the condition comes true at any step. Where it does, the required act must be in the plan too, before or after that step as the instruction says. No change to the solver is expected.
- **An added step says why it is there:** the instruction, and the step it goes with. It needs its own permission, as any step does.
- **No added step sets off another instruction.** Two of them could otherwise set each other off without end.
- **When the required act can't be done,** there is no plan with the step it goes with, and the answer names the instruction.
- **A condition that only the run can tell** counts as met, so the act is planned.
- **_Log it_ adds nothing.** The executor's record holds every step already. An instruction to log is answered with that, and a wish to have it written somewhere else has to name the place and is then an act like any other.
- **An instruction given during a run** is in `plan-executor-later.md`.

## The command
<a id="command"></a>

`npm run plan -- make "GOAL" --app wizard` prints the plan with its English, why each step is there, what it used, and the most calls it can make. With `--out FILE` it writes the plan for `check` and `run`. It runs nothing and approves nothing.

## Tests
<a id="tests"></a>

- **Every plan it makes is run.** For each goal of a fixture list, the plan runs in a new wizard's world through the executor, and the goal then holds there by the application's own answer, or is named as one that no query can check.
- **Every *no plan* is checked another way.** On small worlds, a plain walk over all sequences of calls up to N finds none either. The same walk finds no shorter plan than the one given, unless a more specific tool explains it.
- **Untold is tested both ways.** For each unknown, the plan is run in a world where it is so and in one where it isn't.

## Stories
<a id="stories"></a>

In order, each after the one before. `planner-standing` and `planner-files` both come after `planner-unknowns`, in either order:

| Story | Builds |
|-------|--------|
| `planner-look-ahead` | [The trial copy](#look-ahead), and descriptions that say what stops being true |
| `planner-search` | [Finding the tools](#search), [which way](#most-specific) among tools, and [the command](#command) |
| `planner-methods` | [Methods](#methods), and a plan that is tied to what it was made from |
| `planner-unknowns` | [What isn't known](#unknown) |
| `planner-standing` | [Standing instructions](#standing) |
| `planner-files` | The file server as the second application, and goals about every one of a set |

## Open decisions

None.
