# wizard-descriptions: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1: every verb of `HANDLERS` described, `readActions` reads each with no gap. C1, open.
- D2: a test fails on a handler with no description, or a description with no handler. C2, open.
- D3: each handler held to its record: succeeds and its gives hold when every need holds, refuses when any one need fails. C2, open.
- D4: each need or result the host cannot check is named in the test with its reason. C2, open.
- D5: each disagreement settled by the rule of `wizard-engine.md#descriptions`, its commit naming it. C2, open.
- D6: every reader of the ten descriptions passes, widened and not loosened. C1 (`actions.test.ts`, `view*.test.ts`) and C3 (`mcp-apps.test.ts`), open.
- D7: `wizard-game.md` says a new handler needs its description, and what the test checks. C4, open.
- D8: `npm run verify -- --changed` passes. Every cluster, open.

- C1 (D1, D6): not landable (`loadManifest` refuses a description with no binding, so the stub needs C3).
- C2 (D2, D3, D4, D5): not landable (needs C1's descriptions, and C3 as C1 does).
- C3 (D6): landable.
- C4 (D7, D8): landable.

Forecast: about 10k, 37k, 17k and 7k by `outline --cluster`, one or two phases; the story's size 2 stands.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1 (D1, D6): `src/interpret/fixtures/actions-wizard.txt`, `src/interpret/actions.test.ts`.
2. C2 (D2, D3, D4, D5): `src/game/descriptions.test.ts` (new), `src/game/verbs.ts`, `src/game/host.ts`, and the descriptions again where the two disagree.
3. C3 (D6): `src/generic-ui/fixtures/wizard.json`, `src/generic-ui/stub-apps.ts`, `src/generic-ui/mcp-apps.test.ts`, `docs/meta/generic-ui.md`.
4. C4 (D7, D8): `docs/meta/wizard-game.md`, `docs/meta/interpreter.md` (Action descriptions).

## Open files

none

## Facts

- The missing verbs, by the concrete sense that keys `HANDLERS`: chair, walk, run, write, peek, sleep, drink, pour, seedling, construct, eraser.
- A function with a yields line and no gives line is a query to the generic UI, so a verb that does something needs a gives line when it has a yields line.
- Disagreements seen while mapping, each to settle in C2: `find` needs the magnifier only for a hidden thing; `go` refuses the room the doer is in; `carry` refuses a held thing and a thing with no body; `eat` refuses what a quest needs; `give` refuses the doer as receiver; `speech` lets a sleeper answer.
- The host answers *no* to a state or size adjective it does not know (*is the door open?*).

## Decisions settled

- The descriptions stay in `src/interpret/fixtures/actions-wizard.txt` (autonomous, code shape): five readers and two open stories name the path, and `wizard-tools` decides where its browser-safe module reads them from.
- The test enumerates small worlds and asks the host which needs hold, instead of a hand-built world per need (autonomous, code shape): it also finds a refusal no need states.
