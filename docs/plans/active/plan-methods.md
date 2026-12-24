# Methods: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1.
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (`readActions` reads a `how` part): C1, open.
- D2 (what is a method; a test for each join and for braces): C1, open.
- D3 (a cause that is no act is refused, naming the step): C1, open.
- D4 (alternatives kept in the pack's order): C1, open.
- D5 (the pack's check refuses a cycle and names it): C2, open.
- D6 (the trial's methods in a pack): C2, open.
- D7 (`ageben-plan.md` owns what a method may hold; the type table agrees): C3, open.
- D8 (`engine-diff -- --diff`): C3, open.
- D9 (`verify -- --changed`): C3, open.

Clusters, forecast to fit in one or two phases, as sized:

- C1 (D1, D2, D3, D4): landable.
- C2 (D5, D6): landable.
- C3 (D7, D8, D9): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4): `src/interpret/actions.ts`, `src/interpret/evaluate.ts`, `src/interpret/run.ts`, `src/interpret/browser.ts`, `src/interpret/actions.test.ts`, `src/plan/tree.ts`, `src/plan/read-plan.ts`, `src/knowledge/entry-type.ts`, `src/knowledge/users.ts`, `docs/meta/interpreter.md`.
- C2 (D5, D6): `src/knowledge/methods.ts`, `src/knowledge/methods.test.ts`, `src/knowledge/pack.ts`, `src/knowledge/pack.test.ts`, `data/packs/methods/pack.json`, `data/packs/methods/methods.gloss`, `data/packs/hashes.json`, `src/knowledge/hash.test.ts`, `src/knowledge/stored-hashes.test.ts`.
- C3 (D7, D8, D9): `docs/meta/ageben-plan.md`, `docs/meta/knowledge-store.md`.

## Open files

None.

## Facts

- The trial has 12 methods; each spells and reads, and `joinMembers` groups each one's steps, braces included.
- The parser refuses an act word (`yel`, `yal`, `yol`) and a blank inside a cause, so such a text has no reading; the pack names its step from the gloss.
- Compared by roots alone, `unlock.how` (*opens O with E*) and `safe-change.how` (result *has already changed O*) would each use themselves.

## Decisions settled

- **When a step uses a method** (autonomous, following the grammar; high): the task's call, or its result, says all that the step says: the same act by root, each of the step's roles and details, and the same stance and phase words. A tag stands for anything of its kind. So *opens O with a key* is not the task *opens O*, and *changes O* is not *has already changed O*. The epic stores both methods and refuses cycles, so no looser reading fits.
- **A task's call line in a pack** (autonomous, code shape; high): a `<task>.call` line with no binding is taken when the pack has a `<task>.how`, and has the type `method`. The cycle rule names such a line, and the store refused it.
- **A step with a condition** (autonomous, following the grammar; medium): it is read as the evaluator reads it, and the condition is kept on the step's node.
- **The pack** (autonomous, code shape; medium): `methods`, a domain pack of its own, since the wizard pack is written from the game's engine.
