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
- **What an answer rests on.** Live state decides whatever the game can check. For the rest, a character uses only what they have in the log from someone other than the player, since the player's own claim is no evidence for it; with neither, they can't say. The world records only acts it has a handler for, so any other verb can't be checked.
- **A failed turn changes nothing.** A turn that does not parse, is beyond the game or is refused whole leaves the world as it was, but for the turn count and what time alone does (a fire burns down, someone comes back).

## Writing game content

- **Name a row by its concrete sense** (`door`, `magnify`), never by its spelling. Code never spells a root ([closed roots](../../src/closed-roots.ts)).
- **Write Ageben as morph gloss.** Gloss-inverse spells it, so a respelling reaches the game with no retie pass. A name is a `{concrete}` slot: `y-{guard}` calls the guard by title, `b-{hibiscus}` is the teacher by name.
- **A verb handler belongs to a root.** Add it to `HANDLERS` ([`verbs.ts`](../../src/game/verbs.ts)) under the root's concrete sense. A verb with no handler gets the *beyond your power yet* message.
- **A tail default that is odd in play** gets a row in `OVERRIDES` ([`objects.ts`](../../src/game/objects.ts)). The lexicon is never edited for the game.
- **A quest** ([`quests.ts`](../../src/game/quests.ts)) names the constructions it is about in `needs`, and its area is the furthest one's section. It also needs a goal over world state, an abstract model for the reachability check, and at least one walkthrough. A thing the quest cannot lose gets the quest's id in `critical` ([`scene.ts`](../../src/game/scene.ts)).

## Checks

- **`npm run build`** runs [`scripts/lint-game.ts`](../../scripts/lint-game.ts): every authored gloss spells, parses one way, and uses lexicon roots; no walkthrough line uses grammar past its quest's area; every quest's goal is reachable from every reachable state; every concrete sense the game names is a published row.
- **`npm test`** plays every walkthrough to its goal, and fifteen lines off them for each of the three failures (did not parse, beyond the game, refused), which must stay distinct and leave the world unchanged.

When a doc edit restages a section, quests and narration re-gate with it. If the lint then reports a walkthrough past its quest's area, either the quest's `needs` or its script changes; a person decides which.
