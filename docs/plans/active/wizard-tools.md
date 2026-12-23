# wizard-tools: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight)  
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (the browser-safe module): C2, open
- D2 (every described verb a tool, `loadManifest` with no problem): C2, open
- D3 (`wizardServer` wraps the module): C2, open
- D4 (one in-process binding, if `store-packs` has landed): holds
- D5 (a query of what someone in view holds): C2, open
- D6 (a query tells only what the player sees or knows of): C2, open
- D7 (`deliver-book` by tool calls alone): C1 and C2, open
- D8 (the two meta pages): C3, open
- D9 (scoped verify passes): C3, open; each cluster runs it too

Clusters:

- C1 (D7): landable
- C2 (D1, D2, D3, D5, D6, D7): not landable (the pages still say that the stub holds the binding)
- C3 (D8, D9): landable

Forecast: one phase. The story's size is 2, which the trigger does not call far from it, so it is not resized.

## Done items that hold

- D4: `store-packs` is not done (`docs/backlog/stories/store-packs.md`, no `src/knowledge/`), so its condition is not met.

## Closed files

none

## Clusters left

1. C1, an act with no typed line, and asking by a word (D7): `src/game/engine.ts`, `src/game/verbs.ts`, `src/game/memory.ts`, `src/game/host.ts`, `src/interpret/fixtures/actions-wizard.txt`, `src/game/descriptions.test.ts`, `src/interpret/actions.test.ts`, `src/game/engine.test.ts`, `docs/meta/wizard-game.md`, `docs/backlog/agent-decisions.tsv`
2. C2, the application and its query, and the stub over it (D1, D2, D3, D5, D6, D7): `src/game/application.ts`, `src/game/application.json`, `src/game/application.test.ts`, `src/game/build.ts`, `src/generic-ui/stub-apps.ts`, `src/generic-ui/fixtures/wizard.json` (moved to `src/game/application.json`), `src/generic-ui/mcp-apps.test.ts`, `src/interpret/fixtures/actions-wizard.txt`, `src/game/descriptions.test.ts`, `src/interpret/actions.test.ts`, `src/browser-entries.test.ts`
3. C3, the pages, and the last checks (D8, D9): `docs/meta/wizard-game.md`, `docs/meta/generic-ui.md`

## Open files

none

## Facts

- The book of `deliver-book` starts hidden. Only the *find* handler shows a hidden thing, and it needs `knowsPlaceOf` (`src/game/memory.ts`): the scene's `knows`, or a character's logged answer to *where?*. The guard's answer comes only from a typed question today, so no tool call leads there.
- `HOLDING` in `src/game/host.ts` already reads the root of *hold* (`vohurol`) as having a thing in hand, and that verb has no handler, so a query may use it.
- The generic UI finds a value for *you* or *I* as a name and not a handle, so a query about the player's own hands is reached by a tool call and not by a sentence.

## Decisions settled

1. **How a tool call learns where the hidden book is.** No verb's tool can give the player that knowledge, and no query may (`wizard-engine.md#application`: no query gives a character's hidden knowledge). Class: review later, since it gives the talk tool something the story does not name. Settled (medium): the talk tool takes a word (*say "book" to the guard*), and the guard, if they know the thing, says where it is, as they do when a typed line asks. It is an act, logged as one, and typed play is unchanged. Rejected: a query of what a character knows, which the epic rules out; a scene where the player knows the place already, which is not the quest's start; a tool that takes a whole Ageben line, which is a typed line by another way.
2. **Time.** A tool call is a turn of the engine: it is logged in the game's log, fires burn down and quests are checked, as after a typed line. Class: autonomous (code shape). A query is no turn.
3. **Where the query is described.** In `actions-wizard.txt` with the verbs, since every tool's record is read from there; the description test tells a query (a yields line, no gives line) from a handler's verb. Class: autonomous.

## Decisions for the user

none
