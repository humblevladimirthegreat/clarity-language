# Ageben Plan: what a plan and a method say, in Ageben

**Status:** IDEA, 2026-12-14. Decided 2026-12-15 (user): it is named **Ageben Plan**, the counterpart of Ageben Spec. Decided 2026-12-14 (user): this stays its own idea, apart from `ageben-agent.md`; running a plan is a third idea, `plan-executor.md`, so the language owns what a plan says and how it becomes an instantiated plan, the executor how that is run, and the agent what to do at each stop. Decided 2026-12-14 (user): an instantiated plan is a finite state machine. Decided 2026-12-14 (user): the planner is its own idea, `plan-planner.md`; this idea keeps the shape of a plan and a method and comes first, then the executor, then the planner.  
**Related:** the agent that writes plans (`ageben-agent.md`, whose question 2 this idea takes up); what turns a goal and methods into an instantiated plan (`plan-planner.md`); what runs one and reaches existing code (`plan-executor.md`); what holds a tool to its description (`tool-sandbox.md`); the store plans and methods live in (`knowledge-store.md`); the manifests that are its tool catalogue (`generic-ui.md`); the gate on each step (`agent-tool-permissions.md`); search by shape (`structural-search.md`); the first domain (`wizard-adventure.md`); [Ageben Spec](../../meta/ageben-spec.md) and `src/spec/`; action descriptions, `readActions` in [actions.ts](../../../src/interpret/actions.ts) and the pilot [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt); the [interpreter](../../meta/interpreter.md) and the [realizer](../../meta/realizer.md); grammar pages [clause sequence](/clause-sequence#clause-sequence), [bound tags](/universals-domains#bound-tags), [if](/causation#if), [CAUSE](/cause), [fallback](/try#fallback), [plan](/intention#plan).

Not design authority. Tooling only: the sketch adds no form and changes no reading. Where an existing form does not carry a job, the gap is an open question for the user.

## Problem

The agent's sketch says a plan is a sequence of tool calls and a method is written in Ageben, and stops there. Nothing says what a plan may contain, what makes one safe to run, or how it is checked before it runs. Without that, the plan becomes a private data structure in the executor, and the agent loses what it was for: a person could no longer read, say, correct or diff what it is about to do.

## Sketch

**Not a separate language.** A program is ordinary Ageben, kept to the subset the planner can instantiate and the executor can run, as [Ageben Spec](../../meta/ageben-spec.md) is a mapping onto existing forms.

**Properties:**

| Property | What it means |
|----------|---------------|
| Plans are readings | A plan, a belief and a goal sit in one log and one matcher finds them, so the agent explains and rewrites its plan with no second representation. |
| Declarative first | A method states the task, what each step needs and gives; the planner finds the order. A stated order is a constraint with a reason. |
| Each step predicts | A step says what it expects to observe, so a mismatch is an *it turns out* reading and recovery has something to compare. |
| Evidence is the type system | A step cannot use hearsay where it needs a fact: it observes first or cites a trust rule. A plan on a MAY fact covers both outcomes. |
| Effects declared and gated | Each call carries whether it can be undone and the say word that permits it, checked before anything runs. |
| Total and bounded | No general recursion; repetition only over a closed set, with a step cap. Every check is decidable; *cannot tell* is never a pass. The rules are in *Termination*, at the end. |
| Holes are first-class | A fill question is an unbound variable: the branch that needs it waits and asks, and independent branches go on. Plan resolution says how much is left to decide. |
| Failure is in the text | Try, fallback and ranked occasions, not exceptions. A step with no fallback triggers a new plan, and the plan says so. |
| Resumable and revisable | Run state is dated sentences; a step or method is withdrawn by the forms that withdraw an order. |
| One canonical form | Stored as morph gloss and spelled by the realizer, so equal plans compare equal and a respelled root breaks nothing. |
| Speakable | A person teaches a method by saying it: no syntax that lives only in layout or symbols. |

**Four parts, built in this order.** The language makes no decisions and runs nothing.

| Part | When | Does |
|------|------|------|
| Language (here) | when a plan or method is written | says what one may hold, and turns a fully ordered plan into a machine; no solver |
| Executor (`plan-executor.md`) | during a run | runs an instantiated plan one step at a time and stops when it cannot go on; no solver |
| Planner (`plan-planner.md`) | before a run | turns a goal and stored methods into an instantiated plan, with the solver |
| Agent (`ageben-agent.md`) | at each stop | asks, gives up a belief, or plans again |

**The instantiated plan** is what the executor runs: a finite state machine (an XState machine, in the shape `plan-executor.md` gives) in which every step is ordered and every method is replaced by its steps. Each state carries the id of the sentence it came from, so the text stays the authority and the machine is rebuilt from it.

**A plan written out in full order needs no planner.** Its steps, order, fallbacks, retries, waits and repetitions are all stated, so its machine is read off the text, construct by construct. That generation belongs here, and it is what lets the executor be built and tested on plans a person wrote, before any planner exists. A stored method is declarative and is never run as it stands: the planner makes a plan from it. The language owns a method's shape; where methods come from is the agent's, and where they are kept is `knowledge-store.md`'s.

**First, the ten-method trial** (`ageben-agent.md`, question 2): ten real methods and ten fully ordered plans written in existing forms, to find what does not fit before anything is built on the shape.

**A method is an action description whose cause is a sequence.** A tool's `gives` line says *if A does this act, that makes the result hold*. A method says the same with a sequence of acts in the condition, under a new part label (`<task>.how`). A tool has a binding to code; a method has a body of steps, which may be methods. Several `how` entries for one task are alternative methods. The grammar already nests it this way (parse only; the reading and `readActions` are unchecked):

```
zwal dwol vanam thewom thohem blarl zwar dwor vumewel xan zwar dwor vayebel.
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]
```

A sake cannot name the task (a sake word is built on a sake root), though it can say why a method is worth doing.

**Standing instructions** (*log every step that sends something outside the team*) change a run and never a stored plan or method: the planner weaves them in (`plan-planner.md`).

**What each neighbour supplies:**

| Neighbour | Supplies |
|-----------|----------|
| [Ageben Spec](../../meta/ageben-spec.md) | The goal set: requirements and tasks are goals, open questions are holes, plan resolution is how much the agent may decide. Its checks hold a plan against its spec, its read-back holds the run report against it, and its line format serves plan files. |
| `agent-tool-permissions.md` | The gate. Each step is a claim asked of `sayStands`, at plan time by the planner and again per call by the executor. |
| `generic-ui.md` | The tool catalogue: its manifests are the same action descriptions. |
| `knowledge-store.md` | Where methods and plans are kept, each proposed or confirmed. |
| `structural-search.md` | Finding a method by its task or a tool by its result. |

## Open questions

1. **Does `readActions` read a sequence in a cause, and does the reading keep the steps apart?** Only the parse is checked. No options: a probe, then a fix in the reader if it fails.
2. **A result made mid-method.** *Find the file, then send it*: the file needs a tag assigned inside the sequence. (a) A tag assigned on the step that yields it; (b) the step's `yields` blank carries it; (c) a new form. **Recommendation:** try (a), then (b); no basis yet to choose. Confidence **low**.
3. **How many things a method can hold.** The pilot uses three tags. (a) Take the tag series as the cap, and split a method that needs more; (b) names for the rest; (c) a longer series. **Recommendation:** (a): a method with more live referents than the series is hard for a person to follow too. Confidence **medium**.
4. **One sentence or a paragraph.** (a) One sentence, steps joined by *and then*; (b) one sentence per step, joined by a sentence linker, each with its own label, needs and fallback. **Recommendation:** (b) past three steps, (a) below. Confidence **medium**.
5. **May a method force an order the needs and gives do not imply?** (a) Never; (b) yes, as a stated order with its reason. **Recommendation:** (b), so the solver can tell a real constraint from a habit. Confidence **medium**.
6. **Mixing ordered and unordered steps in one chain** (*and* with *and then*): untested.
7. **A structure of unknown depth,** such as a folder tree, whose natural method uses itself. (a) A tool walks it and yields a closed set, and the plan repeats over the set; (b) a method may use itself along a relation known to bottom out, such as *part of*. **Recommendation:** (a): (b) is harder to check. Confidence **medium**.
8. **How a step's prediction is written,** when it differs from what the tool's `gives` line already says. Untried; the trial should bring back whether the `gives` line is enough.

Questions 2 to 4 and 6 are what the ten-method trial in `ageben-agent.md` (question 2) should bring back.

## Non-goals

- No language model writes a plan.
- No new form is proposed here. A job no form carries goes to the user as a gap.
- Nothing here runs a plan or reaches code (`plan-executor.md`), or orders, searches or weaves (`plan-planner.md`).

## Termination

One run of one plan ends by construction, because each way to repeat without bound has a rule that closes it:

| Source | Rule | Checked |
|--------|------|---------|
| A method whose steps lead back to itself | The graph of which method uses which has no cycle | when a method is stored |
| Repeating over a set that grows meanwhile (*copy each file in the folder into the folder*) | The set is fixed when the repetition starts | by the executor |
| *Keep trying until it works* | A retry states a count; a fallback chain is as long as its text | when the plan is read |
| *Wait until the file appears* | Every wait states a deadline | when the plan is read |
| Instructions that trigger each other | No woven step is matched by any instruction | by the planner |

**Checked on the machine.** The rules are properties of its graph: no cycle but a counted retry, and the bound on tool calls is its heaviest path. A *before* instruction is the property that every path into a matching state passes through the required one, checked apart from the planner that wove it. With `tool-sandbox.md`, *nothing that read the private folder may then send outside* is the property that no path runs from a state holding the first capability to one holding the second.

So the language is not Turing-complete, on purpose, and the planner can give an upper bound on tool calls before it runs anything. The bound says which grants to ask for (a this-act grant covers one call), and a plan whose bound is very large, since nested repetition multiplies, is shown to the person first.

**What only a cap ends:** a tool that hangs (`plan-executor.md`); the agent planning again and getting the same plan, where each new plan must rest on a belief given up or a fact learned and a cap on plans still backs that (`ageben-agent.md`); the planner's search, finite under the step cap but possibly too slow, and a plan-time pure function that hangs. *Whenever X, do Y* is meant never to end: each reaction is bounded, the waiting is not. A rule means the plan finished its work and a cap means only that it stopped, so the report says which ended a run.

**Ending is not safety.** The gate on every call keeps a run to permitted acts, and a compiled method must not be able to skip it. Evidence standing keeps hearsay from standing in for a fact. One parse and failing closed keep an instruction from being misread. Nothing guarantees that a step does what its description says: every check reasons from action descriptions, so one that understates a tool defeats them all. Contract checks and the calibration ledger lower that risk, and `tool-sandbox.md` has the runtime refuse what a description did not state; none removes it, since a tool can still do the wrong thing inside what it was handed.
