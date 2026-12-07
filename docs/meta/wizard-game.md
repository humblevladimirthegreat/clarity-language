# Wizard sandbox (editors)

Editors only. How the wizard game's engine reads the docs, and how to add game content without breaking the build. The design and its later milestones are in the epic `wizard-adventure.md`; this note covers what exists.

The sandbox page is [`wizard.md`](../grammar/wizard.md), outside the sidebar and site search. Nothing links to it until the game ships.

## What the engine reads from the docs

Built in Node by [`src/game/build.ts`](../../src/game/build.ts), for the page's data loader, the content lint, and the tests:

- **Gate data**: every banded section of the learning order ([cross-doc path](learning-levels.md#cross-doc-path)), each construction's home section from the registry ([`registry.ts`](../../src/grammar/registry.ts), derived from the grammar rows), and each core root's checkpoint ([core vocabulary](procedures/lexicon.md#core-vocabulary-column)). A line the game shows is within reach when all its constructions and roots are at or before the player's position.
- **Error table**: one row per **Fix it** drill whose slip reduces to a role-letter swap, an ending swap, one word for another, or a turn word moved to the front, keyed by the parser's error for the wrong form. The seed rows (orthography, typed glosses, endings, `/b/` and `/d/`) are in [`recast.ts`](../../src/game/recast.ts).
- **Fixed lines**: the glosses in `FIXED` ([`generate.ts`](../../src/game/generate.ts)), spelled with the bare gloss index (every root × role × ending, and the closed forms). A gloss that needs a form the index cannot generate, such as a mid-word `x` compound or a number, does not spell, and the content lint reports it.

The engine is a host of the interpreter's loop: [`src/game/host.ts`](../../src/game/host.ts) supplies its members, and every turn goes through `run`, which is awaited: `Engine.turn(input)` returns a promise, and the sandbox queues each turn behind the one before ([the host](interpreter.md#the-host), [the loop](interpreter.md#the-loop)). The game host's own `verdict` answers at once.

A composed command (a command under *if*, or clause members joined by `xan` or `xen`) runs one handler call per step, and each step's handler writes its own lines as it runs, so the steps show in run order with the lines a plain command would give. The interpreter's replies follow, said by the character called: a refused step's *I didn't …* and a condition's *I can't say*. When the character's voice cannot spell a reply yet, the engine shows the line the interpreter spelled and checked. A command whose condition does not hold runs no step and says nothing, so the engine narrates that the character does nothing. The host's `accepts` lets a command's clause join through and leaves the join to the loop, which names a join it cannot run; a statement's clause join stays beyond the game. Tests: [`compose.test.ts`](../../src/game/compose.test.ts).

A standing order (a command under `hual`, under listed occasions, or with a time hinge) runs nothing when given, and the engine narrates that the character takes it; a command said again under *no longer* withdraws the order, and the engine narrates that the character drops it. After each turn the interpreter checks the orders in force and runs the body of each that fires as its own evaluation (the turn's `firings`), so a lasting enchantment acts when the world changes on a later turn. The engine shows each firing after the turn's own lines and replies: a narration naming the order, the lines its steps' handlers wrote, then its replies through the same reply line as the turn's, so a refused firing step shows the handler's refusal and the *I didn't …* reply. The engine tells a firing's lines from the turn's by counting handler calls, since the evaluator makes one step per call. Which orders are in force, when each fires, and how one is withdrawn are the interpreter's ([`standing-orders.ts`](../../src/interpret/standing-orders.ts)); the game adds no rule of its own.

## Writing game content

- **Name a row by its concrete sense** (`door`, `magnify`), never by its spelling. Code never spells a root ([closed roots](../../src/closed-roots.ts)).
- **Write Ageben as morph gloss.** Gloss-inverse spells it, so a respelling reaches the game with no retie pass. A name is a `{concrete}` slot: `y-{guard}` calls the guard by title, `b-{hibiscus}` is the teacher by name.
- **A verb handler belongs to a root.** Add it to `HANDLERS` ([`verbs.ts`](../../src/game/verbs.ts)) under the root's concrete sense. A verb with no handler gets the *beyond your power yet* message.
- **A tail default that is odd in play** gets a row in `OVERRIDES` ([`objects.ts`](../../src/game/objects.ts)). The lexicon is never edited for the game.
- **A quest** ([`quests.ts`](../../src/game/quests.ts)) names the constructions it is about in `needs`, and its area is the furthest one's section. It also needs a goal over world state, an abstract model for the reachability check, and at least one walkthrough. A thing the quest cannot lose gets the quest's id in `critical` ([`scene.ts`](../../src/game/scene.ts)).

## Checks

- **`npm run build`** runs [`scripts/lint-game.ts`](../../scripts/lint-game.ts): every authored gloss spells, parses one way, and uses lexicon roots; no walkthrough line uses grammar past its quest's area; every quest's goal is reachable from every reachable state; every concrete sense the game names is a published row.
- **`npm test`** plays every walkthrough to its goal and checks that the three failures (did not parse, beyond the game, refused) stay distinct.

When a doc edit restages a section, quests and narration re-gate with it. If the lint then reports a walkthrough past its quest's area, either the quest's `needs` or its script changes; a person decides which.
