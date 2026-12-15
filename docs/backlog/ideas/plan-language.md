# A plan language: programs the agent writes and runs, in Ageben

**Status:** IDEA, 2026-12-14. Decided 2026-12-14 (user): this stays its own idea, apart from `ageben-agent.md`, and the executor is split between them: the mechanism here, the policy there.  
**Related:** the agent that writes and runs plans (`ageben-agent.md`, whose question 2 this idea takes up); the store plans and methods live in (`knowledge-store.md`); the manifests that are its tool catalogue (`generic-ui.md`); the gate on each step (`agent-tool-permissions.md`, `sayStands` in [solve-say.ts](../../../src/interpret/solve-say.ts)); search by shape (`structural-search.md`); the first domain (`wizard-adventure.md`); [Ageben Spec](../../meta/ageben-spec.md) and `src/spec/`; action descriptions, `readActions` in [actions.ts](../../../src/interpret/actions.ts) and the pilot [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt); the evaluator [evaluate.ts](../../../src/interpret/evaluate.ts); the [interpreter](../../meta/interpreter.md), the [solver](../../meta/solver.md) and the [realizer](../../meta/realizer.md); grammar pages [clause sequence](/clause-sequence#clause-sequence), [bound tags](/universals-domains#bound-tags), [if](/causation#if), [CAUSE](/cause), [fallback](/try#fallback), [plan](/intention#plan).

Not design authority. Tooling only: the sketch adds no form and changes no reading. Where an existing form does not carry a job, the gap is an open question for the user.

## Problem

The agent's sketch says a plan is a sequence of tool calls and a method is written in Ageben, and stops there. Nothing says what a plan may contain, what makes one safe to run, how it is checked before it runs, or how a step reaches code that already exists. Without that, the plan becomes a private data structure in the executor, and the agent loses what it was for: a person could no longer read, say, correct or diff what it is about to do.

## Sketch

**Not a separate language.** A program is ordinary Ageben, kept to the subset the solver and evaluator can run, as [Ageben Spec](../../meta/ageben-spec.md) is a mapping onto existing forms.

**Properties:**

| Property | What it means |
|----------|---------------|
| Plans are readings | A plan, a belief and a goal sit in one log and one matcher finds them, so the agent explains and rewrites its plan with no second representation. |
| Declarative first | A method states the task, what each step needs and gives; the solver finds the order. A stated order is a constraint with a reason. |
| Each step predicts | A step says what it expects to observe, so a mismatch is an *it turns out* reading and recovery has something to compare. |
| Evidence is the type system | A step cannot use hearsay where it needs a fact: it observes first or cites a trust rule. A plan on a MAY fact covers both outcomes. |
| Effects declared and gated | Each call carries whether it can be undone and the say word that permits it, checked before anything runs. |
| Total and bounded | No general recursion; repetition only over a closed set, with a step cap. Every check is decidable; *cannot tell* is never a pass. |
| Holes are first-class | A fill question is an unbound variable: the plan runs up to it, then asks. Plan resolution says how much is left to decide. |
| Failure is in the text | Try, fallback and ranked occasions, not exceptions. A step with no fallback triggers a new plan, and the plan says so. |
| Resumable and revisable | Run state is dated sentences; a step or method is withdrawn by the forms that withdraw an order. |
| One canonical form | Stored as morph gloss and spelled by the realizer, so equal plans compare equal and a respelled root breaks nothing. |
| Speakable | A person teaches a method by saying it: no syntax that lives only in layout or symbols. |

**Mechanism here, policy in the agent.** The language makes no decisions. It owns the mechanism of a run: take one step, gate it, call the tool, log what was observed beside what the step predicted, and stop at a hole, a mismatch or a refused step. What happens next (ask, give up a belief, plan again, choose another method) is the agent's, in `ageben-agent.md`. So a plan a person wrote by hand, or one `generic-ui.md` composed, runs on the same executor with no agent, and stops where an agent would decide. The language owns a method's shape; where methods come from is the agent's, and where they are kept is `knowledge-store.md`'s.

**A method is an action description whose cause is a sequence.** A tool's `gives` line says *if A does this act, that makes the result hold*. A method says the same with a sequence of acts in the condition, under a new part label (`<task>.how`). A tool has a binding to code; a method has a body of steps, which may be methods. Several `how` entries for one task are alternative methods. The grammar already nests it this way (parse only; the reading and `readActions` are unchecked):

```
zwal dwol vanam thewom thohem blarl zwar dwor vumewel xan zwar dwor vayebel.
z-tag.A | d-tag.O | v-knowledge | th-CAUSE | [th-if | bl-that-clause] | [z-←tag.A | d-←tag.O | v-find | x-and-then | z-←tag.A | d-←tag.O | v-see]
```

A sake cannot name the task (a sake word is built on a sake root), though it can say why a method is worth doing.

**Reaching existing libraries.** Effect is a TypeScript library the repo does not use yet; nothing below is checked against its version 4 API.

- **Interpreter first.** The executor's mechanism is an Effect program that walks a plan's readings one step at a time, each tool an Effect service. It can stop and plan again after any step, and the text stays the only authority.
- **Compiler for confirmed methods.** A method the store marks confirmed compiles to a generated Effect function, rebuilt from the text and never edited. The plan's parts map onto Effect's: tools called to requirements, fallbacks to the typed error channel, role kinds to Schema, the source sentence to a span. A missing tool or an unhandled failure becomes a type error.
- **A tool is a pair:** an action description and an implementation. The binding from verb root to function is a sidecar; code identifiers stay in opaque spans.
- **Drafted descriptions.** The call shape and role kinds are generated from a TypeScript signature, a Schema or an OpenAPI file. A person writes needs and gives, and the entry stays proposed until confirmed.
- **MCP servers as catalogue packs.** One adapter reaches every server, and libraries in other languages come the same way.
- **Pure functions at plan time.** Date, string and unit work has no effect on the world, so the solver may call it while planning.
- **Descriptions as contracts.** After a call, the stated result is held against what was observed; generated property tests find where a library disagrees with its description.
- **Embedding the other way.** `runPlan(text)` returns an Effect, so ordinary code calls a plan as a typed function.

**What each neighbour supplies:**

| Neighbour | Supplies |
|-----------|----------|
| [Ageben Spec](../../meta/ageben-spec.md) | The goal set: requirements and tasks are goals, open questions are holes, plan resolution is how much the agent may decide. Its checks hold a plan against its spec, its read-back holds the run report against it, and its line format serves plan files. |
| `agent-tool-permissions.md` | The gate. Each step is a claim asked of `sayStands`: *forbidden* prunes a plan, *none* becomes an ask, *required* adds a step. Checked at plan time, to ask for every missing grant at once, and again per call, since a grant can be withdrawn. A this-act grant covers one step. Consent adds a step that asks the affected person. |
| `generic-ui.md` | The tool catalogue: its manifests are the same action descriptions, and its binding part is where an implementation attaches. |
| `evaluate.ts` | What the composition constructs do when run. The plan language takes its run-time meaning from there and defines none. |
| `knowledge-store.md` | Where methods and plans are kept; proposed and confirmed gate compiling. |
| `structural-search.md` | Finding a method by its task or a tool by its result. |

## Open questions

1. **Does `readActions` read a sequence in a cause, and does the reading keep the steps apart?** Only the parse is checked. No options: a probe, then a fix in the reader if it fails.
2. **A result made mid-method.** *Find the file, then send it*: the file needs a tag assigned inside the sequence. (a) A tag assigned on the step that yields it; (b) the step's `yields` blank carries it; (c) a new form. **Recommendation:** try (a), then (b); no basis yet to choose. Confidence **low**.
3. **How many things a method can hold.** The pilot uses three tags. (a) Take the tag series as the cap, and split a method that needs more; (b) names for the rest; (c) a longer series. **Recommendation:** (a): a method with more live referents than the series is hard for a person to follow too. Confidence **medium**.
4. **One sentence or a paragraph.** (a) One sentence, steps joined by *and then*; (b) one sentence per step, joined by a sentence linker, each with its own label, needs and fallback. **Recommendation:** (b) past three steps, (a) below. Confidence **medium**.
5. **May a method force an order the needs and gives do not imply?** (a) Never; (b) yes, as a stated order with its reason. **Recommendation:** (b), so the solver can tell a real constraint from a habit. Confidence **medium**.
6. **Interpret, compile, or both.** (a) Interpreter only; (b) both, compiling confirmed methods; (c) compile every plan. **Recommendation:** (a) first, then (b). (c) freezes a plan the agent must be able to change after any step. Confidence **high**.
7. **Does the shipped evaluator cover running one step, observing and planning again?** Unread. If not, the gap belongs to the evaluator, not here.
8. **Mixing ordered and unordered steps in one chain** (*and* with *and then*): untested.

Questions 2 to 4 and 8 are what the ten-method trial in `ageben-agent.md` (question 2) should bring back.

## Non-goals

- No language model writes or runs a plan.
- No new form is proposed here. A job no form carries goes to the user as a gap.
- The compiled code is never an authority: it is rebuilt from the text.
