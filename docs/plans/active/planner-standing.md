# planner-standing

**Status:** IN PROGRESS, 2026-12-27, phase 3 done: C3 and C4 are built, and `make` holds a plan to the standing instructions  
**Landable cut:** C4: D1, D2, D3, D5, D6 and D7 hold through it

## Work map

- D1: holds by the policy. The turns of the session are read the same way, and no test has one there, nor goes through the `make` command: C6.
- D2: holds.
- D3: holds.
- D4: the planner counts it as met and has the text for it, and no test shows that text, nor a plan that deals with what isn't known under an instruction: C6.
- D5: holds.
- D6: holds.
- D7: holds for the record of the run. The act that names a place to write to is added, but no test shows it: C6.
- D8: holds for what can't be read, asks somebody else, or names what nobody knows. No test shows one that nothing here can make come true: C6.
- D9: C5. Stored methods and the policy file are unchanged after planning.
- D10: C5. `docs/meta/plan-planner.md` shows the sentences that work, with their English, and what isn't covered.
- D11: C5. `npm test`
- D12: every cluster. `npm run verify -- --changed`

- C3 (D2, D3, D5, D6): landable. Built in phase 3.
- C4 (D1, D2, D6, D7, D8): landable. Built in phase 3.
- C6 (D1, D4, D7, D8), 45k: landable. An act with any one thing no longer multiplies the states, and the tests that C4 left.
- C5 (D9, D10, D11, D12), 48k: landable. Plans with instructions run in the wizard's world and held to a walk over every call; the page; the landing.

Forecast: 4 or 5 phases: C6 and C5 with the landing fit one phase.

## Done items that hold

- D1: `src/plan/planner.test.ts`, *a plan under standing instructions*: what is in force in the policy of the host, one taken back with *no longer* doing nothing.
- D2: `src/plan/heeding.test.ts` and `src/plan/planner.test.ts`: the act before or after its step, and the answer's line for it.
- D3: `src/plan/owed.test.ts` has each kind on a step with the solver's answer, and `src/plan/heeding.test.ts` on plans.
- D5: `src/plan/heeding.test.ts`, *one act for two instructions*.
- D6: `src/plan/heeding.test.ts`, *goes round a step whose act is banned*; `src/plan/planner.test.ts`, *is none where the act is banned*.
- D7: `src/plan/planner.test.ts`, *is as it would be where one was taken back*.

## Closed files

- `src/plan/standing.ts`, `src/plan/standing.test.ts`, `src/plan/owed.ts`, `src/plan/owed.test.ts`
- `src/plan/look-ahead.ts`, `src/plan/trial-copy.ts`, `src/plan/sayings.ts`, `src/plan/follow.ts`, `src/plan/order.ts`
- `src/plan/heeding.ts`, `src/plan/instructed.ts`, `src/plan/reasons.ts`, `src/plan/planner.ts`, `src/generic-ui/host.ts`
- `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`, `src/interpret/actions.ts`, `src/closed-roots.ts`

## Clusters left

- C6 (D1, D4, D7, D8): `src/plan/relevance.ts`, `src/plan/search.ts`, `src/plan/heeding.test.ts`, `src/plan/planner.test.ts`, `src/plan/unknowns.test.ts`, `scripts/plan.test.ts`
  - *Whenever you do anything, write something* (`hwuvol zezuyon dar varuyol thohem blarl zezuyon var.`) with the goal `zalazun dumewel vohurol.` is not done after 24 s on the wizard's world: `openDuty` links a call for each thing that `dar` or a noun may be, all as good as each other, and each time owed can take any of them. Of the calls for one duty whose needs are the same points, one could stand for all, with the others tried only where no plan is found with it, since the one taken may be what the goal needs.
  - Tests: a condition that may come true, in the answer (*which may come true at step N: only the run can tell*); a plan that looks, tries or works either way under an instruction (`endsOf`, `heldTo` and `askedLast` in `src/plan/unknowns.ts` have the code and no test); an act that names what to write; one that nothing here can make come true; `make` in `scripts/plan.test.ts` with a policy; an instruction said in the session and not in the policy.
- C5 (D9, D10, D11, D12): `src/game/planner-standing.test.ts` (new), `src/game/test-walk.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md:134-147`
  - Plans with instructions run in the game as `src/game/planner-unknowns.test.ts` runs its own, and held to a walk over every call that also keeps the instructions.
  - Add `<a id="standing"></a>` to the page, and point the headers of `standing.ts`, `owed.ts`, `heeding.ts` and `instructed.ts`, and of their tests, at it. Give the new modules to the page's list of files, and `AGENTS.md`'s row for the page a word on standing instructions.
  - The page says what isn't covered: what was done before the plan sets nothing off and forbids nothing; an act that only a query does; an instruction to somebody else; one actor with a different handle in each application (named as unread); a condition with *anything* and only a quality (`zar gowobam`), which the grammar reads as one noun phrase.

## Open files

- `src/plan/relevance.ts`: `openDuty`, for C6.
- `src/plan/search.ts`: `goalsAt` and the loop, only if C6 needs a second search.
- `src/plan/unknowns.ts`: whatever C6's tests of plans that deal with what isn't known show wrong; `looking` and `askedLast` are new there.
- `src/plan/format-planned.ts`: the wording that C6's tests or the page's examples show wrong.
- `src/plan/heeding.test.ts`, `src/plan/planner.test.ts`: C6's tests.

## Facts

- **What can be said** (probed 2026-12-27 with `reading` and `parse`). An instruction is one say word over the whole thought (`hwovol`, `hwovom`, `hwuvol`), then the act, then `thohem blarl` (*if*), `habam blarl` (*before*) or `halam blarl` (*after*) and the condition as the next sentence. A ban has `hwovul` or `hwuvul`. A standing order is `yol … hual thohem blarl …`. *If you do anything* is `thohem blarl zezuyon var.`
- **Any thing, anyone** is `dar`, `zar`, `bar`, or the role left out; `dual` is *everything* and not *anything*. A noun (`dumewel`, `beyel`) is any one of its kind, and `beyer` is the `beyel` of the act.
- *No longer* comes before the say word: `huvum hwuvol …`. After it, it takes nothing back.
- **Whose act it is:** no subject, the host's name (`zezuyon` in the tests) or *you*. *Zuwen* is whoever said it, so `hwuvol zuwen …` in a policy is named as asking somebody else.
- Answers that were tried on the wizard's world: `hwuvol vezuyol balazun thohem blarl zezuyon dar vewal.` (*whenever you give anything, talk to Alazun*) adds `yol xan vezuyol balazun.`; with `habam` the act comes first; with `bahelan`, who is far away, the plan has 5 calls and takes 5 s; `hwuvol vewal dahelan balazun …` gives no plan, by the need that Ahelan is no animal.
- **The answer's lines below the steps:** *Standing instructions that can't be read, so a plan may break them:*, *Standing instructions that nothing here can make come true:*, *Not set off by a step that is only there for another instruction:*, *The record of a run does already what these ask for:*.
- **What C6 and C5 call:**

```ts
// src/plan/instructed.ts
export type Instructed = { held: Instruction<Value>[]; things: Known[]; unread: { text: string; why: string }[]; logged: string[] };
export async function instructedBy({ session, functions, doer, unseen }: Asking): Promise<Instructed>; // reads session.host.policy, then session.log
export function idleAmong(instructions, { tools, rules, copy }): Instruction<Value>[]; // nothing here can make its condition come true
// src/plan/heeding.ts
export type Taken = { at: number; step: Ground; news?: readonly Fact[] };
export type Heeded = { act: number; with: number; time: Time }; // time.so: "yes" when the solver says so too
export async function heededIn(first: TrialCopy, taken: readonly Taken[], { rules, asking }): Promise<{ acts: Heeded[]; spared: { act: number; of: number }[] }>;
// src/plan/planner.ts, in Planned "searched"
instructions: readonly Instruction<Value>[]; others: Pick<Instructed, "unread" | "logged"> & { idle: readonly Instruction<Value>[] };
// src/plan/search.ts
export type Held = { of: number; step: Ground; bars?: true; or?: Ground; ends?: { bans: Ban[]; unmet: Unmet[] } };
// Searched has { kind: "held"; by: Held[]; bans: Ban[]; unmet: Unmet[]; within?: number }
// src/plan/reasons.ts
export type Reason = { step: number; need: ActionEntry } | { goal: Wanted } | { method: Track } | { instruction: number; step: number; does: "asks" | "maybe" | "forbids" };
// src/plan/owed.ts
export const isClear = ({ dues }: Pick<TrialCopy, "dues">): boolean;
export function namedIn(deed: Deed<Filler<Value>>, act: ActionRecord, tags: Tagged<Value>): ReadonlyMap<ActionTag, Value | undefined> | undefined;
// src/plan/test-tools.ts
export async function heldTo(texts: readonly string[], rules: Rules): Promise<Rules>; // Ezuyon is me, Alazun ben, Ahelan ann
export const TELLING: string[]; export const SLEEPING: string[]; // lines of tools that talk and sleep
```

- `makePlan` takes the policy from `session.host.policy`, so `hosted(gameOf(), [...LEAVE, ...policy], calls)` of `src/game/test-planned.ts` is all that a test needs.
- `Relevance.setters()` has the steps that set an instruction off whatever the state; `goalsAt` in the search counts one of the acts asked for then where every way to the goal takes such a step. Without it a far-off act takes minutes.

## Decisions settled

- **Which sentences are instructions** (autonomous, following the grammar): a rule or a person's say over the whole thought, and a standing order with `hual thohem blarl`. `more-occasions.md#occasions-vs-a-dependent-when` teaches the order as *done each time the condition comes true*, which is what this story builds.
- **_If_ and _after_ both put the act after the step, _before_ puts it before** (autonomous, following the grammar). The act may come at any place after it, and each time the condition comes true has an act of its own.
- **A ban under a condition is covered too** (autonomous, following the grammar), since the grammar says it with the same words. With *if*, the act is forbidden while things are so, or from then on when the condition is an act; with *after*, from then on; with *before*, the step that the condition comes true at can't be taken once the act was done. A step that ends what makes it forbid is found and named.
- **What is owed is a fact of the trial copy** (autonomous, code shape), so that every replay carries it.
- **The act that an instruction asks for sets off no other act, but may set a ban** (autonomous): bans never go on without end, and a plan that broke one would break it without a sign. The answer names each instruction that such an act left alone.
- **The solver's word on a condition** (autonomous): *yes* is told as such, and anything else as what only the run can tell. The act stays in the plan either way, since doing it breaks nothing.
- **An act of a kind that nobody can tell doesn't count as done** (autonomous): telling somebody who may be no person is not known to be what was asked for.
- **A method whose backup sets off other instructions than its step is not used** (autonomous), since a plan's text can't tell which was taken; the answer names the instruction.
- **What can't be told comes before an instruction in the way** (autonomous): where a way that keeps every instruction only rests on what isn't known, the answer is that, so that a plan may look, try or ask.
- **An instruction whose condition nothing here can bring about is named** (autonomous): a word that no tool uses would otherwise be missed without a sign.
- **A noun under a say word is part of the act** (autonomous, following the grammar), so a later say of the same act takes it back, as in a command.
- **What only custom asks for (`hwuvor`), and whose say it is, make no difference** (autonomous): each is a requirement or a ban by its answer.
- **_Somebody_ in one sentence of a condition may be who another sentence names** (autonomous): two tags of a description are two things, and that would miss an instruction without a sign.
