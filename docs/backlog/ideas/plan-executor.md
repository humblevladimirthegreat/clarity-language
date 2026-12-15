# A plan executor: walking a plan's state machine, and reaching existing code

**Status:** IDEA, 2026-12-14. Decided 2026-12-14 (user): the executor is its own idea, apart from `plan-language.md` and `ageben-agent.md`; an instantiated plan is a finite state machine, and the executor walks it with XState, version 5 or 6 by which is stable when the work starts; a saved position is short-lived, so carrying one across library versions is no concern; tools may run in a capability sandbox, Wassette or WebAssembly components among the candidates (`tool-sandbox.md`), not yet chosen.  
**Related:** what a plan says, and the machine read off a fully ordered one (`plan-language.md`); what makes a plan from a goal and methods (`plan-planner.md`); what decides at each stop (`ageben-agent.md`); what holds a tool to its description (`tool-sandbox.md`); other users of a thing that runs calls (`generic-ui.md`, `wizard-adventure.md`); the gate (`agent-tool-permissions.md`, `sayStands` in [solve-say.ts](../../../src/interpret/solve-say.ts)); where tools and their status are kept (`knowledge-store.md`); the interpreter's matcher, [equal readings](../../meta/interpreter.md#equal-readings) and [host](../../meta/interpreter.md#the-host); action descriptions, `readActions` in [actions.ts](../../../src/interpret/actions.ts); the evaluator [evaluate.ts](../../../src/interpret/evaluate.ts); the [solver](../../meta/solver.md), which it does not import.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

A plan in Ageben does nothing until something runs it. The agent's sketch folds running into its own loop, so nothing else could run a plan: not a person who wrote one out by hand, not `generic-ui.md`, not a test. And nothing says how a step reaches a function in a library that already exists, which is all a plan is for.

## Sketch

**Input:** an instantiated plan (`plan-language.md`), a finite state machine: an [XState](https://stately.ai/docs/xstate) machine generated from the plan, with sentence ids as its state ids. **Output:** a run log of dated sentences, and a stop.

| Plan construct | In the machine |
|----------------|----------------|
| A step | a state that calls a tool, with its need, its prediction and its verdict from the gate |
| *And then* / fallback | a move on success / on failure |
| A retry with a count, a wait with a deadline | a counted retry, a timed move |
| Unordered steps | regions that run side by side |
| Repetition over a closed set | one region per member of a fixed list |
| A hole | a state that waits for an answer |
| A method used as a step | a nested state; methods form no cycle, so the nesting ends |
| A stop | an end state that names its cause |

**In a tool state, four acts and no more:**

1. **Gate the call.** The executor takes a verdict function from its host and does not know what is behind it. The interpreter's host contract already lets a verdict be a promise.
2. **Check the step's need still holds,** by the interpreter's one-step matcher over the log.
3. **Call the tool,** handing it what the state's grant covers and taking that back on any way out of the state.
4. **Hold what was observed against what was predicted,** by the matcher under the equal-readings rules, and log both.

**It stops** at a refused call, a need that does not hold or that only inference could settle, a mismatch, a timeout, or the end. It never searches, never chooses between methods and never gives up a belief: each stop goes to whoever started the run, an agent or a person. So it has no solver in it, runs a hand-written plan with no planner, and is deterministic under a stub gate and stub tools.

**What the machine gives a run:**

- **An exact place that can be saved.** *The first step not done* is ambiguous once a plan has side-by-side regions, a fallback chain or a counted retry. The machine's position says which region finished, which fallback is live and how many tries are left, and it is saved beside the log at every move. A saved position lives no longer than its run: one that no longer fits (the library moved a major version, the plan was made again) is thrown away and the run starts again from the log, which stays the record of what happened.
- **Events with a defined effect.** A withdrawn grant, a new standing instruction, an answer, a cancel and a timeout are events, and each state says which it takes and what they do, a call in flight included.
- **A hole does not block the plan.** The region that needs an answer waits; the others go on.
- **A cheap test before planning again.** After a failure: is a successful end still reachable from here? If so the plan's own fallbacks cover it and no solver is called; if not, the stop says so.
- **Local repair.** When the agent plans again, it replaces one nested state and keeps the rest, finished regions included. XState treats a machine's definition as fixed, so this is a new machine with the position carried over; untested.
- **Undo along the path taken.** For tools marked as ones that can be undone, the path walked gives the order to undo them in. The agent asks for it at a stop; the executor never starts it.
- **Rehearsal and every path.** Walked with each step's prediction in place of a call, the machine gives the predicted log, the order capabilities are held in and the count of calls. Being finite, every path through a method can be run against stub tools.

**Reaching existing code:**

- **A tool is a pair:** an action description and an implementation. The binding from verb root to function is a sidecar; code identifiers stay in opaque spans. A tool with no effect on the world is marked pure, runs in process, and the planner may call it.
- **Out of process by default,** over MCP: one adapter reaches every server, and libraries in other languages come the same way. Where a tool runs and what it may touch is `tool-sandbox.md`; the executor sees only *hand this over* and *take it back*, which do nothing in the wizard world.
- **Drafted descriptions.** The call shape and role kinds are generated from a TypeScript signature, a Schema, an OpenAPI file, an MCP schema or a component's interface. A person writes needs and gives, and the entry stays proposed until confirmed.
- **Descriptions as contracts.** Act 4 is a contract check on every call; generated property tests find where a library disagrees with its description, and the results feed the calibration ledger.
- **Embedding the other way.** `runPlan(text)` lets ordinary code call a plan as a typed function.
- **A timeout on every call.** The language's rules end a plan; only a cap ends a tool that hangs, and the run log says which ended the run.

**It comes after the plan shape and before the planner.** It needs `plan-language.md` first: how a plan is written, and how a value passes from one step to the next, decide what a state holds. With that, fully ordered plans written by hand and the wizard world's handlers as tools test it before any planner or agent exists. Earlier than that, only the driver can be tried, on machines built by hand with made-up sentence ids: the four acts, each stop, side-by-side regions, a waiting hole, events mid-run, saving and resuming. That spike is worth doing early for the XState questions (7 and 8).

## Open questions

1. **How XState is driven.** (a) Its pure transition functions (in version 5, `transition` and `initialTransition`: a position and an event in, the next position and the actions to perform out, nothing run) under a driver written here, which holds the event queue, performs the four acts and writes the log; (b) its own actor runtime, the four acts as invoked actors. Guards are synchronous as far as found, so under (b) an awaited gate is a state of its own before every tool state. **Recommendation:** (a): the gate adds no state, the same events always give the same path, and XState still settles what side-by-side regions and events do, by the SCXML rules. Whether version 6 keeps an equivalent is unchecked. Confidence **medium**.
2. **What calls a tool, under the machine.** The machine tracks position, not values: something must still check that each role's value fits. (a) Plain TypeScript with a schema library; (b) Effect, whose typed requirements and failures make a missing tool or an unhandled failure a type error (unchecked against its version 4 API; the repo does not use it yet); (c) also generate an Effect function per confirmed method, for that check alone. **Recommendation:** (a) unless the repo has moved to Effect by then, then (b). Confidence **low**.
3. **Does the shipped evaluator cover running one step and stopping?** Unread. It defines what the composition constructs do when run, and the executor should take that meaning from it and define none. If it does not cover stepping, the gap belongs to the evaluator.
4. **What the gate costs per call.** `sayStands` is a solver job. (a) Ask it before every call; (b) reuse the plan's verdicts, and ask again only when a say word has entered the log since planning. **Recommendation:** (b): the test is a read of the log, not a solve, and no withdrawal is missed. Confidence **medium**.
5. **How far the need check goes.** (a) The one-step matcher only, and anything more is a stop; (b) a solver job when the matcher cannot tell. **Recommendation:** (a), which keeps the solver out of the executor and a stop costs one hand-over. Confidence **medium**.
6. **A step that half-happened.** A tool fails after part of its effect. (a) Log what was observed and stop; (b) undo. **Recommendation:** (a) always, with undo along the path as the agent's choice at the stop. Confidence **medium**.
7. **What a saved position is.** (a) XState's persisted snapshot, which also holds the machine's context and its child actors; (b) a record written here: the active state ids, the tries left, the regions finished. **Recommendation:** (a), as a cache and never the record: thrown away on any change to the machine, with a call that was in flight settled from the log (was its observation recorded?) and not from a child's saved state. (b) only if (a) proves awkward for local repair. Confidence **medium**.
8. **A spike before building:** does a position carry over to a machine with one nested state replaced, and does version 6 have pure transitions? No options.
9. **Two XState version 6 packages to look into when the work starts** (named by the user, 2026-12-14; nothing here is checked against either). `@xstate/effect` is said to fit XState 6 to Effect 4: if so, it bears on question 2, where Effect would call the tools under the machine, and it is a reason to prefer version 6 once stable. `@xstate/webmcp` may bear on reaching tools over MCP (*Reaching existing code*) or on offering a plan's machine as an MCP tool. No options yet.

## Non-goals## Non-goals

- No planning, no choice between methods, no belief revision.
- The machine is never an authority: it is rebuilt from the text, and each state names its sentence. Nor is a saved position: the log is.
- No durable-execution engine: the run log and the saved position already let a run resume, and an engine would be a second record of it.
- No other host language: the executor calls the matcher at every step, so it stays in TypeScript, and other languages' libraries are reached out of process.
- No language model runs a step.
