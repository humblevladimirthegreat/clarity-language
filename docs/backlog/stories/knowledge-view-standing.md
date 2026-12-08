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
