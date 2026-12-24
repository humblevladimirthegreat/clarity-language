---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 15 follow-ups in what the interpreter reads and matches and what the solver answers, several of them a wrong *yes*.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each item changes a solver encoding, where a mistake gives a wrong answer that no check sees.

`event-roots-walking-walks` also plans an edit to `src/interpret/translate-ability.ts`; it has no priority, so this story does not wait on it, and the one built second rebases.

Parts, in order: Part 1, The solver's answers; Part 2, Reading, matching and standing.

## Part 1: The solver's answers

**Items:**

- 2026-12-23 (`follow-ups-refill-2026-12-23`, W2e): a set whose kind has an owner loses the owner: after `zual godozel gegunum blazozon vowurol.` (*every dog of Azozon's walks*), `yel zodozel gegunum blalazun vowurol.` (*does a dog of Alazun's walk?*) is answered *yes because t:0.0* (`node scripts/reading.mjs probe`). Nobody looked for the cause. The story `engine-follow-ups-2026-12-23` (Part 2) changes the same reading for the hook `om`, so check it again after that one.
- 2026-12-23 (`follow-ups-refill-2026-12-23`, W2e): the solver has no row for a set whose kind has a further detail: `universalBody` (`src/interpret/translate-body.ts:79`) returns `noRow` when `instance.details` is not empty. Once `engine-follow-ups-2026-12-23` (Part 2) reads `zual godozel om blazozon vowurol.` with the owner on the kind, its questions answer *unknown*, two of them right today. Write the detail as a premise of the set, best after `solver-universal-set-step`.
- 2026-12-23 (`solver-reading-rulings`, phase 1): the solver drops the ability vowel in a clause that is not a reading of its own. After `zalazun vozuyexal xal zazozon vowurol.` (*Alazun can sing, and Azozon walks*) the question `zalazun vozuyel.` (*Alazun sings*) is answered *yes*, and so is `zazozon vezuyol balazun darl zahelan vozuyel.` after the same sentence with `vozuyexal`. `abilityTermFrame` and `abilityDetail` in `src/interpret/translate-ability.ts` pass an ability that is not denied in every reading, though `abilityOf` writes `able(V, T)` only for the framed one: write it in `clauseNode` and `sentenceTerm` too, or leave such a clause with `noRow`.
- 2026-12-23 (`solver-reading-rulings`, phase 2): a condition given as the next sentence is claimed. After `zazozon veruvol thohem blarl. zalazun vowurol.` (*Azozon runs if: Alazun walks*) the question `zalazun vowurol.` is answered *yes*, where the same sentence with no period gives *unknown*; the hinge's own reading is left (`noRow overlay:clause_hinge:stance`), with `thahum blarl.` too. `fillStandIns` (`src/interpret/translate-next-sentence.ts`) does this for the `standIn` link and could take the hinge's `grounds` link. That link also reaches another speaker's sentence, since `nextSentence` (`src/interpret/read-context.ts`) does not look at who speaks and `restSentence` beside it does.
- 2026-12-23 (`solver-reading-rulings`, phase 3): the solver leaves an *or* list with a role pointer in it. After `zalazun vowurol. zwuzer zazozon zol veruvol.` (*Alazun walked. He or Azozon ran.*) the second sentence is left as `unused anaphor:pointer`, and so it is with `zwuzur` (*whoever it was*), so a later `zazozon veruvol vul.` never gives *he ran*. The *and* list `zwuzur zazozon zal veruvol.` is read. The member is written without `Translator.resume`, which marks the pointer's link as used (`src/interpret/translate-members.ts`, `src/interpret/translate-body.ts`).
- 2026-12-23 (`store-slice`, phase 1): the solver has no row for an *if* hinge over several bound tags (universals-domains.md#bound-tags). `zual zwal dual dwol vohurol thohem blarl zwar dwor velobal.` (*everyone A and everything O: A holds O if A carries O*) is left as `noRow joinSeries:everythingBut`. So a rule of the core pack (`data/packs/core/`) follows one participant only: it says that someone who is given something holds something, not that she holds what she was given. Slots built for every pair or triple of the log's individuals would grow the program fast, so a row would build them only for the bindings some claim of the log gives.
- 2026-12-23 (`permissions-follow-ups-2026-12-23`, phase 1): a `u` join on a locative relation's landmarks is not read as a denial: after `zalazun vehohel hedam bledavol blezahol blul.` the solver answers `? zalazun vehohel hedam bledavol.` *yes*. `deniableTerms` (`src/interpret/translate-helpers.ts`) takes only an extra-noun hook's landmark beside a verb, since the two landmarks of `hedam` name one place; have such a sentence deny the one place, or leave it out so that it answers *unknown*.
- 2026-12-24 (`kin-numbers-closeness`, phase 2): a joined subject with a kin number and no `bl-` word (`zazozon zalazun zal growamol.`, *Azozon and Alazun are siblings*, `generations.md#kin-generations`) answers `beyond` to the same sentence asked back (`yel zazozon zalazun zal growamol.`), and *unknown* to `yel zalazun growamol blazozon.` The engines on `main` before this story do the same.

**Files:** `src/interpret/translate-body.ts`, `src/interpret/translate-ability.ts`, `src/interpret/translate-next-sentence.ts`, `src/interpret/read-context.ts`, `src/interpret/translate-members.ts`, `src/interpret/translate-helpers.ts`, `data/packs/core/`

## Part 2: Reading, matching and standing

**Items:**

- 2026-12-23 (`store-packs`, phase 1): `inForce` (`src/interpret/in-force.ts`) places a reading only when it has one move frame, so a norm with two act words is never withdrawn: `yul yal vohel dohel.` after `yol yal vohel dohel.` leaves both in force, where a bare `yul` after `yol`, or a ban after a grant, withdraws the earlier one. A policy of the knowledge store may be a norm, so `WITHDRAWALS` needs a row for the two act words together, or a stated reason that a standing rule is not taken back this way.
- 2026-12-23 (`store-packs`, phase 2): a question whose blank carries an adjective matches every reading with a subject: over `zalazun gwuzarul.`, `zalazun vowurol.` and `zazozon gehelanol.`, `ask` with `yel zar gwuzarul.` (*who is a distributor?*) returns all three. The reader puts the adjective on the blank's `details`, and `termMatch` (`src/interpret/match.ts`) binds a blank before it compares any detail. Compare the blank's details with the target term's, and with the target's predicate when the clause has no verb, or say on `interpreter.md#matching` why they are left out. Then `neededRoots` (`src/knowledge/index-roots.ts`) may read a blank's details too.
- 2026-12-23 (`follow-ups-refill-2026-12-23`, W2e): `src/interpret/labels.ts:89` labels a join word that stands alone among the stance words (`thal`, `thel`, `thual`, `thar`) with the noun joins' glosses (`standaloneJoinGloss`), not with the readings of `verb-and-stance-joins.md`, such as *these grounds and no others* for a closed `thal`.
- 2026-12-23 (`follow-ups-refill-2026-12-23`, W2a): after *I walk* (`zuwen vowurol.`), the conversation host answers the same person's *who walks?* with `zuwen`, which from the host means the host. The swap of *I* and *you* that `conversation-follow-ups-2026-12-23` (Part 1) makes for the kept words of a reply does not reach the words a query's answer takes from the log; check it again after that story.
- 2026-12-23 (`equal-form-value-table`, phase 1): `sameReadings` tells a sentence opened with `xan` from one opened with `xevewom` (`zazozon vowurol. xan zalazun vowurol.`: the link's `gloss` is `and-then` against `next`), though `sentence-linkers.md#sentence-linkers` says the first "reads as one starting with `xevewom` (same link, topic cleared)". Rewrite the link in `normalize` (`src/interpret/normalize.ts`), where a construction the pages call the same as another is settled, with `xun` as `xevewom` over the denied clause.
- 2026-12-23 (`argument-told-claims`, phase 1): `standingOf` takes a clause of an *or* join (`zodozel vodozel xel zazozon vozuyel.`) as claimed, so the search files it under *Asserted* where the solver says *unknown*: no standing row covers a clause list's series.
- 2026-12-23 (`argument-told-claims`, phase 1): a quote's `told` step names no one (`quote.words`, `src/interpret/standing.ts`), so the search says *Told by someone* for `zazozon d[zodozel vodozel] vezuyol.` The clause's subject said the words only when its verb is one of saying (not `vayebel` *see*), which no table of the interpreter says.

**Files:** `src/interpret/in-force.ts`, `src/interpret/match.ts`, `src/knowledge/index-roots.ts`, `docs/meta/interpreter.md`, `src/interpret/labels.ts`, `src/interpret/normalize.ts`, `src/interpret/standing.ts`

## Dropped

- *a set whose kind has an owner loses the owner* (Part 1): the reading is right, so the *yes* is. After `zual` and its kind, "one more `/ɡ/` word is a property of every member" (`universals-domains.md#not-every`), so `zual godozel gegunum blazozon vowurol.` says that every dog walks, a dog of Alazun's too. *Every dog of Azozon's* is `zual godozel om blazozon`, which the next item's fix answers by the owner.
- *a quote's `told` step names no one* (Part 2): the step stays *someone*. No table and no page says which verbs are of saying, and the reader's own rule for *I* in a quote would name Azozon for `vayebel` (*see*) too. `interpreter.md#standing` says why.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences and questions are a test with the right answer
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences are a test, or the page the item names says why the reading stays
- Part 2: `npm run engine-diff -- --diff` changes only what a fixed item of either part names
- Part 2: `npm run round-trip -- --check` and `npm test` pass
- `npm run verify -- --changed`
