# rulings-solver-terms: handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 done (C1 and C2 landed on the branch, full `verify` passed).

**Landable cut:** C2: D3, D4 and D5 hold through it for rulings 1 to 3 (rulings 4 and 5 are C3's)

## Work map

Done items, in the story's order. Each is a command that has to pass once C3 is in:

- D1 `npm run engine-diff -- --diff`: C3 left. After C2 it shows 42 `sub: added` lines, all from the example sentences C2 added to two pages, and no other difference.
- D2 `npm run round-trip -- --check`: C3 left, passed after C2.
- D3 `npm test`: C3 left, passed after C2 inside the full `verify`.
- D4 `npm run build`: C3 left, passed after C2 inside the full `verify`.
- D5 `npm run verify -- --changed`: C3 left, passed for C1; C2 was checked by the full `verify`.

Clusters:

- C1 (D1, D3, D5): landable. Done: the asker's turn (ruling 1).
- C2 (D1, D3, D4, D5): landable. Done: one term for a denied or joined sentence (rulings 2 and 3).
- C3 (D1, D2, D3, D4, D5): landable. Left: the shortfall (rulings 4 and 5), row 94.

Forecast: 2 phases, the story's size.

## Done items that hold

None is final before C3; what passed after C2 is under *Work map*.

## Closed files

- `src/interpret/self-answer.ts`
- `src/interpret/solve.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/fixtures/solve-links.lp`
- `src/interpret/solve-rounds.test.ts`
- `scripts/lib/sweep.test.ts`
- `src/grammar/joins/clauses.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `docs/grammar/beginner/clause-sequence.md`
- `docs/grammar/intermediate/stand-in-vowels.md`
- `docs/meta/solver-jobs.md`

## Clusters left

1. C3 (D1, D2, D3, D4, D5), about 100k by slices:
   - new `translate-margin.ts` with `translate-margin.test.ts` in `src/interpret/`, on the shape of `src/interpret/translate-phase.ts`
   - `src/interpret/translate.ts`: `detail` (:437), `namedAdjectives` (:423), `unrowed` (:571), `readingFrames` (:627), `heldWrap` (:785 to :797), `headRules` (:984, the stage's own term at :998)
   - `src/interpret/translate-body.ts`: `restrictorBody` (:214), `restrictorMark` (:257)
   - `src/interpret/translate-types.ts`: `Wrap` (:79), `PHASE` (:103), `wrapText` (:119)
   - `src/interpret/translate-helpers.ts`: `RESERVED` (:18)
   - `src/interpret/match.ts`: `stage` (:180) and its use in `detailMatch` (:195)
   - `src/interpret/solve-fns.ts`: `SOLVE_FNS`, a line per new function
   - `src/grammar/numbers/special-values.ts`: the row `number.exp.shortfall` (:108) takes the `solve` and its `table`
   - `docs/grammar/advanced/special-values.md`: the entailments, beside the `h+e-` / `h-e-` list and the `wruwul hual` paragraph, and in that section's agent summary

## Open files

- `src/interpret/translate.ts`: C3's edits, at the lines above. C1's (`persons`, `isAsked`, `askedIn`) and C2's (the `pronoun` case of `term`) are done.
- `src/interpret/translate-types.ts`: C3's edits, at the lines above. C1's (`AskedTurn`) is done.

## Facts

**The code C3 builds on**

- The next free table row is 94.
- *Not yet* (row 72) is the precedent for *almost*: `heldWrap` sets `ctx.deny`, so row 2 writes `holds(neg(T))`, and `headRules` writes the stage's own term beside it. A question with the word then asks both. `detailMatch` keeps a *not yet* adjective from answering the plain one, and `namedAdjectives` skips it by `lapsed`.
- The shortfall's stem is `{ marker: "-", groups: [], digitlessExp: "e-" }`, *barely*'s the same with marker `"+"` (`wordStem`, `src/interpret/value.ts`; `MARKERS` there also lists the spoken `ra` / `ru`). The ending is `concrete` or `abstract`.
- Where a reading holds the word: `hruwul` in `claim.details[].words[0]`, key `lexReading:number`; `wruwul` before a restrictor in the restrictor frame's `details[].words[0]`; `wruwul` before an adjective in the adjective detail's `details[].words[0]`, on a role's noun and on a verbless claim's predicate alike.
- `hual` writes `T` and `always(T)`, `hal` writes `neg(T)` and `never(T)`, and *usually* (`huam`) claims no `T`. `clash(…) :- never(T), on(Id).` is a pattern row 15 already has (`hualMay`).

**Answers before C3** (`node scripts/reading.mjs probe`)

- `zazozon vowurol wruwul hual.`, `zazozon h-e- vehohel.` and `zazozon wruwul gonumul.` each answer the plain question *yes*; ruling 4 makes each *no*.
- `zazozon h+e- vehohel.` answers `? zazozon vehohel.` *yes*, which ruling 5 keeps.
- `zazozon vowurol har.` and `zazozon vowurol wrawul har.` are left `noRow lexReading:restrictor`: bare `har` has no row.
- `zazozon vowurol wruwul hal.` (*almost never*) answers *never* with *yes*; ruling 4 makes it *no*.
- `zodozel wruwul gonumul vowurol.` answers `? zodozel gonumul vowurol.` *yes*. Another dog may be angry, so *unknown* is the answer to expect, as after `zodozel gonumul gul vowurol.`.
- `zazozon h-e- vehohel hwuvom.` and `zazozon theyomalazun h-e- vehohel.` (under a say word, in a holder's view) also answer the plain question *yes*, so C3 has to cover or leave (`noRow`) the word beside other frames.
- The pages read the soft forms the same way: `h~-e-` "fell short despite a real effort", `h~+e-` "it happened, though with strain".

**A mismatch in the story**

- Decision 5 and its ruling read `har` as *never*. `docs/grammar/beginner/restrictors.md` teaches `har` as *sometimes* and `hal` as *never*. What the ruling asks to be derived still stands: `wrawul har`, a hair over *sometimes*, entails *not never*. Its reason does not, so do not write that `har` is *never*.

**What C1 and C2 settled in code**

- `SolveOptions.asker` takes a speaker's name or `AskedTurn` (`{ turn }`), which asks the question as that log turn's. The sweep's misses fell and none rose.
- `sentenceTerm(tr, content, ctx, place?)` and `sentenceGroup(…, place?)`: `place` is the role of a stand-in pointing back, so its `grp(Id, K)` has the key of a sentence said in that role.
- `ends` skips a clause with `verbDenial`, an item or not.
- After a stand-in for a denied sentence, the question with the denial answers *yes* and the question with the plain claim *unknown*, as after a speech-act verb.

## Decisions settled

- The story's five, by the user (2026-12-22).
- Autonomous, *Following the grammar* (C2): the group of a sentence a stand-in points back at is keyed by the stand-in's role, since keyed by the sentence's own id the spelled-out question could not be answered.

For C3 to settle:

- What *almost always* leaves of the plain claim (review later, Meanings). Lean: no `T`, since a hard `T` clashes with a stated exception that *almost always* allows, and *usually* claims none either. *Does Azozon walk?* then goes from *yes* to *unknown*.
- `wrawul hal` (*barely never*): no page reads it. Lean: leave it with no row (autonomous).
