# A generic UI: Ageben text that calls any application's functions

**Status:** IDEA, 2026-11-14. Decided 2026-11-14: each application describes its functions in a manifest written in Ageben; a solver composes several calls into one plan; what the grammar's own composition constructs do when run is defined once, in the interpreter, not per application. Decided 2026-12-02: that evaluator is its own idea, `bounded-evaluator.md`, and questions 3 to 6 and 8 moved there. Decided 2026-12-02 in `shared-interpretation.md` (user, its decision 4, this idea's former question 1): a manifest's needs, gives and yields use the statement kinds `statementKind` names (`src/interpret/kinds.ts`) where they fit and a convention for the rest (a condition hinge for needs, CAUSE for gives, a fill question for yields), never a new form. Shipped: the convention, piloted on ten of the wizard's handlers in [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt), and its reader `readActions` in `src/interpret/actions.ts`.  
**Related:** the interpreter's reader, matcher, host, loop and replies ([interpreter.md](../../meta/interpreter.md), `src/interpret/`, made by `ageben-interpreter.md`, all its phases); the solver (`clingo-solver.md`); `agent-tool-permissions.md` (the same host with the say pointed the other way); `statementKind` in `src/interpret/kinds.ts` (the statement kinds a manifest reuses); the published parser bundle ([ageben.ts](../../../src/agent/ageben.ts)); grammar pages [clause](/clause), [questions](/questions), [fill-ask roles](/fill-ask-roles), [causation](/causation), [ability](/can-and-cant#ability), [everything](/joins#everything-ua), [clause sequence](/clause-sequence), [try](/try), [restrictors](/restrictors), [spans](/spans), [say words](/permission-consent#say-words).

Not design authority. Tooling only: the sketch adds no form and changes no reading. Where it needs a meaning the grammar pages do not state, that is an open question for the user.

## Problem

Every application has its own way to be told what to do: menus, a command line, an API. A person learns each one, and none can be spoken. A chat box over a language model is uniform and speakable, but the same words can give a different call each time, and nobody can audit what it will do.

Ageben has what both lack: one parse per sentence, roles marked by letter and not by position, and frames for who may do what, on whose say, with what fallback. The interpreter gives a command to a host's handler. What is missing is a host that is not written by hand for one application.

## Sketch

**One host, many manifests.** The generic host loads a manifest per application: a set of action descriptions, which `readActions` reads into one record per verb. Its handlers come from those records; it has no verbs of its own. `statementKind` names each turn's kind, and the kind picks the kind of function:

| Kind | Calls | Comes back as |
|--------|-------|---------------|
| task | an action | an outcome: `ok`, `refused`, `beyond` |
| question, with a blank | a query; the blank is the return value | a fragment answer, or *which one?* |
| question, yes/no | a check | yes, no, cannot say |
| fact or wish | a setting or a preference | a log entry |

Role letters are the parameter names, so word order never matters. A number word is a value, and a literal span is a string.

**A manifest is an Ageben text**, read by the same reader, so it is parser-checked, searchable, and readable by the person who grants permissions. Per function it holds an action description in the shared convention: the call shape as a scenario (`theyul`), needs as an only-if hinge, gives as CAUSE, yields as a fill question. `readActions` gives the first four parts as a record (the verb root, the kind each role takes, and each part a reading); the binding is the host's own. The wizard pilot ([actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt)) is a worked example. The five parts, shown here in English:

| Part | Example | Becomes |
|------|---------|---------|
| Call shape | *someone sends a file to a person* | verb root, role letters, the kind each role takes |
| Needs | *only if the sender can read the file* | precondition |
| Gives | *then the receiver has the file* | effect |
| Yields (a query) | *which files did a person share on a day?* | inputs, and the blank as output |
| Binding | the tool's name and parameter names, in a literal span | the real call |

Published roots are the shared vocabulary: two applications that both say *file* mean the same kind, which tool protocols have no way to state.

**Reaching the applications.** The binding names a tool in an existing protocol (MCP for desktop and agent tools, OpenAPI for web services), so the host needs one adapter per protocol, not per application. An application with neither needs its own adapter.

**Composition by solver.** *Send Ana the file Lee shared yesterday* names a thing it does not identify.

1. The reader gives the claim. The host resolves Ana and cannot resolve the file, so its description becomes a subgoal.
2. The matcher compares the description with the *yields* reading of every action record. The share query fits.
3. The solver takes the records' needs and gives as actions, and the command as the goal. It picks one action per step so that each step's needs are met by earlier steps, and prefers fewer steps and read-only steps.
4. The plan is shown as Ageben sentences built from the records' own call shapes, and is run one step at a time, each step checked by `sayStands` before it runs.

The solver plans over kinds, since no value exists yet: *step 1 yields a file; step 2 sends it*. When step 1 returns one file the plan continues; several, the reply is *which one?*; none, the turn is `refused` and names the description; a result that breaks a later step, the solver plans again from the new facts. When no plan exists, the solver's core names the gap (*nothing yields a file from a person and a day*).

**A bounded evaluator in the loop.** The grammar already has constructs that compose commands: a condition, a binder such as *every*, clause sequence, try and fallback, a stand-in that carries one step's result to the next. The loop makes any such command `beyond` for now. This idea needs them run, and so do the wizard and agent permissions; `bounded-evaluator.md` defines each one once in the loop. A composed plan reaches it as a clause sequence.

## Open questions

1. **How is a function with no fitting root named?** Applications have thousands of functions. Options: (a) only functions a published root fits; (b) a compound, matched on its head; (c) a generic *do* verb with the function's name in a literal span; (d) a named phrase per function. **Recommendation:** (a) and (b) first, since they read as Ageben; (c) as the fallback that keeps every function reachable. Which roots to add is a lexicon choice per application.
2. **Which steps of a composed plan pause for a yes?** Options: (a) every step that changes anything; (b) only steps for which `sayStands` gives the verdict `none` over the user's say words; (c) none. **Recommendation:** (b), with (a) when no say word applies.

## Non-goals

- **No new forms for programming.** No variables, types, recursion, or procedure definitions are added to Ageben.
- **No trust in a manifest's claims.** A manifest is untrusted input: permission attaches to the function, never to the effect it declares.
- **No English input, and no language model in the path** from sentence to call.
- **No surface design.** Text box, voice, or editor is a later choice.

## Not checked

The convention on an application outside the wizard (the pilot left gaps where no form says a need, such as *the door between here and E*); whether MCP tool descriptions carry enough to draft a manifest from; solve time with many applications loaded.
