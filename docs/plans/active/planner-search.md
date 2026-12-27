# Handoff: planner-search

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight)
**Landable cut:** none (no cluster is built yet)

## Work map

Done items, in the order of the story's list:

- D1 (`make "GOAL" --app wizard`, `--out`, a goal that already holds): C5
- D2 (works back from the goal; a tool is taken in only for the goal or a missing need; `make --why`): D2a the search C1, D2b `--why` C5
- D3 (a need that no tool brings about ends that way first): C1
- D4 (the number of tools looked at, and 200 tools beside them): D4a the wizard's kinds of result C2, D4b the 200 tools C1
- D5 (shortest first, up to N; *no plan of any length* and *of N calls*; unmet needs named): C1, its default measured in C2
- D6 (30 goals beside a plain walk): C2
- D7 (each plan runs through the executor and the goal then holds): C5
- D8 (bans): D8a the search goes round one C1, D8b the gate asked C4
- D9 (most specific, fewest calls, level): C3
- D10 (steps in either order): C4
- D11 (read back and rehearsed, two bells): C4
- D12 (no tool that acts is called; no application named): C5
- D13 (`plan-planner.md`, `plan-executor.md#command`): C5
- D14 (`npm test`): C5
- D15 (`npm run verify -- --changed`): C5

Clusters, in order:

- C1 (D2a, D3, D4b, D5, D8a): landable. The search over trial copies: `src/plan/needs.ts`, `src/plan/relevance.ts`, `src/plan/search.ts` with tests on small descriptions.
- C2 (D4a, D6): landable. The plain walk over the game's own world, and the goals: `src/game/test-walk.ts`, `src/game/planner-search.test.ts`.
- C3 (D9): landable. Which way when several work: `src/plan/specific.ts`, and the search's choice.
- C4 (D8b, D10, D11): landable. The plan's text, the gate's word on a step, the read-back: `src/plan/write-plan.ts`, `src/generic-ui/host.ts`.
- C5 (D1, D2b, D7, D12, D13, D14, D15): landable. `src/plan/planner.ts`, `scripts/plan.ts`, both pages.

Forecast: 4 phases, the story's size. The code each cluster reads is small, but every one after C1 rests on the search, and C2 is where its faults show.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D2a, D3, D4b, D5, D8a): `src/plan/look-ahead.ts`, `src/plan/trial-copy.ts`
- C2 (D4a, D6): `src/game/trial-copy.test.ts` (its `done` and `Act` move to a shared test module), `src/game/test-copy.ts`
- C3 (D9): `data/packs/taxonomy/kinds.gloss` read through `src/knowledge/read-pack.ts`
- C4 (D8b, D10, D11): `src/generic-ui/host.ts`, `src/generic-ui/foresee.ts`, `src/plan/read-plan.ts`, `src/plan/rehearse.ts`
- C5 (D1, D2b, D7, D12, D13, D14, D15): `scripts/plan.ts`, `scripts/plan.test.ts`, `docs/meta/plan-planner.md`, `docs/meta/plan-executor.md`

## Open files

None.

## Facts

- The host finds a thing by a name word, or by a noun with adjectives (`Adapter.find`), and by a query for a described one. So a plan can tell two bells apart by a quality alone.
- A handle does not fit a parameter written `as: "string"` (`written`, `src/generic-ui/values.ts`). The wizard's `tell` (`what`) and `make` (`what`) take the English concrete word of a kind.
- `done(act, structuredClone(world))` in `src/game/trial-copy.test.ts` plays one act on a plain-data world, which the walk of C2 needs.

## Decisions settled

- **Needs are read off the copy, and the solver confirms the plan found** (autonomous, code shape). The search tries many steps, and the copy already answers what a closed copy holds or leaves out. The solver is asked where the copy can't tell, and about every need of each plan before it is given.
- **Which steps matter is worked out in each state the search reaches,** and not once from the start (autonomous, code shape). A step can undo a need that held at the start. What brings that need about again is then taken in too, and so is what would keep the step from undoing it. Without this the search would say *no plan* where there is one.
- **Level ways are all given, and the person picks with a flag** (autonomous, script flags). `--out` writes nothing while several are level and none was picked, since the epic says that the planner does not choose.
- **A goal about a thing that no application knows is answered as that,** and never as *no plan* (autonomous, following the epic: what isn't known is never taken as false).

## Decisions for the user

None.
