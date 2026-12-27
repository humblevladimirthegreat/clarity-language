# Handoff: planner-methods

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

Design: `plan-planner.md#methods`, `plan-planner.md#most-specific`. Forecast: 3 phases (C1; C2; C3 with the landing), which is the story's size.

## Work map

- D1 (methods beside the tools, a method's steps in the task's place, methods inside methods): C1, open; the command passes the pack in C2.
- D2 (steps played on the trial copy, missing needs filled, a method left out with the reason): C1, open; the reason's text in C2.
- D3 (a method's order, backups and steps not to take are in the plan, a test of each): D3a the search keeps them, C1; D3b the text says them, C2; open.
- D4 (most specific between methods, and between a method and tools; the two tests): C1, open.
- D5 (one method twice, two methods sharing a thing, more than four things, *can't be said*): C2, open.
- D6 (`--out` names each tool and method with its hash; `check` and `run` refuse a changed one; a hand-written plan runs as today): C3, open.
- D7 (every method of the pack the wizard's world can do is used by a goal; the others listed with the reason): C2, open.
- D8 (`plan-planner.md`, `ageben-plan.md#methods`, `plan-executor.md`): D8a the planner page and the pointer, C2; D8b the refusal, C3; open.
- D9 (`npm test`): C3, open.
- D10 (`npm run verify -- --changed`): C3, open.

- C1 (D1, D2, D3a, D4): landable (nothing calls the search with methods until C2, so no answer changes).
- C2 (D1, D2, D3b, D5, D7, D8a): landable.
- C3 (D6, D8b, D9, D10): landable, the story's end.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, the search: new `src/plan/methods.ts` with `src/plan/methods.test.ts`; `src/plan/relevance.ts`, `src/plan/search.ts`, `src/plan/specific.ts`, `src/plan/test-tools.ts`; `src/knowledge/methods.ts` (exports the comparison of a step with a task).
2. C2, the text and the command's answer: `src/plan/order.ts`, `src/plan/write-plan.ts`, `src/plan/planner.ts`, `src/plan/telling.ts`, `src/plan/format-planned.ts`, `src/plan/planner.test.ts`, `src/plan/write-plan.test.ts`, `src/game/test-goals.ts`, `src/game/test-planned.ts`, new `src/game/planner-methods.test.ts`, `scripts/plan.ts` (`make` passes the pack), `docs/meta/plan-planner.md`, `docs/meta/ageben-plan.md` (`#methods`).
3. C3, the tie: `scripts/plan.ts`, `scripts/plan.test.ts`, `src/knowledge/names.ts` (read), `docs/meta/plan-executor.md`, `docs/backlog/epics/plan-planner.md`.

## Open files

None.

## Facts

- Of the pack `data/packs/methods/`, the wizard's world can do `bring.how` and `look-over.how`. The others have a step that no tool of it does (copy, send, plant, wait, choose, read, open with a key, find in a house), and in `relay.how` somebody else acts.
- `bring` and `look-over` take the same things, so the fewest calls leave `look-over` for a goal in two parts (somebody holds a hidden thing, and the player has seen it).
- The plan writer calls each thing by words that fit nothing else and gives no tags, so four tags never run out; `alike` is its answer when no words tell a thing apart.

## Decisions settled

- A method's result counts once its steps are done, as a tool's *gives* line does (autonomous, medium): the epic treats a method as one more thing that brings a result about, and the methods page calls it a line of an action description.
- A way by a method and a way by the tools with the same calls are one way, given as the method has it (autonomous, high): the method adds its order and its backups, and nothing else differs.
- A method is compared, by what it needs before its first step, with a single step or another method that does the same (autonomous, medium): so a longer method never beats a shorter chain of tools merely because it does more.
- A backup is one call for one call. Its needs hold at its turn, and the plan works with it in the first one's place too; otherwise the method is left out (autonomous, medium): only the first member of a joining can be a joining of its own, and a backup that can't be done is none.
- The plan describes things rather than tagging them (autonomous, high): `plan-planner.md#written` does so already.
