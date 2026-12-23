# The wizard engine: a world other tools can act in

**Status:** READY, 2026-12-22. Split from the idea `wizard-adventure.md`, whose milestone 1 (the sandbox) and move onto the interpreter are built. Decided 2026-12-22 (user): milestone 2 splits in two, the engine here and the school in `wizard-adventure.md`; the engine comes first, and `plan-executor.md` and `ageben-agent.md` wait on this epic only.  
**Related:** the engine note ([wizard-game.md](../../meta/wizard-game.md)) and its code (`src/game/`); the interpreter's loop and [host contract](../../meta/interpreter-hosts.md#the-host), and [knowledge views](../../meta/interpreter-hosts.md#knowledge-views) (`src/interpret/view.ts`); [action descriptions](../../meta/interpreter.md#action-descriptions) (`src/interpret/actions.ts`) and the ten in [actions-wizard.txt](../../../src/interpret/fixtures/actions-wizard.txt); the [generic UI](../../meta/generic-ui.md), its [manifests](../../meta/generic-ui.md#manifests) and its stub wizard (`src/generic-ui/stub-apps.ts`). What builds on it: `plan-executor.md`, `ageben-agent.md`, `plan-planner.md`, `knowledge-store.md` (whose `store-packs` generates a pack from this engine) and `wizard-adventure.md`.  
**Areas:** `engine`  
**Design authority:** *none* (tooling: it adds no form and changes no reading; every action description is written in forms the pages already teach).

## Problem

Later plans want the wizard's world as a place to act where nothing real can break: verbs to call as tools, a state to ask about, and a record of what happened. The engine plays its walkthroughs, but it is not that place yet.

- **Conversation breaks off the script.** One reply crashes the turn, a short reply never reaches the conversation, a character takes the player's own claim as evidence for it, and a question about a past act is answered wrongly once the thing is gone.
- **What a verb needs and does is written up to three times:** in the handler, in the action description of ten of the 21 verbs, and in each quest's hand-written model. Nothing checks that they agree.
- **The tools are a test stub.** Ten verbs run as tools in `src/generic-ui/stub-apps.ts`, all of them actions, so a caller cannot ask the world anything.
- **What happened is in lists of the game's own** (`World.events`, `World.facts`, `World.mentioned`, `Entity.knows`), so the log, the matcher and the knowledge views do not see it.

## Goals

- Every turn ends as `ok`, `parse`, `beyond` or `refused`, and none throws.
- One description of each verb, in Ageben, that the handler is tested against and that tools and quest models are read from.
- The world is an application: its verbs are tools, and its state answers queries.
- What happened, and who knows it, is read from the log.

## Non-goals

- **No school content, page or progression.** Wings, dialogue, spellbook, journal and typing scaffolds are `wizard-adventure.md`'s.
- **No planner, executor or agent.** This epic gives them a world and stops there.
- **No handler generated from its description.** A handler's effects still run in game code; the description is what they are tested against.
- **No new dependency.**

## Design

### Conversation
<a id="conversation"></a>

**A reply is parsed as said after the line it answers.** `speakReply` (`src/game/engine.ts`) parses the interpreter's reply again, alone, to list its constructions and roots. A reply that is a short reply (*which bell?*) is rejected alone, and the turn throws. The interpreter spells such a reply with the line before it, and the game reads it the same way.

**The player's line is parsed in its conversation.** `attempt` parses the line with no sentence before it, so a [short reply](../../grammar/beginner/fill-ask-jobs.md#short-replies) is rejected there and the session, which could read it, never gets it. The session's reading decides whether a line parses. A character's *which one?* then uses the loop's own question and resumes the command on the answer, as [the host](../../meta/interpreter-hosts.md#the-host) says; the game keeps no second way to ask it. A statement of the player's own act (*I carry the bell*) is told, not dispatched, so the loop asks nothing there: it gets the same question and takes the same answer.

**A character's answer rests on what they know, and the player's own claim is no evidence for it.** `defaultVerdict` counts any plain match in the log beside live state, and yes wins. The game gives its own `verdict`: live state decides wherever the host can check the claim, and otherwise only what the character has access to in the log counts, leaving out what the asker said. With neither, the character can't say.

### The log
<a id="log"></a>

**An event is a log turn.** Its text is its report line, as the player sees it, and its witnesses are whoever was in the scene and could see it, supplied by the host. What a character knows is that character's knowledge view, plus the `knows` list a scene gives them at the start. `World.events`, the `told:` strings of `World.facts`, `World.mentioned` and what `learn` adds in play go away, and their readers ask the log: questions about the past, role pointers, *find*'s need to know, first mention against resume, and quest goals. A quest's own done mark stays in world state.

**A question about the past** is matched against those turns on every role it names. Today the host looks for the thing in the scene first, so the answer about an eaten cookie is always *no*, and a *who?* question never checks what was acted on.

**The window.** The session reads a window of the transcript again on each turn, and the game sets none today, so a turn's time grows with the session. The game sets one from a measurement, and nothing it reads from the log may depend on a turn that has left the window.

### Verb descriptions
<a id="descriptions"></a>

Every verb of `HANDLERS` (`src/game/verbs.ts`) has an action description, in the pilot's format. The eleven without one are sit, walk, run, write, peek, sleep, drink, pour, grow (seedling), make (construct) and unmake (eraser).

**The handler is held to its description.** A test plays each verb in small worlds built from its record: one where every need holds, where the handler must succeed and each *gives* must then hold by the host's own answer; and, for each need, one where only that need fails, where the handler must refuse. A need or a result the host cannot check is listed by name in the test, with its reason. Where the two disagree, what the handler does in play decides, unless a walkthrough or [wizard-game.md](../../meta/wizard-game.md) says otherwise.

### The world as an application
<a id="application"></a>

The engine offers itself as a generic-UI application: the descriptions are its manifest, a binding file names each tool, and an in-process adapter runs the handlers over a world. It is browser-safe and lives with the game, so the stub, `store-packs` and a later executor all call one thing. The stub MCP server becomes a thin wrapper over it.

**Queries.** A generic-UI function is a query when it has a yields line and no gives line, and one verb has one function ([manifests](../../meta/generic-ui.md#manifests)). So a verb that does something cannot also be a query, and each query has a verb of its own, such as *what does the guard hold?*. No query gives a character's hidden knowledge: what it answers is what the player sees or knows of.

**Where a thing is.** `queryFit` (`src/generic-ui/query.ts`) takes no claim without a verb and none with a place, so *where is the book?* fits no query. That is a change to the generic UI and not only to the game, so it is a story of its own.

### Quest models
<a id="quest-models"></a>

A quest's reachability model is built from the verb records, over the things the quest names: each record, with its roles filled by those things, is an action whose needs are its preconditions and whose gives are its effects. A quest states only its start, its goal, and the few actions no verb describes (calling someone, a character dozing off). A search over the quest's things stays small, so it still needs no planner.

## Stories

| Story | Part | After |
|-------|------|-------|
| `wizard-talk` | `wizard-engine.md#conversation` | none |
| `wizard-log` | `#log` | `wizard-talk` |
| `wizard-descriptions` | `#descriptions` | `wizard-log` |
| `wizard-tools` | `#application`, without the place query | `wizard-descriptions` |
| `wizard-place-query` | the place query of `#application` | `wizard-tools` |
| `wizard-quest-models` | `#quest-models` | `wizard-descriptions` |

`store-packs` (`knowledge-store.md`) waits on none of these: it may run first, over the ten verbs described today. `wizard-tools` then takes over whatever in-process binding it wrote.

## Open decisions

none
