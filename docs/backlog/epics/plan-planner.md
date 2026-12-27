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
- *No plan* is an answer and not a shrug. It says what stands in the way, and whether that holds for a plan of any length.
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
- **Every need must be stated.** The game refuses to act on what isn't in sight (*You do not see the magnifier here*), and no description says so. A planner that reads only the descriptions would never think of walking to the other room first. Found on 2026-12-26 in `src/game/engine.ts`.
- **What stops being true must be stated.** No line of the wizard's descriptions says that whoever gives a thing no longer holds it, or that whoever goes somewhere is no longer where they were. A few lines do say such things (*If A sleeps, that makes A not sit*). A planner that doesn't know this makes false plans: it would give one magnifier to two people.

**Built by `planner-look-ahead`** (2026-12-27), as [Plan planner](../../meta/plan-planner.md) says. The copy can be kept right, and is quick enough, so today's solver stays.

- **What ends is said by rules, stated once,** and not by a line on each verb. A rule is a result whose cause is how things are: *if A holds O, that makes E not hold O*. A line on each verb would take about twelve more lines, and could not say where the contents of a carried box go. The planner works the rules out itself, since the solver has no row for a rule over three things, and asks the solver only about needs.
- **It stays right** over every verb in the small worlds, and over sequences written out and drawn: after each act the copy and the game give the same answers. With half of the facts left out it says less, and denies nothing that is so.
- **The first copy depends on the log.** The wizard's two queries say who holds what and where a thing is, and nothing of what is open, hidden or asleep. With the pack's facts as a closed log, the first copy is the whole world. Without `closed`, much can't be told, sight among it: nothing says that a thing is at no table.

Measured on 2026-12-27 on the sandbox (18 things), for the six steps to *I hold the book*: say *book* to the guard, carry the magnifier, open the door, walk to the study, find the book, carry it. Each step asks 3 to 5 questions. The time is for all of a step's needs, and the size is that of its largest program:

| The solver is given | First step | Sixth step | All six |
|---------------------|-----------|------------|---------|
| the copy's facts alone | 14 ms, 206 lines (13 KB) | 7 ms, 188 lines (13 KB) | 50 ms |
| and the goal's slice, without its facts (108 entries) | 345 ms, 1,869 lines (243 KB) | 211 ms, 1,587 lines (209 KB) | 1.3 s |
| and the whole pack with `core`, without its facts (198 entries) | 618 ms, 2,337 lines (318 KB) | 461 ms, 2,050 lines (284 KB) | 2.7 s |

- **A later step costs no more than an early one,** since the solver gets one state and never the steps before it.
- **Changing the copy is almost free:** under 4 ms a step, and about 30 ms for the first closed copy.
- **For `planner-search`:** the answers were the same all three ways, so the search can ask on the facts alone. The slice is for a need that only a store's rule can answer.

## Finding the tools
<a id="search"></a>

The planner doesn't try tools out to see what they do. What each one needs and brings about says which can matter, and only those are looked at (user, 2026-12-26).

1. **Start from the goal.** Take the tools and methods with a result that says the goal, whose kinds fit the things in it. The rest are never looked at.
2. **Put the goal's things in.** *The lion holds the magnifier*, matched with *that makes E hold O*, makes E the lion and O the magnifier. What the goal leaves open is filled from the facts: the things that would meet the needs, and not everything there is.
3. **Ask about each need.** One that holds is done. One that doesn't hold, and that no tool brings about, rules this way out at once: nothing makes a table able to talk. One that doesn't hold and that a tool brings about is the next goal, from step 1.
4. **Stop** when nothing is missing, or when a way comes back to a goal it is already working on.
5. **Play it forward** on the trial copy. This finds the order, and a step that undoes what a later one needs. Only what reaches the goal there is a plan.

*The lion holds the magnifier* in the wizard's world: `give` brings it about, and `pay` doesn't, since it hands over money. `give` needs me to hold the magnifier. I don't, and `carry` brings that about. The needs of `carry` hold, so the plan is *carry it, then give it to the lion*. Two of the 23 tools are looked at.

**Measured on 2026-12-26** over the wizard's 23 tools and the 15 kinds of result that they state. With every need taken as unmet, and who or what fills a role ignored, the tools that can matter are 1 in the median and 4 at most.

- **What is left out can't cost a plan.** A tool that brings about neither the goal nor a need of anything in the plan can be taken out of any plan, and the plan still works. This holds only as far as the descriptions say all that an act needs, brings about and ends, which is what `planner-look-ahead` sees to.
- **A result may come about through a rule,** such as one saying that who carries a thing holds it. So a goal is also followed back through the rules of the store. The [rule map](../../meta/knowledge-store.md#rule-map) gives those links, but it goes by roots alone and is loose: it reached 4 tools for the goals about holding and 13 for the goals about a room and a door. Its links are therefore checked by kind and by what fills each role before a tool is taken in.
- **What can still grow** is the number of things, not of tools: which of twenty keys, and in what order. The needs cut most of them. The shortest way is looked for first, and the number of calls has a limit, with a default the story sets from its measurements and a flag.
- **_No plan_ comes in two kinds.** When every way back ends in a need that nothing can meet, there is no plan of any length, and the answer names those needs. When the limit was reached first, the answer is that no plan of N calls or fewer exists.
- **A forbidden step is in no plan.** The gate is asked about each step, and the search goes round a ban. When every way runs into one, the answer names the ban.
- **A step that needs approval is no obstacle,** since approving the plan approves its steps ([permission](../../meta/plan-executor.md#permission)).
- **Steps with no order between them** are joined as steps in either order. A step comes before another only when the second needs what the first brings about, or when the first would undo what the second needs.
- **The plan is read back.** Its text goes through the plan reader and the rehearsal, and each step must name the very things the planner meant. When a noun would fit two things, the plan describes the one it means, and where nothing tells them apart, the planner says so and gives no plan.

**Built by `planner-search`** (2026-12-27), with [which way](#most-specific) among tools and [the command](#command), as [Plan planner](../../meta/plan-planner.md) says. Over 46 goals in small worlds it finds a plan exactly where a walk over every call does, and none shorter, and each plan runs. For the stories after it:

- **A plan is 8 calls at most** unless `--limit` says otherwise. The longest shortest plan in the sandbox has 7 and takes about 6 s to find.
- **For `planner-unknowns`:** `search` answers `untold` with the needs that can't be told (`Unmet`), and a thing to be made is one whose qualities are all unknown.
- **For `planner-methods`:** a way is a list of calls (`Ground`), and which is more specific is judged by what each tool needs (`src/plan/specific.ts`).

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

**Built by `planner-methods`** (2026-12-27), as [Plan planner](../../meta/plan-planner.md#methods) and [the executor](../../meta/plan-executor.md#made-from) say. The wizard's world can do two methods of the pack, `bring.how` and `look-over.how`; `src/game/planner-methods.test.ts` lists why it can't do the others. For the stories after it:

- **For `planner-unknowns`:** a method's step under a condition can't be used yet, and its backup counts only where its needs hold as surely as the first call's. `Ordered` (`src/plan/order.ts`) has a node for a backup and one for a step not to take, and none for a condition or a hole.
- **For `planner-files`:** most of the pack's other methods wait for a tool, such as one that copies or sends a file, and `make` names the step that no tool does.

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

**Built by `planner-unknowns`** (2026-12-27), as [Plan planner](../../meta/plan-planner.md#unknown) and [the executor](../../meta/plan-executor.md#goal) say. A plan's file names its goal, and the run looks for it at the end, since a step under an *if* that isn't so leaves nothing undone. `src/game/planner-unknowns.test.ts` runs a plan of each kind in every world it leaves open. For the stories after it:

- **For `planner-standing`:** a plan that deals with what isn't known is a list of parts (`Part`, `src/plan/unknowns.ts`), each with its condition, its trial or its question, and `endsOf` plays it in each world. So whether an instruction comes true is asked in each of them.
- **For `planner-files`:** a tool that doesn't say that its refusal does no harm is never tried without knowing, so its needs have to be ones that a query can tell.
- **Left out:** a method whose step stands under a condition, and a plan that turns on more than two unknown facts.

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

**Built by `planner-standing`** (2026-12-27), as [Plan planner](../../meta/plan-planner.md#standing) says. The grammar has a sentence for every kind that the story asked about: any thing, before or after, and a ban. For the stories after it:

- **What is owed is part of the trial copy** (`dues`), so whatever plays a step (`played`) carries it. A tool or a domain added later needs nothing for this.
- **For `planner-files`:** an instruction about any one thing is tried with one act for each state, but one whose act needs something else first is still tried with every thing. A folder of many files may be slow there.
- **Left out:** what was done before the plan, so an instruction doesn't look back into the log for acts.

## The command
<a id="command"></a>

`npm run plan -- make "GOAL" --app wizard` prints the plan with its English, why each step is there, what it used, and the most calls it can make. With `--out FILE` it writes the plan for `check` and `run`. It runs nothing and approves nothing.

## Tests
<a id="tests"></a>

- **Every plan it makes is run.** For each goal of a fixture list, the plan runs in a new wizard's world through the executor, and the goal then holds there by the application's own answer, or is named as one that no query can check.
- **Every *no plan* is checked another way.** In the tests only, on small worlds, a plain walk over all sequences of calls up to N finds none either. That is the one place where every combination is tried, and it shows that leaving tools out lost nothing. The same walk finds no shorter plan than the one given, unless a more specific tool explains it.
- **Untold is tested both ways.** For each unknown, the plan is run in a world where it is so and in one where it isn't.

## Every one of a set
<a id="sets"></a>

**Built by `planner-files`** (2026-12-27), as [Plan planner](../../meta/plan-planner.md#sets) says, with [a folder of files](../../meta/plan-planner.md#files) as the second application. One thing stands for any of the set, so a plan doesn't rest on how many there are; it is played with none and with two.

- **What the application had to say:** that a read needs a file is a need of its description, and what a path is comes from the `lines` of its list's binding. The planner names neither.
- **Left out:** several steps with each member, a goal about two sets, and what isn't known of one member and not of another.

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
