# Wizard sandbox (editors)

Editors only. How the wizard game's engine reads the docs, and how to add game content without breaking the build. Work planned on the engine is in the epic `wizard-engine.md`, and the school for learners in the idea `wizard-adventure.md`; this note covers what exists.

The sandbox page is [`wizard.md`](../grammar/wizard.md), outside the sidebar and site search. Nothing links to it until the game ships.

## What the engine reads from the docs

Built in Node by [`src/game/build.ts`](../../src/game/build.ts), for the page's data loader, the content lint, and the tests, from three inputs:

- **Gate data**: every banded section of the learning order ([cross-doc path](learning-levels.md#cross-doc-path)), each construction's home section from the registry ([`registry.ts`](../../src/grammar/registry.ts)), and each core root's checkpoint ([core vocabulary](procedures/lexicon.md#core-vocabulary-column)). A line the game shows is within reach when all its constructions and roots are at or before the player's position.
- **Error table**: one row per **Fix it** drill whose slip reduces to a role-letter swap, an ending swap, one word for another, or a turn word moved to the front, keyed by the parser's error for the wrong form ([`recast.ts`](../../src/game/recast.ts)).
- **Fixed lines**: the glosses in `FIXED` ([`generate.ts`](../../src/game/generate.ts)), spelled with the bare gloss index; a gloss the index cannot spell is a content lint error.

The engine is a host of the interpreter's loop ([`src/game/host.ts`](../../src/game/host.ts), [the host](interpreter-hosts.md#the-host)): every turn goes through `run`, so a turn is async and the sandbox awaits each turn behind the one before. Composed commands and standing orders run by the interpreter's rules ([`standing-orders.ts`](../../src/interpret/standing-orders.ts)); the game adds no rule of its own and only narrates each step and firing. Tests: [`compose.test.ts`](../../src/game/compose.test.ts), [`engine.test.ts`](../../src/game/engine.test.ts), [`off-script.test.ts`](../../src/game/off-script.test.ts).

## A line in its conversation
<a id="conversation"></a>

- **The session decides what reads.** A line that does not parse alone is read after what was said so far, so a [short reply](../grammar/beginner/fill-ask-jobs.md#short-replies) (`deboral gerulol.`) reaches the loop. A call alone is no sentence to answer, so a short reply right after one is still refused.
- **Which one?** When a command or an act of the player's own names several things, the game asks the loop's question and holds nothing itself: the answer resumes the act through the session's `pending` ([asking the person](interpreter-hosts.md#the-host)). The character commanded asks about a command, and the narrator about the player's own act.
- **What an answer rests on.** Live state decides whatever the game can check. For the rest, a character uses only [what they have in the log](#log) from someone other than the player, since the player's own claim is no evidence for it; with neither, they can't say. Only an act with a handler is ever reported, so any other verb can't be checked.
- **A failed turn changes nothing.** A turn that does not parse, is beyond the game or is refused whole leaves the world as it was, but for the turn count and what time alone does (a fire burns down, someone comes back).

## What happened, and who knows it
<a id="log"></a>

The interpreter's log is the one record of what happened: the world holds only how things are now ([`memory.ts`](../../src/game/memory.ts)).

- **An event is a turn.** Its speaker is the narrator, its text is the report line the player sees, and it parses and reads as any other turn. A character's answer is a turn of theirs. The engine logs them once the player's turn is over, in the order shown, and holds them while a question to the player waits, so that a short reply still comes right after its command. A line that only describes (*a cookie is in the box*) is no event and is not logged.
- **Witnesses.** The doer has an event, and so has each talking character who is awake and sees the doer, or the thing when no one did it. A move is seen from the room left and from the room entered. An answer is heard by the player and by whoever sees the one who speaks.
- **What the words stand for.** *The bell* does not say which bell, so the host gives the entity of each role with the turn, and every entity the turn names. First mention against resume, and what a role pointer reaches, are read from these.
- **What a character knows** is their view of the log ([knowledge views](interpreter-hosts.md#knowledge-views)) and the `knows` list the scene gives them. *Find* works once someone else has told the actor where the thing is.
- **Asking by a word.** A tool call has no question to type, so the talk act may carry a word (`topic`): *say "book" to the guard*. Whoever knows of such a thing says where it is, as they answer *where?*, and the answer is logged the same way. Otherwise they *cannot say*, whether or not there is one. A typed line never gives a word: it asks with a question.
- **A past act** is matched against the turns the character has, on every role the question names, gone things included. With no match, they say *no* only when they see the doer now and saw everything the doer did; otherwise they can't say.
- **The window.** The game reads only the last turns again with each new one: `WINDOW` in [`host.ts`](../../src/game/host.ts) says how many, and what it was chosen by. An answer must not change when a turn leaves the window, so read a past turn through `recall` or its entry's `witnesses` and `referents`, never its `readings`.

## Writing game content

- **Name a row by its concrete sense** (`door`, `magnify`), never by its spelling. Code never spells a root ([closed roots](../../src/closed-roots.ts)).
- **Write Ageben as morph gloss.** Gloss-inverse spells it, so a respelling reaches the game with no retie pass. A name is a `{concrete}` slot: `y-{guard}` calls the guard by title, `b-{hibiscus}` is the teacher by name.
- **A verb handler belongs to a root.** Add it to `HANDLERS` ([`verbs.ts`](../../src/game/verbs.ts)) under the root's concrete sense. A verb with no handler gets the *beyond your power yet* message. A handler tells what was done with `report`, never `narrate`: an act that is only narrated is forgotten. A new handler needs its [description](#descriptions) in the same change.
- **A tail default that is odd in play** gets a row in `OVERRIDES` ([`objects.ts`](../../src/game/objects.ts)). The lexicon is never edited for the game.
- **A quest** ([`quests.ts`](../../src/game/quests.ts)) names the constructions it is about in `needs`, and its area is the furthest one's section. It also needs a goal over world state or the log, checked after each turn, a [model](#quest-models) for the reachability check, and at least one walkthrough. A thing the quest cannot lose gets the quest's id in `critical` ([`scene.ts`](../../src/game/scene.ts)).

## Verb descriptions
<a id="descriptions"></a>

Every handler has an [action description](interpreter.md#action-descriptions) in [`actions-wizard.txt`](../../src/interpret/fixtures/actions-wizard.txt): what the verb needs and gives, in Ageben, for tools and [quest models](#quest-models) to read. [`descriptions.test.ts`](../../src/game/descriptions.test.ts) fails on a handler with no description and on a description with no handler, and holds each handler to its own. A [query](#application) is described there too, and has no handler. The rules at the end of the file say what every act ends: who has a thing, where it is and who sees it ([rule lines](interpreter.md#action-descriptions)). The test fails when an act changes anything the host can answer that no line says, by [a trial copy of the world](plan-planner.md#world); the copy is made for some of the cases, and for all of them in [the full check](full-check.md#checks).

- **What it plays.** Each verb in small worlds: every sort of doer, thing and receiver, in the states a need may ask about, here and in the other room. A need about something new (a state, a thing in hand) needs a world that has it, in `THINGS`, `RECEIVERS` or `SETTINGS`.
- **What it checks.** The game's host says which needs hold ([`live.ts`](../../src/game/live.ts)). Where all do, the handler succeeds and each result then holds. Where one alone fails, the game refuses and the world is unchanged. So the refusal of what is out of sight must be a need as well.
- **What it can't check** is named in the test with its reason: what the host can't say (`UNSAID`), a need that never fails alone (`NEVER_ALONE`), a call the game can't play (`UNPLAYED`). First try to teach the host the answer, since a player can ask the same question.
- **When the two disagree,** what the handler does in play decides, and the description changes, unless a walkthrough or this note says otherwise.
- **An effect left out.** What the grammar can't say yet is a comment above the verb's lines.

## Quest models
<a id="quest-models"></a>

The reachability check searches a small model of each quest, which `buildModel` ([`quest-model.ts`](../../src/game/quest-model.ts)) builds from the [verb descriptions](#descriptions). So a changed description changes every model, and a quest that can no longer be done fails the check.

- **A quest's `model` states** the scene it starts in (`start`), the things it is about (`about`), its goal, and any action no verb describes (`own`), such as asking whether the book is red. An action of its own sets only facts of its own, never one about a thing.
- **Facts have names:** `book` is where the book is (a room, a thing, whoever holds it, or `gone`), `door.open` and `player.knows.book` are `yes` or absent, and `called` is who the player called.
- **Read from the records:** each way the quest's things and the rooms fill a verb's roles is an action. Its needs say where it can be done, and what it gives is what it changes. A need is judged by the code that answers a player's question ([`live.ts`](../../src/game/live.ts)). A need or a result that code can't judge throws: teach it there.
- **Added for every quest,** since no description says them: who may act and what they can name, as in a turn of the game; that a call wakes a sleeper; and that a fire burns a thing to ashes unless it is `critical`.
- **Left out:** a verb that makes something, since the new thing is none of the quest's, and whatever a description leaves out.
- **Name in `about` everything the quest can't do without,** the door on the way included. A thing that is not named can't be used, burned or lost in the model, so the check says nothing of it.

## The world as an application
<a id="application"></a>

`worldApplication` ([`application.ts`](../../src/game/application.ts)) offers a game to the [generic UI](generic-ui.md), or to any other caller of tools. Its manifest is the [verb descriptions](#descriptions), its binding file is [`application.json`](../../src/game/application.json), and its adapter runs in process, under the protocol `game`. It is browser-safe: `buildApplicationData` ([`build.ts`](../../src/game/build.ts)) reads the two texts in Node.

- **Every described verb is a tool.** The adapter finds what to run by the verb's root, so a new verb needs its description and a binding, and no code here. The manifest does not load without both.
- **A call is a turn** (`Engine.act`). The caller acts as the player, whose handle the application gives as `self`, so *what do you hold?* asks what the player holds ([values and handles](generic-ui.md#handles)). What happens is logged, time passes and quests are checked as after a typed line, so calls and typed lines may take turns in one game. An act reaches only what is here, and a refusal is in the game's own words.
- **What a call may name** is what the player sees or was told of, themself, and the rooms here and through each door. Each has a handle. A kind to make and a word to say ([asking by a word](#log)) are strings, a concrete sense such as `book`.
- **A query is no turn.** It has a yields line and no gives line in its description, a verb of its own that no handler has, and a row in `QUERIES`. There are two: *hold* (*what does the guard hold?*) and *point* (*where is the book?*), whose question [has no verb](generic-ui.md#manifests).
- **A query tells only what the player sees or knows of.** Someone out of sight is refused, a hidden thing in a hand is left out, and a hidden thing asked about gets the answer of a thing that is not there. *Where?* gives what the thing is at, in or held by when the player sees it, and otherwise the place they were told; a place hidden from them is left out too. The game means the same by *at* wherever it says or judges a place: the one nearest thing, so what is in a box is at the box, and not at the hall. A character's own knowledge is no query's to give: ask them, which is an act.

## The world as a pack
<a id="pack"></a>

The [knowledge store](knowledge-store.md) keeps the game as its `wizard` pack, `data/packs/wizard/`. `wizardPack` ([`pack.ts`](../../src/game/pack.ts)) builds the files, and `npm run wizard-pack -- --write` writes them. Never edit them by hand.

- **Rerun the command** after a change to a verb description, the binding file, the sandbox's scene, or a table in [`live.ts`](../../src/game/live.ts) or [`objects.ts`](../../src/game/objects.ts). [`pack.test.ts`](../../src/game/pack.test.ts) fails on a stale pack.
- **Its tools** are the [verb descriptions](#descriptions) and the [application](#application)'s binding file, so they call the same in-process adapter.
- **Its facts** are how the sandbox stands before the first turn: what each thing is, its size, where it is, its state, and what can be done to it. A fact is written only where the game's own tables say so. A state no adjective says, or two things with one noun, stops the command.
- **The pack is closed:** what it does not say of the sandbox is false.
- **The player is *I*,** a wizard, whatever their name is.

## Checks

- **`npm run build`** runs [`scripts/lint-game.ts`](../../scripts/lint-game.ts): every authored gloss spells, parses one way, and uses lexicon roots; no walkthrough line uses grammar past its quest's area; every quest's goal is reachable, in its [model](#quest-models), from the start and from every reachable state; every concrete sense the game names is a published row.
- **`npm test`** holds each walkthrough to a path in its quest's model ([`quest-model.test.ts`](../../src/game/quest-model.test.ts)). It plays every walkthrough to its goal, and fifteen lines off them for each of the three failures (did not parse, beyond the game, refused), which must stay distinct and leave the world unchanged. [`knowledge.test.ts`](../../src/game/knowledge.test.ts) runs every handler to check that its report line spells, and plays a session longer than the window.

When a doc edit restages a section, quests and narration re-gate with it. If the lint then reports a walkthrough past its quest's area, either the quest's `needs` or its script changes; a person decides which.
