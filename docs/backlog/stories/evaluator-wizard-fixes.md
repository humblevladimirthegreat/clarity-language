---
{
  "status": "finishing",
  "epic": "follow-ups.md",
  "priority": 9,
  "after": [],
  "related": [],
  "size": 5,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Finish the bounded evaluator's loose ends, the wizard engine's, and the standing gaps the knowledge views ran into.

It runs in 3 parts, in this order (1. evaluator-exports-bindings; 2. wizard-engine-fixes; 3. knowledge-view-standing). Each part keeps its items, its change and its own Definition of Done; the story is done when every part's is met.

## Part 1: evaluator-exports-bindings

Finish the bounded evaluator's loose ends: export the evaluator and standing orders from the browser entry, let `ask` see the bindings of an *every* member when the host sets its own referent, and keep standing orders reachable after their turn leaves the log window.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`bounded-evaluator.md` P1): "`src/interpret/browser.ts` re-exports the interpreter for the browser but not `evaluate`, `plan` or their types from the new `src/interpret/evaluate.ts`; add them when a browser entry needs the dry run."
- 2026-12-07 (`bounded-evaluator.md` P2): "`src/interpret/browser.ts` also lacks E2's new exports from `src/interpret/evaluate.ts` (`stepVerb`, `eachRoles`, `Referred`); add them with `evaluate` and `plan` when a browser entry needs them."
- 2026-12-07 (`bounded-evaluator.md` P2): "while the evaluator asks a condition under *every*, its bindings reach only the host's `holds` and `refer`; `ask`'s log matching cannot see them when a host sets its own `referent` (`src/interpret/evaluate.ts`, `src/interpret/ask.ts`)."
- 2026-12-07 (`bounded-evaluator.md` P3): "a standing order is lost once its turn leaves the log window (`host.window`), since `standingOrders` in `src/interpret/standing-orders.ts` reads it through `inForce` over the log alone; keep standing orders reachable past the window."
- 2026-12-07 (`bounded-evaluator.md` P3): "`src/interpret/browser.ts` does not export `src/interpret/standing-orders.ts`; add it when a browser entry needs standing orders."

**State at the refill (2026-12-08):** all hold. `src/interpret/browser.ts` (37 lines) exports nothing from `evaluate.ts` or `standing-orders.ts`. In `evaluate.ts`, `asking()` (line 316) wraps only the host's `refer` with the turn's referents (`linkedReferent`), so `ask.ts`, which takes `referentOf(host)` (line 167), never sees them. `standingOrders` (`standing-orders.ts` line 85) calls `inForce(log, …)` (line 100), and a turn outside the window has empty `readings` (`src/interpret/log.ts` line 64).

**The change.**

1. **Browser exports.** Add them now as a plain add, not waiting for a browser entry to need them: from `evaluate.ts`, `evaluate`, `plan`, `stepVerb`, `eachRoles`, `joinMembers`, `conditionHinges` and the types `Referred`, `Evaluation`, `EvaluateOptions`, `PlanNode`, `StepResult`, `ConditionResult`, `Each`, `JoinGroup`; from `standing-orders.ts`, `standingOrders`, `checkStanding`, `triggerOf`, `isStanding`, `withdraws`, `emptyStanding`, `MAX_FIRINGS` and the types `StandingOrder`, `Firing`, `Trigger`, in `browser.ts`'s style (one `export { … }` and one `export type { … }` line per module). Neither module may reach `node:*` or `src/repo-paths.ts`; `src/browser-entries.test.ts` checks it.
2. **Bindings in `ask`.** In `asking()`, wrap the host's `referent` as well as `refer`, so a term that points back to the member being run takes the turn's referent (`linkedReferent`) before the host's own; leave a host with no `referent` as it is. Add a case to `src/interpret/evaluate.test.ts` with a host that sets `referent` and a condition under a closed *every K* that only matches through the member's binding.
3. **Standing orders past the window.** A turn outside the window keeps no readings by design, so keep each standing order on the session's standing state (`StandingState`, `standing-orders.ts` line 76) when its turn is first read, with its entry and key, and have `standingOrders` return those still in force: the ones in the window through `inForce` as today, plus the kept ones whose turn has left the window and that no later turn in the log withdrew (`withdraws`) or spent. Add a case to `src/interpret/standing-orders.test.ts` with `window: 1` and an order two turns back that still fires.

**Files:** `src/interpret/browser.ts`, `src/interpret/evaluate.ts`, `src/interpret/evaluate.test.ts`, `src/interpret/standing-orders.ts`, `src/interpret/standing-orders.test.ts`.

**Definition of Done:** `npm test -- src/browser-entries.test.ts src/interpret/evaluate.test.ts src/interpret/standing-orders.test.ts` passes with the two new cases; `grep -c 'evaluate.js\|standing-orders.js' src/interpret/browser.ts` prints at least 2; `npm run verify -- --changed` passes.

## Part 2: wizard-engine-fixes

Fix the wizard engine's loose ends from the shared interpreter and the bounded evaluator: verb senses for two handler roots, an async test wrapper, the evaluator's conditions on the run result, one *Sure.* per turn, a place landmark taken from the evaluator, and the article in a refused step's reply.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`shared-interpretation.md` P1): "`data/lexicon-published.csv` gives the roots avulu (fire) and ewa (present) no `v:` sense, though the wizard's burn and give handlers use both as verbs (burn is only an alias); add the verb senses or note why not."
- 2026-12-07 (`shared-interpretation.md` P1): "in `src/game/engine.test.ts` line 81, `withWordShapeRows` is synchronous but wraps the now async `turn`, so the rows are restored before the turn settles; it passes only because the parse fails before the first await. Give `withWordShapeRows` an async form, or await inside the wrapped call."
- 2026-12-07 (`bounded-evaluator.md` P2): "`src/interpret/run.ts` `ReadingResult` does not carry the evaluator's `conditions`, so the wizard engine (`src/game/engine.ts` `perform`) infers a false condition from an `ok` outcome with no steps and no replies; expose `conditions` on `ReadingResult` and read it there."
- 2026-12-07 (`bounded-evaluator.md` P2): "in the wizard, each step of a composed command repeats the guard's *Sure.* line (`src/game/engine.ts` `perform`); say it once per turn."
- 2026-12-07 (`bounded-evaluator.md` P3): "the wizard host's `doVerb` (`src/game/host.ts`) still resolves a place landmark itself (`find(first?.hosted, …)`), so an *every* in a place detail would not get its member from the evaluator."
- 2026-12-07 (`bounded-evaluator.md` P4): "a refused step's *I didn't …* reply drops the article in English (*I didn't open box.*, `stepRefusedDraft` in `src/interpret/reply.ts`), as the wizard shows for a refused firing."

**State at the refill (2026-12-08):** all hold. `data/lexicon-published.csv` line 679 (`avulu`, fire) has an empty `english_by_pos` and `burn` only in `english_aliases`; line 695 (`ewa`, present) has neither. `withWordShapeRows` (`src/parse/word-shape-rows.ts` line 47) is synchronous; `engine.test.ts` line 81 passes it `() => fresh().turn(…)`. `ReadingResult` (`run.ts` line 61) has `steps` but no `conditions`; `perform` (`engine.ts` line 285) narrates *does nothing: the condition does not hold* for any `ok` command with no steps and no replies (line 304). The *Sure.* line is `speakFixed(c, actor, "sure")` in `src/game/host.ts` lines 363 and 385 (`prohibit` and its neighbour), once per step. `doVerb` calls `find(first?.hosted, "visible")` at `host.ts` line 338. `stepRefusedDraft` is `src/interpret/reply.ts` line 97.

**The change.**

1. **Verb senses.** Add `v:burn` to `avulu` and `v:give` to `ewa` in the `english_by_pos` column of `data/lexicon-published.csv`, since the handlers already use both roots as verbs and the lexicon should say so (the senses follow `docs/meta/procedures/lexicon.md`, *Labels and senses*; drop `burn` from `avulu`'s aliases if a row's alias may not repeat its own sense). Load and save the CSV, never splice it; then run the tests that read it (`grep -rl --include='*.test.ts' 'lexicon-published' src scripts`).
2. **Async wrapper.** Give `withWordShapeRows` an async form (`withWordShapeRowsAsync`, or an overload that awaits a returned promise before restoring the rows) and use it at `engine.test.ts` line 81, so the rows stay in place until the turn settles. Add a test in `src/parse/word-shape-rows.test.ts` that reads the rows after an `await` inside the call.
3. **Conditions on the result.** Add `conditions?: ConditionResult[]` to `ReadingResult`, filled from the evaluator's `Evaluation.conditions` where `run.ts` fills `steps`, and have `perform` narrate the false-condition line only when a condition's verdict was `no`, not from the absence of steps and replies.
4. **One *Sure.* per turn.** Have the host say the guard's *Sure.* at most once per turn: keep a per-turn flag on the context that `perform` resets at the start of a turn, and have `speakFixed(c, actor, "sure")` skip when it is set.
5. **Place landmark from the evaluator.** In `doVerb`, take a place detail's landmark from the roles or referents the evaluator passes for the step (as it does for `z`, `d`, `b`) before falling back to `find(first?.hosted, "visible")`, so an *every* or and-list member in a place detail is the member being run. Add an engine test with a place detail under *every*.
6. **Article in *I didn't …*.** In `stepRefusedDraft`, write the object with its article, as the other reply drafts do (*I didn't open the box.*); check the wizard's refused-firing line with the existing engine test that shows it.

**Files:** `data/lexicon-published.csv`, `src/parse/word-shape-rows.ts`, `src/game/engine.test.ts`, `src/interpret/run.ts`, `src/game/engine.ts`, `src/game/host.ts`, `src/interpret/reply.ts`, and their tests.

**Definition of Done:** `npm test -- src/game/engine.test.ts src/parse/word-shape-rows.test.ts src/interpret/run.test.ts src/interpret/reply.test.ts` passes with new cases for steps 3 to 6; the tests that read `data/lexicon-published.csv` pass; `grep -n ',avulu,\|,ewa,' data/lexicon-published.csv` shows `v:burn` and `v:give`; `npm run verify -- --changed` passes.

## Part 3: knowledge-view-standing

Close the standing gaps the knowledge views ran into: a `darl` content, a hand-depth number after a REPORTED source, and evidence-clause grounds get a standing row; the seeing shape reads a `see.gives` record; and a test stops pinning a quote's reading id.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`who-knows-what.md` P1): "a `darl` content has no standing step, so `yel zodozel veruvol.` matches the content of `zazozon vezuyol vul balazun darl zodozel veruvol.` plain with `commitment` yes, though the telling is denied; `word-reach.md#boxes` says nothing is said about the content then. The speaker's own `ask` counts it today."
- 2026-12-07 (`who-knows-what.md` P1): "`th#N` after a REPORTED source has no standing row (`unclassified: lexReading:number:th`), so `commitment(standingOf(path), { kind: "told", party })` for `zalazun thebam blazozon throdol vudurul.` is not `yes` (`evidentiality.md#hand-depth`); a knowledge view therefore gives such a source no `told` access."
- 2026-12-07 (`who-knows-what.md` P1): "the evidence clause's grounds read as `unclassified: overlay:evidential:th@content` in the content place, though `evidentiality.md#evidence-clause` says "Grounds are asserted"."
- 2026-12-07 (`who-knows-what.md` P2): "no action record says that a verb perceives: `src/interpret/fixtures/actions-wizard.txt` has no `see.gives`, so `src/interpret/view-told.ts` takes the seeing shape from the record labelled `see` (`SEE`). Add a `see.gives` (seeing O makes A have seen O) and read the rule from it, as the telling shape reads `tell.gives`."
- 2026-12-07 (`who-knows-what.md` P2): "`src/interpret/view-audit.test.ts` pins a quote's reading id, `t:2.0/q29:0.0`, in its counter-case test, so a change in quote numbering breaks it; match the quote reading by its shape instead."

**State at the refill (2026-12-08):** all five hold. `zazozon vezuyol vul balazun darl zodozel veruvol.` reads the content as the `d` clause term `t:0.0/d`, and `docs/meta/interpreter.md` *Gaps* (line 630) says a clause nested in a claim's term gets no step and lists `lexReading:number:th` among the keys with no row; `zalazun thebam blazozon throdol vudurul.` reads `overlay:evidential:th` (member `channel`) over `lexReading:number:th` (member `number`). `src/interpret/standing.ts` has `overlay:evidential:th` rows (lines 135 and 136) in the `own` place only. `actions-wizard.txt` has `@ see.call`, `see.call-bare`, `see.yields`, `see.yields-kind` (lines 13 to 25) and `@ tell.gives` (line 67), no `see.gives`; `view-told.ts` keys the seeing shape on `const SEE = "see"` (line 38, used at line 71). `view-audit.test.ts` line 176 pins `t:2.0/q29:0.0`.

**The change.**

1. **`darl` content.** Give a `darl` content of a say or know verb a step on the path, so that the outer reading's frames on the verb (a `vul` verb list, MAY, a question) reach the content as `word-reach.md#boxes` says: under a denied telling the speaker says nothing about the content, so `commitment` for the speaker is `no` and `ask` no longer counts it. Do it in `src/interpret/standing.ts` (the path builder and a row in the `content` place) and state it in `docs/meta/interpreter.md` (*The steps* and *Gaps*, lines 626 to 630). The told access a plain telling gives its receiver (`view-told.ts`) stays as it is; check it with `src/interpret/view.test.ts`.
2. **Hand-depth number after a source.** Add a standing row for `lexReading:number:th` when it follows a sourced REPORTED channel (`evidentiality.md#hand-depth`): it says how many hands the report passed through, not whether it holds, so `does: "transparent"` within the source's reach, and `commitment(standingOf(path), { kind: "told", party })` for `zalazun thebam blazozon throdol vudurul.` is `yes`. A `th#N` in any other place stays unclassified (no page states it yet). Drop `lexReading:number:th` from the *Gaps* list.
3. **Evidence-clause grounds.** Add an `overlay:evidential:th` row in the `content` place (`place: "content"`) for the grounds of a reasoned channel (`theyom`, `thubom`, `thanam`): `does: "transparent"`, anchor `evidentiality.md#evidence-clause`, which says *Grounds are asserted*.
4. **`see.gives`.** Add an `@ see.gives` record to `src/interpret/fixtures/actions-wizard.txt` in the shape of `tell.gives` (line 67), with a sentence saying that seeing O makes A have seen O and its English line, and have `view-told.ts` find the seeing shape from a record whose *gives* is that rule, as it finds the telling shape from `tell.gives`, and drop the `SEE` label. Update the header comment at line 11. Write the sentence with existing roots; check it with `node scripts/parse.mjs --check-lexicon`.
5. **Pinned quote id.** In the counter-case test of `src/interpret/view-audit.test.ts` (line 168), match the quote's row by its shape (a quote reading in the fifth text, `said from narrator, evidence own`) rather than the id `t:2.0/q29:0.0`.

**Files:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/view-told.ts`, `src/interpret/fixtures/actions-wizard.txt`, `src/interpret/view-audit.test.ts`, `src/interpret/view.test.ts`, `docs/meta/interpreter.md`.

**Definition of Done:** new cases in `src/interpret/standing.test.ts` show the speaker's commitment `no` on the content of the denied telling, `told` `yes` for `blazozon` in `zalazun thebam blazozon throdol vudurul.`, and a classified grounds step; `npm test -- src/interpret/standing.test.ts src/interpret/view.test.ts src/interpret/view-audit.test.ts` passes with no `q29` in the test file (`grep -c 'q29' src/interpret/view-audit.test.ts` prints 0); `grep -c 'see.gives' src/interpret/fixtures/actions-wizard.txt` is 1 and `grep -c 'const SEE' src/interpret/view-told.ts` is 0; `npm run verify -- --changed` passes.
