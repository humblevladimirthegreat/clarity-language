# Quest models built from the verb records

**Status:** IN PROGRESS (2026-12-23), phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a quest's `model` states only its start, goal, things and undescribed actions; the rest from `readActions`): C1, open.
- D2 (the check runs on the built model in the content lint and `npm test`; every goal reachable): C1, open.
- D3 (a burnable needed thing with `critical` off is a dead end, and with it on is not): C1, open.
- D4 (a need added to a record makes a quest unreachable): C1, open.
- D5 (each walkthrough is a path in its built model): C1, open.
- D6 (`docs/meta/wizard-game.md`): C2, open.
- D7 (`npm run verify -- --changed`): C1 and C2, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D7): landable.
- C2 (D6, D7): landable.

## Done items that hold

none

## Closed files

none

## Clusters left

- C1 (D1, D2, D3, D4, D5, D7), the built model and its tests: `src/game/quest-model.ts` (new, the builder), `src/game/quest-model.test.ts` (new), `src/game/reachability.ts`, `src/game/reachability.test.ts`, `src/game/quests.ts`, `src/game/live.ts`, `src/game/host.ts` (only its state-verb tables, moved to `live.ts`), `src/game/lint.ts`.
- C2 (D6, D7), the note: `docs/meta/wizard-game.md`.

## Open files

none

## Facts

- Forecast: one phase, as the story's `size` says; C1 and C2 come to about 28k by `outline --cluster`.

## Decisions settled

- **What a model state is** (autonomous, code shape): flat facts by name (`book` is where the book is, `door.open`, `player.knows.book`, `called`), as the hand-written models had, so the search stays a walk over strings. A need or a result is read from its claim into a test or a change of those facts.
- **The start is a scene** (autonomous, code shape): a quest names the scene it starts in, and the facts are read from it, so the start is not written twice.
- **Calling someone and a fire burning down are the game's rules, not a quest's** (autonomous, code shape): no verb describes them, but they hold in every quest, so the builder adds them for every thing. A quest that forgot the fire would hide a dead end. A quest states only an action of its own, such as asking the book's colour.
- **Who may act on what** (autonomous, following the engine): the doer sees what is acted on, and someone other than the player acts when called and awake, as `command` in `src/game/host.ts` has it.
