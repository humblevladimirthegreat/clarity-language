---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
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
