# Handoff: wizard-log

**Status:** IN PROGRESS, 2026-12-23, phase 2 done: C2, C3 and C4 are in, and every Done item holds.
**Landable cut:** C4: D1, D2, D3, D4, D5, D6, D7, D8, D9, D10 and D11 hold through it.

## Work map

- D1 (each world event is a log turn with witnesses): C2. The turn's shape is built (C1).
- D2 (`World.events`, `World.mentioned`, `told:` and `told-place:` gone): C2 (events, both `told` strings), C3 (`mentioned`).
- D3 (a character knows their view plus `knows`; `learn` gone): C2. `recall` is built (C1).
- D4 (test: two characters who differ): C2.
- D5 (a past act answered on every role, also when the thing is gone): C2.
- D6 (`ask-color` read from the log): C2.
- D7 (the window, measured): C4.
- D8 (test: a session longer than the window): C4.
- D9 (exported turn log and reset still work in the sandbox page): C2, checked again in C3.
- D10 (walkthroughs, and `docs/meta/wizard-game.md` owns events, witnesses and knowledge): C2, C3, C4.
- D11 (`npm run verify -- --changed` passes): each cluster.

Clusters:

- C1 (D1, D3, D5): landable. Done: the interpreter's part.
- C2 (D1, D2, D3, D4, D5, D6, D9, D10, D11): landable. Events and answers are logged, and every reader but first mention asks the log or a view.
- C3 (D2, D9, D10, D11): landable. First mention against resume reads the log, and `World.mentioned` goes.
- C4 (D7, D8, D10, D11): landable. The window constant from a measurement, and the long-session test.

Forecast: 2 phases, the story's size; not resized. C2 to C4 are one phase's work.

## Done items that hold

None yet.

## Closed files

- `src/interpret/log.ts`
- `src/interpret/view.ts`
- `src/interpret/types.ts`
- `src/interpret/log.test.ts`
- `src/interpret/view.test.ts`
- `docs/meta/interpreter-hosts.md`

## Clusters left

1. C2 (D1, D2, D3, D4, D5, D6, D9, D10, D11): `src/game/types.ts`, `src/game/world.ts`, `src/game/scene.ts`, `src/game/verbs.ts`, `src/game/host.ts`, `src/game/engine.ts`, `src/game/quests.ts`, `src/game/context.ts` (the turn's event queue), `src/game/engine.test.ts`, `src/game/off-script.test.ts`, a new `src/game/knowledge.test.ts`, `docs/meta/wizard-game.md`. About 100k by `outline --cluster`: read `host.ts` from line 300 and `verbs.ts` to line 137 and lines 370 to 390, not whole.
2. C3 (D2, D9, D10, D11): `src/game/context.ts`, `src/game/generate.ts`, and the callers of `remember`, `nameOf` and `gen.mention`; `src/generic-ui/stub-apps.ts` and `docs/grammar/.vitepress/components/WizardSandbox.vue` call the generator too.
3. C4 (D7, D8, D10, D11): the `window` on the host object of `src/game/host.ts`, `src/game/knowledge.test.ts`, `docs/meta/wizard-game.md`.

## Open files

None.

## Facts

Built in C1 (interpreter):

- `Turn.referents?: TurnReferents` (`log.ts`), `{ roles: Partial<Record<ClaimRole | "place", string>>; named: string[] }`. The key of a role is `ROLE.subject`, `ROLE.object` or `ROLE.extraNoun`, not a letter. It stays on the entry outside the window, as `witnesses` does.
- `recall(question, view, log, tables, host?, options?)` (`view.ts`) returns `Match[]` in log order over the whole view, each turn read alone, in the window or not. `match.entry` has the turn's `referents`. A turn that needs the one before it (`yaol.`) is skipped.
- `Reading.saidBy?: Map<Term, string>` (`types.ts`): on a short reply, the log speaker who said each person term. After the narrator's *You see the door*, `deboral.` has a `listener` subject whose `saidBy` is the narrator.
- `referentOf(host)` calls `host.refer(term, { side: "target", entry, reading })`, so the game's `refer` can return `entry.referents` for a logged term before it looks in the scene.

Seen in the code:

- `run` sets `session.log` after `told`, so a turn appended inside `told` is lost. `askVerdict` passes `holds` the question's reading as its third argument.
- With a narrator and the player in the log, a turn with no call is addressed to the other speaker; with a third speaker, to no one. So list who hears a character's answer as `heard` witnesses, the player included.
- `yaol` logged after a question has a `polar` link whose `to` is the question's reading id. It holds only in the window, which is enough for a goal checked at the end of the same turn.
- `opening()` sets `World.events` to `[]` and keeps `mentioned`. No test calls it before a line that must be refused as a first turn.
- `off-script.test.ts` compares `engine.world` before and after a failed turn, and reads `engine.world.events` once (*a place that names several asks too*). `engine.test.ts` calls `quest.goal(engine.world)`.
- `WizardSandbox.vue` reads `world.turn`, `world.addressee` and `world.facts.includes("quest:…")`, and calls `reset`, `opening` and `turn`. The exported log is built from `TurnResult`, not from the session.
- Turn time before the change, with no window, over the eight-line cycle below after `opening()` (mean ms per turn): turns 1-8 41, 9-16 17, 17-24 23, 25-32 31, 33-40 30, 41-48 40, 49-56 38, 57-64 46, 65-72 50, 73-80 56. The cycle: `y-{guard}`; `y-question | z-←book | [at | bl-wh]`; `z-speaker | d-←magnify | v-carry`; `y-command | v-open | d-box`; `z-speaker | d-←dog | v-see`; `y-question | z-←book | g-red`; `z-speaker | v-sit`; `y-question | z-{guard} | v-sleep`. Lines that are refused later in the cycle are part of it.

Turn time after the change, `WINDOW` 16, the same cycle (mean ms per turn): turns 1-8 37, 9-16 19, 17-24 17, 25-32 16, 33-40 15, 41-48 15, 49-56 14, 57-64 15, 65-72 14, 73-80 15; over 240 turns it stays at 15 to 18. The new log with no window: 63 at turns 49-56, 116 at 97-104, 264 at 233-240. Other windows, late in the session: 4 gives 5, 8 gives 10, 12 gives 11, 24 gives 22 to 25.

Planned for C2, not yet tried in code:

- `report` and `lookAround` (and `construct`) queue a `Turn` on the context: speaker `narrator`, text the spoken report line, `witnesses`, `referents`. A report whose line does not spell would lose its event, so a test plays every handler and checks that each event has a line.
- The engine appends the queue after `run` returns, and not while `session.pending` is set. Host reads take the log's entries and the queue together. An append the log rejects is a bug, so it throws.
- A witness of an event is each talking character who is awake and sees the doer, or the thing when no one did it, plus the doer. A move also counts those in the room left.
- `truth` for an act: yes on a `recall` match in the answerer's view from anyone but the player; no by the rule under *Decisions settled*; else unknown. *Who* and *what* answers take the entity from `match.entry.referents`. `verdict` with nothing held uses `recall` too, not the window's `matches`.
- `isOwnAct` and `resolveTerm` read `saidBy`: a `listener` the narrator or a character said is the player, and a `speaker` a character said is that character.
- *find* needs the scene's `knows`, or a turn in the actor's view, not said by the actor, whose `referents` give the thing's place.
- `tick` can tell a fire lit this turn from the set of things burning when the turn began, with no event.
- `ask-color`: an answer by a character whose `polar` link goes to a question about the book's colour, so a *yes* to the player's own claim does not count.

## Decisions settled

- **What an event's words stand for** (autonomous, code shape): the host gives it with the turn, beside its witnesses, since *the bell* does not say which bell once there are several or it is gone.
- **When events are logged** (autonomous, code shape): the engine appends them once the turn is over, and holds them while a question waits, so that a reply to *which one?* still comes right after the command.
- **Reading past the window** (autonomous, code shape): a question about a past act is matched against each turn in the character's view, read alone. So no answer changes when a turn leaves the window.
- **When a character says no** (autonomous, following `wizard-engine.md#conversation`): only when they see the doer now (or are the doer) and saw everything the log says the doer did. Otherwise they can't say.
- **What else is logged** (autonomous): the characters' answers, since `ask-color` and *find* read them. Greetings, *Sure* and thanks make no claim, so they are not logged.
