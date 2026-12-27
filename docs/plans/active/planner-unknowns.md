# Handoff: planner-unknowns

**Status:** IN PROGRESS, 2026-12-27, phase 1 done (C1).
**Landable cut:** C1: D5's reading, D4's reading and D7 hold through it; of the story's items, D7 alone holds whole.

## Work map

- D1: a need that can't be told gets a step that finds out, and what follows stands under that condition (D1a, C3 the search, C4 the text); when only the person can say, the plan asks and later steps use the answer (D1b, C3 and C4). Open.
- D2: a step that may be refused is taken without knowing only when its binding says that a refusal does no harm and another way is its backup. The binding key is C2's, the search C3's. Open.
- D3: where none of these works there is no plan, and the answer names what isn't known, apart from *no plan of N calls or fewer*. `untold` says so today; C3 keeps it and C4 words it. Open.
- D4: a fact that only may be so is used only when the plan works in every world the facts leave open. C1 reads such a fact (done), C3 tries the worlds. Open.
- D5: what was only heard is looked at before an act rests on it. C1 has the first copy ask each allowed query about it (done), C3 puts it under a condition where the query needs leave or can only answer later. Open.
- D6: every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. C5 how a run ends, C6 the runs. Open.
- D7: a test asks for the solver's `refused` and `beyond` on a need. Holds.
- D8: `docs/meta/plan-planner.md` says what each kind of unknown does to a plan. C6, with each cluster's own section. Open.
- D9: `npm test`. Each cluster, and the full verify at the end. Open.
- D10: `npm run verify -- --changed`. Each cluster. Open.

Clusters:

- C1 (D4, D5, D7): landable. Done.
- C2 (D2): landable. The binding key for a refusal that does no harm.
- C3 (D1, D2, D3, D4, D5): landable. The search for a plan with branches, over `search`, not yet called by `planner.ts`.
- C4 (D1, D3): landable. Such a plan as text, read back, and in the command's answer.
- C5 (D6): landable. A run that is told its goal ends *not done* when the goal isn't reached.
- C6 (D6, D8, D9, D10): landable. The runs in both worlds, the page, the epic's paragraph, the landing.

Forecast from here: phase 2 C2 and C3, phase 3 C4 and C5, phase 4 C6. The planner's modules are about 60k to read whole, so read `search.ts`, `relevance.ts` and `trial-copy.ts` by `outline` and slices.

## Done items that hold

- D7: `src/plan/look-ahead.test.ts`, *can't tell what the solver refuses* and *can't tell what the solver has no row for*, each where the need is so and where it isn't.

## Closed files

- `src/plan/first-copy.ts`
- `src/plan/first-copy.test.ts`
- `src/plan/look-ahead.test.ts`

## Clusters left

1. C2 (D2): `src/generic-ui/manifest.ts` (`FunctionBinding`, line 36, and `shapeProblems` beside `repeat`), `src/generic-ui/manifest.test.ts` (beside the test of `repeat`, line 76), `src/game/application.json`, `data/packs/wizard/tools.binding.json` (written from it by `src/game/pack.ts`), `docs/meta/generic-ui.md` (the row after `repeat`), and a test in `src/game/` that a refused act changes nothing but the turn.
2. C3 (D1, D2, D3, D4, D5): a new `src/plan/unknowns.ts` and `src/plan/unknowns.test.ts`; `src/plan/search.ts` (`Searched`, `search`, `unconfirmed`), `src/plan/test-tools.ts` (small tools for the tests: `told`, `find`, `HANDS`).
3. C4 (D1, D3): `src/plan/write-plan.ts` (`glossOf`, `shapeRead`, `shapeOf`, `wrongIn`, `writePlan`), `src/plan/planner.ts` (`makePlan`, `reasonsOf`), `src/plan/format-planned.ts`, `src/plan/telling.ts`, `src/plan/write-plan.test.ts`, `src/plan/planner.test.ts`.
4. C5 (D6): `src/plan/driver.ts`, `src/plan/record.ts` (`StartLine`, `RunEnd`, `endOf`), `src/plan/made-from.ts`, `src/plan/format-run.ts`, `scripts/plan.ts`, their tests, `docs/meta/plan-executor.md`.
5. C6 (D6, D8, D9, D10): `src/game/test-planned.ts` (`planned`, `ranIn`), a new `src/game/planner-unknowns.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md` (a *Built by* paragraph under *What isn't known*).

## Open files

- `docs/meta/plan-planner.md`: C1 wrote its part of *The first copy* and *Looking ahead*. Left: a section on what isn't known, after *Methods*, with the rows of *No plan* and *The search* brought in line (C3, C4, C6).

## Facts

**From C1** (`src/plan/first-copy.ts`):

- `FirstCopy` has `unsure: Unsure[]`, with `export type Unsure = { fact: Fact; how: "may" | "channel" }`, the fact's `so` being `"unknown"`. A plain word of the log or an application's answer settles one, in any order. C4 can use it to say *only heard* beside a need.
- `Fact = { says: Saying; of: readonly Value[]; so: "yes" | "no" | "unknown" }`, `Wanted = { says: Saying; of: readonly Value[]; so: boolean }`.

**The search** (`src/plan/search.ts`, `follow.ts`, `order.ts`):

- `search(asking: SearchAsking): Promise<Searched>`. `untold` has `unmet: Unmet[]`, `Unmet = { wanted?: Wanted; for?: { step: Ground; need: ActionEntry } }`, the needs that the lenient way rests on. The way itself is not returned: C3 has to add it to the answer.
- `unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }): Promise<Unmet[]>` plays a plan and gives each need the solver doesn't say yes to. It gives `need`, not the fact: the fact is the need's condition with the step's things put in, through `clausesOf` (`trial-copy.ts`).
- `revise(copy, news, rules)` with a fact as `yes` and as `no` makes the two worlds of one unknown.
- `orderOf(plan, { copy, goal, rules, asking }, followed)` orders one branch from the copy at its start.

**A plan's text and its run** (`src/plan/machine.ts`, `driver.ts`):

- A condition is the last thing in its sentence, and covers the whole joining before it: `y-command | [A | x-and-then | B] | [th-if | bl-that-clause] | <condition>`. So a branch is one sentence, and a condition inside a branch has no place. A denied condition is `… | [v-hold | v-not]`. A new noun with **-l** is written in the same way in both.
- *No* goes on to the next sentence and leaves nothing undone; *can't tell* leaves the sentence undone; a refused lookup also stops each `xan` sentence after it.
- After a branch is done, the next sentence's condition is asked anew. So of two branches, the first has to leave its own condition as it was, or the second would run too. *Give the bell if you hold it* comes after *carry it and give it if you don't*. Where neither order is safe, the plan can't have both.
- A step with a backup for what follows: `y-command | [[open | x-and-then | walk] | x-or-else | walk]` reads as a plan.
- A hole: `y-question | [b-wh | b-tag.E] | … . y-command | x-and-then | … | b-←tag.E`. The host answers first, and the person only when it has no answer or several. The run waits when a reply names nothing, so *nobody* is no answer to it.
- The rehearsal shows a step under a condition as if it held, and one that uses an answer as `later`.
- In an approved run a condition's lookup runs unless a ban holds; a result's lookup, and the first copy's, run only on *allow*. So a query held back by silence is one that a condition can still use.

**The wizard's world:**

- It has two queries: `hold` (*what does A hold?*, refused where the player doesn't see A) and `point` (*where is O?*, refused where the player doesn't know). The host never says *no* to a question about a place: it is *yes* or *can't tell*.
- Nothing tells who knows of a thing (`say` needs *E knows O*), nor whether a door is open. Those are the unknowns for a hole, or for a step with a backup.
- A refused act takes a turn (`runAct` in `src/game/engine.ts`), and what burns is ash after it.
- `LEAVE` in `src/game/test-planned.ts` allows both queries. `firstCopy` asks nothing without it.

## Decisions settled

- **Which way first (autonomous, code shape).** A query that can tell, then a step whose refusal does no harm with its backup, then the person. A plan that needs nobody is better than one that asks, and *only the person can say* holds only where trying can't tell either.
- **May and heard are never facts (autonomous, following the grammar).** Neither says that the thing is so. The copy can't tell it, also where a closed log would make silence a *no*. All that is said with how one knows it counts alike, *I see* too.
- **How a run ends when a condition is *no* and the plan has no other way (autonomous, code shape).** The plan's file says its goal, in a line beside those of what it was made from, and the run holds its end to it: *not done* when the applications say that the goal isn't so, or when they can't tell and a condition was *no* with no sentence for the opposite one. The text alone can't say it: a command under an unmet *if* leaves nothing undone, and *only if* does just what *if* does there (`causation.md#only-if`).
- **Methods with a step under a condition stay left out (autonomous, code shape).** No Done item asks for them.
