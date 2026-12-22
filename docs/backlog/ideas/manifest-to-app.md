# Manifest to app: an Effect v4 application generated from an Ageben manifest

**Status:** IDEA, 2026-12-22. Decided 2026-12-22 (user): the target is Effect v4 (`effect-v4.md`).  
**Related:** the manifest, its sidecar binding, the MCP adapter and the generic host (`generic-ui.md`); action descriptions, `readActions` and `ActionRecord` in [actions.ts](../../../src/interpret/actions.ts), the pilot in [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt), [action descriptions](../../meta/interpreter.md#action-descriptions); [Ageben Spec](../../meta/ageben-spec.md): its glossary, vocabulary layers, implementation prompt and read-back; the loop that has a model write the handler bodies (`manifest-implementer.md`); the display and its schema.org items (`generic-ui-display.md`); the gate ([agent-permissions.md](../../meta/agent-permissions.md)); what runs a plan, and typed grants in Effect, its question 2 (`plan-executor.md`); methods and plans (`ageben-plan.md`); what holds a tool to its description at run time (`tool-sandbox.md`); where entries are kept (`knowledge-store.md`); [browser entries](../../meta/code-layout.md#browser-entries).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

`generic-ui.md` lets Ageben drive an application that already exists, by describing its functions in a manifest. Nothing goes the other way. A person who writes a manifest for an application that does not exist yet still writes its server by hand. The types, the endpoints and the MCP tools then repeat what the manifest says, and drift from it. Ageben Spec writes an implementation prompt and checks a summary against the spec. But the code is not held to the manifest's call shapes, needs and gives, so a handler can take a role the manifest never named and nothing fails.

## Sketch

**Input:** a manifest (`readActions` records), its sidecar binding, and the glossary of the app's spec (its `-n` names and their kinds). **Output:** a TypeScript package on Effect v4 in three parts:

1. **The contract**, generated and never edited: one Schema per kind, and one RPC per verb, grouped per manifest.
2. **Handler modules**, one per verb, written by hand or by an implementer. Each is typed by the contract, so a change to the manifest breaks the compile wherever a handler no longer fits.
3. **The servers**, derived from the contract alone: an MCP server, which `generic-ui.md`'s adapter reaches like any other, and an HTTP API.

So the manifest that generated the app is the same one the generic host reads to drive it. Its resolution, narrowing, gate and dry run work on the app with nothing written for it.

| Record part | In the contract |
|-------------|-----------------|
| verb (`name`, `verb`) | one RPC, named by the label's verb |
| call roles and kinds | a payload struct keyed by role letter (`z`, `d`, `b`, a detail), each field the Schema of its kind; a role that only some call shapes have is optional |
| needs | a check the generated wrapper runs before the handler; failing gives a typed refusal naming the need's sentence id |
| gives | the declared effect: the executor's prediction, and a contract test per entry |
| yields | the success Schema: one field per blank |
| a query (yields, no gives) | read-only: its handler gets no service that writes |
| a gap | no RPC for that verb, with the gap's why; a record with gaps is never guessed at, as in `readActions` |
| binding: portable, handle, pure | a plain Schema, a branded handle that only its own app accepts, an in-process call |

**Grants as requirements.** Each capability a description lets an action use (the store, files, the network) is a service in Effect's requirement type, provided by a Layer. A handler that reaches a service its description does not name fails the type check. That is `plan-executor.md` question 2 option (b), here for every app generated. It is a second check, not the gate: the permissions check still runs on every call, and `tool-sandbox.md` still enforces.

**Schema.org types.** Each kind's Schema can carry its schema.org type and each payload and success field its property, the names the display's items standardize on (`generic-ui-display.md`), so a generated app's results are items with no mapping of their own.

**Worked example: the wizard's pilot.** `see` has two call shapes, *an animal, A, sees O* and *an animal, A, looks around*, so the payload is `{ z: Animal, d?: Entity }`, since the call names no kind for O. `see.yields` (*what does A see?*) makes the success Schema a list of things, and `see.yields-kind` adds each thing's kind. `see.gives` makes a contract test: after a call, *A has seen O* holds in the log. The ten pilot verbs, generated this way over the game engine, could be the stub MCP server of `generic-ui.md`'s story 4, built once and not by hand.

## Open questions

1. **Where handler bodies come from.** Ageben has no forms for programming, so no manifest holds a body. (a) Hand-written. (b) An implementer works from Ageben Spec's prompt; the spec's read-back and the needs and gives contract tests check the result. (c) Generated, for gives that only write the store (*E has O*). **Recommendation:** (b), with (c) once the store is settled (question 4). Confidence **low**. How (b) runs is `manifest-implementer.md`.
2. **Which file feeds generation.** (a) The manifest alone. (b) The manifest for the contract, and the spec's requirements and norms for the implementer's prompt and extra checks. **Recommendation:** (b). The contract stays reproducible from the manifest, and the spec adds what a manifest cannot say. Confidence **medium**.
3. **The one definition.** (a) An RPC group, with the MCP server and HTTP API derived from it. (b) An HTTP API. (c) MCP only. **Recommendation:** (a). Unchecked: where RPC, HttpApi and an MCP server sit among Effect v4's modules, and whether an MCP server can be derived from an RPC group or needs a toolkit of its own. Read the vendored Effect source that `effect-v4.md` adds before deciding. Confidence **low**.
4. **The store.** (a) In memory, for tests and the wizard. (b) Effect's SQL layer, one table per glossary kind. (c) `knowledge-store.md`'s library, so the app's data are readings the solver and the agent read directly. **Recommendation:** (a) first. Then (c) if the knowledge store is built by then, since an app whose rows are readings can be asked about in Ageben with no adapter; (b) otherwise. Confidence **low**.
5. **A frontend.** (a) None: the generic host is the UI. (b) Forms generated from the payload Schemas. (c) A Vue app, the framework the site already uses. **Recommendation:** (a), which is also `generic-ui.md`'s non-goal; (b) when a person asks for one. Confidence **medium**.
6. **Workflows.** An action whose body runs a method. (a) The handler calls `runPlan` (`plan-executor.md`) on the method's text. (b) A machine generated into the package. **Recommendation:** (a): the machine is rebuilt from the text and is never an authority (`plan-executor.md`, *Non-goals*). Confidence **medium**.
7. **Order.** It needs `effect-v4.md` (Effect in the repo), and `generic-ui.md` up to its MCP adapter (the binding's format, and a host to drive the result). **Recommendation:** right after `generic-ui-mcp`, with the wizard as its first app. Confidence **medium**.

## Non-goals

- **Not a compiler from Ageben to TypeScript.** The manifest gives the contract; bodies are outside it. No new forms for programming: no variables, types, recursion or procedure definitions.
- **No language model between a manifest and its contract.** Generation is deterministic; an implementer writes only handler bodies, and the read-back and contract tests check them.
- **No trust in the generated types.** Casts, `any` and libraries that reach Node directly get past the compiler, so the gate and the sandbox stay in force.
