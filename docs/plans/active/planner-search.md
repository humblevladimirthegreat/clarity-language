# Handoff: planner-search

**Status:** IN PROGRESS, 2026-12-27, phase 3 done
**Landable cut:** C4: D2a, D3, D4a, D4b, D5, D6, D8a, D8b, D9, D10 and D11 hold through it

## Work map

Done items, in the order of the story's list:

- D1 (`make "GOAL" --app wizard`, `--out`, a goal that already holds): C5, open
- D2 (works back from the goal; `make --why`): D2a the search C1, holds; D2b `--why` C5, open
- D3 (a need that no tool brings about ends that way first): C1, holds
- D4 (the number of tools looked at, and 200 tools beside them): D4a the wizard's kinds of result C2, holds; D4b the 200 tools C1, holds
- D5 (shortest first, up to N; *no plan of any length* and *of N calls*; unmet needs named): C1, holds; its default is measured (C2)
- D6 (30 goals beside a plain walk): C2, holds; no tool of the wizard's is more specific than another that does the same, so the exception never comes up there
- D7 (each plan runs through the executor and the goal then holds): C5, open
- D8 (bans): D8a the search goes round one C1, holds; D8b the gate asked C4, holds
- D9 (most specific, fewest calls, level): C3, holds
- D10 (steps in either order): C4, holds; two rows of steps can't stand side by side in one sentence (Decisions settled)
- D11 (read back and rehearsed, two bells): C4, holds
- D12 (no tool that acts is called; no application named): C5, open
- D13 (`plan-planner.md`, `plan-executor.md#command`): C5, open
- D14 (`npm test`): C5, open
- D15 (`npm run verify -- --changed`): C5, open

Clusters:

- C1 (D2a, D3, D4b, D5, D8a): landable. Done in phase 1.
- C2 (D4a, D6): landable. Done in phase 2.
- C3 (D9): landable. Done in phase 3.
- C4 (D8b, D10, D11): landable. Done in phase 3.
- C5 (D1, D2b, D7, D12, D13, D14, D15): landable. The planner, the command and the pages.

Forecast: 4 phases, the story's size. Phase 4 takes C5.

## Done items that hold

- D2a, D3, D4b, D5, D8a: `src/plan/search.test.ts` (phase 1).
- D4a: `src/game/planner-search.test.ts` (phase 2): 4 tools at most for each of the 16 kinds of result in the room one is in, most of them 1. Goals that need the other room are held to 4, 7 and 8, with *go*, *walk* and *run* counted as three.
- D6: the same test (phase 2), 46 goals in six worlds. Beside it, a one-off sweep (untracked, not kept as a test) compared the search as committed with the walk over 121 worlds and 17,788 goals, with no difference: single facts in six written worlds (three to five calls) and 36 drawn ones (three), and pairs of facts in 72 drawn worlds (four) and 7 more (five). Three of the pair worlds had no goal to ask. **The sweep is worth its minutes:** late in the phase it found a goal of three calls that the search called *none*, after the test and a full `verify` had passed. The estimate added up guesses that one call could settle together. `planner-search.test.ts` now holds that case.
- D9: `src/plan/specific.test.ts` (phase 3), with each of the three rules, and the next tool where the most specific can't be used. The sweep over 11 worlds and 3,185 goals after the change had no difference from the walk.
- D8b, D11: `src/plan/write-plan.test.ts` (phase 3), on the wizard's world.
- D10: `src/plan/order.test.ts` (phase 3): each order that a plan leaves was played.

## Closed files

- `src/plan/search.test.ts`
- `src/plan/search.ts`
- `src/plan/specific.ts`
- `src/plan/specific.test.ts`
- `src/plan/test-tools.ts`
- `src/plan/trial-copy.ts`
- `src/plan/order.ts`
- `src/plan/order.test.ts`
- `src/plan/write-plan.ts`
- `src/plan/write-plan.test.ts`
- `src/game/test-planned.ts`
- `src/generic-ui/host.ts`
- `src/generic-ui/foresee.ts`
- `docs/meta/generic-ui.md`
- `src/plan/relevance.ts`
- `src/game/test-walk.ts`
- `src/game/planner-search.test.ts`
- `src/game/trial-copy.test.ts`
- `src/game/descriptions.test.ts`
- `src/game/verbs.ts`
- `src/game/application.json`
- `src/generic-ui/manifest.ts`
- `src/interpret/fixtures/actions-wizard.txt`

## Clusters left

- C5 (D1, D2b, D7, D12, D13, D14, D15): landable. The planner, the command and the pages.

Forecast: 4 phases, the story's size. Phase 4 takes C5.

## Done items that hold

- D2a, D3, D4b, D5, D8a: `src/plan/search.test.ts` (phase 1).
- D4a: `src/game/planner-search.test.ts` (phase 2): 4 tools at most for each of the 16 kinds of result in the room one is in, most of them 1. Goals that need the other room are held to 4, 7 and 8, with *go*, *walk* and *run* counted as three.
- D6: the same test (phase 2), 46 goals in six worlds. Beside it, a one-off sweep (untracked, not kept as a test) compared the search as committed with the walk over 121 worlds and 17,788 goals, with no difference: single facts in six written worlds (three to five calls) and 36 drawn ones (three), and pairs of facts in 72 drawn worlds (four) and 7 more (five). Three of the pair worlds had no goal to ask. **The sweep is worth its minutes:** late in the phase it found a goal of three calls that the search called *none*, after the test and a full `verify` had passed. The estimate added up guesses that one call could settle together. `planner-search.test.ts` now holds that case.
- D9: `src/plan/specific.test.ts` (phase 3), with each of the three rules, and the next tool where the most specific can't be used. The sweep over 11 worlds and 3,185 goals after the change had no difference from the walk.
- D8b, D11: `src/plan/write-plan.test.ts` (phase 3), on the wizard's world.
- D10: `src/plan/order.test.ts` (phase 3): each order that a plan leaves was played.

## Closed files

- `src/plan/search.test.ts`
- `src/plan/search.ts`
- `src/plan/specific.ts`
- `src/plan/specific.test.ts`
- `src/plan/test-tools.ts`
- `src/plan/trial-copy.ts`
- `src/plan/order.ts`
- `src/plan/order.test.ts`
- `src/plan/write-plan.ts`
- `src/plan/write-plan.test.ts`
- `src/game/test-planned.ts`
- `src/generic-ui/host.ts`
- `src/generic-ui/foresee.ts`
- `docs/meta/generic-ui.md`
- `src/plan/relevance.ts`
- `src/game/test-walk.ts`
- `src/game/planner-search.test.ts`
- `src/game/trial-copy.test.ts`
- `src/game/descriptions.test.ts`
- `src/game/verbs.ts`
- `src/game/application.json`
- `src/generic-ui/manifest.ts`
- `src/interpret/fixtures/actions-wizard.txt`

## Clusters left

- C3 (D9): new `src/plan/specific.ts` with its test, `src/plan/search.ts`; the kinds from `data/packs/taxonomy/kinds.gloss` through `src/knowledge/read-pack.ts`
- C4 (D8b, D10, D11): new `src/plan/write-plan.ts` with its test, `src/generic-ui/host.ts` (475-621, 892-991), `src/generic-ui/foresee.ts`, `src/plan/read-plan.ts`, `src/plan/rehearse.ts`
- C5 (D1, D2b, D7, D12, D13, D14, D15): new `src/plan/planner.ts` with its test, `scripts/plan.ts`, `scripts/plan.test.ts`, `docs/meta/plan-planner.md`, `docs/meta/plan-executor.md`

## Open files

- `docs/meta/plan-planner.md`: `#search`, `#which-way`, `#order`, `#written` and `#world` say what is built. C5 adds what *no plan* means to a reader and the command, and rewrites the **Status:** line and the page's second paragraph (*What is here is how it finds the steps*).

## Facts

The search (`src/plan/search.ts`, `src/plan/relevance.ts`):

```ts
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };
export type Ground = { id: string; tool: UiFunction; call: ActionCall; kinds: ReadonlyMap<ActionTag, string>; step: Step };
export type Ended = { step: Ground; need: ActionEntry; wanted?: Wanted };
export type SearchAsking = {
  tools: readonly UiFunction[]; rules: Rules;
  doer: (application: string) => Value | undefined;
  copy: TrialCopy; goal: readonly Wanted[]; asking: Asking; limit?: number;
  banned?: (step: Ground) => Promise<string | undefined> | string | undefined;
};
export type Unmet = { wanted?: Wanted; for?: { step: Ground; need: ActionEntry } };
export type Outdone = { step: Ground; wanted: Wanted; by: readonly Ground[] };  // left to a more specific step
export type Searched = { looked: ReadonlyMap<UiFunction, readonly Wanted[]>; turned: Ended[]; states: number; outdone: Outdone[] } & (
  | { kind: "plans"; plans: Ground[][] } | { kind: "untold"; unmet: Unmet[] }
  | { kind: "banned"; bans: { step: Ground; ban: string }[] } | { kind: "none"; within?: number; unmet: Unmet[] });
export async function search(asking: SearchAsking): Promise<Searched>
export async function unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }): Promise<Unmet[]>
export const stepText: (step: Ground) => string  // give(wizard:player, wizard:bell, wizard:guard)
export function takesThing({ application, binding }: UiFunction, slot: ReturnType<typeof slotOf>, thing: Value): boolean
```

- `SearchAsking.takes` is gone: `takesThing` reads it off the binding.
- `plans` has each choice of steps once, in one order that works; `writePlan` finds the order that the text gets.
- `Step.things` has the money of *pays money* under the tag that the result gives it (O), though the call has only a noun there.
- `banned` is asked once for each step, when its needs first hold.
- **`looked` and `turned`** (for `make --why`): a tool is in `looked` when a step of it could be part of a way of the length that was reached, with what those ways take it for. `turned` has each other tool with a step that a need ended, one `Ended` for each. When the answer is `none` of any length, `looked` is empty and `turned` has them all. A tool whose steps were only too far away is in neither.
- **`word: true` on a parameter** (`ParamBinding`, `src/generic-ui/manifest.ts`) says that the string is a word for a kind of thing. *tell* and *make* have it, so *say book to the guard* is in plans: its step has the thing itself (the book) at O, and `call.entry.label` is `tell.call-word`. The binding's source is `src/game/application.json`, and `npm run wizard-pack -- --write` writes the pack's. After a change to the action lines, run `npm run pack-hashes -- --write` too.

The text (`src/plan/write-plan.ts`, `src/plan/order.ts`):

```ts
export type WriteAsking = Pick<SearchAsking, "copy" | "goal" | "rules" | "asking" | "tools"> & {
  things: readonly Known[];  // src/plan/first-copy.ts: { thing: Value; noun?: Term }; thing.name is its name word
  session: Session<Entity> & { host: UiHost }; when: { now: number; zone: string } };
export type WrittenPlan =
  | { kind: "written"; text: string; sentences: PlanSentence[]; ordered: Ordered; steps: { step: Ground; row: StepRow }[]; rehearsal: Rehearsal }
  | { kind: "alike"; thing: Value; others: Value[] } | { kind: "misread"; step?: Ground; why: string };
export async function writePlan(plan: readonly Ground[], asking: WriteAsking): Promise<WrittenPlan>
export function bansIn(asking): (step: Ground) => Promise<string | undefined>  // for SearchAsking.banned; the rules' texts
export function rulesOf(records, tables, kinds?: readonly { id: string; text: string; readings: readonly Reading[] }[]): Rules  // trial-copy.ts
export async function planned(things: readonly ThingSpec[], rulesOf: (records) => Rules, ...policy: string[]): Promise<Planned>  // src/game/test-planned.ts
```

- `kinds` of `rulesOf` takes the entries of the taxonomy pack as they are: `readPack("taxonomy", tables).entries`. C5 passes them for a real store.
- `Known` needs a noun for every thing of a plan: `writePlan` and `bansIn` throw on one without. The step's own values have no name word, so names come from `things`.
- `rehearsal` is what `formatRehearsal` prints, with the most calls. Steps after one that has yet to find a thing are `later`: the rehearsal can't check them, and the copy's facts alone say that their words fit nothing else.
- `planned(...)` gives `find`, `write`, `wanted`, `calls` (each tool called) and `engine`: C5's test of D7 and D12 can run each plan in its engine.
- `tmp/scratch/try-write.ts` (untracked) writes plans over the sandbox: `npx --no-install tsx tmp/scratch/try-write.ts "guard holds" "zezuyon dual vewal hwuvul."`.
- Writing one plan takes 50 to 550 ms, most of it in the orders played, so of the nine level ways with two moves C5 should write only what it shows.
- **A thing to be made** is found only when the copy has it, as not existing (`introduced` in `src/game/test-copy.ts` does this for tests). The planner's first copy has none, so with a hidden book and no magnifier in the world it would say *no plan of any length*, though making a magnifier gives one. C5 has to settle this, or the answer is wrong: for instance put in one thing for each kind that a need names by a noun and a tool makes from a word, with what it is like left unknown, so that the answer is `untold` and names the need.
- **Measured on the sandbox** (18 things, closed copy, a third of all facts that a tool's result states, with other runs going at once): the longest shortest plan is of seven calls, *the teacher holds the book*, 5.8 s on its own, 79 states, 9 tools. *I hold the book* takes six calls, 4.3 s in a run under the profiler, before the last fix. Most goals take well under a second. No goal there ran into the limit of 8. The most tools looked at was 10, and 11 where a magnifier can also be made (*the book burns*).
- `go`, `walk` and `run` are level in every plan with a move, so a plan with two moves comes in nine ways. C5 has to show that without printing nine plans in full.
- `src/game/test-walk.ts` exports `walk`, `done`, `act`, `acts`, `rules`, `lex`, `tables`, `show` and `stepOf`. `walk(start: World, goals: readonly (readonly Goal[])[], most: number, made?: string): { least: (number | undefined)[]; whole: boolean; states: number }`, and `Goal` is `{ kind: Kind; of: readonly EntityId[]; so: boolean }`.
- The host finds a thing by a name word, or by a noun with adjectives (`Adapter.find`), and by a query for a described one. So a plan can tell two bells apart by a quality alone. A later step can point back with a tag (`dwol`, then `dwor`).
- Scratch probes (untracked): `tmp/scratch/probe-search.ts` (goals on the sandbox, with times and what each tool was looked at for), `tmp/scratch/sweep.ts` (the planner beside the walk; `seed1-12` draws worlds, `PAIRS=60` asks pairs, `MOST=4` sets the calls; read its logs only once every run has ended) and `tmp/scratch/big.ts` (times over the sandbox). It was run again after C3.

## Decisions settled

- **Needs are read off the copy, and the solver confirms the plan found** (autonomous, code shape). A need the copy can't tell counts as unmet, and the answer is then `untold`. The solver is not yet asked such a need with a store's rules: C5 can pass them in `asking.log`, but only the confirmation reads them.
- **What is missing is worked back from in each state the search reaches,** and not once from the start (autonomous, code shape), since a step can end a need that held.
- **What would keep a step from ending something is wanted too** (autonomous, code shape), where a way that could still follow needs it. Without it the search says *no plan* where one exists; `search.test.ts` has the case.
- **The bound goes up one call at a time,** and what could not fit in it is not looked into (autonomous, code shape). The default stays 8 calls, from the measurements above.
- **The estimate never adds guesses up** (autonomous, code shape): only its longest chain counts what nobody has looked into yet, since one call may settle several guesses.
- **The limit on tools looked at** (autonomous, the number a test holds): 4 for each kind of result, as the epic measured. A goal in the other room has its own higher limit, since every act now needs sight, which the epic's count did not have.
- **A room is not found by a search** (autonomous, a line of a description). The planner would otherwise *find* the hall to see it, and then unmake it. The wizard's lines have `find.needs-thing`, and the game's handler refuses it.
- **What a tool makes from a word alone is a new thing** (autonomous, code shape), so a thing that the first copy has is never made. No line *A makes O only if O does not exist* was added: with it alone, unmaking a bell and making one would count as the same bell.
- **The walk grows each thing once** (autonomous, test). A thing grown twice drops from the hand, which no line says (`NO_LINE` in `trial-copy.test.ts`).
- **Level ways are all given, and the person picks with a flag** (autonomous, script flags). `--out` writes nothing while several are level and none was picked, since the epic says that the planner does not choose.
- **A goal about a thing that no application knows is answered as that,** and never as *no plan* (autonomous, following the epic: what isn't known is never taken as false).
- **More specific is judged on a copy that holds only the needs of one tool** (autonomous, code shape): the other one takes as much when all of its needs hold there, by the rules too. A need that only one of the two has, such as the magnifier in hand, narrows it as a kind does.
- **A more specific tool counts as usable only within the limit of calls,** and the ways left are then compared by their calls alone (autonomous, following the epic's order of the three rules). So a shorter way that does without that job can win.
- **One sentence holds one row of ordered steps at most** (autonomous, the grammar has no second one): where two would stand side by side, all that waits for nothing comes first, and then the rest.
- **Things are told apart by what no act changes** (autonomous, code shape), and not by where they are or who holds them. *The bell that the guard holds* would need a query that the gate may refuse; it is in `follow-ups.md`.

## Decisions for the user

None.
