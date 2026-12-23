# A planner: from a goal and stored methods to a plan that can be run

**Status:** IDEA, 2026-12-14. Decided 2026-12-14 (user): the planner is its own idea, split from `ageben-plan.md`, and comes after the plan shape and the executor.  
**Related:** what a plan and a method say, and the termination rules (`ageben-plan.md`); what runs its output (`plan-executor.md`); what asks it for a plan and decides at each stop (`ageben-agent.md`); another caller that composes calls (`generic-ui.md`); the gate at plan time (`agent-tool-permissions.md`, `sayStands` in [solve-say.ts](../../../src/interpret/solve-say.ts)); methods and their status (`knowledge-store.md`); the capabilities a plan needs (`tool-sandbox.md`); [Ageben Spec](../../meta/ageben-spec.md), whose requirements are goals; the [solver](../../meta/solver.md), its [jobs](../../meta/solver-jobs.md) and its [translation table](../../meta/solver.md#translation-table); `readActions` in [actions.ts](../../../src/interpret/actions.ts).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

A stored method is declarative: it says what each step needs and gives, not what runs when. A person can write a plan out in full order, and the executor runs that. Nothing turns a goal and a library of methods into such a plan. The solver answers questions over one state of the log; it has no before and after, so it cannot say that one act makes the next one possible.

## Sketch

**Input:** a goal, the log, the stored methods and tool descriptions, and the standing instructions in force. **Output:** an instantiated plan, the state machine the executor walks, or the reason there is none.

**What it does, in order:**

1. **Replaces a task by a method's steps,** choosing among several `how` entries, until every step is a tool call. Methods form no cycle, so this ends.
2. **Orders the steps** from their needs and gives, keeps an order a method states with its reason, and leaves the rest side by side.
3. **Covers what is not known.** A plan resting on a MAY fact must work in every world, or observe first. A blank it cannot fill is left as a hole.
4. **Weaves in the standing instructions** (below).
5. **Asks the gate about every step.** *Forbidden* prunes the plan, *none* becomes an ask, *required* adds a step. Every missing grant is asked for at once, before the run; a this-act grant covers one call, and consent adds a step that asks the affected person.
6. **Checks the machine and gives its bounds:** the termination rules and path checks of `ageben-plan.md`, the most tool calls it can make, and with `tool-sandbox.md` every capability it needs. A very large bound is shown to the person first.

**From the solver.** These jobs carry over: `sayStands` (the gate), `follows` and `couldBe` (does a step's need hold, in every world or in some), `clashes` (two steps, or a step and a requirement, that defeat each other), `whyNot` (why no plan), `fill` (a hole), and provenance (why a step is there). A plan on a MAY fact is checked by `follows` on its goal, since MAY already makes worlds. New work, the largest in the whole design: action rules from needs and gives over a sequence of steps, a search for a plan under the step cap, and working out which steps must come before which. A tool marked pure (dates, strings, units) may be called while planning. `refused` and `beyond` from a job count as *cannot tell*, never a pass, and the size limit on a solver program will be met sooner once a program is multiplied by its steps.

**Standing instructions change the run, not the stored plan.** *Log every step that sends something outside the team* is a requirement with standing reach, the must-do hook of `agent-tool-permissions.md` widened from one act to a pattern. It has a criterion (a claim with open roles), a required act, and a relation between them (before, after, whenever). The criterion is matched against each step's reading and its action description, so it can name the act, the kind of thing acted on, what the step causes, whether it can be undone, its sake, or its evidence (*any step that rests on hearsay*).

- **Woven when the plan is made.** The matcher runs the criterion over the plan's steps, and each match gains an explicit required step that cites the instruction and the step it matched. It is an ordinary step: it needs a tool, a permission and a fallback. Stored methods are never rewritten, so a method added later is covered and withdrawing the instruction needs no edit.
- **Checked again at each call** by the executor, as a grant is. An instruction given mid-run applies from the next step, and a withdrawn one stops. A criterion that turns on a value known only at run time marks the step *may match*; where the gate still cannot tell, the step counts as matching.
- **No woven step is matched by any instruction.** Barring only the instruction a step came from is too weak: two instructions can trigger each other in turn.
- **When the required act fails or is forbidden:** under *before*, the matched step does not run; under *after*, the requirement is reported unmet and stays open.
- **A run stored as a method has its woven steps stripped first,** or the instruction is baked in.
- **Plain logging needs no weaving.** The executor records every step as a dated observation, so *log* in the sense of *record* is a standing query over the run log, a search by shape that covers past steps too. Weaving is for an act with an effect: write to a named file, tell someone, confirm first.

## What the store does with methods

Carried over on 2026-12-23 from the *Later parts* of `knowledge-store.md`, whose file is deleted when its stories are done. `ageben-plan.md` gives a method its shape and stores the first ones; each part below also needs something that uses a method.

- **Methods carry their tests.** An entry that makes a method's test goal unsolvable is refused.
- **Repair by exception.** A method that fails gains a *not when Y* clause; it is not dropped.
- **Gap ledger.** Each *I have no method for this* is logged by root, and says what to write next.
- **Late binding in a method, early binding in a plan.** A method names its steps by shape, and the matcher finds every fit when it is used, so a new, more specific method serves old callers unedited. The instantiated plan (`ageben-plan.md`) records the hash of each tool and method its planner picked, so a run does what was approved, the run log says which pick a later solve would change, and a grant approved for a plan covers those hashes, not whatever a description says by the time the step runs.
- **Whether a method may pin a step**, a question for the story that builds methods. Late binding lets a new, more specific tool or method take a step over unasked, which a person who tested one exact chain may not want. (a) Never: pinning is the plan's alone. (b) A method may name a step by hash where its author says so; such a method breaks when its tool changes, and the store has two kinds of step reference. The risk is small, since an approved plan keeps the hashes it recorded and the store only offers a new candidate, which the next plan's approval shows. **Recommendation (low):** (a), until a stored method fails because a new candidate took over a step.

## Open questions

1. **How steps and time enter the solver.** Its rules are over one state. The translation table would turn each `readActions` record into rules over numbered steps; the encoding, and what it does to program size, is unscoped. No options yet: a survey of the solver's rows, then a trial on the wizard pilot's ten handlers.
2. **Methods first, or search.** (a) Only replace tasks by methods, and report *no method* otherwise; (b) also search over plain tool calls when no method fits; (c) search always. **Recommendation:** (a) first, then (b) under a small step cap: methods keep the search small, and `ageben-agent.md` already says the agent states *I have no method for this*. Confidence **medium**.
3. **Can a requirement be conditional on another act?** *Whenever A, B is required* needs `sayStands` to give `required` for B from a pattern over A; unread whether it gives one only for a single named act. If it does not, the change belongs to the solver's say-word rules ([holders and say words](../../meta/solver.md#holders-and-say-words)), not here. Which existing form states the condition is a grammar question for the user.
4. **What does *log* mean when the instruction does not say?** (a) Record: a query over the run log, nothing woven; (b) an act with an effect, woven; (c) ask the person once. **Recommendation:** (c), since (a) costs nothing and reaches past steps, and the two differ in what the person gets. Confidence **medium**.
5. **Choosing among methods that all fit.** (a) The most specific match; (b) the one with the most successes in the store; (c) return them all and let the caller choose. **Recommendation:** (c): the choice is policy, and the agent's. Confidence **medium**.

## Non-goals

- It runs nothing and holds no run state.
- It decides no policy: it returns a plan, several, or the reason for none, and the caller chooses.
- No arithmetic of its own: budgets, deadlines and amounts go to the second solver for numbers and strings (`various-interpreter-applications.md`).
