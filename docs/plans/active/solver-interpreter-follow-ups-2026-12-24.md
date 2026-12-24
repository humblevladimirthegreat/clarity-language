# Solver and interpreter follow-ups: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 done.
**Landable cut:** C7: D3 and D4 hold through it, and items 1 to 3 of D1 and D2.

## Work map

Item numbers count the story's bullets, Part 1 first (1 to 8), then Part 2 (9 to 15). All 15 were probed at the start and reproduced; items 1 and 15 are under the story's `## Dropped`.

- D1 (Part 1, every item fixed or dropped): items 1 to 3 done in C1 and C2; items 4 to 8 in C3, C4 and C5; open.
- D2 (Part 1, each fixed item's sentences are a test): as D1; open.
- D3 (Part 2, every item fixed or dropped): C6 to C11; holds.
- D4 (Part 2, each fixed item's sentences are a test, or the page says why): C6 to C11; holds.
- D5 (`npm run engine-diff -- --diff` changes only what a fixed item names): 0 differences after C1, C2 and C6 to C11; run again after the last cluster.
- D6 (`npm run round-trip -- --check` and `npm test` pass): both pass after phase 1; run again after the last cluster.
- D7 (`npm run verify -- --changed`): each cluster; open.

Clusters:

- C1 (D1, D2; items 1 and 2): landable. Done.
- C2 (D1, D2; item 3): landable. Done.
- C3 (D1, D2; item 4): landable. The sentence after a hinge's `blarl.` is its condition, by the same speaker only.
- C4 (D1, D2; items 5, 7 and 8): landable. A role pointer in an *or* list, a `u` join on a locative relation's landmarks, a joined subject with a kin number.
- C5 (D1, D2; item 6): landable. An *if* hinge over several bound tags.
- C6 (D3, D4; item 9): landable. Done.
- C7 (D3, D4; item 10): landable. Done.
- C8 (D3, D4; item 11): landable. Done.
- C9 (D3, D4; item 12): landable. Done.
- C10 (D3, D4; item 13): landable. Done.
- C11 (D3, D4; items 14 and 15): landable. Done.

Forecast: one phase for C3, C4 and C5, as the story's size says.

## Done items that hold

- D3: items 9 to 14 fixed, item 15 under `## Dropped`.
- D4: `in-force.test.ts`, `match.test.ts`, `ask.test.ts`, `solve-fill.test.ts`, `index-roots.test.ts`, `labels.test.ts`, `run.test.ts`, `normalize.test.ts`, `equal.test.ts`, `standing.test.ts`, `src/search/search.test.ts`; item 15 on `docs/meta/interpreter.md#standing`.

## Closed files

- `src/interpret/in-force.ts`
- `src/interpret/match.ts`
- `src/interpret/labels.ts`
- `src/interpret/normalize.ts`
- `src/interpret/standing.ts`
- `src/interpret/reply.ts`
- `src/interpret/run.ts`
- `src/interpret/solve.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate-ability.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-links.ts`
- `src/knowledge/index-roots.ts`
- `docs/meta/interpreter.md`
- `docs/meta/interpreter-hosts.md`
- `docs/meta/structural-search.md`

## Clusters left

- C3 (D1, D2, D7): `src/interpret/translate-next-sentence.ts`, `src/interpret/read-context.ts` (`nextSentence`, `restSentence`), `src/interpret/translate-conditions.ts` (`condition`, `hingeCondition`, `because`), `src/interpret/translate-clauses.test.ts`
- C4 (D1, D2, D7): `src/interpret/translate-conditions.ts` (`orList`, `orBounds`, `listItems`), `src/interpret/translate-helpers.ts` (`deniableTerms`, `sharedAdjectives`), `src/interpret/translate-members.ts` (`likenessPairs`, `pairClaims`), `src/interpret/translate-numeric.ts`, `src/grammar/hooks/core.ts` (row 75), `src/interpret/translate-members.test.ts`
- C5 (D1, D2, D5, D6, D7): `src/interpret/translate-conditions.ts` (`hinge`, `hingeParts`), `src/interpret/translate-body.ts` (`universalBody`, `secondSet`), `src/interpret/translate-facts.ts` (`everyHingeMembers`), `data/packs/core/`, `src/interpret/translate-universals.test.ts`

## Open files

- `src/interpret/translate-body.ts`: C5's edits only.
- `src/interpret/translate-universals.test.ts`: C5's test; `askNew(log texts, question)` asks a question with a new noun of its own.

## Facts

- **Probe results at the start, unchanged by phase 1:** item 4: `zazozon veruvol thohem blarl. zalazun vowurol.` leaves t:0.0 (`noRow overlay:clause_hinge:stance`) and answers `zalazun vowurol.` *yes*, also when the second sentence is another speaker's turn; the one-sentence form answers *unknown*. Item 5: `zalazun vowurol. zwuzer zazozon zol veruvol.` leaves t:0.1 (`unused anaphor:pointer`). Item 6: `noRow joinSeries:everythingBut`. Item 7: `yes`, for the question without `hedam bledavol` too. Item 8: `unused shared:distribute`, on the log's sentence and on the question.
- **Item 5's `zwuzur`** needs an earlier clause with that role unsaid: the parser refuses it after `zalazun vowurol.`
- **C3:** `fillStandIns` handles links of `kind` `standIn`; the hinge's is of `kind` `grounds`, its `frame` the hinge and its `to` the next sentence (`standing.ts`'s `groundsSteps` and `run.ts`'s `groundedConditions` read it). After `thahum blarl.` the next sentence is a fact (`because-and-iff.md#choosing-a-hinge`), so it must stay claimed; after `thohem`, `thebem`, `thewum` it must not.
- **An ability in a condition has no row since C2**, so a hinge or a *because* over one is left whole (`zazozon vowurol thahum blarl zalazun vozuyexal.` answers *unknown* to both halves; before, it answered from the act without its *can*, which was wrong for *can't*). C3 may write it: `clauseAbility(tr, clause)` gives the wrap or a `Why`, `wrapText(wrap, term)` writes `able(V, T)`, `noteAbility(tr, claim, wrap, ctx)` records the act, and `unrowed(reading, true)` passes such a clause. Conditionals are fitted through their slots' claims by `match()`, which ignores the ability on a claim's own verb (it compares it for a content clause only, `claimAbility` in `match.ts`), so *if she can sing* and *if she sings* would fit each other unless the slots are kept apart.
- **C1:** a set's owner is `detail(X, D)` in the body, from `kindOwners` in `translate-body.ts`; a hinge or a holder's view over such a set has no row, and a set with a genitive on the claim (`zazozon zual godozel om blalazun`) is left until the story `shared-adjective-then-genitive` moves the hook to the list.
- **C4, item 7:** `positive` in `src/interpret/solve-questions.ts` reads `deniableTerms` too, so a question's denial changes with it. Row 75's table text is on `reading.placeDenial` in `src/grammar/hooks/core.ts`.
- **After a row edit:** `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, then `grammar-rows -- --render --write`, then `--confirm` the sections it names.
- **`xan` and `xun`** in a statement have `xevewom`'s link values in a normal reading; the link's word is kept.

## Decisions settled

- Item 1 is dropped (autonomous, *Following the grammar*): `universals-domains.md#not-every` makes a second `/ɡ/` word after `zual` and its kind a property of every member.
- An ability is written in a clause of an *and* join and in a content sentence, and has no row in a condition, an *or* item or a step (autonomous, *Following the grammar*): its term there would say the act.
- A blank's own words limit what it binds, and the solver's fill job joins the claim that says them of the filler (autonomous, *Following the grammar*, `interpreter.md#matching`).
- A clause of a rank join is `scoped` in standing, not claimed (autonomous, medium): `verb-and-stance-joins.md#vp-clause-forms` gives a priority and never says that the clauses happen.
- A quote's words stay *told by someone* (autonomous, medium): no table or page says which verbs are of saying.
- An answer names someone else's *I* only when the log has a name for them, and is left out otherwise (autonomous, *Following the grammar*, `here-there.md#deixis`).
- `xan` and `xun` stay apart from `xevewom` in a command (autonomous, *Following the grammar*): `sentence-linkers.md#sentence-linkers` says that `xevewom` stops nothing.
