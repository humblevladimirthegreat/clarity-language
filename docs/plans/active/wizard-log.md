# Handoff: wizard-log

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (each world event is a log turn with witnesses): C1, C2. Open.
- D2 (`World.events`, `World.mentioned`, `told:` and `told-place:` gone): C2. Open.
- D3 (a character knows their view plus `knows`; `learn` gone): C1, C2. Open.
- D4 (test: two characters who differ): C2. Open.
- D5 (a past act answered on every role, also when the thing is gone): C1, C2. Open.
- D6 (`ask-color` read from the log): C2. Open.
- D7 (the window, measured): C3. Open.
- D8 (test: a session longer than the window): C3. Open.
- D9 (exported turn log and reset still work in the sandbox page): C2. Open.
- D10 (walkthroughs, and `docs/meta/wizard-game.md` owns events, witnesses and knowledge): C2, C3. Open.
- D11 (`npm run verify -- --changed` passes): each cluster. Open.

Clusters:

- C1 (D1, D3, D5): landable. The interpreter's part: a turn carries what its words stand for, a short reply's carried *I* / *you* names who said it, and a view can be asked past the window.
- C2 (D1, D2, D3, D4, D5, D6, D9, D10): landable. The game logs its events and the characters' answers, and every reader asks the log or a view.
- C3 (D7, D8, D10): landable. The window constant from a measurement, and the long-session test.

Forecast: 2 phases or fewer, the story's size; not resized.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3, D5): `src/interpret/log.ts`, `src/interpret/view.ts`, `src/interpret/types.ts`, `src/interpret/log.test.ts`, `src/interpret/view.test.ts`, `docs/meta/interpreter-hosts.md`.
2. C2 (D1, D2, D3, D4, D5, D6, D9, D10, D11): `src/game/types.ts`, `src/game/world.ts`, `src/game/scene.ts`, `src/game/context.ts`, `src/game/generate.ts`, `src/game/verbs.ts`, `src/game/host.ts`, `src/game/engine.ts`, `src/game/quests.ts`, `src/game/engine.test.ts`, `src/game/off-script.test.ts`, a new `src/game/knowledge.test.ts`, `src/generic-ui/stub-apps.ts` and `docs/grammar/.vitepress/components/WizardSandbox.vue` (readers of the world and the generator), `docs/meta/wizard-game.md`.
3. C3 (D7, D8, D10, D11): `src/game/host.ts` (the window), `src/game/knowledge.test.ts`, `docs/meta/wizard-game.md`.

## Open files

None.

## Facts

- Turn time before the change, with no window, over an eight-line cycle after `opening()` (mean ms per turn): turns 1-8 41, 9-16 17, 17-24 23, 25-32 31, 33-40 30, 41-48 40, 49-56 38, 57-64 46, 65-72 50, 73-80 56. It grows with the session.
- A log entry outside the window keeps its `Turn` fields (text, speaker, witnesses) and loses its readings; `ask` and `askView` read only the window's readings.
- A narrator's turn between the player's lines becomes the sentence a short reply answers: `deboral.` after *You see the door* reads with a `listener` subject, who is the player.
- `run` assigns `session.log` after `told`, so a turn the host appends during `told` would be lost.

## Decisions settled

- **What an event's words stand for** (autonomous, code shape): the host gives it with the turn, beside its witnesses, since *the bell* does not say which bell once there are several or it is gone.
- **When events are logged** (autonomous, code shape): the engine appends them once the turn is over, and holds them while a question waits, so that a reply to *which one?* still comes right after the command. Until then the game reads them together with the log.
- **Reading past the window** (autonomous, code shape): a question about a past act is matched against each turn in the character's view, read alone, whether or not it is still in the window. So no answer changes when a turn leaves it.
- **When a character says no** (autonomous, following the epic's `wizard-engine.md#conversation`): only when they see the doer now (or are the doer) and saw everything the log says the doer did. Otherwise they can't say.
- **What else is logged** (autonomous): the characters' answers, since `ask-color` and *find* read them. Greetings, *Sure* and thanks make no claim, so they are not logged.
