# Handoff: planner-methods

**Status:** IN PROGRESS, 2026-12-27, phase 1 done.
**Landable cut:** C1: D2a, D3a and D4 hold through it.

Design: `plan-planner.md#methods`, `plan-planner.md#most-specific`. What is built is in `docs/meta/plan-planner.md#methods`; read that section first. Forecast: 3 phases (C1; C2; C3 with the landing), which is the story's size.

## Work map

- D1 (methods beside the tools, a method's steps in the task's place, methods inside methods): the search does it (C1); the command gives it the pack in C2; open.
- D2 (steps played on the trial copy, missing needs filled, a method left out with the reason): D2a the search, C1, holds; D2b the reasons in `make`'s answer, C2, open.
- D3 (a method's order, backups and steps not to take are in the plan, a test of each): D3a the search keeps them, C1, holds; D3b the text says them, C2, open.
- D4 (most specific between methods, and between a method and tools; the two tests): C1, holds.
- D5 (one method twice, two methods sharing a thing, more than four things, *can't be said*): the search part is tested; the text in C2, open.
- D6 (`--out` names each tool and method with its hash; `check` and `run` refuse a changed one; a hand-written plan runs as today): C3, open.
- D7 (every method of the pack the wizard's world can do is used by a goal; the others listed with the reason): C2, open.
- D8 (`plan-planner.md`, `ageben-plan.md#methods`, `plan-executor.md`): D8a the planner page's *Methods* section is written, its *text* and *command* sections and the pointer are C2; D8b the refusal, C3; open.
- D9 (`npm test`): C3, open.
- D10 (`npm run verify -- --changed`): C3, open.

- C1 (D2a, D3a, D4): landable, done.
- C2 (D1, D2b, D3b, D5, D7, D8a): landable.
- C3 (D6, D8b, D9, D10): landable, the story's end.

## Done items that hold

- D2a, D3a, D4: `src/plan/methods.test.ts` (phase 1).

## Closed files

- `src/plan/methods.ts`
- `src/plan/methods.test.ts`
- `src/plan/follow.ts`
- `src/plan/relevance.ts`
- `src/plan/search.ts`
- `src/plan/specific.ts`
- `src/plan/specific.test.ts`
- `src/plan/test-tools.ts`
- `src/plan/trial-copy.ts`
- `src/knowledge/methods.ts`
- `src/interpret/actions.ts`

## Clusters left

1. C2, the text and the command's answer (D1, D2b, D3b, D5, D7, D8a): `src/plan/order.ts`, `src/plan/write-plan.ts`, `src/plan/planner.ts`, `src/plan/telling.ts`, `src/plan/format-planned.ts`, `src/plan/planner.test.ts`, `src/plan/write-plan.test.ts`, `src/game/test-goals.ts`, `src/game/test-planned.ts`, new `src/game/planner-methods.test.ts`, `scripts/plan.ts` (`make` alone passes the pack), `docs/meta/plan-planner.md`, `docs/meta/ageben-plan.md` (`#methods`).
2. C3, the tie (D6, D8b, D9, D10): `scripts/plan.ts` (`planOf`, `readFile`, `check`, `make`, `startRun`), `scripts/plan.test.ts`, `docs/meta/plan-executor.md`, `docs/backlog/epics/plan-planner.md`.

## Open files

- `src/plan/order.ts`: `orderOf(plan, asking, followed = [])` keeps the order a method states already. Left: `Ordered` has no node for a backup or for a step not to take, so its text can't have them.
- `src/plan/write-plan.ts`: `writePlan` calls `orderOf(plan, asking)` without `followed`; `glossOf`, `shapeRead`, `shapeOf`, `stepsOf` and `wrongIn` know `step`, `order` and `anyOrder` alone. `PlanTree` calls the runs `sequence`, `anyOrder`, `backup` and `thenNot`.
- `src/plan/planner.ts`: `makePlan` passes no methods to `search` and no `found.followed[number - 1]` to `writePlan`; `reasonsOf` plays the steps without what a method says comes about, and must pass over backups and steps not to take.
- `src/plan/format-planned.ts`: says nothing of `found.leftOut`, nor of the methods a plan follows; `formatWhy` tells a method that was outdone already.
- `docs/meta/plan-planner.md`: `#methods` is written; `#written`, `#command`, `#no-plan` and `#world` say nothing of methods yet.

## Facts

- To make the methods ready: `methodsFor(records: readonly Pick<ActionRecord, "hows" | "calls">[], { tools, tables }: { tools: readonly UiFunction[]; tables: ClassifyTables }): Methods` (`src/plan/methods.ts`), with `type Methods = { fitted: readonly Fitted[]; unfit: readonly Unfit[] }`. The records come from `readActions` over the entries of `readPack("methods", tables)`, each as `@ id`, its text and a blank line; an entry's `text` has no English, so `ActionEntry.english` is unset unless a `=` line is added.
- `search(asking)` takes `methods?: Methods` and answers, for kind `plans`, `plans: Ground[][]; followed: Followed[][]` side by side, and for every kind `leftOut: LeftOut[]`.
- `type Followed = { track: Track; at: readonly number[] }` (`src/plan/follow.ts`): `at` has the place in the plan of each step of the method.
- `type Track = { id: string; method: Fitted; things: Readonly<Record<Name, Value>>; steps: readonly { step: Ground; backups: readonly Ground[]; before: readonly number[] }[]; nots: readonly { step: Ground; after: readonly number[] }[]; gives: readonly { facts: readonly Fact[]; after: readonly number[] }[]; wanted: Wanted }` (`src/plan/relevance.ts`). `track.method.entry` is the method's line. `things` is by name: a tag of the outer method keeps its own, so `telling.line(track.method.entry, track.things)` says the method of its things.
- `type LeftOut = { method: ActionEntry; why: string } | { method: ActionEntry; ended: Ended }`, `why` in words that come after the label. A method whose backup a rule bans isn't followed, and `leftOut` doesn't say so.
- `type Outdone = { step: Doer; wanted: Wanted; by: readonly Doer[] }`, `type Doer = Ground | Track`, with `isTrack(doer)` and `doerName(doer)` (`src/plan/specific.ts`).
- A step not to take has to follow another step in the same sentence (`x-and-then-not`), and a backup is `x-or-else`; the plan reader takes both. A joining may hold another only as its first member, and one pair of braces (`SCOPE[…]`) to a sentence.
- A row of the rehearsal comes for each step of the text, backups and steps not to take included (`ahead.kind` is `keeps` for one not to take).
- Of the pack, the wizard's world can do `bring.how` (find, carry, give) and `look-over.how` (find, see, carry, give). The reasons for the others, as `methodsFor` gives them: no tool does step 1 of `safe-change`, `copy-out`, `tell-absent`, `grow` and `find-out`, step 2 of `unlock` and `get-file`, step 3 of `hand-over`; somebody else does step 2 of `relay`; the result of `agree-day` says something that no fact can hold.
- `bring` is followed for a hidden thing: with a guard who knows of the book, a friend, a magnifier and the hidden book in the hall, `friend holds book` takes tell, carry, find, carry, give. In sight, carry and give are fewer. `look-over` has one call more than `bring`, so it takes a goal in two parts, such as `friend holds book` and that the player has seen it.
- `toolHash(lines: readonly Pick<Entry, "id" | "readings">[], tables: ClassifyTables): Promise<Hash>` (`src/knowledge/names.ts`) is a tool's hash and `hashOf(readings: readonly Reading[], tables: ClassifyTables): Promise<Hash>` (`src/knowledge/hash.ts`) an entry's; `currentHash` (`src/knowledge/stored-hashes.ts`) follows an old one. `planOf` in `scripts/plan.ts` skips `#`, `=` and `@` lines, so the names can stand on `#` lines of the file, outside the text that the approval code is for.

## Decisions settled

- A method's result counts once its steps are done, as a tool's *gives* line does (autonomous, medium): the epic treats a method as one more thing that brings a result about, and the methods page calls it a line of an action description.
- A way by a method and a way by the tools with the same calls are one way, given as the method has it (autonomous, high): the method adds its order and its backups, and nothing else differs.
- A method is compared, by what it needs before its first step, with a single step or another method that does the same (autonomous, medium): so a longer method never beats a shorter chain of tools merely because it does more.
- A backup is one call for one call. Its needs hold at its turn, and the plan works with it in the first one's place too; otherwise the method is left out (autonomous, medium): only the first member of a joining can be a joining of its own, and a backup that can't be done is none.
- The plan describes things rather than tagging them (autonomous, high): `plan-planner.md#written` does so already.
