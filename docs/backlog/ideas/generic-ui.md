# A generic UI: Ageben text that calls any application's functions

**Status:** IDEA, 2026-11-14. Decided 2026-11-14: each application describes its functions in a manifest written in Ageben; a solver composes several calls into one plan; what the grammar's own composition constructs do when run is defined once, in the interpreter, not per application. Decided 2026-12-02 in `shared-interpretation.md` (user, its decision 4, this idea's former question 1): a manifest's needs, gives and yields use the statement kinds `statementKind` names where they fit and a convention for the rest (a condition hinge for needs, CAUSE for gives, a fill question for yields), never a new form. Decided 2026-12-21 (user): this idea composes in one way only, a described role resolved through one query; chaining steps by their needs and gives is `plan-planner.md`'s. The tool catalogue, its bindings, the adapters and drafted manifests are this idea's, and `plan-executor.md` calls through them. Decided 2026-12-21 (user): when two applications fit one query or one command, the host narrows and then asks which; it never runs both, and pooling a query's results waits. Shipped: the convention and its reader `readActions` ([action descriptions](../../meta/interpreter.md#action-descriptions)), piloted on ten of the wizard's handlers in [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt); the evaluator and standing orders ([the host](../../meta/interpreter-hosts.md#the-host)); the permissions check ([agent-permissions.md](../../meta/agent-permissions.md)).  
**Related:** the interpreter's reader, matcher, host and loop ([interpreter.md](../../meta/interpreter.md), [interpreter-hosts.md](../../meta/interpreter-hosts.md), [host.ts](../../../src/interpret/host.ts)); `readActions` in [actions.ts](../../../src/interpret/actions.ts); the evaluator and its dry run ([evaluate.ts](../../../src/interpret/evaluate.ts)); [standing-orders.ts](../../../src/interpret/standing-orders.ts); [kinds.ts](../../../src/interpret/kinds.ts); the permissions check and its action classes ([agent-permissions.md](../../meta/agent-permissions.md)); [Ageben Spec's vocabulary](../../meta/ageben-spec.md#vocabulary); the [solver](../../meta/solver.md); the agent bundle ([ageben.ts](../../../src/agent/ageben.ts)); what plans across steps (`plan-planner.md`), runs a plan (`plan-executor.md`), and holds a tool to its description (`tool-sandbox.md`); the other users of the catalogue (`ageben-plan.md`, `ageben-agent.md`); grammar pages [clause](/clause), [questions](/questions), [fill-ask roles](/fill-ask-roles), [causation](/causation), [ability](/can-and-cant#ability), [spans](/spans), [say words](/permission-consent#say-words), [as if](/notional).

Not design authority. Tooling only: the sketch adds no form and changes no reading. Where it needs a meaning the grammar pages do not state, that is an open question for the user.

## Problem

Every application has its own way to be told what to do: menus, a command line, an API. A person learns each one, and none can be spoken. A chat box over a language model is uniform and speakable, but the same words can give a different call each time, and nobody can audit what it will do.

Ageben has what both lack: one parse per sentence, roles marked by letter and not by position, and frames for who may do what, on whose say, with what fallback. The interpreter gives a command to a host's handler. What is missing is a host that is not written by hand for one application.

## Sketch

**One host, many manifests.** The generic host loads a manifest per application, in the line format the pilot and `*.spec.ab` files share (`@ label`, one Ageben line, `= English`). `readActions` reads it into one record per verb, and the host's handlers come from those records; it has no verbs of its own. `statementKind` names each reading's kind, and the kind picks what the host does:

| Kind | Does | Comes back as |
|------|------|---------------|
| task | runs the action, through the evaluator when it composes | `ok`, `refused`, `beyond` |
| question, with a blank | runs a query; the blank is the return value | a fragment answer, or *which one?* |
| question, yes / no | runs a check | yes, no, can't say |
| norm, requirement | joins the permission state the gate reads | a log entry |
| fact, decision, wish | is logged, for later questions and standing orders | a log entry |
| scenario | the dry run of the act it rehearses (question 5) | the steps, none of them run |

Role letters are the parameter names, so word order never matters. A number word is a value, and an opaque span is a string. Published roots are the shared vocabulary: two applications that both say *file* mean the same kind, which tool protocols have no way to state.

**A manifest is an Ageben text**, read by the same reader, so it is parser-checked, searchable by shape, and readable by the person who grants permissions. Per function it holds an action description in the shared convention, shown here in English:

| Part | Example | Becomes |
|------|---------|---------|
| Call shape (a scenario, `theyul`) | *someone sends a file to a person* | verb root, role letters, the kind each role takes |
| Needs (an only-if hinge) | *only if the sender can read the file* | precondition |
| Gives (CAUSE) | *then the receiver has the file* | effect |
| Yields (a fill question) | *which files did a person share on a day?* | inputs, and the blank as output |

An action with a yields line and no gives line is a **query**. That it changes nothing is the manifest's claim, not a guarantee (*Non-goals*).

**What the loop already gives every application.** The generic host is an ordinary `Host`, so the shipped loop works on any manifest with no code of its own:

- **Composition the person states.** Conditions, clause sequences, backups, closed *every* and and-lists run as a tree of handler calls ([evaluate.ts](../../../src/interpret/evaluate.ts)), each call into the application.
- **A dry run.** The evaluator's `plan` gives that tree with nothing run, for the host to show first.
- **Standing orders.** *Whenever Lee shares a file, send it to Ana* waits and fires on its trigger, bounded by `MAX_FIRINGS`. A trigger is asked of the log and of `holds`, so an application's events have to reach the loop (*Not checked*).

**The host contract goes async.** `handler` and `refer` answer at once; only `verdict` may be a promise ([the host](../../meta/interpreter-hosts.md#the-host)). Every call into an application is async, so both widen to a value or a promise, as `verdict` is, and the loop, the evaluator and its dry run await them; the wizard's host stays as it is. Effects performed after the turn would not do: a refused step stops the rest of a sequence and starts its backup, so the loop needs each call's outcome before the next.

**Resolving a described role.** This is the one composition the host makes itself. *Send Ana the file Lee shared yesterday* names a file it does not identify.

1. `refer` resolves Ana and cannot resolve the file: its term is a kind with a hosted clause, a description.
2. The matcher compares the description with the yields question of every query record, the description giving the question's other roles (Lee, yesterday). The share query fits.
3. The host gates the query, since the person did not name it (question 2), calls it, and takes the blank's values as candidates. One: it is the referent, and the send runs. Several: the reply is *which one?*. None: the turn is `refused`, naming the description.

A query's own roles resolve by `refer` alone, never by another query. When no query fits, the turn is `beyond` and says what nothing yields (*nothing yields a file from a person and a day*). Anything longer, a step whose need an earlier step's gives meets, is planning, and waits for `plan-planner.md`.

**Two applications, one root.** Shared roots make this common: a drive and a chat app both have a *share* query, and an email app and the drive both *send*. `handler` is looked up by root alone, so a command meets it as a query does. The host narrows, in order:

1. **By the records:** a role's kind or a need rules an application out (an email *send* needs an address), and a query in the application of the act that uses its result comes first.
2. **By a stated preference:** a wish or decision in the log (*I keep files in the drive*).
3. **By the person:** a description or command that names the application (question 6).

What is still tied, the host asks which application, naming each, and runs nothing until it is answered. It never runs both: an act would happen twice, and pooled query results would need an identity across applications that nothing gives yet.

**Reaching the applications.** A tool is a description and a binding. The binding (question 3) names the protocol, the tool, and which role fills which parameter; a code identifier a sentence must name stays in an opaque span. The host needs one adapter per protocol, not per application: MCP first, for desktop and agent tools, then OpenAPI for web services; an application with neither needs its own. MCP brings the repo's first MCP client library. Every call has a timeout. A tool with no effect on the world (dates, strings, units) is marked **pure** in the catalogue and runs in process. `plan-executor.md` and `plan-planner.md` reach tools through this catalogue and these adapters.

**Drafted manifests.** An MCP tool's input schema, an OpenAPI file or a TypeScript signature gives a draft: the call shape's roles and the kind each takes, proposed from parameter names and types. A person picks the roots and writes the needs and gives, and the entry stays proposed until confirmed. A model that drafts one is a separate idea, as in `ageben-agent.md`.

**The gate** is the shipped permissions check ([agent-permissions.md](../../meta/agent-permissions.md)): its verdict table, its silence setting and the question an *ask* carries. Which calls it checks and what act it reads are questions 2 and 4.

## Open questions

1. **How is a function with no fitting root named?** Applications have thousands of functions. Options: (a) a published root or compound, a compound matched on its head; (b) a project `-n` name, defined as an Ageben Spec glossary defines one; (c) a generic *do* verb with the function's name in an opaque span. [Ageben Spec's vocabulary](../../meta/ageben-spec.md#vocabulary) takes these in that order, and a general concept that keeps coming up becomes a proposed lexicon row the user approves; the permissions check took the nearest root for *read* and *run* and filed a follow-up. **Recommendation:** the same layers in the same order, with one root per job across manifests, the permission classes and spec vocabulary, so a grant on *send* covers the same act everywhere. Confidence **high**.
2. **Which calls does the gate check?** Under silence the check gives *deny* or *ask*, never *allow*, so a gate on every call runs nothing before a grant. Options: (a) every call, on the same terms; (b) a command the person gave runs unless the check gives *forbidden*, and a step the person did not name (a resolution query, later a planner's step) runs only on *allow*, asking under the *ask* setting; (c) no gate. **Recommendation:** (b), with a standing order's body counting as the person's command: a direct command is the person's own say on that act, and what the host adds is not. Confidence **medium**.
3. **Where does the binding live?** (a) A sidecar file beside the manifest; (b) a fifth part of the manifest, the tool and its parameters in opaque spans. `readActions` reads four parts, so a `binding` entry comes back as a gap today. **Recommendation:** (a): the manifest stays readings a person checks, and the binding is code, as `plan-executor.md` already has it. Confidence **medium**.
4. **What act does the gate ask about?** The check reads a call as the agent, one payload span and one of four action classes (*see*, *write*, *press play*, *send*). A manifest action has its own verb and several roles. (a) Each action names its class and its payload role: the check is reused unchanged, and grants stay coarse; (b) the check also takes the command's own claim, so a grant can name roles (*you may send files to Ana*), under the same verdict table and silence setting. **Recommendation:** (b), since a person grants and bans in the terms of the command; (a) only as a first cut, if (b) waits on solver rows. Confidence **medium**.
5. **Does a scenario turn run as a dry run?** `theyul` rehearses a scene to prepare for action ([as if](/notional#follow-up-endings-notional)). (a) The host's `told` runs the evaluator's `plan` on the act it rehearses and replies with the steps, running none; (b) a scenario is only logged, and a dry run is a control of the surface. **Recommendation:** (a): it is the reading's own sense and costs no form. Confidence **medium**.
6. **How does a person name an application?** In a turn (*the file Lee shared yesterday in the drive*) and in the answer to the host's ask. (a) As a place: an *in* hook with the application's name as its landmark ([extra-noun hooks](/hooks)), as `place-bound-folder-grants.md` proposes for a folder; (b) as what holds the thing, as the permissions library's grant over everything a folder holds ([sets](../../meta/agent-permissions.md#sets)); (c) only as a short reply to the host's ask, never inside the command. **Recommendation:** whichever the folder question settles on, so a folder and an application are named the same way; until then no basis to choose. Confidence **low**.
7. **The first application.** (a) The wizard's ten pilot handlers behind a stub MCP server; (b) one real MCP server whose acts fit the permission classes, such as a filesystem server; (c) the repo's own command-line tools. **Recommendation:** (a), then (b): (a) tests manifest, host, adapter and gate on descriptions already written, with nothing real at stake, and (b) is the first real application, whose reading and writing already have permission classes. Confidence **medium**.

## Non-goals

- **No new forms for programming.** No variables, types, recursion, or procedure definitions are added to Ageben.
- **No trust in a manifest's claims.** A manifest is untrusted input: permission attaches to the function, never to the effect it declares, and a query's having no effect is a claim like any other. `tool-sandbox.md` has the runtime refuse what a description did not state.
- **No planning.** Chaining steps by needs and gives is `plan-planner.md`'s; running a stored plan is `plan-executor.md`'s.
- **No English input, and no language model in the path** from sentence to call.
- **No surface design.** Text box, voice, or editor is a later choice.

## Not checked

Whether the matcher gives a query's roles from a description's hosted clause as it stands (resolution, step 2); whether MCP input schemas carry enough to draft a manifest from, and whether MCP's tool annotations, a read-only hint among them, help mark a query, given that the MCP specification has a client treat them as untrusted; whether a value passes from one application's query to another's act, which may need the binding to mark a role's value as portable (a string, a URL, an address) or as one application's own handle; how an application's events reach the loop as turns, so a standing order can fire on them; the convention on an application outside the wizard (the pilot left gaps where no form says a need, such as *the door between here and E*); whether the Effect v4 epic should shape how the adapters carry failures; solve time for the gate with many applications loaded.
