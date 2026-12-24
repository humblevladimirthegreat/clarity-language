# Ageben Plan: what a plan and a method say, in Ageben

**Status:** READY, 2026-12-23. Written from the idea of 2026-12-14 at the user's request. Decided 2026-12-14 (user): it stays apart from `ageben-agent.md`; an instantiated plan is a finite state machine; the executor (`plan-executor.md`) and the planner (`plan-planner.md`) are ideas of their own, built after it in that order. Decided 2026-12-15 (user): it is named **Ageben Plan**, the counterpart of Ageben Spec. User decision (2026-12-23), ageben-plan.md, decision 1: (a), agreed: a later command that starts with `xan` stops too.
**Related:** the [interpreter](../../meta/interpreter.md): `readActions` in [actions.ts](../../../src/interpret/actions.ts) ([action descriptions](../../meta/interpreter.md#action-descriptions)), the evaluator [evaluate.ts](../../../src/interpret/evaluate.ts) and the loop [run.ts](../../../src/interpret/run.ts) ([hosts](../../meta/interpreter-hosts.md#the-host)); the [knowledge store](../../meta/knowledge-store.md): `isMethod` in [entry-type.ts](../../../src/knowledge/entry-type.ts), the packs' check in [pack.ts](../../../src/knowledge/pack.ts); [Ageben Spec](../../meta/ageben-spec.md); the [realizer](../../meta/realizer.md); grammar pages [clause sequence](/clause-sequence#clause-sequence), [sentence linkers](/sentence-linkers#sentence-linkers), [scope islands](/scope-islands#scope-islands), [bound tags](/universals-domains#bound-tags), [if](/causation#if), [CAUSE](/cause). Ideas that build on it: `plan-executor.md`, `plan-planner.md`, `ageben-agent.md`, `tool-sandbox.md`.  
**Areas:** `engine`, `tooling`  
**Design authority:** one reading. When a command can't be done, a later command that starts with `xan` or `xun` isn't done either (decision 1). No spelling is added and no other reading changes.

## Problem

The agent's sketch says a plan is a sequence of tool calls and a method is written in Ageben, and stops there. Nothing says what a plan may contain, what makes one safe to run, or how it is checked before it runs. Without that, the plan becomes a private data structure in the executor, and a person could no longer read, say, correct or diff what the agent is about to do.

## Goals

- A plan and a method are ordinary Ageben, and a reader says whether a text is one, or names the sentence and the rule that refuse it.
- A plan written out in full order becomes a state machine with no planner and no solver, so the executor can be built and tested on plans a person wrote.
- Every plan the reader accepts ends, and the most tool calls it can make is known before it runs.

## Non-goals

- Running a plan or reaching code (`plan-executor.md`); ordering, searching, choosing among methods or weaving in standing instructions (`plan-planner.md`).
- A language model that writes a plan.
- A new form. A job no form carries goes to the user as a gap.
- A new library. The machine is plain data; the executor brings XState.
- What the knowledge store does with a method beyond storing it: its tests, repair, the gap ledger, a plan's recorded hashes. Each needs something that uses a method, so `plan-planner.md` carries them.

## The language
<a id="language"></a>

**Not a separate language.** A plan is ordinary Ageben, kept to the subset below, as [Ageben Spec](../../meta/ageben-spec.md) is a mapping onto existing forms.

| Property | What it means |
|----------|---------------|
| Plans are readings | A plan, a belief and a goal sit in one log and one matcher finds them, so the agent explains and rewrites its plan with no second representation. |
| Declarative first | A method states the task and what its steps are; the planner finds the order where the method leaves it open. |
| Total and bounded | No general recursion; repetition only over a closed set. Every check is decidable, and *cannot tell* is never a pass ([termination](#termination)). |
| Holes are first-class | A fill question is an unbound variable: the step that uses its answer waits. |
| Failure is in the text | Fallbacks, not exceptions. A step with no fallback stops what follows from it. |
| One canonical form | Stored as morph gloss and spelled by the realizer, so equal plans compare equal and a respelled root breaks nothing. |
| Speakable | A person teaches a method by saying it: no syntax that lives only in layout or symbols. |

Four parts are built in this order. The language makes no decisions and runs nothing.

| Part | When | Does |
|------|------|------|
| Language (this epic) | when a plan or method is written | says what one may hold, and turns a fully ordered plan into a machine; no solver |
| Executor (`plan-executor.md`) | during a run | runs an instantiated plan one step at a time and stops when it cannot go on; no solver |
| Planner (`plan-planner.md`) | before a run | turns a goal and stored methods into an instantiated plan, with the solver |
| Agent (`ageben-agent.md`) | at each stop | asks, gives up a belief, or plans again |

### Plans
<a id="plans"></a>

A plan is one paragraph of commands under a `<name>.plan` label. Each row uses a form the grammar teaches; the owning section is the authority for its reading.

| Job | Ageben | Owning section |
|-----|--------|----------------|
| A step | a command, `yol` | [speech acts](/speech-moves#act-word-order) |
| The next step | `xan`, in the sentence or starting the next one | [clause sequence](/clause-sequence#clause-sequence), [sentence linkers](/sentence-linkers#sentence-linkers) |
| Steps in either order | `xam` | [clause sequence](/clause-sequence#clause-sequence) |
| A step not to take after another | `xun` | [clause sequence](/clause-sequence#clause-sequence) |
| A backup | `xen` | [clause sequence](/clause-sequence#clause-sequence) |
| A backup or an unordered group for a step after the first | the group in braces, one pair to a sentence | [scope islands](/scope-islands#scope-islands) |
| A retry with a count | a chain of `xen`, as long as its text (`retry`) | [clause sequence](/clause-sequence#clause-sequence) |
| Doing it for every one | a bound tag, which reaches to the end of its sentence, so what is done once afterwards starts a new sentence (`each-then-once`) | [bound tags](/universals-domains#bound-tags) |
| A condition | `thohem blarl`, last in its sentence | [if](/causation#if) |
| A wait for a time | `harum` and a noun | [until and by](/dependents#time-hinges) |
| A wait for an event | `huvahum` and the deadline, then `harum blarl` and the event, last in the sentence (`wait-answer`) | [until and by](/dependents#time-hinges) |
| Making sure of a step | *see whether*, then a condition on the next (`send-check`); what a step should bring about is its tool's `gives` line | [dependents](/dependents) |
| A thing one step hands to the next | a tag, given where the thing first appears | [tag pronouns](/tag-pronouns#naming-with-a-tag) |
| A hole | a fill question whose blank has a tag, which a later step recalls (`ask-who`) | [tag pronouns](/tag-pronouns#naming-with-a-tag) |

- **Any other sentence is refused:** a statement, a standing order (which changes runs and is never a plan), a yes / no question.
- **A thing found in one branch and made in the other** is tagged in the first and recalled in the second. With a tag in both, a later recall finds only the second.
- **A stored plan is never an order.** It says what could be done, and nothing in the store is in force because a plan holds a command.

### Methods
<a id="methods"></a>

A method is an action description whose cause is a sequence. A tool's `gives` line says *if A does this act, that makes the result hold*. A method says the same with several acts in the condition, under the part label `<task>.how`. A tool has a binding to code; a method has a body of steps, which may be methods. Several `how` entries for one task are alternative methods. A method is never run as it stands: the planner makes a plan from it.

```
zwal dwol vanam thewom thohem blarl zwar dwor vumewel xan zwar dwor vayebel.
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]
```

- **One sentence.** The cause holds one sentence, and a step after a period reads as a plain fact, so a longer method is split into methods of its own.
- **At most four things with tags,** the length of the tag series. A thing of a kind of its own needs none, since a resume of its noun recalls it. A method that needs more is split: a person could not follow it either.
- **A result made on the way** takes its tag on the step that yields it (`unlock.how`).
- **Groups are in braces:** a fallback for one step (`hand-over.how`), or steps in either order between ordered ones (`look-over.how`). Without braces a new join word closes everything before it as one group. A sentence has one pair, so a method with two such steps is split.
- **An order with a reason.** `xan` states an order and `xam` leaves it open. The reason has no place in the sentence, so where an order is a real need and not a habit, a `needs` line of the later act says so (*A changes O only if A has copied O*).
- **No method uses itself,** directly or through others. For a structure of unknown depth, such as a folder tree, a tool walks it and yields a closed set, and the method repeats over the set.

### When a step can't be done
<a id="a-failed-step"></a>

Inside one sentence, [clause sequence](/clause-sequence#clause-sequence) already settles it: a step that can't be done stops the steps after it, a step already done stays done, and `xen` gives a backup. Across sentences nothing did. The user settled it on 2026-12-23 (decision 1): the stop carries over to a later command that starts with `xan`.

- **Which command it follows.** The linker points at the sentence before it. A command that starts with `xan` is not done when that sentence was a command that was not done, whether it failed or was itself stopped, so the stop runs down a chain of them. A question between the two is passed over.
- **`xun` goes with `xan`,** as it does inside a sentence.
- **A command with no linker stands alone** and is still done. So a plan starts each step that needs the one before it with `xan`.
- **`xevewom` stops nothing.** It opens a new part of the talk. The [sentence linkers](/sentence-linkers#sentence-linkers) section says a sentence that starts with `xan` reads as one that starts with `xevewom`, which this makes untrue of a command, so that text changes too.
- **After a question,** a command that starts with `xan` waits for the answer when it uses it.
- **A condition that doesn't hold is no failure,** as inside a sentence.
- **The loop does this** (`src/interpret/then-stops.ts`): a stopped command is `refused` with `stoppedBy`, and `plan` names the command it follows as `after`.

### The machine
<a id="machine"></a>

An **instantiated plan** is a finite state machine in which every step is ordered and every method is replaced by its steps. **A plan written out in full order needs no planner:** its machine is read off the text, construct by construct. The text stays the authority, and the machine is rebuilt from it.

| In the text | In the machine |
|-------------|----------------|
| A step | a state that names the call, its roles, and whether it is a prohibition |
| *And then*, a backup | a move on success, a move on failure |
| Steps in either order | regions side by side |
| A bound tag over a set | one nested machine, run for each member in turn; the set is fixed on entry |
| A condition | a state with three ways out: yes, no, can't tell |
| A wait | a state with a timed move at its deadline: a success for a wait for a time, a failure for a wait for an event |
| A hole | a state that waits for the answer |
| A step that can't be done, with no backup | a move to the next sentence that doesn't start with `xan` or `xun`, or to the end |
| An end | an end state that says *done*, or names the sentences not done and why |

- **Plain data, in the shape of an XState machine's configuration,** typed here, with no function in it, so it can be stored, printed and compared. The library, and which version, stay the executor's.
- **Each state's id is its sentence's,** with the evaluator's path to the step inside it (`path` in `PlanNode`).
- **One meaning.** What `xan`, `xam`, `xun`, `xen`, `xel`, *if* and *every* do when run is the evaluator's already, so the machine takes it from there and defines none. The evaluator refuses waits, and a set repeated over more than one step, as beyond it; for those and for holes the machine follows the owning grammar section.
- **The bound** is the number of calls on the machine's heaviest path. A repetition over a set the text does not list gives a count for each member.

### Termination
<a id="termination"></a>

One run of one plan ends by construction, because each way to repeat without bound has a rule that closes it:

| Source | Rule | Checked |
|--------|------|---------|
| A method whose steps lead back to itself | The graph of which method uses which has no cycle | when a pack is checked |
| Repeating over a set that grows meanwhile (*copy each file in the folder into the folder*) | The set is fixed when the repetition starts | by the executor |
| *Keep trying until it works* | A retry is a chain as long as its text; an `until` on any act but a wait is refused | when the plan is read |
| *Wait until the file appears* | A wait for an event states a deadline | when the plan is read |
| Instructions that trigger each other | No woven step is matched by any instruction | by the planner |

So the language is not Turing-complete, on purpose. A very large bound, since nested repetition multiplies, is for whoever starts the run to show the person first.

**What only a cap ends:** a tool that hangs (`plan-executor.md`); the agent planning again and getting the same plan (`ageben-agent.md`); the planner's search. *Whenever X, do Y* is meant never to end: each reaction is bounded, the waiting is not. A rule means the plan finished its work and a cap means only that it stopped, so the report says which ended a run.

**Ending is not safety.** The gate on every call keeps a run to permitted acts, and evidence standing keeps hearsay from standing in for a fact. Nothing guarantees that a step does what its description says: every check reasons from action descriptions, so one that understates a tool defeats them all. Contract checks lower that risk, and `tool-sandbox.md` has the runtime refuse what a description did not state; neither removes it.

### Settled by the trial
<a id="settled"></a>

The idea's open questions, settled here from the trial and none of them blocking. The user may overturn any of them.

| Question | Settled as |
|----------|------------|
| One sentence or a paragraph | a method is one sentence, a plan is a paragraph |
| How many things a method can hold | the four tags |
| A result made on the way | a tag on the step that yields it |
| Ordered and unordered steps in one chain; a fallback for one step | braces; splitting only for a second group |
| Forcing an order | allowed, and a `needs` line says why |
| A structure of unknown depth | a tool walks it |
| How a step's prediction is written | the tool's `gives` line, and *see whether* to be sure |
| A wait that ends on an event or a deadline | *by* for the deadline and *until* for the event, not two *until* words |
| A step that uses an answer | a tag on the question's blank |

## The trial
<a id="trial"></a>

Run on 2026-12-23. Each text below parses, gives one reading for each sentence, and spells back from its gloss to the same words. The acts are the wizard pack's and the file and post manifests', with a few more (copy, change, plant, wait, choose). `wait-answer` and `ask-who` are given in the better form found while the epic was written.

The plans were also run through today's loop with a stub host. The plain sequences and backups run, and `xen` and braces behave as the reading says. Waits and `each-then-once` are beyond it. `if-else`, `ask-who` and `send-check` need a host that answers questions, which the stub did not do.

**What the code lacks:**

- `readActions` has no `how` part: each method gives the gap *the convention has no such part (call, needs, gives, yields)*. A call takes only the tags A, O and E, where three methods use U.
- `isMethod` wants an *and* chain, so it refuses a fallback as the whole cause (`find-out.how`) and a single act.
- The store has no type for a plan: a command's kind is `task`, which it refuses.
- The store types a chain by its outside alone, so a chain of guesses counts as a fact held true. That is in `follow-ups.md`.

**The methods:**

```
@ bring.how
z-tag.E | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-carry | x-and-then | z-←tag.A | d-←tag.O | v-give | b-←tag.E]
= If A finds O, and then picks O up, and then gives O to E, that makes E hold O.

@ unlock.how
z-tag.A | d-tag.O | v-open | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | [d-key | d-tag.E] | v-find | x-and-then | z-←tag.A | d-←tag.O | v-open | [using | bl-←tag.E]]
= If A finds a key, E, and then opens O with E, that makes A open O.

@ get-file.how
z-tag.E | [d-file-box | d-tag.O] | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-post-box | b-←tag.E]
= If A finds O, and then sends O to E, that makes E hold the file O.

@ safe-change.how
z-tag.A | h-already | d-tag.O | v-maple | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-monkey | x-and-then | z-←tag.A | d-←tag.O | v-maple]
= If A copies O, and then changes O, that makes A have changed O.

@ copy-out.how
[[z-everything | g-file-box] | z-tag.O] | [in | bl-folder] | v-exist | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-monkey | x-and-then | z-←tag.A | d-←tag.O | v-post-box | b-tag.E]
= For every file O: if A copies O, and then sends O to E, that makes O be in a folder.

@ tell-absent.how
z-tag.E | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.E | [in | [bl-house | b-tag.U]] | v-find | x-and-then | z-←tag.A | d-←tag.O | v-tell | b-←tag.E]
= If A finds E in a house, U, and then tells E O, that makes E know O.

@ grow.how
z-tag.O | v-seedling | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-plant | x-and-then | z-←tag.A | v-wait | [h-until | [bl-day | g-one]] | x-and-then | z-←tag.A | d-water | v-pour | b-←tag.O]
= If A plants O, and then waits until tomorrow, and then pours water on O, that makes O grow.

@ agree-day.how
[[z-person | z-tag.O] | [z-person | z-tag.E] | z-and.open] | [d-sunrise | d-tag.U] | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [[z-tag.A | v-tell | b-←tag.O | x-and.open | z-←tag.A | v-tell | b-←tag.E] | x-and-then | z-←tag.A | d-←tag.U | v-choose | x-and-then | z-←tag.A | d-←tag.U | v-tell | [b-←tag.O | b-←tag.E | b-and.open]]
= If A talks to O and to E, in no stated order, and then chooses a day, U, and then tells them both U, that makes O and E know U.

@ find-out.how
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-page | v-read | x-or-else | z-←tag.A | v-tell | b-tag.E]
= If A reads a page, or failing that asks E, that makes A know O.

@ relay.how
z-tag.E | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-give | b-tag.U | x-and-then | z-←tag.U | d-←tag.O | v-give | b-←tag.E]
= If A gives O to U, and then U gives O to E, that makes E hold O.
```

**The plans:**

```
@ send
y-command | [[d-file-box | d-tag.O] | v-find | x-and-then | d-←tag.O | v-post-box | b-Alazun]
= Find a file, O, and then send O to Alazun.

@ find-or-make
y-command | [[[d-page | d-tag.O] | v-find | x-or-else | d-←tag.O | v-construct] | x-and-then | d-←tag.O | v-post-box | b-Alazun]
= Find a page, O, or failing that make O; and then send O to Alazun.

@ send-or-tell
y-command | [d-file-box | d-tag.O] | v-find . y-command | x-and-then | [d-←tag.O | v-post-box | b-Alazun | x-or-else | v-tell | b-Alazun]
= Find a file, O. Then send O to Alazun; failing that, talk to Alazun.

@ retry
y-command | [[d-door | d-tag.O] | v-open | x-or-else | d-←tag.O | h-again | v-open | x-or-else | d-←tag.O | h-again | v-open | x-or-else | v-tell | b-Alazun]
= Open a door, O; failing that, open O again; failing that, open O again; failing that, talk to Alazun.

@ wait-send
y-command | [v-wait | [h-until | [bl-day | g-one]] | x-and-then | d-file-box | v-post-box | b-Alazun]
= Wait until tomorrow, and then send a file to Alazun.

@ wait-answer
y-command | v-wait | [h-by | [bl-day | g-one]] | [h-until | bl-that-clause] | z-Ahelan | v-west . y-command | x-and-then | d-file-box | v-post-box | b-Alazun
= By tomorrow, wait until Ahelan answers. Then send a file to Alazun.

@ each-then-once
y-command | [[[d-everything | g-file-box] | d-tag.O] | v-monkey | x-and-then | d-←tag.O | v-post-box | b-Alazun] . y-command | x-and-then | v-tell | b-Ahelan
= For every file O: copy O, and then send O to Alazun. Then talk to Ahelan.

@ if-else
y-command | d-file-box | v-post-box | b-Alazun | [th-if | bl-that-clause] | z-Ahelan | v-west . y-command | v-stop | [th-if | bl-that-clause] | z-Ahelan | [v-west | v-not]
= Send a file to Alazun if Ahelan answers. Stop if Ahelan does not answer.

@ ask-who
y-command | [d-file-box | d-tag.O] | v-find . y-question | [b-wh | b-tag.E] | z-speaker | d-←tag.O | v-post-box . y-command | x-and-then | d-←tag.O | v-post-box | b-←tag.E
= Find a file, O. Who, call them E, do I send O to? Then send O to E.

@ send-check
y-command | [d-file-box | d-tag.O] | v-post-box | b-Alazun . y-command | x-and-then | v-see | d-whether-clause | z-Alazun | d-←tag.O | v-hold . y-command | v-tell | b-Ahelan | [th-if | bl-that-clause] | z-Alazun | d-←tag.O | [v-hold | v-not]
= Send a file, O, to Alazun. Then see whether Alazun holds O. Talk to Ahelan if Alazun does not hold O.
```

**With a group in braces,** added while the epic was written:

```
@ hand-over.how
z-tag.E | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-find | x-and-then | SCOPE[z-←tag.A | d-←tag.O | v-give | b-←tag.E | x-or-else | z-←tag.A | d-←tag.O | v-post-box | b-←tag.E]]
= If A finds O, and then gives O to E or failing that sends O to E, that makes E hold O.

@ look-over.how
z-tag.E | d-tag.O | v-hold | th-CAUSE | [th-if | bl-that-clause] | [z-tag.A | d-←tag.O | v-find | x-and-then | SCOPE[z-←tag.A | d-←tag.O | v-see | x-and.open | z-←tag.A | d-←tag.O | v-carry] | x-and-then | z-←tag.A | d-←tag.O | v-give | b-←tag.E]
= If A finds O, and then sees O and picks O up, in either order, and then gives O to E, that makes E hold O.

@ send-or-tell-one
y-command | [[d-file-box | d-tag.O] | v-find | x-and-then | SCOPE[d-←tag.O | v-post-box | b-Alazun | x-or-else | v-tell | b-Alazun]]
= Find a file, O, and then send O to Alazun or, failing that, talk to Alazun.
```

## Stories
<a id="stories"></a>

| Story | Part | After |
|-------|------|-------|
| `plan-then-stops` | `#a-failed-step`: decision 1 on the grammar page, in its rows and in the loop | none |
| `plan-text` | `#plans`, `#termination`: the plan reader, its refusals, the store's plan type, the meta page | `store-slice` |
| `plan-machine` | `#machine`: the state machine of a fully ordered plan, its bound | `plan-then-stops`, `plan-text` |
| `plan-methods` | `#methods`: the `how` part, the method check, the first methods | `plan-text` |

`plan-machine` comes before `plan-methods` because the executor is built next, on plans a person wrote, and needs no method. `plan-text` waits on `store-slice` because both change the store's entry types.

## Open decisions
<a id="open-decisions"></a>

1. **Does a step that can't be done stop the next sentence?** [Clause sequence](/clause-sequence#clause-sequence) says a step that can't be done stops the steps after it, inside one sentence. No page says whether that reaches a later command that starts with `xan`, and a plan runs over several sentences.
   - (a) It does: a later command that starts with `xan` is not done either.
   - (b) Each sentence stands alone.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). *And then* means the same inside a sentence and after a period, so a learner has one rule, and a plan never sends a file it did not find.

   **User decision (2026-12-23):** (a), agreed: a later command that starts with `xan` stops too.

## Not checked

- Whether the machine's plain data loads in XState unchanged, in version 5 or 6. The executor finds out.
- How much of a large plan the reader takes: the longest text tried has three sentences.
