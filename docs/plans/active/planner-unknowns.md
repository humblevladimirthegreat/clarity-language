# Handoff: planner-unknowns

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1: a need that can't be told gets a step that finds out, and what follows stands under that condition (D1a, C3 the search, C4 the text); when only the person can say, the plan asks and later steps use the answer (D1b, C3 and C4). Open.
- D2: a step that may be refused is taken without knowing only when its binding says that a refusal does no harm and another way is its backup. The binding key is C2's, the search C3's. Open.
- D3: where none of these works there is no plan, and the answer names what isn't known, apart from *no plan of N calls or fewer*. `untold` says so today; C3 keeps it and C4 words it. Open.
- D4: a fact that only may be so is used only when the plan works in every world the facts leave open. C1 reads it, C3 tries the worlds. Open.
- D5: what was only heard is looked at before an act rests on it. C1 reads it, C3 looks. Open.
- D6: every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. C5 how a run ends, C6 the runs. Open.
- D7: a test asks for the solver's `refused` and `beyond` on a need. C1. Open.
- D8: `docs/meta/plan-planner.md` says what each kind of unknown does to a plan. C6, with each cluster's own section. Open.
- D9: `npm test`. Each cluster, and the full verify at the end. Open.
- D10: `npm run verify -- --changed`. Each cluster. Open.

Clusters:

- C1 (D4, D5, D7): landable. The first copy holds what may be so and what was only heard as *can't be told*, in a closed copy too.
- C2 (D2): landable. The binding key for a refusal that does no harm.
- C3 (D1, D2, D3, D4, D5): landable. The search for a plan with branches, over `search`, not yet called by `planner.ts`.
- C4 (D1, D3): landable. Such a plan as text, read back, and in the command's answer.
- C5 (D6): landable. A run that is told its goal ends *not done* when the goal isn't reached.
- C6 (D6, D8, D9, D10): landable. The runs in both worlds, the page, the epic's paragraph, the landing.

Forecast: 3 phases, as the story's size says. Phase 1 C1 and C2, phase 2 C3 and C4, phase 3 C5 and C6.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D4, D5, D7): `src/plan/first-copy.ts` (`saidInLog`, `settled`), `src/plan/first-copy.test.ts`, `src/plan/look-ahead.test.ts`, `docs/meta/plan-planner.md#first-copy`.
2. C2 (D2): `src/generic-ui/manifest.ts` (`FunctionBinding`, `shapeProblems`), `src/generic-ui/manifest.test.ts`, `src/game/application.json`, `data/packs/wizard/tools.binding.json`, `docs/meta/generic-ui.md#manifests`.
3. C3 (D1, D2, D3, D4, D5): a new `src/plan/unknowns.ts` and `src/plan/unknowns.test.ts`; `src/plan/search.ts` (`Searched`, `search`, `unconfirmed`), `src/plan/test-tools.ts`.
4. C4 (D1, D3): `src/plan/write-plan.ts` (`glossOf`, `shapeRead`, `shapeOf`, `wrongIn`, `writePlan`), `src/plan/planner.ts` (`makePlan`, `reasonsOf`), `src/plan/format-planned.ts`, `src/plan/telling.ts`, their tests.
5. C5 (D6): `src/plan/driver.ts`, `src/plan/record.ts` (`StartLine`, `endOf`), `src/plan/made-from.ts`, `src/plan/format-run.ts`, `scripts/plan.ts`, their tests, `docs/meta/plan-executor.md`.
6. C6 (D6, D8, D9, D10): `src/game/test-planned.ts`, a new `src/game/planner-unknowns.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md`.

## Open files

None.

## Facts

- `search` (`src/plan/search.ts`) answers `untold` with `unmet`, the needs that the lenient way rests on. The lenient run counts every untold fact as it is wanted.
- A condition is the last thing in its sentence, and covers the whole joining before it: `y-command | [A | x-and-then | B] | [th-if | bl-that-clause] | <condition>`. *No* goes on to the next sentence and leaves nothing undone; *can't tell* leaves the sentence undone; a refused lookup also stops each `xan` sentence after it (`src/plan/machine.ts`).
- The host never says *no* to a question about a place: it is *yes* or *can't tell* (`docs/meta/generic-ui.md#kinds`).
- *Only if* on a command does just what *if* does (`causation.md#only-if`), so it can't mark a step that the plan can't do without.
- In an approved run a condition's lookup runs unless a ban holds; a result's lookup runs only on *allow*.
- After a branch is done, the next sentence's condition is asked anew. So of two branches, the first has to leave its own condition as it was, or the second would run too.
- A hole with its answer used later: `y-question | [b-wh | b-tag.E] | … . y-command | x-and-then | … | b-←tag.E`.

## Decisions settled

- **Which way first (autonomous, code shape).** A query that can tell, then a step whose refusal does no harm with its backup, then the person. A plan that needs nobody is better than one that asks, and *only the person can say* holds only where trying can't tell either.
- **May and heard are never facts (autonomous, following the grammar).** Neither says that the thing is so. The copy can't tell it, also where a closed log would make silence a *no*.
- **How a run ends when a condition is *no* and the plan has no other way (autonomous, code shape).** The plan's file says its goal, as it says what it was made from, and the run holds its end to it. The text alone can't say it, since a command under an unmet *if* leaves nothing undone.
- **Methods with a step under a condition stay left out (autonomous, code shape).** No Done item asks for them.
