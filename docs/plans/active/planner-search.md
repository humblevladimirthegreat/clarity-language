# Handoff: planner-search

**Status:** IN PROGRESS, 2026-12-27, phase 1 done
**Landable cut:** C1: D2a, D3, D4b, D5 and D8a hold through it

## Work map

Done items, in the order of the story's list:

- D1 (`make "GOAL" --app wizard`, `--out`, a goal that already holds): C5, open
- D2 (works back from the goal; `make --why`): D2a the search C1, holds; D2b `--why` C5, open
- D3 (a need that no tool brings about ends that way first): C1, holds
- D4 (the number of tools looked at, and 200 tools beside them): D4a the wizard's kinds of result C2, open; D4b the 200 tools C1, holds
- D5 (shortest first, up to N; *no plan of any length* and *of N calls*; unmet needs named): C1, holds; its default is a guess until C2 measures it
- D6 (30 goals beside a plain walk): C2, open
- D7 (each plan runs through the executor and the goal then holds): C5, open
- D8 (bans): D8a the search goes round one C1, holds; D8b the gate asked C4, open
- D9 (most specific, fewest calls, level): C3, open
- D10 (steps in either order): C4, open
- D11 (read back and rehearsed, two bells): C4, open
- D12 (no tool that acts is called; no application named): C5, open
- D13 (`plan-planner.md`, `plan-executor.md#command`): C5, open
- D14 (`npm test`): C5, open
- D15 (`npm run verify -- --changed`): C5, open

Clusters:

- C1 (D2a, D3, D4b, D5, D8a): landable. Done in phase 1.
- C2 (D4a, D6): landable. The plain walk over the game's own world, and the goals.
- C3 (D9): landable. Which way when several work.
- C4 (D8b, D10, D11): landable. The plan's text, the gate's word on a step, the read-back.
- C5 (D1, D2b, D7, D12, D13, D14, D15): landable. The planner, the command and the pages.

Forecast: 4 phases, the story's size.

## Done items that hold

- D2a, D3, D4b, D5, D8a: `src/plan/search.test.ts` (phase 1), on small descriptions of its own. Only C2's walk can show that the search misses no plan in the wizard's world; nothing has checked that yet.

## Closed files

- `src/plan/search.test.ts`

The two modules of C1 are not closed: C2 is there to find their faults, and C3 adds the choice.

## Clusters left

- C2 (D4a, D6): new `src/game/test-walk.ts`, new `src/game/planner-search.test.ts`, `src/game/trial-copy.test.ts` (its `Act`, `done`, `ctxOf`, `makes` and `acts` move to `test-walk.ts`), `src/game/test-copy.ts`, `src/plan/search.ts`, `src/plan/relevance.ts`; for `tell` and `make`, `src/generic-ui/manifest.ts`, `src/generic-ui/values.ts` and `data/packs/wizard/tools.binding.json`
- C3 (D9): new `src/plan/specific.ts` with its test, `src/plan/search.ts`; the kinds from `data/packs/taxonomy/kinds.gloss` through `src/knowledge/read-pack.ts`
- C4 (D8b, D10, D11): new `src/plan/write-plan.ts` with its test, `src/generic-ui/host.ts` (475-621, 892-991), `src/generic-ui/foresee.ts`, `src/plan/read-plan.ts`, `src/plan/rehearse.ts`
- C5 (D1, D2b, D7, D12, D13, D14, D15): new `src/plan/planner.ts` with its test, `scripts/plan.ts`, `scripts/plan.test.ts`, `docs/meta/plan-planner.md`, `docs/meta/plan-executor.md`

## Open files

- `src/plan/search.ts`: `MOST_CALLS` (8) is a guess: set it from C2's times. In C3, `search` gives every shortest way; the choice between tools goes on top, and a more specific tool may need a longer way than the shortest.
- `src/plan/relevance.ts`: the number of tools looked at is too high for D4a (*Facts*).
- `docs/meta/plan-planner.md`: `#search` says how the search works as built. C5 adds how it chooses, what *no plan* means to a reader, and the command, and rewrites the **Status:** line.

## Facts

The search (`src/plan/search.ts`, `src/plan/relevance.ts`):

```ts
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };
export type Ground = { id: string; tool: UiFunction; call: ActionCall; step: Step };
export type SearchAsking = {
  tools: readonly UiFunction[]; rules: Rules;
  doer: (application: string) => Value | undefined;
  takes: (tool: UiFunction, slot: Slot, thing: Value) => boolean;
  copy: TrialCopy; goal: readonly Wanted[]; asking: Asking; limit?: number;
  banned?: (step: Ground) => Promise<string | undefined> | string | undefined;
};
export type Unmet = { wanted?: Wanted; for?: { step: Ground; need: ActionEntry } };
export type Searched = { looked: ReadonlyMap<UiFunction, readonly Wanted[]>; turned: Ended[]; states: number } & (
  | { kind: "plans"; plans: Ground[][] } | { kind: "untold"; unmet: Unmet[] }
  | { kind: "banned"; bans: { step: Ground; ban: string }[] } | { kind: "none"; within?: number; unmet: Unmet[] });
export async function search(asking: SearchAsking): Promise<Searched>
export async function unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }): Promise<Unmet[]>
export const stepText: (step: Ground) => string  // give(wizard:player, wizard:bell, wizard:guard)
```

- `plans` has each choice of steps once, in one order that works. The same steps in another order count as the same way, so C4 has to find which orders work by playing them (`played`).
- `Step.things` has the money of *pays money* under the tag that the result gives it (O), though the call has only a noun there.
- `banned` is asked once for each step, when its needs first hold.
- A tool is in `looked` once a step of it passes every need that no tool can change. One that such a need ended every time is in `turned`.
- **Measured on the sandbox** (18 things, closed copy, one run each): *the guard holds the magnifier* 0.2 s, 3 states, 2 tools looked at (`give`, `carry`). *I am in the study* 0.5 s, 15 states, 9 tools (go, walk, run, give, carry, pay, find, open, unmake). *The teacher holds the bell* (4 calls) 1.3 to 1.8 s, 64 states, 11 tools. *The guard holds the table* 1 ms, no plan of any length, on `carry.needs-able`.
- **D4a is not met by these numbers:** the epic measured 4 of 23 at most. Most of the extra ones are wanted for a cause of a place rule: *I am in the study* is worked back to *I am at X* and *X is in the study* for each X, which takes in `carry`, `give`, `pay` and `find`, and to *the hall does not exist*, which takes in `unmake`. Putting the cause about the thing itself first changed nothing (tried and taken out). Not tried: looking first at only the makers that a two-call way could use, or leaving out a cause that the first copy shows no step can reach.
- **`tell` and `make` are in no plan yet.** Both take the English word of a kind (`as: "string"`), and `written` gives a handle no string. So *I hold the book* finds no plan, though saying *book* to the guard is one. The planned fix is a mark on the parameter in the binding that says the text is the word of the thing's kind.
- **`make` lacks a need:** no line says that O does not exist yet, so once `make` can be called, the search would *make* a thing that is there. The game makes another one. The line belongs in `src/interpret/fixtures/actions-wizard.txt`, and the pack is written from it.
- The walk for C2: `done(act, structuredClone(world))` in `src/game/trial-copy.test.ts` plays one act on a plain-data world and says `"ok"` or why not. `copyOf(world, lex, kinds, rules)` is the closed copy of a world, and `introduced` what a thing to be made is like.
- The host finds a thing by a name word, or by a noun with adjectives (`Adapter.find`), and by a query for a described one. So a plan can tell two bells apart by a quality alone. A later step can point back with a tag (`dwol`, then `dwor`).
- `judge` in `src/generic-ui/host.ts` has the gate's finding on a call with its values given, and is not exported; `foresee` needs a command's reading, and gives no ruling on a thing that can't be found yet.
- The scratch probe is `tmp/scratch/probe-search.ts` (untracked): goals on the sandbox, with times, states and what each tool was looked at for.

## Decisions settled

- **Needs are read off the copy, and the solver confirms the plan found** (autonomous, code shape). A need the copy can't tell counts as unmet, and the answer is then `untold`. The solver is not yet asked such a need with a store's rules: C5 can pass them in `asking.log`, but only the confirmation reads them.
- **What is missing is worked back from in each state the search reaches,** and not once from the start (autonomous, code shape), since a step can end a need that held.
- **What would keep a step from ending something is wanted too** (autonomous, code shape). Without it the search says *no plan* where one exists; `search.test.ts` has the case.
- **The bound goes up one call at a time,** and what could not fit in it is not looked into (autonomous, code shape).
- **Level ways are all given, and the person picks with a flag** (autonomous, script flags). `--out` writes nothing while several are level and none was picked, since the epic says that the planner does not choose. `go`, `walk` and `run` take the same things, so they are level in every plan with a move.
- **A goal about a thing that no application knows is answered as that,** and never as *no plan* (autonomous, following the epic: what isn't known is never taken as false).

## Decisions for the user

None.
