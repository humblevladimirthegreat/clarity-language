# A plan executor: running an instantiated plan, and reaching existing code

**Status:** IDEA, 2026-12-14. Decided 2026-12-14 (user): the executor is its own idea, apart from `plan-language.md` and `ageben-agent.md`.  
**Related:** what a plan says and how it becomes an instantiated plan (`plan-language.md`); what decides at each stop (`ageben-agent.md`); other users of a thing that runs calls (`generic-ui.md`, `wizard-adventure.md`); the gate (`agent-tool-permissions.md`, `sayStands` in [solve-say.ts](../../../src/interpret/solve-say.ts)); where tools and their status are kept (`knowledge-store.md`); the interpreter's matcher, [equal readings](../../meta/interpreter.md#equal-readings) and [host](../../meta/interpreter.md#the-host); action descriptions, `readActions` in [actions.ts](../../../src/interpret/actions.ts); the evaluator [evaluate.ts](../../../src/interpret/evaluate.ts); the [solver](../../meta/solver.md), which it does not import.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

A plan in Ageben does nothing until something runs it. The agent's sketch folds running into its own loop, so nothing else could run a plan: not a person who wrote one out by hand, not `generic-ui.md`, not a test. And nothing says how a step reaches a function in a library that already exists, which is all a plan is for.

## Sketch

**Input:** an instantiated plan (`plan-language.md`): ordered steps, each with its tool, its need, what it predicts and its verdict from the gate. **Output:** a run log of dated sentences, and a stop.

**Per step, four acts and no more:**

1. **Gate the call.** The executor takes a verdict function from its host and does not know what is behind it. The interpreter's host contract already lets a verdict be a promise.
2. **Check the step's need still holds,** by the interpreter's one-step matcher over the log.
3. **Call the tool.**
4. **Hold what was observed against what was predicted,** by the matcher under the equal-readings rules, and log both.

**It stops** at a hole, a refused call, a need that does not hold or that only inference could settle, a mismatch, a timeout, or the end. It never searches, never chooses between methods and never gives up a belief: each stop goes to whoever started the run, an agent or a person. So the executor has no solver in it, runs a hand-written plan with no planner, and is deterministic under a stub gate and stub tools.

**Reaching existing libraries.** Effect is a TypeScript library the repo does not use yet; nothing below is checked against its version 4 API.

- **Interpreter first.** The executor is an Effect program that walks the plan's steps, each tool an Effect service. The text stays the only authority.
- **Compiler for confirmed methods.** A method the store marks confirmed compiles to a generated Effect function: the four acts, written out per step, rebuilt from the text and never edited. The plan's parts map onto Effect's: tools called to requirements, fallbacks to the typed error channel, role kinds to Schema, the source sentence to a span. A missing tool or an unhandled failure becomes a type error.
- **The gate is a layer around every tool service,** so a compiled method cannot skip it. Required steps from a standing instruction come from that layer, so a changed instruction needs no recompile.
- **A tool is a pair:** an action description and an implementation. The binding from verb root to function is a sidecar; code identifiers stay in opaque spans. A tool with no effect on the world is marked pure, and the planner may call it.
- **Drafted descriptions.** The call shape and role kinds are generated from a TypeScript signature, a Schema or an OpenAPI file. A person writes needs and gives, and the entry stays proposed until confirmed.
- **MCP servers as catalogue packs.** One adapter reaches every server, and libraries in other languages come the same way.
- **Descriptions as contracts.** Act 4 is a contract check on every call; generated property tests find where a library disagrees with its description, and the results feed the calibration ledger.
- **Embedding the other way.** `runPlan(text)` returns an Effect, so ordinary code calls a plan as a typed function.
- **A timeout on every call.** The language's rules end a plan; only a cap ends a tool that hangs, and the run log says which ended the run.

**It can be built first.** With plans written by hand and the wizard world's handlers as tools, it runs before any planner or agent exists.

## Open questions

1. **Interpret, compile, or both.** (a) Interpreter only; (b) both, compiling confirmed methods; (c) compile every plan. **Recommendation:** (a) first, then (b). (c) freezes a plan that must be able to change after any step. Confidence **high**.
2. **Does the shipped evaluator cover running one step and stopping?** Unread. It defines what the composition constructs do when run, and the executor should take that meaning from it and define none. If it does not cover stepping, the gap belongs to the evaluator.
3. **What the gate costs per call.** `sayStands` is a solver job. (a) Ask it before every call; (b) reuse the plan's verdicts, and ask again only when a say word has entered the log since planning. **Recommendation:** (b): the test is a read of the log, not a solve, and no withdrawal is missed. Confidence **medium**.
4. **How far the need check goes.** (a) The one-step matcher only, and anything more is a stop; (b) a solver job when the matcher cannot tell. **Recommendation:** (a), which keeps the solver out of the executor and a stop costs one hand-over. Confidence **medium**.
5. **A step that half-happened.** A tool fails after part of its effect. (a) Log what was observed and stop; (b) undo, for a tool marked as one that can be undone. **Recommendation:** (a) always, and (b) as the agent's choice at the stop, not the executor's. Confidence **medium**.

## Non-goals

- No planning, no choice between methods, no belief revision.
- The compiled code is never an authority: it is rebuilt from the text.
- No language model runs a step.
