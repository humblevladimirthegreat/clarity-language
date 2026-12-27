# planner-standing

**Status:** IN PROGRESS, 2026-12-27, phase 1 done: the map, the wording and the design; no code yet  
**Landable cut:** none (no cluster is built yet)

## Work map

- D1: C1, C4. `make` takes the instructions in force from the policy and the log; a withdrawn one does nothing.
- D2: C2, C3, C4. The required act is in the plan, before or after its step, and the answer names the instruction and the step.
- D3: C2. The condition is asked of the solver on the trial copy: the act, the kind of thing, who gets it, what the act causes.
- D4: C2, C4. A condition that only the run can tell counts as met, and the answer says so.
- D5: C2, C3. No added step sets off an instruction; a test with two that would set each other off.
- D6: C3, C4. A required act that is banned or can't be done keeps its step out of every plan; another way is found, or the answer names the instruction.
- D7: C1, C4. *Log it* adds nothing and `make` says so; one that names a place adds the act.
- D8: C1, C4. An instruction that can't be read is named with why.
- D9: C5. Stored methods and the policy file are unchanged after planning.
- D10: C5. `docs/meta/plan-planner.md` shows the sentences that work, with their English, and what isn't covered.
- D11: C5. `npm test`
- D12: every cluster. `npm run verify -- --changed`

Clusters, in order, with their sizes by `outline --cluster`:

- C1 (D1, D7, D8), 44k: landable. Which sentences are instructions, read into `src/plan/standing.ts`; a rule over an *if* can be withdrawn (`src/interpret/in-force.ts`).
- C2 (D3, D4, D5), 49k: landable. When a condition comes true at a step, as facts of the trial copy; the solver confirms it.
- C3 (D2, D5, D6), 81k: landable. The search, the order and the replays carry what is owed.
- C4 (D1, D2, D4, D6, D7, D8), 84k: landable. Plans that deal with what isn't known, the reasons, the answer's text, and `make`.
- C5 (D9, D10, D11), 48k: landable. Plans with instructions run in the wizard's world and held to a walk over every call; the page.

Forecast: 5 phases (the map; C1 and C2; C3; C4; C5 with the landing), as the story's size says. The map took the whole of phase 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D7, D8): `src/plan/standing.ts` (new), `src/plan/standing.test.ts` (new), `src/interpret/in-force.ts:49-94`, `src/interpret/in-force.test.ts`, `src/interpret/actions.ts:174-180`
  - In `WITHDRAWALS`, a row `{ role: "act", key: "overlay:clause_hinge:stance", on: "wordFamily:say" }` with its anchor and why: the condition is then part of what is compared (`sameActs`), so *no longer* over the same rule withdraws it, and over a rule with another condition does not. Not through `riders`: what rides is left out of the comparison. An act with a noun under a say word also has a `slot:newMember` frame, whose row is `on: "edge:force"` alone, so see that such a rule can be withdrawn too.
  - `standing.ts` reads the instructions in force. Each has its text, whether it requires or bans, *before* or *after*, the act and the condition, both by names in place of things: a name for each term that means one thing (resolved later, as `makePlan` resolves the goal's terms), and one for each open term, with its kind when it is a noun. `beyer` has the name of the `beyel` it resumes.
  - Left out, each with why: an act that somebody else does, a condition with *while* or another hinge, a condition or an act that `saidIn` can't take apart, a condition that is a noun and no sentence, more than four things in a condition.
  - An instruction to write or record (*write*, *record*, *camcorder* on `-m`) that names no thing and no place is one to log. One that does is an act like any other.
- C2 (D3, D4, D5): `src/plan/owed.ts` (new), `src/plan/owed.test.ts` (new), `src/plan/look-ahead.ts:111-161`, `src/plan/trial-copy.ts:25-57`
  - `played` takes `rules` everywhere, so the instructions go on `Rules`, and what is owed is a fact of the copy it returns.
  - An instruction comes true at a step for each way to fill its condition that is so after the step (the act itself counts as so) or can't be told, that was not so before, and in which something rose: from no to unknown, from unknown to yes. So a state that nobody can tell and the step doesn't touch sets nothing off, and one that held already doesn't either.
  - Find the ways from what the step changed: the act and each fact that differs. Then fill the rest by `waysIn` with `maybe`. The act fits by its verb's root and by each role the condition names, so *gives a thing* fits *gives a thing to somebody*. Asking *does somebody hold a thing* as a whole would hide a second one, since somebody always does.
  - *After*: the act is owed. *Before*: the act had to be done already, one for each time, else the step can't be taken yet and `played` says what it lacks. An act that settles something owed sets off nothing.
  - The solver is asked of each way for a plan that was found, as `unconfirmed` (`src/plan/search.ts:516`) does for needs. Its *no* or *yes* against the copy is never passed over; its *unknown* counts as met and is told.
- C3 (D2, D5, D6): `src/plan/search.ts:240-469` and `:586-621`, `src/plan/relevance.ts:213-591`, `src/plan/order.ts:23-79`, `src/plan/follow.ts:19-64`, `src/plan/search.test.ts`
  - A state is over when the goal holds and nothing is owed. So `goals`, one list for the whole search now, becomes the goals of a state: the goal, and for each act owed there a point that this act leads to. The estimate stays a lower bound, since it leaves out what is not owed yet.
  - A step that lacks an act before it goes into `kept`, as what would keep a step from ending something does: `{ point, node }`, with the point of that act.
  - A ban under a condition ends the step in the states where the condition is so or can't be told, and its opposite is wanted there, by `kept` too.
  - No plan: search again without the instructions, as for `banned` (`:607`), and name those that the way found there sets off, with the ban or the need that ends their act.
- C4 (D1, D2, D4, D6, D7, D8): `src/plan/unknowns.ts:104-190`, `src/plan/reasons.ts`, `src/plan/planner.ts:82-150`, `src/plan/format-planned.ts`, `src/plan/planner.test.ts`, `scripts/plan.ts:247-283`, `scripts/plan.test.ts`
  - `heldTo` takes a plan only when nothing is owed at the end of any world.
  - A reason `{ instruction, step }` for an added step. The answer names the instruction by its own words, as a ban is.
  - Below the steps: what only the run can tell, what can't be read and why, what nothing here can bring about, what the run's record does already, and each instruction that an added act would have set off.
  - `make` gives the policy's turns to `makePlan` beside the session's log and the store's.
- C5 (D9, D10, D11, D12): `src/game/planner-standing.test.ts` (new), `src/game/test-walk.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md:134-147`
  - Plans with instructions run in the game as `src/game/planner-unknowns.test.ts` runs its own, and held to a walk over every call that also keeps the instructions.

## Open files

None yet.

## Facts

- **What can be said** (probed 2026-12-27 with `reading` and `parse`). An instruction is one say word over the whole thought (`hwovol`, `hwovom`, `hwuvol`), then the act, then `thohem blarl` (*if*), `habam blarl` (*before*) or `halam blarl` (*after*) and the condition as the next sentence. The *if* is a frame `overlay:clause_hinge:stance` with `gloss: "if"`, whose `hosted` clause is the condition; *before* and *after* are a detail of the claim, keys `overlay:clause_hinge:*:before` and `overlay:clause_hinge:*:after`. A ban has `hwovul`. A standing order is `yol … hual thohem blarl …`. *If you do anything* is `thohem blarl zezuyon var.`
- **Any thing, anyone** is `dar`, `zar`, `bar`, or the role left out; `dual` is *everything* and not *anything*. A noun (`dumewel`, `beyel`) is any one of its kind, and `beyer` is the `beyel` of the act.
- A say word after `blarl` belongs to the condition, so with a clause as its condition only *say over if* can be said.
- **The gate** names such a rule on every act as `a condition or ground under a say word`, and a rule with `habam` or `halam` as `joinSeries:and (dropped)`; its answer for the act does not change.
- `inForceReport` can't withdraw a rule over an *if*: the hinge frame leaves both readings `unplaced`. A rule with *before* or *after* is withdrawn already.

- **Not tried yet:** the solver's answer to a condition when the step's act is among the facts, and what the verb of `zezuyon var` is in a reading. Probe both before C2.
- **The gate, on a rule with `dar` or a noun in its act:** `frameCombination (noRow)`, for a requirement and a ban alike. A command: `a command or prohibition states no say`. `CallMade.unreadRules` has these as `{ text, why }`.
- **The policy comes first:** the gate reads `[...policy, ...session.log.entries]`, numbered anew (`src/generic-ui/host.ts:483`).
- **Give a log its whole window** when asking what is in force: with `{ window: 0 }` only the last turn has readings.
- **Declarations that C1 and C2 call:**

```ts
// src/interpret/in-force.ts
export function inForceReport(log: Log, pick: (reading: Reading, entry: LogEntry) => boolean, options: InForceOptions = {}): InForceReport; // { inForce: Reading[]; withdrawn: Withdrawal[]; unplaced: Reading[] }
// src/interpret/actions.ts, private: a clause alone, or each of an *and* list of them
function together(clause: Reading | undefined): Reading[] | undefined;
export type ActionTag; // the vowel of A, O, E or U
export type Tagged<T>; // what stands for each tag
// src/plan/sayings.ts
export type Saying = { key: string; sites: readonly Site[]; claim: Claim; frames: readonly Frame[] };
export type Said<T> = { says: Saying; of: readonly T[]; so: boolean };
export function saidIn(whole: Claim, frames: readonly Frame[]): Said<Term>[] | undefined;
export function kindOf(term: Term): string | undefined;
// src/plan/trial-copy.ts
export type Truth = "yes" | "no" | "unknown";
export type Fact = { says: Saying; of: readonly Value[]; so: Truth };
export type Slot = { tag: ActionTag } | { kind: string };
export type Clause = Said<Slot>;
export const saidFrames = ({ frames }: Reading): Frame[];
export const truthOf = (copy: Facts, says: Saying, of: readonly Value[]): Truth;
export function* waysIn(copy: Facts, when: readonly Clause[], tags: Tagged<Value>, maybe = false, so: Truth = "yes"): Generator<{ tags: Tagged<Value>; so: Truth }>;
export const revise = (copy: TrialCopy, news: readonly Fact[], rules: Rules): Revised; // { copy, clashes }
// src/plan/look-ahead.ts
export type Step = { act: ActionRecord; things: Tagged<Value> };
export type Asking = { tables: ClassifyTables; log?: Pick<Log, "readings"> & Partial<Log> };
export function played(copy: TrialCopy, step: Step, rules: Rules): Played; // Revised & { beyond }
// private there: ask(copy, question, things, left, asking, asked), the solver on what the copy holds of some things
// src/plan/relevance.ts
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };
export type Ground = { id: string; tool: UiFunction; call: ActionCall; kinds: ReadonlyMap<ActionTag, string>; step: Step };
export function shapesOf(tool: UiFunction): CallShape[]; // every way to call a tool
// src/interpret/steps.ts
export function unnamedMember(term: Term): term is ListTerm; // someone or something a join on -r leaves unnamed: zar, dar, bar
```

- A method's step finds its call by `usesOf` in `src/plan/methods.ts:77`: the same verb's root, as many roles, and `does(call, act, kinds, tables)`. It knows a thing by its tag or its noun and not by a name, so an instruction's act (*tell Ahelan*) needs its own way in.

## Decisions settled

- **Which sentences are instructions** (autonomous, following the grammar): a rule or a person's say over the whole thought, and a standing order with `hual thohem blarl`. `more-occasions.md#occasions-vs-a-dependent-when` teaches the order as *done each time the condition comes true*, which is what this story builds.
- **_If_ and _after_ both put the act after the step, _before_ puts it before** (autonomous, following the grammar): an *if* has come true only once the step is done, as for a standing order. The act may come at any place after it, and each time the condition comes true has an act of its own.
- **A ban under a condition is covered too** (autonomous, following the grammar), since the grammar says it with the same words.
- **What is owed is a fact of the trial copy** (autonomous, code shape), so that every replay carries it: the search, the orders, the worlds of what isn't known, the reasons. The copy is read for when a condition comes true, and the solver confirms it for each plan found, as it does for the needs. Adding the acts to a finished plan was the other way; it would compare ways by calls that leave the added ones out, and could not go round an act that can't be done.
- **The act that an instruction asks for sets off nothing; a step that makes it possible is a step like any other** (autonomous): the first is what *no added step sets off an instruction* says, and the second is an act that the person asked to hear of.
- **An instruction whose condition nothing here can bring about is named** (autonomous): a word that no tool uses would otherwise be missed without a sign.
