# Handoff: planner-unknowns

**Status:** IN PROGRESS, 2026-12-27, phase 3 done (C3b, C4).
**Landable cut:** C4: D7 holds whole through it; the search has what D1, D2, D3, D4 and D5 need and a run can tell the conditions, and nothing calls the search yet.

## Work map

- D1: a need that can't be told gets a step that finds out, and what follows stands under that condition; when only the person can say, the plan asks and later steps use the answer. The search (C3, C3b, C4) and the run's conditions (C4) are done. C4b the text and the command. Open.
- D2: a step that may be refused is taken without knowing only when its binding says that a refusal does no harm and another way is its backup. The key `try` (C2) and the search (C3) are done. C4b the text. Open.
- D3: where none of these works there is no plan, and the answer names what isn't known, apart from *no plan of N calls or fewer*. `untold` has it in `behind` (C4), C4b words it. Open.
- D4: a fact that only may be so is used only when the plan works in every world the facts leave open. The search and its test (C3) are done. C4b has the planner call it. Open.
- D5: what was only heard is looked at before an act rests on it. C4b builds `tells` from the applications' queries. Open.
- D6: every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. C5 how a run ends, C6 the runs. Open.
- D7: a test asks for the solver's `refused` and `beyond` on a need. Holds.
- D8: `docs/meta/plan-planner.md` says what each kind of unknown does to a plan. The section *What isn't known* is there; C4b and C6 finish it. Open.
- D9: `npm test`. Each cluster, and the full verify at the end. Open.
- D10: `npm run verify -- --changed`. Each cluster. Open.

Clusters:

- C1 (D4, D5, D7): landable. Done.
- C2 (D2): landable. Done.
- C3 (D1, D2, D3, D4, D5): landable. Done; not yet called by `planner.ts`.
- C3b (D1, D5): landable. Done.
- C4 (D1, D2, D3): landable. Done: the search gives only plans that a text can say and a run can tell.
- C4b (D1, D2, D3, D4, D5): landable. Such a plan as text, read back, and in the command's answer.
- C5 (D6): landable. A run that is told its goal ends *not done* when the goal isn't reached.
- C6 (D6, D8, D9, D10): landable. The runs in both worlds, the page, the epic's paragraph, the landing.

Forecast from here: phase 4 C4b, phase 5 C5 and C6. C4b reads about 14k tokens.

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
- `src/generic-ui/host.ts`
- `src/generic-ui/host.test.ts`
- `src/interpret/evaluate.ts`
- `src/interpret/evaluate.test.ts`
- `docs/meta/interpreter-hosts.md`
- `docs/meta/ageben-plan.md`
- `src/plan/trial-copy.ts`
- `src/plan/relevance.ts`
- `src/plan/unknowns.ts`
- `src/plan/unknowns.test.ts`
- `src/plan/test-tools.ts`

## Clusters left

1. C4b (D1, D2, D3, D4, D5): `src/plan/write-plan.ts` (`namesFor`, `glossOf`, `shapeRead`, `shapeOf`, `wrongIn`, `writePlan`; its own `takesWord` can go for the one in `relevance.ts`), `src/plan/planner.ts` (`makePlan`, `reasonsOf`), `src/plan/first-copy.ts` (export `linesOf`, line 190, and share `claimsOf`, line 163), `src/plan/format-planned.ts` (`answerLines`, `wayLines`, `stepLine`), `scripts/plan.ts` (`make`, line 252, reads `found.plans`), `src/plan/write-plan.test.ts`, `src/plan/planner.test.ts`, `docs/meta/plan-planner.md`.
2. C5 (D6): `src/plan/driver.ts`, `src/plan/record.ts` (`StartLine`, `RunEnd`, `endOf`), `src/plan/made-from.ts`, `src/plan/format-run.ts`, `scripts/plan.ts`, their tests, `docs/meta/plan-executor.md`.
3. C6 (D6, D8, D9, D10): `src/game/test-planned.ts` (`planned`, `ranIn`), a new `src/game/planner-unknowns.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md` (a *Built by* paragraph under *What isn't known*).

## Open files

- `docs/meta/plan-planner.md`: *What isn't known* is up to date with the search. Left: the row *nobody can tell* of *No plan*, *The plan's text* and *The command* on what such a plan looks like (C4b), and the runs in both worlds under *The wizard's world* (C6).

## Facts

**What phase 2's handoff had wrong, found by running texts in the game.** A condition covers only the step before it, not the whole joining: `A xan B thohem C` reads as A, and then B if C. No bracket or `SCOPE` puts one over a row. So a way of several steps is a sentence for each, every one with its condition: `yol A thohem C. yol xan B thohem C.` A step with a backup can't have a condition at all.

**A run and its conditions, all tried in both worlds, with leave and in silence:** a plain one, a denied one, one about *you*, and two on one step now give *yes* or *no*. In approved runs the query is called again at each condition. A place gives *yes* or *can't tell*, never *no*. With *no*, the run still ends `done` with nothing done, which is C5's to change.

**A slow search.** In the sandbox a search with no sure way takes 0.7 s at 4 calls, 1 to 2 s at 5, and 16 to 26 s at 6. `searchForked` therefore looks for a short plan first, and runs the full length only where that finds none. Give a test a small world or a `limit`.

**From C2:** `FunctionBinding` has `try?: true`, on an act only: a call that the application refuses does no harm. All 21 acts of the wizard have it. A binding without it counts as one where a refusal may do harm.

**The search over unknowns** (`src/plan/unknowns.ts`), for C4b:

```ts
export type Tried = { steps: readonly Ground[]; backup: readonly Ground[] };
export type Asked = { asks: Wanted; at: number; answer: Value; could: readonly Value[] };
export type Part = { kind: "steps"; if: readonly Wanted[]; tried?: Tried; steps: readonly Ground[] } | ({ kind: "asks" } & Asked);
export type How = "anyway" | "looks" | "tries" | "asks";
export type Open = { fact: Wanted; how: How };
export type Forked = { parts: readonly Part[]; open: readonly Open[]; full: boolean };
export type Found = Exclude<Searched, { kind: "untold" }> | (Extract<Searched, { kind: "untold" }> & { behind: Wanted[] }) | (… & { kind: "forked"; forked: Forked; unmet: Unmet[] });
export type When = "now" | "later" | undefined;
export type Tells = (fact: Wanted) => When | Promise<When>;
export type UnknownAsking = SearchAsking & { tells: Tells };
export async function searchForked(asking: UnknownAsking): Promise<Found>;
export type End = { from: TrialCopy; copy: TrialCopy; taken: readonly { at: number; step: Ground }[] };
export const endsOf = (world: TrialCopy, parts: readonly Part[], playing: Pick<SearchAsking, "rules" | "asking">): Promise<End[] | undefined>;
export const allSteps = (parts: readonly Part[]): Ground[];
export const isAnswer = (v: Value): boolean;
```

- Each step of a `Part` asks all of its `if` anew, so with an `if` the part is a sentence for each step. `steps` come after what is `tried`, whichever way that went; a part with `tried` has no `if`. An `asks` part is the first; in the later steps `answer` (`isAnswer`) stands for the thing, and `could` is everything the person may name. `at` is its place in `asks.of`. No condition is about the answer.
- `allSteps` numbers the steps as the text does: those tried, their backup, then `steps`. `End.taken` uses these numbers, and `from` is the copy that way starts from. A step's reasons can be worked out as `reasonsOf` does, on a way that takes it, in one of its worlds.
- `full` is false where some world has no way, and always for `asks`, since the person may say *nobody*.
- `tells` is asked with the denial: for a place it has to give nothing for `so: false`. The planner builds it: for each query with a line whose saying is the fact's (`linesOf`), ask `session.host.rulingOn(fn, claim, slots, session)`, whose answer is `{ kind: "allowed" } | { kind: "silent" } | { kind: "banned" }`. Banned is `undefined`; allowed was asked in the first copy already, so `"later"`; silent is `"now"`, since an approved run may look. A thing that no application finds yet (the planner's `unseen:`) is `"later"`, and one to be made has no query.
- `trial-copy.ts` has `learned(copy, news, rules)` beside `revise`: what turned out to be so, where nothing changed.
- `relevance.ts` exports `takesWord(tool, role)`.

**What a text can say,** tried with `spellGloss` and `readPlanText`, where IF is `[th-if | bl-that-clause]`:

- `y-command | A | IF | COND`, and after the first `y-command | x-and-then | B | IF | COND`. In the tree that is `{ kind: "condition", condition, yes }`. `saidIn(condition.claim, [])` gives its saying and `so`.
- Two conditions: `y-command | A | IF | [N1 | x-and.open | N2]`, which the tree now has as one condition inside the other.
- `y-command | [[A | x-and-then | B] | x-or-else | C]`, and a backup of several steps: `y-command | [A | x-or-else | SCOPE[C | x-and-then | D]]`.
- A question: `y-question | [z-wh | z-tag.E] | d-bell | v-knowledge . y-command | d-bell | v-give | b-←tag.E . y-command | x-and-then | …`. The first command after it takes no `x-and-then`. The rehearsal has a step that uses the answer as `later`.
- A condition's gloss can come as `telling.ts#glossed` makes one: `wordingOf(tables).claim(says, of, so)` through `project` and `realize`, each `OPAQUE["<key>"]` with its front replaced by the thing's own words. Give it the things without their `name`. Not tried for a condition yet.
- `orderOf` can't order such a plan, since the goal isn't known from the copy at the start. Its steps stand in the order they were found in, which every world was played in.

**From C1** (`src/plan/first-copy.ts`):

- `FirstCopy` has `unsure: Unsure[]`, with `export type Unsure = { fact: Fact; how: "may" | "channel" }`, the fact's `so` being `"unknown"`. A plain word of the log or an application's answer settles one, in any order. C4 can use it to say *only heard* beside a need.
- `Fact = { says: Saying; of: readonly Value[]; so: "yes" | "no" | "unknown" }`, `Wanted = { says: Saying; of: readonly Value[]; so: boolean }`.

**The search** (`src/plan/search.ts`, `order.ts`):

- `unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }): Promise<Unmet[]>` plays a plan and gives each need the solver doesn't say yes to.
- `orderOf(plan, { copy, goal, rules, asking }, followed)` orders one branch from the copy at its start. It insists that the plan reaches `goal` from that copy, so give it a world of the branch.

**A plan's text and its run** (`src/plan/machine.ts`, `driver.ts`):

- *No* goes on to the next sentence and leaves nothing undone; *can't tell* leaves the sentence undone; a refused lookup also stops each `xan` sentence after it.
- After a branch is done, the next sentence's condition is asked anew. So of two branches, the first has to leave its own condition as it was, or the second would run too; `heldTo` sees to it.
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
- **A doubt remembers its cause (autonomous, code shape).** `learned` takes back a doubt once its cause is known. When an act changes the cause instead, the doubt stays for good, since nothing tells what it was before.
- **A question that denies gets the other answer (autonomous, code shape).** Without it, no run could tell *if Alazun doesn't hold it*. *If A and B* is two conditions for the same reason. Neither changes a spelling or what a page says of a reading.
- **A later step's own condition (autonomous, code shape).** Once a step has ended the way's condition, the next has a need of its own that a query can tell and that holds only on that way.
- **The order of such a plan (autonomous, code shape).** One step after the other, never *in either order*: a little stricter than it has to be, and every world was played in it.
- **How a run ends when a condition is *no* and the plan has no other way (autonomous, code shape).** The plan's file says its goal, in a line beside those of what it was made from, and the run holds its end to it: *not done* when the applications say that the goal isn't so, or when they can't tell and a condition was *no* with no sentence for the opposite one. The text alone can't say it: a command under an unmet *if* leaves nothing undone, and *only if* does just what *if* does there (`causation.md#only-if`).
- **Methods with a step under a condition stay left out (autonomous, code shape).** No Done item asks for them.
- **A plan that reaches the goal in every world comes first (autonomous, code shape).** So a trial with a backup comes before a look that may find no way. Between two that are alike in that, the order above holds.
- **A question only where every answer helps (autonomous, code shape).** With an answer that a later step can't use, the run would take a step whose need is known not to hold.
- **What the search leaves out (autonomous, code shape).** A plan turns on two unknown facts at most, and takes at most two calls more than the shortest way that rests on them. `untold` never says that no plan exists.
