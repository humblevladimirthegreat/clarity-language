# planner-standing

**Status:** IN PROGRESS, 2026-12-27, phase 2 done: C1 and C2 are built, and nothing calls them yet  
**Landable cut:** C2: no Done item holds in full through it, since `make` does not take the instructions yet

## Work map

- D1: C1, C4. Reading what is in force: done. `make` takes it from the policy and the log: C4.
- D2: C2, C3, C4. What is owed at each step: done. The plan has the act: C3. The answer names it: C4.
- D3: C2, C3. Done on a step, with a test of each kind; C3 asks the solver for each plan found.
- D4: C2, C4. Counts as met: done (`so: "unknown"`). The answer says so: C4.
- D5: C2, C3. No act that an instruction asks for sets one off: done on steps, with a test of two that would; C3 has the same on a plan.
- D6: C3, C4. A required act that is banned or can't be done keeps its step out of every plan.
- D7: C1, C4. Told apart (`logIts`): done. `make` says so: C4.
- D8: C1, C4. Named with why (`unread`): done. In the answer: C4.
- D9: C5. Stored methods and the policy file are unchanged after planning.
- D10: C5. `docs/meta/plan-planner.md` shows the sentences that work, with their English, and what isn't covered.
- D11: C5. `npm test`
- D12: every cluster. `npm run verify -- --changed`

- C1 (D1, D7, D8): landable. Built in phase 2.
- C2 (D3, D4, D5): landable. Built in phase 2.
- C3 (D2, D5, D6), 81k: landable. The search, the order and the replays carry what is owed.
- C4 (D1, D2, D4, D6, D7, D8), 84k: landable. Plans that deal with what isn't known, the reasons, the answer's text, and `make`.
- C5 (D9, D10, D11), 48k: landable. Plans with instructions run in the wizard's world and held to a walk over every call; the page.

Forecast: 5 phases, as at phase 1: C3; C4; C5 with the landing.

## Done items that hold

None in full. The parts that hold: D1, D7 and D8 as read from a log (`src/plan/standing.test.ts`), D3, D4 and D5 on a step (`src/plan/owed.test.ts`).

## Closed files

- `src/plan/standing.ts`, `src/plan/standing.test.ts`, `src/plan/owed.ts`, `src/plan/owed.test.ts`
- `src/plan/look-ahead.ts`, `src/plan/trial-copy.ts`, `src/plan/sayings.ts`
- `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`, `src/interpret/actions.ts`, `src/closed-roots.ts`

## Clusters left

- C3 (D2, D5, D6): `src/plan/search.ts:240-469` and `:586-621`, `src/plan/relevance.ts:213-591`, `src/plan/order.ts:23-79`, `src/plan/follow.ts:19-64`, `src/plan/search.test.ts`
  - A state is over when the goal holds and nothing is owed. So `goals`, one list for the whole search now, becomes the goals of a state: the goal, and for each act owed there a point that this act leads to. The estimate stays a lower bound, since it leaves out what is not owed yet.
  - A step that lacks an act before it goes into `kept`, as what would keep a step from ending something does: `{ point, node }`, with the point of that act.
  - A ban under a condition ends the step in the states where the condition is so or can't be told, and its opposite is wanted there, by `kept` too.
  - No plan: search again without the instructions, as for `banned` (`:607`), and name those that the way found there sets off, with the ban or the need that ends their act.
  - A step with a `lacks` or a `barred` can't be taken. A state is over when the goal holds and `isClear(copy)`. What is still to be done there: each `owed` due, and the `owes` of a `did`; a `lacks` in a `did` can only be settled by the step that the act was for.
  - `hasComeTrue` for each `Time` in `set` of a plan that was found: its *no* means that the copy and the solver differ, as for `unconfirmed`.
- C4 (D1, D2, D4, D6, D7, D8): `src/plan/unknowns.ts:104-190`, `src/plan/reasons.ts`, `src/plan/planner.ts:82-150`, `src/plan/format-planned.ts`, `src/plan/planner.test.ts`, `scripts/plan.ts:247-283`, `scripts/plan.test.ts`
  - `heldTo` takes a plan only when nothing is owed at the end of any world.
  - A reason `{ instruction, step }` for an added step. The answer names the instruction by its own words, as a ban is.
  - Below the steps: what only the run can tell, what can't be read and why, what nothing here can bring about, what the run's record does already, and each instruction that an added act would have set off.
  - `make` gives the policy's turns to `makePlan` beside the session's log and the store's.
  - `makePlan` calls `standingIn` on a log of the policy's turns and then the session's, `withThings` on each instruction, and puts the result on `Rules.instructions`, in that order (`Time.of` is the place in that list).
  - `thingOf` for a word: `actingIn(...).refer` (`src/plan/goal.ts:47`) makes *I* and *you* both the one who acts, which is wrong here. *I* in an instruction is whoever said it (`entry.speaker`), so ask `host.refer(word.term, { reading: word.reading, session, side: "target", entry })` for it, as `src/plan/first-copy.ts:206-214` does. *You*, and the host's own name, are the one who acts.
  - An act or a log whose doer (the place `{ role: ROLE.subject }`, or `LogIt.doer`) turns out not to be the one who acts is named with `SOMEBODY_ELSE`. A doer that is a tag of the condition is known only at each `Time`.
  - A word that nothing is found for (`lost`) names the instruction as one that can't be read, with that word.
  - Nothing here can bring about: no tool's act fits a `deed` of the condition, and no key of its `said` is in `rules.results` or a tool's `gives`. That also catches a role left out of a state (*a book is held* has another key than *A holds a book*).
- C5 (D9, D10, D11, D12): `src/game/planner-standing.test.ts` (new), `src/game/test-walk.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md:134-147`
  - Plans with instructions run in the game as `src/game/planner-unknowns.test.ts` runs its own, and held to a walk over every call that also keeps the instructions.
  - Add `<a id="standing"></a>` to the page, and point the headers of `standing.ts` and `owed.ts` at it.

## Open files

None.

## Facts

- **What can be said** (probed 2026-12-27 with `reading` and `parse`). An instruction is one say word over the whole thought (`hwovol`, `hwovom`, `hwuvol`), then the act, then `thohem blarl` (*if*), `habam blarl` (*before*) or `halam blarl` (*after*) and the condition as the next sentence. The *if* is a frame `overlay:clause_hinge:stance` with `gloss: "if"`, whose `hosted` clause is the condition; *before* and *after* are a detail of the claim, keys `overlay:clause_hinge:*:before` and `overlay:clause_hinge:*:after`. A ban has `hwovul`. A standing order is `yol … hual thohem blarl …`. *If you do anything* is `thohem blarl zezuyon var.`
- **Any thing, anyone** is `dar`, `zar`, `bar`, or the role left out; `dual` is *everything* and not *anything*. A noun (`dumewel`, `beyel`) is any one of its kind, and `beyer` is the `beyel` of the act.
- A say word after `blarl` belongs to the condition, so with a clause as its condition only *say over if* can be said.
- *No longer* comes before the say word: `huvum hwuvol …`. After it, it takes nothing back.
- **The gate** names such a rule on every act as `a condition or ground under a say word`, and a rule with `habam` or `halam` as `joinSeries:and (dropped)`; its answer for the act does not change.
- **The gate, on a rule with `dar` or a noun in its act:** `frameCombination (noRow)`, for a requirement and a ban alike. A command: `a command or prohibition states no say`. `CallMade.unreadRules` has these as `{ text, why }`.
- **The policy comes first:** the gate reads `[...policy, ...session.log.entries]`, numbered anew (`src/generic-ui/host.ts:483`).
- `standingIn` needs a log with its whole window, and throws on one without.
- **What C3 to C5 call:**

```ts
// src/plan/standing.ts
export type Word = { term: Term; reading: Reading };
export type Filler<T> = { tag: ActionTag } | { one: T } | { kind: string | undefined }; // a thing of the condition, one thing, or any one
export type Deed<F> = { verb: string | undefined; places: readonly { place: RolePlace; by: F }[] }; // verb: verbKey, or any act
export type Condition<T> = { named: Tagged<T>; kinds: Tagged<string>; parts: readonly { sentence: Reading; tagOf: ReadonlyMap<Term, ActionTag>; said: readonly Clause[]; deed?: Deed<{ tag: ActionTag }> }[] };
export type Instruction<T = Word> = { text: string; entry: LogEntry; requires: boolean; when: "if" | "before" | "after"; deed: Deed<Filler<T>>; condition: Condition<T> };
export type LogIt = { text: string; entry: LogEntry; doer?: Word };
export type Standing = { instructions: Instruction[]; logIts: LogIt[]; unread: { text: string; why: string }[] };
export const SOMEBODY_ELSE: string;
export function standingIn(log: Log): Standing;
export async function withThings(instruction: Instruction, thingOf: (word: Word, entry: LogEntry) => Promise<Value | undefined>): Promise<Instruction<Value> | { lost: Word[] }>;
// src/plan/trial-copy.ts
export type Time = { of: number; tags: Tagged<Value>; so: Truth }; // of: the place in Rules.instructions
export type Due = ({ kind: "owed" | "barred" } & Time) | { kind: "did"; as: readonly Time[]; owes: readonly Time[]; lacks: readonly Time[] };
// TrialCopy has `dues: readonly Due[]`, which stateKey tells apart; Rules has `instructions?: readonly Instruction<Value>[]`
// src/plan/owed.ts
export type Obeyed = { dues: readonly Due[]; set: readonly Time[]; lacks: readonly Time[]; barred: readonly Time[] };
export const isClear = ({ dues }: Pick<TrialCopy, "dues">): boolean;
export function filledBy(copy: TrialCopy, deed: Deed<Filler<Value>>, step: { act: ActionRecord; things: Tagged<Value> }, tags: Tagged<Value>): Tagged<Value> | undefined; // undefined: not that act
// src/plan/look-ahead.ts
export type Played = Revised & { beyond: readonly ActionEntry[] } & Pick<Obeyed, "set" | "lacks" | "barred">;
export function played(copy: TrialCopy, step: Step, rules: Rules): Played;
export async function hasComeTrue(after: TrialCopy, step: Step, instruction: Instruction<Value>, tags: Tagged<Value>, asking: Asking, asked?): Promise<Truth>;
// src/plan/sayings.ts
export function verbKey(verb: Term): string | undefined;
// src/plan/relevance.ts
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };
export type Ground = { id: string; tool: UiFunction; call: ActionCall; kinds: ReadonlyMap<ActionTag, string>; step: Step };
export function shapesOf(tool: UiFunction): CallShape[]; // every way to call a tool
```

- To find the call for a required act: for each `shapesOf(tool)`, `filledBy` with a step of candidate things, and the `Time`'s tags. `usesOf` in `src/plan/methods.ts:77` knows a thing by its tag or noun, not by a name, so it doesn't serve here.
- `src/plan/owed.test.ts` has `rulesOf(texts)`, which binds instructions to the things of `test-tools.ts`, to copy for the tests of C3.

## Decisions settled

- **Which sentences are instructions** (autonomous, following the grammar): a rule or a person's say over the whole thought, and a standing order with `hual thohem blarl`. `more-occasions.md#occasions-vs-a-dependent-when` teaches the order as *done each time the condition comes true*, which is what this story builds.
- **_If_ and _after_ both put the act after the step, _before_ puts it before** (autonomous, following the grammar): an *if* has come true only once the step is done, as for a standing order. The act may come at any place after it, and each time the condition comes true has an act of its own.
- **A ban under a condition is covered too** (autonomous, following the grammar), since the grammar says it with the same words.
- **What is owed is a fact of the trial copy** (autonomous, code shape), so that every replay carries it: the search, the orders, the worlds of what isn't known, the reasons. The copy is read for when a condition comes true, and the solver confirms it for each plan found, as it does for the needs. Adding the acts to a finished plan was the other way; it would compare ways by calls that leave the added ones out, and could not go round an act that can't be done.
- **The act that an instruction asks for sets off nothing; a step that makes it possible is a step like any other** (autonomous): the first is what *no added step sets off an instruction* says, and the second is an act that the person asked to hear of.
- **An instruction whose condition nothing here can bring about is named** (autonomous): a word that no tool uses would otherwise be missed without a sign.
- **A noun under a say word is part of the act** (autonomous, following the grammar), so a later say of the same act takes it back, as in a command.
- **What only custom asks for (`hwuvor`), and whose say it is, make no difference** (autonomous): each is a requirement or a ban by its answer.
- **A ban** (autonomous): with *if*, the act is forbidden while things are so, or from then on when the condition is an act; with *after*, from then on; with *before*, the step that the condition comes true at can't be taken once the act was done.
- **An act that fits a *before* sets off what it would by itself until the step it was for is done** (autonomous): only then is it known to be what the instruction asked for.
- **_Somebody_ in one sentence of a condition may be who another sentence names** (autonomous): two tags of a description are two things, and that would miss an instruction without a sign.
