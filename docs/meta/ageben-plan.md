# Ageben Plan

<!-- retie: skip -->

**Status:** the plan reader and the machine are in `src/plan/`, and the first methods are in `data/packs/methods/`; the [plan executor](plan-executor.md) says what a plan would do and runs it, and the [plan planner](plan-planner.md#methods) makes one from methods  
**Design authority:** the grammar pages, through the [interpreter](interpreter.md). This note says which sentences make a plan, why others are refused, what state machine a plan makes, and what a method may hold; it teaches no form and decides no reading.

**Ageben Plan** writes what an agent is about to do in Ageben, so that a person can read a plan, say one, correct it and compare two. It is no separate language. A plan is ordinary Ageben kept to a subset, as [Ageben Spec](ageben-spec.md) is a mapping onto existing forms.

`readPlan` (`src/plan/read-plan.ts`) takes a paragraph's readings and gives its sentences with their steps, or every reason it is no plan. `readPlanGloss` (`src/plan/read-gloss.ts`) does the same for morph gloss, and `readPlanText` for Ageben text. `planMachine` (`src/plan/machine.ts`) turns the sentences into [a state machine](#machine). None of them runs anything or makes a decision.

## What a plan holds
<a id="plans"></a>

A plan is one paragraph of commands. Each row uses a form the grammar teaches, and the owning section is the authority for its reading.

| Job | Ageben | Owning section |
|-----|--------|----------------|
| A step | a command, `yol` | [speech acts](/speech-moves#act-word-order) |
| The next step | `xan`, in the sentence or starting the next one | [clause sequence](/clause-sequence#clause-sequence), [sentence linkers](/sentence-linkers#sentence-linkers) |
| Steps in either order | `xam` | [clause sequence](/clause-sequence#clause-sequence) |
| A step not to take after another | `xun` | [clause sequence](/clause-sequence#clause-sequence) |
| A backup | `xen` | [clause sequence](/clause-sequence#clause-sequence) |
| A backup or an unordered group for a step after the first | the group in braces, one pair to a sentence | [scope islands](/scope-islands#scope-islands) |
| A retry with a count | a chain of `xen`, as long as its text | [clause sequence](/clause-sequence#clause-sequence) |
| Doing it for every one | a bound tag, which reaches to the end of its sentence, so what is done once afterwards starts a new sentence | [bound tags](/universals-domains#bound-tags) |
| A condition | `thohem blarl`, last in its sentence, over the step before it alone | [if](/causation#if) |
| A wait for a time | `harum` and a time | [until and by](/dependents#time-hinges) |
| A wait for an event | `huvahum` and the deadline, then `harum blarl` and the event, last in the sentence | [until and by](/dependents#time-hinges) |
| Making sure of a step | *see whether*, then a condition on the next | [dependents](/dependents) |
| A thing one step hands to the next | a tag, given where the thing first appears | [tag pronouns](/tag-pronouns#naming-with-a-tag) |
| A hole | a fill question whose blank has a tag, which a later step recalls | [tag pronouns](/tag-pronouns#naming-with-a-tag) |

- **What a step means comes from the loop.** A step may also hold anything else that the [evaluator](interpreter-hosts.md#the-host) runs, such as *only if* or a list of things in one role. The reader has no table of its own for what a join or a condition does.
- **A thing found in one branch and made in the other** is tagged in the first and recalled in the second. With a tag in both, a later recall finds only the second.
- **A plan is never an order.** It says what could be done. The [knowledge store](knowledge-store.md#types) keeps one under a `<name>.plan` label.

The trial that settled the table is `src/plan/fixtures/trial.gloss`, and `src/plan/read-plan.test.ts` has a test for each row.

## Refusals
<a id="refusals"></a>

A refusal names its sentence and its rule, and the reader gives them all at once. `PLAN_RULES` words each rule for the author. The reasons behind them:

- **Any sentence that is no step and no hole is refused.** A statement or a yes / no question gives a step nothing to do or to use. A standing order changes what is done later. A *don't* has one place in a plan, after the step it follows (`xun`).
- **A blank with no tag is refused**, since no step could use the answer.
- **A tag names something in the plan.** What the talk before it tagged doesn't count, because a plan is kept and run apart from that talk. A step that uses the answer to a question asks it first.
- **What the loop cannot run is refused**, and never skipped. Two things pass although the loop calls them beyond it, because their grammar sections say what they do: a wait, and a set that reaches a later step.
- **A wait holds its end and its deadline alone.** A clock time beside a date, a second time, or something that is waited for is refused, since no run would read it. To wait for an hour of a later day, the plan waits for the day and then, in a second wait, for the hour.

The grammar has no sentence that recalls a tag nobody gave, so read alone such a text has no readings. `readPlanGloss` reads it again after sentences that give all four tags, and so can still name the sentence and the rule.

## Methods
<a id="methods"></a>

A **method** says one way to do a task. It is a line of an [action description](interpreter.md#action-descriptions) under the label `<task>.how`. A tool's gives line says *if A does this act, that makes the result hold*, and a method says the same of several acts:

```
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]
= If A finds O, and then sees O, that makes A know O.
```

A method is never run as it stands. The planner makes a plan from it ([how it uses methods](plan-planner.md#methods)), and the plan then has to pass the plan reader, which checks its waits and retries.

| Job | Ageben | Owning section |
|-----|--------|----------------|
| The result, and the steps that bring it about | `thewom thohem blarl` | [CAUSE](/cause#mechanism) |
| Steps in order, in either order, a step not to take, a backup | `xan`, `xam`, `xun`, `xen` | [clause sequence](/clause-sequence#clause-sequence) |
| A backup or an unordered group for one step | the group in braces, one pair to a sentence | [scope islands](/scope-islands#scope-islands) |
| Who and what takes part, and a thing one step hands to the next | a tag, given where the thing first appears | [tag pronouns](/tag-pronouns#naming-with-a-tag) |

- **A method is one sentence.** A step after a period would read as a plain fact, so a longer method is split into several.
- **It names at most four things with tags**, since there are four tags. A thing that is the only one of its kind needs none, because a later step can recall its noun.
- **Every step is an act.** A label, a place, a question or a statement is refused, and the refusal names the step.
- **Several methods may do one task.** They are labelled `<task>.how`, `<task>.how-2` and so on. The pack's order is kept, and it ranks nothing.
- **An order needs no reason in the method.** Where it is a real need and not a habit, a `needs` line of the later act says so: *A changes O only if A has copied O*.

The first methods are in the pack `data/packs/methods/`.

### No method uses itself
<a id="method-cycles"></a>

A method that leads back to itself would never end, so a pack that holds one is refused, and the problem names the cycle. `methodCycles` (`src/knowledge/methods.ts`) compares each step with each task:

- **A task is known by its call line**, `<task>.call`, or by its methods' results when it has none.
- **A step uses a method when the task says all that the step says:** the same act, with each role and detail of the step. A tag stands for anything of its kind.
- **A step that says more is another act.** *A opens O with a key* doesn't use a method for *A opens O*. So a method for opening a locked door can end by opening it with the key.
- **A stance or phase word makes another claim.** A method whose result is *A has already changed O* may hold the step *A changes O*.
- **A step not to take uses nothing.**

For a structure of unknown depth, such as folders inside folders, a tool walks it and gives a closed set, and the method repeats over the set. Two packs, or two batches, can close a cycle that neither holds alone, so `joinPacks` refuses such packs, and the [gate](knowledge-store.md#admission) refuses the entry whose method closes the cycle.

## Every plan ends
<a id="termination"></a>

One run of one plan ends by construction, because each way to repeat without bound has a rule that closes it. *Cannot tell* is never a pass. These rules are checked when a plan is read:

| Source | Rule |
|--------|------|
| *Keep trying until it works* | A retry is a chain as long as its text. *Until* on any act but a wait is refused |
| *Wait until the file appears* | A wait for an event states a deadline |

One more is checked when a pack is loaded: [no method uses itself](#method-cycles).

**A time comes by itself, and an event may not.** An offset from now, a date, a clock time and a time of day are times. Any other noun after *until* is an event, as in *until the storm*, and needs a deadline as a clause does. The deadline itself must be a time. A number that says no time, such as a plain count, a range or an hour that no clock shows, is treated as an event, and so is a time with more said of it, as in *three working days*. [Wait times](plan-executor.md#wait-times) says which clock time each time is.

The language is not Turing-complete, on purpose. **Ending is not safety:** a plan that ends may still do harm, and nothing here guarantees that a step does what its description says.

## The machine
<a id="machine"></a>

A plan written out in full order needs no planner: its state machine is read off the text. The text stays the authority, and the machine is made again from it.

| In the text | In the machine |
|-------------|----------------|
| A step | a state that names the call, its roles, and whether it is a prohibition |
| *And then*, a backup | a move on success, a move on failure |
| Steps in either order | regions side by side |
| A set | one nested machine, run for each member in turn, around every step the set reaches; the set is fixed on entry, and one the text lists is refused when nothing is found for one of its items, as is one said by [what holds its things](generic-ui.md#held-sets) when the lookup may not run or fails |
| A condition | a state with four ways out: yes, no, can't tell, and refused when its lookup may not run or fails; *if A and B* is two, one inside the other |
| A wait | a state with a timed move: a success for a time, a failure at an event's deadline |
| A hole | a state that waits for the answer |
| A step that can't be done, with no backup | a move to the next sentence that doesn't start with `xan` or `xun`, or to the end |
| The end | `done`, or `not-done` with the sentences not done and why |

- **One meaning.** What a join, a condition or a set does is read off the [evaluator's](interpreter-hosts.md#the-host) own tree. `src/plan/tree.ts` changes one thing in it: the evaluator can't run a set that reaches a later step, so the tree puts the set around each step it reaches ([bound tags](/universals-domains#bound-tags)). For the plans the loop can run, a test walks every way they can go beside the loop's own run of the same text.
- **Plain data, in the shape of an XState configuration.** It holds no function: a move names its guard and its actions, and whatever walks the machine supplies those. No library is used here. [One module](plan-executor.md#driver) makes an XState configuration of it.
- **Each state has its sentence's id,** with the evaluator's path to the step after it.
- **The sentences not done are kept in the context,** where each move that leaves one undone records it. End states that listed them would double in number with each step that stands alone.
- **A question is asked even after a failure,** because it starts with no `xan`. A command after it that follows the failed one is still stopped, so the move out of the question checks the record.
- **A condition that is refused stops what follows it,** as a refused step does. One that can't be told stops nothing, as in the loop. The end is then still `not-done` and names it, since nobody can say that the step wasn't needed.
- **One refusal ends a group in either order,** as in the loop. What the other regions have done stays done.

## The most calls
<a id="bound"></a>

The machine gives the most calls that it can make, before anything runs: the calls on its heaviest path. A set the text lists counts as many times as it has members. For any other set the text can't say how many there are, so the bound has a count for each member, and `callsWith` gives the total once the sizes are known. Two conditions that can't both hold are both counted, because the machine doesn't compare them.

A wait and a question make no call. A step not to take does, since the loop hands a prohibition to the same handler.
