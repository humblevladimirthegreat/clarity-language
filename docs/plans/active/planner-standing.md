# planner-standing

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight)  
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

Forecast: 4 phases (C1 in phase 1 after the map; C2 and C3; C4; C5 with the landing). The size of 5 stands.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D7, D8): `src/plan/standing.ts`, `src/plan/standing.test.ts`, `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`
- C2 (D3, D4, D5): `src/plan/owed.ts`, `src/plan/owed.test.ts`, `src/plan/look-ahead.ts`, `src/plan/trial-copy.ts`
- C3 (D2, D5, D6): `src/plan/search.ts`, `src/plan/relevance.ts`, `src/plan/order.ts`, `src/plan/follow.ts`, `src/plan/search.test.ts`
- C4 (D1, D2, D4, D6, D7, D8): `src/plan/unknowns.ts`, `src/plan/reasons.ts`, `src/plan/planner.ts`, `src/plan/format-planned.ts`, `src/plan/write-plan.ts`, `src/plan/planner.test.ts`, `scripts/plan.ts`, `scripts/plan.test.ts`
- C5 (D9, D10, D11, D12): `src/game/planner-standing.test.ts`, `docs/meta/plan-planner.md`, `docs/backlog/epics/plan-planner.md`

## Open files

None yet.

## Facts

- **What can be said** (probed 2026-12-27 with `reading` and `parse`). An instruction is one say word over the whole thought (`hwovol`, `hwovom`, `hwuvol`), then the act, then `thohem blarl` (*if*), `habam blarl` (*before*) or `halam blarl` (*after*) and the condition as the next sentence. The *if* is a frame `overlay:clause_hinge:stance` with `gloss: "if"`, whose `hosted` clause is the condition; *before* and *after* are a detail of the claim, keys `overlay:clause_hinge:*:before` and `overlay:clause_hinge:*:after`. A ban has `hwovul`. A standing order is `yol … hual thohem blarl …`. *If you do anything* is `thohem blarl zezuyon var.`
- **Any thing, anyone** is `dar`, `zar`, `bar`, or the role left out; `dual` is *everything* and not *anything*. A noun (`dumewel`, `beyel`) is any one of its kind, and `beyer` is the `beyel` of the act.
- A say word after `blarl` belongs to the condition, so with a clause as its condition only *say over if* can be said.
- **The gate** names such a rule on every act as `a condition or ground under a say word`, and a rule with `habam` or `halam` as `joinSeries:and (dropped)`; its answer for the act does not change.
- `inForceReport` can't withdraw a rule over an *if*: the hinge frame leaves both readings `unplaced`. A rule with *before* or *after* is withdrawn already.

## Decisions settled

- **Which sentences are instructions** (autonomous, following the grammar): a rule or a person's say over the whole thought, and a standing order with `hual thohem blarl`. `more-occasions.md#occasions-vs-a-dependent-when` teaches the order as *done each time the condition comes true*, which is what this story builds.
- **_If_ and _after_ both put the act after the step, _before_ puts it before** (autonomous, following the grammar): an *if* has come true only once the step is done, as for a standing order. The act may come at any place after it, and each time the condition comes true has an act of its own.
- **A ban under a condition is covered too** (autonomous, following the grammar), since the grammar says it with the same words.
- **What is owed is a fact of the trial copy** (autonomous, code shape), so that every replay carries it: the search, the orders, the worlds of what isn't known, the reasons. The copy is read for when a condition comes true, and the solver confirms it for each plan found, as it does for the needs. Adding the acts to a finished plan was the other way; it would compare ways by calls that leave the added ones out, and could not go round an act that can't be done.
- **The act that an instruction asks for sets off nothing; a step that makes it possible is a step like any other** (autonomous): the first is what *no added step sets off an instruction* says, and the second is an act that the person asked to hear of.
- **An instruction whose condition nothing here can bring about is named** (autonomous): a word that no tool uses would otherwise be missed without a sign.
