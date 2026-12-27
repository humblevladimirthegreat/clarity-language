# Handoff: planner-unknowns

**Status:** IN PROGRESS, 2026-12-27, phase 2 done (C1, C2, C3).
**Landable cut:** C3: D7 holds whole through it; the search has what D1, D2, D3, D4 and D5 need, and nothing calls it yet.

## Work map

- D1: a need that can't be told gets a step that finds out, and what follows stands under that condition; when only the person can say, the plan asks and later steps use the answer. The search finds both (C3, done). C3b the doubts that rules spread, C4 the text and the command. Open.
- D2: a step that may be refused is taken without knowing only when its binding says that a refusal does no harm and another way is its backup. The key `try` (C2, done), the search (C3, done). C4 the text. Open.
- D3: where none of these works there is no plan, and the answer names what isn't known, apart from *no plan of N calls or fewer*. `searchForked` keeps `untold` (done), C4 words it. Open.
- D4: a fact that only may be so is used only when the plan works in every world the facts leave open. The search and its test, one plan that works either way and one that looks first (C3, done). C4 has the planner call it. Open.
- D5: what was only heard is looked at before an act rests on it. C4 builds `tells` from the applications' queries, C3b makes *nobody holds it* follow from what is found out. Open.
- D6: every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. C5 how a run ends, C6 the runs. Open.
- D7: a test asks for the solver's `refused` and `beyond` on a need. Holds.
- D8: `docs/meta/plan-planner.md` says what each kind of unknown does to a plan. The section *What isn't known* is there (C3); C4 and C6 finish it. Open.
- D9: `npm test`. Each cluster, and the full verify at the end. Open.
- D10: `npm run verify -- --changed`. Each cluster. Open.

Clusters:

- C1 (D4, D5, D7): landable. Done.
- C2 (D2): landable. Done.
- C3 (D1, D2, D3, D4, D5): landable. Done; not yet called by `planner.ts`.
- C3b (D1, D5): landable. A doubt that a rule spread is settled again in each world.
- C4 (D1, D2, D3, D4, D5): landable. Such a plan as text, read back, and in the command's answer.
- C5 (D6): landable. A run that is told its goal ends *not done* when the goal isn't reached.
- C6 (D6, D8, D9, D10): landable. The runs in both worlds, the page, the epic's paragraph, the landing.

Forecast from here: phase 3 C3b and C4, phase 4 C5 and C6. C4 is the largest: `write-plan.ts` and `planner.ts` are about 9k tokens to read.

## Done items that hold

- D7: `src/plan/look-ahead.test.ts`, *can't tell what the solver refuses* and *can't tell what the solver has no row for*, each where the need is so and where it isn't.

## Closed files

- `src/plan/first-copy.test.ts`
- `src/plan/look-ahead.test.ts`
- `src/plan/search.ts`
- `src/generic-ui/manifest.ts`
- `src/generic-ui/manifest.test.ts`
- `src/game/application.json`
- `src/game/application.test.ts`
- `docs/meta/generic-ui.md`

## Clusters left

1. C3b (D1, D5): `src/plan/trial-copy.ts` (`Fact`, line 20, and `weaken` in `revise`, line 320), `src/plan/unknowns.ts` (`worldOf`), `src/plan/unknowns.test.ts`, and in `docs/meta/plan-planner.md` the bullet *A doubt that a rule spread stays one*.
2. C4 (D1, D2, D3, D4, D5): `src/plan/write-plan.ts` (`glossOf`, `shapeRead`, `shapeOf`, `wrongIn`, `writePlan`), `src/plan/planner.ts` (`makePlan`, `reasonsOf`), `src/plan/first-copy.ts` (export `linesOf`, line 190), `src/plan/format-planned.ts` (line 96), `src/plan/telling.ts`, `src/plan/write-plan.test.ts`, `src/plan/planner.test.ts`.
3. C5 (D6): `src/plan/driver.ts`, `src/plan/record.ts` (`StartLine`, `RunEnd`, `endOf`), `src/plan/made-from.ts`, `src/plan/format-run.ts`, `scripts/plan.ts`, their tests, `docs/meta/plan-executor.md`.
4. C6 (D6, D8, D9, D10): `src/game/test-planned.ts` (`planned`, `ranIn`), a new `src/game/planner-unknowns.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md` (a *Built by* paragraph under *What isn't known*).

## Open files

- `src/plan/unknowns.ts` and `src/plan/unknowns.test.ts`: `worldOf` for C3b, with its test. All else is done.
- `src/plan/trial-copy.ts`: C3b's edit alone.
- `src/plan/test-tools.ts`: closed but for what C3b's test needs.
- `docs/meta/plan-planner.md`: *What isn't known* is written, after *Methods*. Left: the bullet on spread doubts (C3b), the row *nobody can tell* of *No plan* and what the text of such a plan is (C4), the runs in both worlds under *The wizard's world* (C6).

## Facts

**C3b, found by a probe in the sandbox.** With *the guard holds the bell* unknown, the rule for *nobody holds O* makes *the bell is held* unknown too. In the world where the guard doesn't hold it, `revise` leaves that second fact unknown, so `carry` still can't be told and the search finds no way. No unsound plan comes of it. Proposed: `weaken` keeps in the fact what it was before the doubt, and `worldOf` puts each such fact back to that and revises again with the unknown facts that are left as news. A fact that the news itself says is unknown has nothing kept and stays unknown: dropping every derived doubt instead would take *somebody may hold it* for *nobody does*. The probe is not kept: `planned(SANDBOX.things, …)` of `src/game/test-planned.ts`, its copy revised with that fact as `"unknown"`, then `searchForked` with a `tells` of its own.

**A slow search.** In the sandbox a search with no sure way takes 0.7 s at 4 calls, 1 to 2 s at 5, and 16 to 26 s at 6. `searchForked` therefore looks for a short plan first, and runs the full length only where that finds none. Give a test a small world or a `limit`.

**From C2:** `FunctionBinding` has `try?: true`, on an act only: a call that the application refuses does no harm. All 21 acts of the wizard have it. A binding without it counts as one where a refusal may do harm.

**From C3** (`src/plan/unknowns.ts`), for C4:

```ts
export type Tried = { steps: readonly Ground[]; backup: readonly Ground[] };
export type Asked = { asks: Wanted; at: number; answer: Value; could: readonly Value[] };
export type Part = { kind: "steps"; if: readonly Wanted[]; tried?: Tried; steps: readonly Ground[] } | ({ kind: "asks" } & Asked);
export type How = "anyway" | "looks" | "tries" | "asks";
export type Forked = { parts: readonly Part[]; open: readonly Wanted[]; how: readonly How[]; full: boolean };
export type Found = Searched | (… & { kind: "forked"; forked: Forked; unmet: Unmet[] });
export type Tells = (fact: Wanted) => "now" | "later" | undefined;
export type UnknownAsking = SearchAsking & { tells: Tells };
export async function searchForked(asking: UnknownAsking): Promise<Found>;
export async function endsOf(world: TrialCopy, parts: readonly Part[], playing: Pick<SearchAsking, "rules" | "asking">): Promise<TrialCopy[] | undefined>;
export const isSayable = (part: Part): boolean;
```

- Each `Part` is a sentence or more of the plan, in order. `if` is all of its conditions, asked at its turn. `steps` come after what is `tried`, whichever way that went. An `asks` part is the first; in the later steps `answer` (a handle with the id `answer`) stands for the thing, and `could` is everything the person may name. `at` is its place in `asks.of`.
- `full` is false where some world has no way, and always for `asks`, since the person may say *nobody*.
- `Searched`'s `untold` now has `ways: Ground[][]`. `stepText` (`search.ts`) and `partText` (`test-tools.ts`) print a step and a part.
- `tells` is the planner's to build, and nothing builds it yet: for each query with a line whose saying is the fact's (`linesOf` in `first-copy.ts`), ask `session.host.rulingOn(fn, claim, slots, session)`, whose answer is `{ kind: "allowed" } | { kind: "silent" } | { kind: "banned" }`. Banned is `undefined`; allowed was asked in the first copy already, so `"later"`; silent is `"now"`, since an approved run may look.

**What a text can say,** tried with `readPlanGloss`:

- `[[A | x-and-then | B] | x-or-else | C]` reads, and so does a backup of several steps as `x-or-else | SCOPE[C | x-and-then | D]`. With a condition after it, the `SCOPE` form does not spell; the form without it was not tried under a condition.
- One step under two conditions reads: `y-command | A | [th-if | bl-that-clause] | [N1 | x-and.open | N2]`. Whether the run asks both was not tried. Several steps under two conditions do not spell, which is why `isSayable` allows one.

**From C1** (`src/plan/first-copy.ts`):

- `FirstCopy` has `unsure: Unsure[]`, with `export type Unsure = { fact: Fact; how: "may" | "channel" }`, the fact's `so` being `"unknown"`. A plain word of the log or an application's answer settles one, in any order. C4 can use it to say *only heard* beside a need.
- `Fact = { says: Saying; of: readonly Value[]; so: "yes" | "no" | "unknown" }`, `Wanted = { says: Saying; of: readonly Value[]; so: boolean }`.

**The search** (`src/plan/search.ts`, `order.ts`):

- `unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }): Promise<Unmet[]>` plays a plan and gives each need the solver doesn't say yes to.
- `orderOf(plan, { copy, goal, rules, asking }, followed)` orders one branch from the copy at its start. It insists that the plan reaches `goal` from that copy, so give it a world of the branch.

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
- **A plan that reaches the goal in every world comes first (autonomous, code shape).** So a trial with a backup comes before a look that may find no way. Between two that are alike in that, the order above holds.
- **A question only where every answer helps (autonomous, code shape).** With an answer that a later step can't use, the run would take a step whose need is known not to hold.
- **What the search leaves out (autonomous, code shape).** A plan turns on two unknown facts at most, and takes at most two calls more than the shortest way that rests on them. `untold` never says that no plan exists.
