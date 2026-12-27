# Handoff: planner-unknowns

**Status:** IN PROGRESS, 2026-12-27, phase 4 done (C4b).
**Landable cut:** C4: D3, D5 and D7 hold through it, its second half C4b included, and D1, D2 and D4 but for their runs; `make` gives such plans, and a run of one that finds no way still says *done*.

## Work map

- D1: a need that can't be told gets a step that finds out, and what follows stands under that condition; when only the person can say, the plan asks and later steps use the answer. Built whole; C6 runs it.
- D2: a step that may be refused is taken without knowing only when its binding says that a refusal does no harm and another way is its backup. Built whole; C6 runs it.
- D3: where none of these works there is no plan, and the answer names what isn't known, apart from *no plan of N calls or fewer*. Holds.
- D4: a fact that only may be so is used only when the plan works in every world the facts leave open. Built whole; C6 runs it.
- D5: what was only heard is looked at before an act rests on it. Holds.
- D6: every plan of the tests is run in a world where the unknown thing is so and in one where it isn't. C5 how a run ends, C6 the runs. Open.
- D7: a test asks for the solver's `refused` and `beyond` on a need. Holds.
- D8: `docs/meta/plan-planner.md` says what each kind of unknown does to a plan. Written; C6 adds the runs. Open.
- D9: `npm test`. Each cluster, and the full verify at the end. Open.
- D10: `npm run verify -- --changed`. Each cluster. Open.

Clusters:

- C1 (D4, D5, D7): landable. Done.
- C2 (D2): landable. Done.
- C3 (D1, D2, D3, D4, D5): landable. Done.
- C3b (D1, D5): landable. Done.
- C4 (D1, D2, D3, D4, D5): landable. Done, its second half C4b too: such a plan as text, read back, and in the command's answer.
- C5 (D6): landable. A run that is told its goal ends *not done* when the goal isn't reached.
- C6 (D1, D2, D4, D6, D8, D9, D10): landable. The runs in both worlds, the page, the epic's paragraph, the landing.

Forecast from here: phase 5 C5 (about 28k tokens to read) and C6 (about 14k), with the landing.

## Done items that hold

- D3: `src/plan/planner.test.ts`, *is none where nothing here finds it out, and the answer names what isn't known*, beside *of any length, or of so many calls*.
- D5: `src/plan/planner.test.ts`, *looks at what was only heard before an act rests on it, or has done so already*.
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
- `src/plan/write-plan.ts`
- `src/plan/write-plan.test.ts`
- `src/plan/planner.ts`
- `src/plan/planner.test.ts`
- `src/plan/reasons.ts`
- `src/plan/tells.ts`
- `src/plan/tells.test.ts`
- `src/plan/first-copy.ts`
- `src/plan/format-planned.ts`
- `src/plan/order.ts`
- `src/plan/sayings.ts`
- `src/plan/telling.ts`

## Clusters left

1. C5 (D6): `src/plan/driver.ts` (`runPlan`, line 125; `drive`, line 139), `src/plan/record.ts` (`StartLine`, `RunEnd`, `endOf`), `src/plan/made-from.ts` (`madeFromLines`, `readMadeFrom`), `src/plan/format-run.ts` (`formatEnd`), `scripts/plan.ts` (`make` writes the file at line 259; `check` and `run` from line 170; `ending`, line 393), their tests with `scripts/plan.test.ts`, `docs/meta/plan-executor.md` (*made-from*, line 58; *record*, line 249).
2. C6 (D1, D2, D4, D6, D8, D9, D10): `src/game/test-planned.ts` (`planned`, `ranIn`), a new `src/game/planner-unknowns.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md` (a *Built by* paragraph under *What isn't known*, line 114).

## Open files

- `docs/meta/plan-planner.md`: all but the runs in both worlds, under *The wizard's world* (C6).
- `scripts/plan.ts`: `make` writes the question's English and each step's; left is the goal's line in the file, and reading it for a run (C5).

## Facts

**For C5, read already** (`src/plan/record.ts`, `made-from.ts`, `format-run.ts`):

- `StartLine = { kind: "run"; plan: string; approval?: string; zone: string; setup?: Readonly<Record<string, string>> }`. It is the record's first line, so what a resumed run has to know goes there; `setup` is only for whoever started the run (`app`, `folder`, `policy`).
- `RunEnd = { end: "done" | "not-done" | "ended"; undone: LeftUndone[]; acts: number; notConfirmed: number; contradicted: number }`. `endOf(state)` works it out from the lines alone and calls nothing, and a test holds it to the lines read back. So what the applications say of the goal has to be a line of its own (a new kind in `RecordLine`, `KINDS`, `takeIn`, `formatRunLine` and `run-log.ts`), and `isOver` is true once the plan's end is reached: `takeIn` refuses a line after that.
- `formatEnd` prints `Done` or `Not done`, then each sentence left undone. A condition that was *no* leaves none; its `went` line has the way `no`.
- The plan's file has the goal's text as its first line already, `# <text>`, then the `# made from tool <name> <hash>` lines (`HEAD` is `# made from `). They are no part of the text that a person approves.
- `ending` in `scripts/plan.ts` exits 0 on `done` and 3 otherwise.

**Plans as the planner gives them now:**

- `makePlan(asking: PlannerAsking): Promise<Planned>`; a plan that deals with what isn't known has `planned.found.kind === "forked"`, with `found.forked: Forked`, and `planned.way.plan.text`. `Forked = { parts: readonly Part[]; open: readonly Open[]; full: boolean }`: with `full` false, some world has no way to the goal.
- `writeForked(parts: readonly Part[], asking: WriteAsking): Promise<WrittenPlan>` writes one from its parts.
- `src/plan/planner.test.ts` has the four kinds of the wizard's world, each with its goal, its store and its text. Its `store(more, out)` is the pack's log without one sentence and with another, as a log of its own; copy it, since a pack's log is no log of one conversation.
  - Heard, in silence: `yol dumewel velobal thohem blarl zalazun dumewel vohurol vul.`
  - The door may be open: `yol vavobol oel blurahal xen { dohel vohel xan vavobol oel blurahal }.`
  - Who knows of the book: `yel zar zwel danal vanam. yol d<book> vezuyol bwer.`
  - None, with a ban on both queries.
- `functions: manifest.functions.filter((f) => f.query || names.includes(f.name))` keeps such a test to about a second. With all tools, the question takes 5 s.
- `planned()` in `src/game/test-planned.ts` gives the player no *you* and the name *uwen*, which is the word *I*: a condition about whoever acts then comes back as one about the person, and `writeForked` refuses it as `misread`. `makePlan` says *you*. So C6 should run what `makePlan` gives, or give the player the noun *you* there.

**A run and its conditions, all tried in both worlds, with leave and in silence:** a plain one, a denied one, one about *you*, and two on one step give *yes* or *no*. In approved runs the query is called again at each condition. A place gives *yes* or *can't tell*, never *no*. With *no*, the run still ends `done` with nothing done, which is C5's to change.

**A plan's text and its run** (`src/plan/machine.ts`, `driver.ts`):

- *No* goes on to the next sentence and leaves nothing undone; *can't tell* leaves the sentence undone; a refused lookup also stops each `xan` sentence after it.
- After a branch is done, the next sentence's condition is asked anew. So of two branches, the first has to leave its own condition as it was, or the second would run too; the search sees to it.
- A question's answer: the host answers first, and the person only when it has no answer or several. The run waits when a reply names nothing, so *nobody* is no answer to it.
- In an approved run a condition's lookup runs unless a ban holds; a result's lookup, and the first copy's, run only on *allow*. So a query held back by silence is one that a condition can still use.

**The wizard's world:**

- It has two queries: `hold` (*what does A hold?*, refused where the player doesn't see A) and `point` (*where is O?*, refused where the player doesn't know). A question about a place is *yes* or *can't tell*. Only *at* is told, never *in*.
- Nothing tells who knows of a thing, nor whether a door is open.
- A refused act takes a turn (`runAct` in `src/game/engine.ts`), and what burns is ash after it.
- `LEAVE` in `src/game/test-planned.ts` allows both queries. `firstCopy` asks nothing without it.
- `ranIn(engine, plan, rules)` runs a text approved, with `LEAVE`, and answers no question of the plan (`ask: async () => undefined`); C6 has to give it the person's reply.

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
- **What stops the search early (autonomous, code shape).** A fact that nothing can tell, in a world whose opposite has no way, ends the look at that way, since no plan can deal with it. The way's other facts are gone into only where one of them would settle that one. The answers are the same, and a goal that nobody can tell took 3 s in place of 25.
