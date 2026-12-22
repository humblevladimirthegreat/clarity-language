# A generic UI: Ageben text that calls any application's functions

**Status:** READY, 2026-12-21. Drawn from the idea of the same name (2026-11-14). User decisions: (2026-11-14) each application describes its functions in a manifest written in Ageben, and what the grammar's composition constructs do when run is defined once, in the interpreter; (2026-12-02, decision 4 of `shared-interpretation.md`) a manifest's parts use the statement kinds where they fit and a convention for the rest, never a new form; (2026-12-21) the host composes in one way of its own, a described role resolved through one query, and chaining steps by their needs and gives is `plan-planner.md`'s; the tool catalogue, its bindings and the protocol adapters are this epic's, and `plan-executor.md` calls through them; when two applications fit one query or one command the host narrows and then asks, and never runs both; a person names an application the way a grant names a folder; and, on the recommendations: the scope in [Goals](#goals), with drafted manifests, OpenAPI and application events left to `generic-ui-sources.md`; the wizard behind a stub MCP server first, then one real filesystem server held to reads; the official MCP TypeScript SDK; plain promises, with no Effect; Ageben Spec's vocabulary layers; [the gate](#the-gate) on what the person did not name, reading the command's own claim; the binding in a sidecar; a scenario turn as a dry run.

**Related:** the interpreter ([interpreter.md](../../meta/interpreter.md), [action descriptions](../../meta/interpreter.md#action-descriptions)); [the host](../../meta/interpreter-hosts.md#the-host) and its contract ([host.ts](../../../src/interpret/host.ts)); the loop ([run.ts](../../../src/interpret/run.ts)), the evaluator and its dry run ([evaluate.ts](../../../src/interpret/evaluate.ts)), [standing-orders.ts](../../../src/interpret/standing-orders.ts); `readActions` ([actions.ts](../../../src/interpret/actions.ts)) and the pilot ([actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt)); how the knowledge view reads a record by role letter ([view-told.ts](../../../src/interpret/view-told.ts)); statement kinds ([kinds.ts](../../../src/interpret/kinds.ts)); the permissions check ([agent-permissions.md](../../meta/agent-permissions.md), `src/agent/permissions/`); [Ageben Spec's vocabulary](../../meta/ageben-spec.md#vocabulary); the wizard host ([host.ts](../../../src/game/host.ts)); [browser entries](../../meta/code-layout.md#browser-entries); grammar [resume with -r](../../grammar/beginner/pronouns.md#resume-r), [dependents](../../grammar/beginner/dependents.md#which-noun), [dated channel](../../grammar/intermediate/dated-channel.md#counting-from-now), [say words](../../grammar/intermediate/permission-consent.md#say-words), [as if](../../grammar/intermediate/notional.md#follow-up-endings-notional).

**Areas:** `engine`

**Design authority:** *none*. Tooling only: no form or reading changes. The host acts on readings the grammar already gives.

## Problem
<a id="problem"></a>

Every application has its own way to be told what to do: menus, a command line, an API. A person learns each one, and none can be spoken. A chat box over a language model is uniform and speakable, but the same words can give a different call each time, and nobody can audit what it will do.

Ageben has what both lack: one parse per sentence, roles marked by letter and not by position, and frames for who may do what, on whose say, with what fallback. The interpreter gives a command to a host's handler, but every host is written by hand for one application, and the host contract cannot wait for a call that goes out of process.

## Goals
<a id="goals"></a>

- One generic host that runs any application a manifest describes, with no verbs of its own.
- A host contract whose `handler` and `refer` may wait, so a step can call out of process.
- A role the command describes, not names, resolved through one query.
- Two applications on one root narrowed, then asked about.
- A gate on every step, through the permissions check, reading the command's own claim.
- A scenario turn answered as a dry run.
- An MCP adapter; the wizard's ten pilot verbs behind a stub MCP server, end to end; one real filesystem server, held to reads.
- A meta page that owns the result, `docs/meta/generic-ui.md`, with its `AGENTS.md` row.

## Non-goals
<a id="non-goals"></a>

- **No new forms**, and none for programming: no variables, types, recursion, or procedure definitions.
- **No planning.** Chaining steps by needs and gives is `plan-planner.md`'s; running a stored plan is `plan-executor.md`'s.
- **No trust in a manifest's claims.** Permission attaches to the function, never to the effect it declares, and a query's having no effect is a claim like any other. Holding a tool to its description at run time is `tool-sandbox.md`'s, which is why the real server here only reads.
- **No English input, and no language model in the path** from sentence to call.
- **No surface design.** Text box, voice, or editor is a later choice; the stories drive the host from tests and a CLI.
- **Not here:** drafted manifests, an OpenAPI adapter, application events reaching the loop, a dated input to a query, and pooling the results of several queries (`generic-ui-sources.md`).

## Design
<a id="design"></a>

### The host contract
<a id="host-contract"></a>

`handler` and `refer` answer at once today; only `verdict` may be a promise ([the host](../../meta/interpreter-hosts.md#the-host)). Each widens to a value or a promise, as `verdict` is, and the loop, the evaluator, its dry run `plan` and the standing orders await them, so the wizard's host stays as it is. Effects performed after the turn would not do: a refused step stops the rest of a sequence and starts its backup, so the loop needs each call's outcome before the next.

A step can also end the turn with a question to the person: *which one?*, *which application?*, or the permission check's *may I?*. `refer`'s `several` already gives the first, as a reply; the contract gains a way for a step to give the others. The person's short reply to any of the three resumes the command it stopped, which no host does today: the wizard's player says the command again. Without it, the gate's ask and the ask about two applications would leave the person repeating every command.

### Manifests and the binding
<a id="manifests"></a>

A manifest is an Ageben text in the line format the pilot and `*.spec.ab` files share (`@ label`, one Ageben line, `= English`). `readActions` reads it into one record per verb, and the host's handlers come from those records. Each function has an action description in the shared convention:

| Part | Example | Becomes |
|------|---------|---------|
| Call shape (a scenario, `theyul`) | *suppose A sends O to E* (`theyul zwal dwol vobohal bwel.`) | verb root, role letters, the kind each role takes |
| Needs (an only-if hinge) | *only if A can read O* | precondition |
| Gives (CAUSE) | *then E has O* | effect |
| Yields (a fill question) | *what does A give E?* (`yel dar zwal vewal bwel.`) | inputs, and the blank as output |

An action with a yields line and no gives line is a **query**.

The **binding** is a sidecar file beside the manifest, not a fifth part: per verb, the protocol, the tool, which role fills which parameter, and how each value is written (an entity, a number, an opaque span as a string). Each value is **portable** (a string, a number, a URL, an address) or one application's own **handle**; a handle passes only to the application it came from, and otherwise the turn is `beyond`, naming the step a planner would add. A tool with no effect on the world (dates, strings, units) is marked **pure** and runs in process.

**Vocabulary** follows [Ageben Spec's layers](../../meta/ageben-spec.md#vocabulary), in order: a published root or compound, a compound matched on its head; a project `-n` name; a generic verb with the function's name in an opaque span. One root serves one job across manifests, the permission classes and spec vocabulary, so a grant on *send* covers the same act everywhere. A concept that keeps coming up becomes a proposed lexicon row the user approves; the wizard needs none.

### What each kind does
<a id="kinds"></a>

`statementKind` names each reading's kind, and the kind picks what the host does:

| Kind | Does | Comes back as |
|------|------|---------------|
| task | runs the action, through the evaluator when it composes | `ok`, `refused`, `beyond` |
| question, with a blank | runs a query; the blank is the return value | a fragment answer, or *which one?* |
| question, yes / no | runs a check | yes, no, can't say |
| norm, requirement | is logged; [the gate](#the-gate) reads it | a log entry |
| fact, decision, wish | is logged, for later questions, standing orders and [narrowing](#two-applications) | a log entry |
| scenario | its `told` runs the evaluator's `plan` on the act it rehearses | the steps, none of them run |

A turn that does not parse is `parse`, as for every host. Role letters are the parameter names, so word order never matters. What the loop already does works on every manifest: conditions, clause sequences, backups, closed *every* and and-lists as a tree of calls, and standing orders under `MAX_FIRINGS`.

### Resolving a described role
<a id="resolution"></a>

Ageben has no *who / that / which* word ([dependents](../../grammar/beginner/dependents.md#which-noun)): *send Alazun the file Azozon gave me yesterday* is two sentences, and the command resumes the file with `-r` ([resume](../../grammar/beginner/pronouns.md#resume-r)). Probed 2026-12-21:

```
zazozon thevum blazurom grubal davonal vewal buwen. yol davonar vobohal balazun.
z-Azozon | [th-MEMORY | [bl-day | g-minus-one]] | d-file-box | v-give | b-speaker
y-command | d-←file-box | v-post-box | b-Alazun
```

*I saw Azozon give me a file yesterday. Send the file to Alazun.* The reader links `davonar` to `davonal` (`anaphor:content`), and the loop logs the statement before the command runs.

1. `refer` finds that the role's antecedent is a new member of a claim it cannot resolve. That claim is the **description**, and the antecedent's role is the unknown.
2. The host compares the description with the yields question of every query record, by verb root and role letter, as the knowledge view reads a *gives* line ([view-told.ts](../../../src/interpret/view-told.ts)). A tag takes the description's term in its role, as an input; the blank must sit in the unknown's role; the kind each role takes, from the call shape, must fit. This is not `match`, for which a tag is a pointer and not a variable: over the description, `yel dar zwal vewal bwel.` (*what does A give E?*) matched nothing, and `yel dar zazozon vewal buwen.` (*what did Azozon give me?*) matched with `/d/` bound.
3. The inputs resolve by `refer` alone, never by another query. The host gates the query ([the gate](#the-gate)), calls it, and takes the blank's values as candidates. One: it is the referent, and the command runs. Several: *which one?*. None: the turn is `refused`, naming the description.

When no query fits, the turn is `beyond` and says what nothing yields. Only roles pass to the query. The description's date dates the event ([dated channel](../../grammar/intermediate/dated-channel.md#counting-from-now)), but a yields question has no way yet to take a date as an input, so the date narrows nothing here and several files from Azozon give *which one?*.

### Two applications, one root
<a id="two-applications"></a>

Shared roots make this common: two applications with a *give* query, or two that *send*. `handler` is looked up by root alone, so a command meets it as a query does. The host narrows, in order:

1. **By the records:** a role's kind or a need rules an application out, and a query in the application of the act that uses its result comes first.
2. **By a stated preference:** a wish or a decision in the log that names an application.
3. **By the person:** a turn that names the application the way a grant names a folder: today as what holds the thing ([sets](../../meta/agent-permissions.md#sets)), and with an *in* hook as well if `place-bound-folder-grants.md` adds one. The same form answers the host's ask.

If two are still tied, the host asks which application, naming each by its name word, and runs nothing until it is answered. It never runs both: an act would happen twice, and pooled results would need an identity across applications that nothing gives yet.

### The gate
<a id="the-gate"></a>

Every step goes through the permissions check, with its verdict table, its silence setting and its question unchanged ([agent-permissions.md](../../meta/agent-permissions.md)).

- **The act it reads** is the command's own claim, so a grant can name roles (*you may send files to Alazun*), beside the four action classes and payload span it reads today. If a grant that names roles waits on solver rows, the first cut has each manifest action name its class and its payload role, and the claim follows in the same story.
- **Which calls it holds back.** A command the person gave runs unless the check gives *forbidden*, and a standing order's body counts as the person's command. A step the person did not name, here a resolution query, runs only on *allow*, and asks under the *ask* silence setting.
- **The host has a name word,** which the check takes as its agent and grants name.

### Reaching the applications
<a id="adapters"></a>

One adapter per protocol, not per application. The MCP adapter uses the official TypeScript SDK (`@modelcontextprotocol/sdk`), a new dependency. It is Node-only: no browser entry and not the agent bundle imports it ([browser entries](../../meta/code-layout.md#browser-entries)). Every call has a timeout; calls are plain promises, with no Effect. The adapter turns a binding and a step's values into a tool call, and its result into effects, a refusal, or the blank's values.

### The first applications
<a id="first-applications"></a>

- **The wizard** first: the ten pilot verbs (`actions-wizard.txt`) behind a stub MCP server over the game engine, with a second stub application that shares a root, so manifest, sidecar, adapter, resolution, narrowing, gate and dry run run end to end with nothing real at stake.
- **A filesystem server** last: the MCP project's reference filesystem server, added as a development dependency. Its manifest describes only its reading functions, in the roots of the permission classes, and a policy ban on writing, sending and running backs that. Writes wait on `tool-sandbox.md`.

### Stories
<a id="stories"></a>

1. `generic-ui-async-host`: [the host contract](#host-contract).
2. `generic-ui-gate`: the check's half of [the gate](#the-gate), in `src/agent/permissions/` and `agent-permissions.md`; it shares no file with story 1.
3. `generic-ui-host`: [manifests and the binding](#manifests), [kinds](#kinds), the host's half of the gate for the person's own commands, with an in-process stub adapter, and the meta page; after stories 1 and 2.
4. `generic-ui-resolution`: [resolution](#resolution), and the host's half of the gate for a resolution query; after story 3.
5. `generic-ui-two-applications`: [two applications](#two-applications); after story 4, since narrowing ranks a query by the application of the act that uses its result.
6. `generic-ui-mcp`: [the MCP adapter](#adapters) and the wizard of [the first applications](#first-applications); after story 5.
7. `generic-ui-filesystem`: the filesystem server of [the first applications](#first-applications); after story 6.

**Not checked:** the convention on an application outside the wizard (the pilot left gaps where no form says a need, such as *the door between here and E*); solve time for the gate with many applications loaded.

## Open decisions
<a id="open-decisions"></a>

*None*.
