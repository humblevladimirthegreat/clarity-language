# Handoff: wizard-talk

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (*which one?* does not throw): C2, open.
- D2 (a short reply reaches the session): C2, open.
- D3 (the answer resumes the command, one way to ask): C1 for the loop, C2 for the game, open.
- D4 (a statement of the player's own act asks and takes the answer): C1 for the loop, C2 for the game, open.
- D5 (the game's own `verdict`): C2, open.
- D6 (fifteen lines each of `parse`, `beyond` and `refused`): C2, open.
- D7 (every walkthrough reaches its goal): C2, holds today, checked by `src/game/engine.test.ts`.
- D8 (`docs/meta/wizard-game.md`): C2, open.
- D9 (`verify --changed`): each cluster's check.

Clusters:

- C1 (D3, D4): landable. The loop: a told statement may ask, and a reply's adjective narrows its noun.
- C2 (D1, D2, D3, D4, D5, D6, D7, D8, D9): landable. The game on that loop, its tests and its note.

Forecast: C1 about 60k and C2 about 70k by `outline --cluster`, so one to two phases; the story's size of 2 stands.

## Done items that hold

D7, by `src/game/engine.test.ts` before any edit.

## Closed files

none

## Clusters left

- C1 (D3, D4): `src/interpret/host.ts` (`told`, `Question`), `src/interpret/run.ts`, `src/interpret/evaluate.ts` (`whichOne`), `src/interpret/reply.ts`, `src/interpret/log.ts`, `src/interpret/run-ask.test.ts`, `docs/meta/interpreter-hosts.md`.
- C2 (D1, D2, D3, D4, D5, D6, D8, D9): `src/game/engine.ts`, `src/game/host.ts`, `src/game/generate.ts` (`whichDrafts` goes), `src/game/voice.ts`, `src/game/engine.test.ts`, a new test file for D6, `docs/meta/wizard-game.md`.

## Open files

none

## Facts

- `z-speaker | d-bell | v-construct` makes a second bell, so *the bell* refers to several. Giving it an adjective (`[d-bell | g-red]`) makes the two tell apart.
- A short reply right after a call alone (`yagayun. deboral gerulol.`) is rejected by the session too: a call is no sentence to answer (`fill-ask-jobs.md#short-replies`). After a sentence with a clause it reads.
- In a short reply, the `/ɡ/` word after the noun (`deboral gerulol.`) is in the reading's `claim.predicate`, not in the noun's `details`; in a full sentence it is in the `details`.
- `y-{guard}`, `zodozel vowurol.`, `yel zodozer vowurol.` answers *Yes* today only because the log holds the player's own claim.

## Decisions settled

- **`told` may ask** (autonomous, code shape): `Host.told` may return a `Question` as a handler does, and gets the answers so far when it is called again. The game keeps no `pending` of its own.
- **A waiting statement is not logged until it is settled** (autonomous): a turn is logged whole or not at all, so the statement and the reply enter the log together once `told` takes them, and neither does when it refuses or the question is dropped.
- **The reply's adjective narrows the noun in the loop, not in the reader** (autonomous): the epic changes no reading.
- **The narrator asks about the player's own act** (autonomous): a character asks only about a command given to them.
- **A verb the game has no handler for can't be checked** (autonomous): the world records no such act, so the answer is *I can't say* and not *No*.
