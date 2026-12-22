# Manifest implementer: a model writes an app's handlers until checks it cannot edit pass

**Status:** IDEA, 2026-12-22.  
**Related:** the generated contract, handler modules and servers it fills in (`manifest-to-app.md`, its question 1); the manifest, its binding and the generic host that drives the result (`generic-ui.md`); [Ageben Spec](../../meta/ageben-spec.md): the implementation prompt ([prompt.ts](../../../src/spec/prompt.ts)), its trace table, and the read-back ([readback.ts](../../../src/spec/readback.ts)); one-shot model calls, tiers and prices ([model-providers.md](../../meta/model-providers.md)); typed grants (`plan-executor.md`, question 2); what holds a tool to its description at run time (`tool-sandbox.md`); `effect-v4.md`.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

`manifest-to-app.md` generates an app's contract from its manifest but leaves every handler body empty, since Ageben has no forms for programming. Ageben Spec writes an implementation prompt and checks the implementer's summary afterwards, but nothing runs the implementer, feeds a failure back, or decides when an app is finished. Today a person pastes the prompt into a coding agent and reads the result. The agent can edit its own tests, can say *done* when it is not, and leaves no record of which spec sentence each line of code serves.

## Sketch

**Input:** the generated package (contract, empty handler modules, contract tests), the spec, and the checks' findings. **Output:** handler bodies, the trace table, a run log, and for each verb *built* or *not built*, with the reason.

**The model writes only handler modules.** The contract, the manifest, the spec and the generated tests are read-only to it, and the loop throws away any change outside its modules. What counts as done is fixed before the model starts.

**The check ladder.** Each rung runs only when the one below it passes. The first failure goes back to the model with its message and the sentence ids it names:

| Rung | Check | Catches |
|------|-------|---------|
| 1 | Type check against the contract | a wrong role, a missing field, a service the description does not name (grants as requirements) |
| 2 | Lint: no `any`, casts or direct Node imports in a handler | getting past rung 1 |
| 3 | Contract tests from needs and gives | a need not checked, a declared effect not made |
| 4 | Property tests from the payload Schemas | crashes and refusals on values the kinds allow |
| 5 | Tests from the spec, written apart from the code (question 2), each citing its sentence ids | behaviour the manifest cannot state: norms, requirements, ordering |
| 6 | Read-back of the summary against the spec (question 3) | work missing, extra or changed |
| 7 | The generic host drives the app over MCP: the spec's scenario sentences as dry runs, then for real behind the gate | the app and its manifest disagreeing in use |

**The loop:** one verb at a time, rungs 1 to 4 per verb, then rungs 5 to 7 on the whole app. A verb that passes is kept. When the manifest changes, the contract is generated again, and only the verbs whose types or tests now fail are given back to the model. No language model runs inside the finished app; one only writes it.

**Worked example: the wizard's `see`.** The model gets the `see` RPC's types (`{ z: Animal, d?: Entity }` in; a list of things and their kinds out), the services its description allows (reading the world), and its entries by id with their English: `see.gives`, *if A sees O, that makes A have seen O*. Its first body returns the things in view and passes rungs 1 and 2. Rung 3 fails: the contract test for `see.gives` finds no *A has seen O* in the log. The failure goes back citing `see.gives`, and the second body logs the observation and passes.

## Open questions

1. **How the model is driven.** (a) One-shot calls through `ModelProvider`, one per verb: isolated, no tools, the loop writes the file and runs the checks. (b) An agent session in a worktree, a hook denying edits outside the handler modules. (c) A story the queue runner builds. **Recommendation:** (a). The contract makes each verb a small unit with nothing around it, the checks stay in the loop's hands, and calls run side by side and are priced per call. Use (b) only for code shared across verbs (question 5). Confidence **medium**.
2. **Who writes rung 5's tests.** (a) The implementer. (b) A separate call that sees the spec and the contract, never the code. (c) None: rungs 3 and 4 only. **Recommendation:** (b). A model that writes both code and tests tests what it built, not what was asked. Confidence **medium**.
3. **The summary for the read-back.** (a) The implementer writes it in Ageben, checked by the parser and retried until it parses. (b) Built from the trace table and test results: a sentence counts as built when a passing test cites it. (c) Both. **Recommendation:** (b) as the baseline. Add (a) once models write Ageben that parses, since only a written summary can show work beyond the spec. Confidence **low**.
4. **Retries and escalation.** **Recommendation:** three tries per tier, `fast`, then `standard`, then `deep`, and then the verb is *not built*, its last failure in the trace table. A spending cap stops the run on cost. Confidence **low**: no numbers until a run is measured.
5. **Code no manifest types:** shared helpers, the store, the Layers that provide the services. (a) Written by hand. (b) Generated by `manifest-to-app.md`. (c) A first pass by the implementer, before the verbs. **Recommendation:** (b) for the in-memory store, and (a) otherwise until `manifest-to-app.md` question 4 settles the store. Confidence **low**.
6. **Measuring the implementer.** (a) The wizard's ten verbs, with the hand-written engine as the reference. (b) Mutation testing of the generated tests: a mutant that passes every rung is a hole in the ladder, not the model's fault. (c) Both. **Recommendation:** (c), and (b) first, since a weak ladder makes every other number meaningless. Confidence **medium**.
7. **A person's part.** The checks say what was built, not whether it should touch the world. **Recommendation:** rung 7's real-effect half runs only after a person reads the trace table and the glossed spec, and only for tools `tool-sandbox.md` holds. Confidence **medium**.

## Non-goals

- **The model decides nothing about what to build.** The spec and the manifest do; a gap goes back to their author, never into code.
- **Not a general coding agent.** It fills the modules of a generated contract and nothing else.
- **No model in the finished app.**
