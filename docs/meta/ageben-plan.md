# Ageben Plan

<!-- retie: skip -->

**Status:** the plan reader and the machine are in `src/plan/`; nothing runs a plan yet  
**Design authority:** the grammar pages, through the [interpreter](interpreter.md). This note says which sentences make a plan, why others are refused, and what state machine a plan makes; it teaches no form and decides no reading.

**Ageben Plan** writes what an agent is about to do in Ageben, so that a person can read a plan, say one, correct it and compare two. It is no separate language. A plan is ordinary Ageben kept to a subset, as [Ageben Spec](ageben-spec.md) is a mapping onto existing forms.

`readPlan` (`src/plan/read-plan.ts`) takes a paragraph's readings and gives its sentences with their steps, or every reason it is no plan. `readPlanGloss` (`src/plan/read-gloss.ts`) does the same for morph gloss. `planMachine` (`src/plan/machine.ts`) turns the sentences into [a state machine](#machine). None of them runs anything or makes a decision.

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
| A condition | `thohem blarl`, last in its sentence | [if](/causation#if) |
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

The grammar has no sentence that recalls a tag nobody gave, so read alone such a text has no readings. `readPlanGloss` reads it again after sentences that give all four tags, and so can still name the sentence and the rule.

## Every plan ends
<a id="termination"></a>

One run of one plan ends by construction, because each way to repeat without bound has a rule that closes it. *Cannot tell* is never a pass. These rules are checked when a plan is read:

| Source | Rule |
|--------|------|
| *Keep trying until it works* | A retry is a chain as long as its text. *Until* on any act but a wait is refused |
| *Wait until the file appears* | A wait for an event states a deadline |

**A time comes by itself, and an event may not.** An offset from now, a date, a clock time and a time of day are times. Any other noun after *until* is an event, as in *until the storm*, and needs a deadline as a clause does. The deadline itself must be a time.

The language is not Turing-complete, on purpose. **Ending is not safety:** a plan that ends may still do harm, and nothing here guarantees that a step does what its description says.

## The machine
<a id="machine"></a>

A plan written out in full order needs no planner: its state machine is read off the text. The text stays the authority, and the machine is made again from it.

| In the text | In the machine |
|-------------|----------------|
| A step | a state that names the call, its roles, and whether it is a prohibition |
| *And then*, a backup | a move on success, a move on failure |
| Steps in either order | regions side by side |
| A set | one nested machine, run for each member in turn, around every step the set reaches; the set is fixed on entry |
| A condition | a state with three ways out: yes, no, can't tell |
| A wait | a state with a timed move: a success for a time, a failure at an event's deadline |
| A hole | a state that waits for the answer |
| A step that can't be done, with no backup | a move to the next sentence that doesn't start with `xan` or `xun`, or to the end |
| The end | `done`, or `not-done` with the sentences not done and why |

- **One meaning.** What a join, a condition or a set does is read off the [evaluator's](interpreter-hosts.md#the-host) own tree. `src/plan/tree.ts` changes one thing in it: the evaluator can't run a set that reaches a later step, so the tree puts the set around each step it reaches ([bound tags](/universals-domains#bound-tags)). For the plans the loop can run, a test walks every way they can go beside the loop's own run of the same text.
- **Plain data, in the shape of an XState configuration.** It holds no function: a move names its guard and its actions, and whatever walks the machine supplies those. No library is used here, and whether XState loads the data unchanged is not checked: each id holds a dot, which XState may take for a step in a path.
- **Each state has its sentence's id,** with the evaluator's path to the step after it.
- **The sentences not done are kept in the context,** where each move that leaves one undone records it. End states that listed them would double in number with each step that stands alone.
- **A question is asked even after a failure,** because it starts with no `xan`. A command after it that follows the failed one is still stopped, so the move out of the question checks the record.
- **A condition that can't be told stops nothing,** as in the loop. The end is still `not-done` and names it, since nobody can say that the step wasn't needed.
- **One refusal ends a group in either order,** as in the loop. What the other regions have done stays done.

## The most calls
<a id="bound"></a>

The machine gives the most calls that it can make, before anything runs: the calls on its heaviest path. A set the text lists counts as many times as it has members. For any other set the text can't say how many there are, so the bound has a count for each member, and `callsWith` gives the total once the sizes are known. Two conditions that can't both hold are both counted, because the machine doesn't compare them.

A wait and a question make no call. A step not to take does, since the loop hands a prohibition to the same handler.
