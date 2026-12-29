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
Fixes 26 follow-ups where the solver leaves out a sentence, or a part of one, that a page teaches, and so answers *unknown* or `beyond`.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for every part: each item adds to a solver encoding, where a mistake gives a wrong answer that no check sees.

Two items of Part 1 (`prose-claims-trial`, phase 3, and `claims-match-sentences`, phase 3) ask for the hook of one item of a list, so one fix may settle both.

Two ideas hold what the claims of `prose-claims.md` found unread or unanswered, a page band at a time: `solver-reads-taught-words.md` and `solver-answers-what-pages-settle.md`. This story takes only its own items.

`solver-wrong-answers-follow-ups-2026-12-28` changes the solver too, in other files; the one built second rebases.

Parts, in order: Part 1, Lists, sets and ranks; Part 2, What a word points back to, and replies; Part 3, Sakes, conditions and the rest of the clause.

## Part 1: Lists, sets and ranks

**Items:**

- 2026-12-24 (`prose-claims-trial`, phase 3): the solver doesn't share an adjective after a list over the members: after `zazozon zalazun zal gelazem vowurol.` both `zalazun vowurol.` and `zalazun gelazem.` are *unknown* (the log says `unused shared:distribute`), so even the walking is lost, where `zazozon zalazun zam vowurol.` gives `zalazun vowurol.` The rule is `list-structure.md#a-word-for-the-whole-list`.
- 2026-12-24 (`prose-claims-trial`, phase 3): the solver drops a hook that belongs to one item of a list: after `zazozon zodozel om blalazun zal vowurol.` the question `zodozel om blalazun vowurol.` is *unknown*, though `zodozel vowurol.` follows, and the same sentence with no list gives it (`list-structure.md#a-word-for-the-whole-list`).
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24-2`, phase 1): the solver leaves a page's own sentence, *every cat sleeps because it is sleepy* (`zual gogozel vezuvel thahum blarl zogozer guzemel.`, joins.md#everything-ua), as `unused anaphor:content`, so the same sentence asked back is *unknown*; nobody looked for the cause.
- 2026-12-24 (`claims-match-sentences`, phase 2): the solver joins no other verb to *exists*: after `zodozel vuzuvem. xodozer zalen vehohel.`, `zodozel vuzuvem vehohel val.` is unknown, where the same with any other first verb is yes, and each half alone is yes.
- 2026-12-25 (`claims-match-sentences`, phase 3): from a list, the solver answers an item alone but not that item with its hook: after `zazozon zodozel om blohahal zal vowurol.`, `zodozel vowurol.` is yes and `zodozel om blohahal vowurol.` is unknown, though `list-structure.md#a-word-for-the-whole-list` says the hook belongs to the one item. When it is answered, the claim beside that sentence (`src/grammar/joins/structure.ts`) can ask it in place of its `untestable` part.
- 2026-12-25 (`claims-match-sentences`, phase 3): the classification table has no row for the join `uo` (`zazozon zalazun zuol vowurol.` leaves `noRow joinSeries:rankLess`), and none for a sake word under `/w/` (`zedudal wodetham gohamul.` leaves `noRow slot:adj`), so the solver answers nothing about either; the claims of `rank-joins.md#invert-u-stacks` and `for-a-sake.md#attachment-sites` say so in an `untestable` part.
- 2026-12-24 (`solver-wrong-answers`, phase 2): the solver leaves a set with its exception inside the phrase, `zual ul zazozon vowurol.` (`noRow joinSeries:everythingBut`), though `zazozon zual vowurol.` and `zual vowurol. ul zazozon.` say the same and have rows (`universalSet`, `src/interpret/steps.ts`).
- 2026-12-25 (`solver-wrong-answers`, phase 3): the solver takes listed occasions in their order: after `zazozon vowurol herulal hanurul hal.`, the same with `hanurul herulal hal` is *unknown* where it should be *yes*, since the list names the times and not their order (row 15's `O` in `except(T, O)`, `src/grammar/restrictors/core.ts`).
- 2026-12-25 (`solver-truth-rest`, phase 3): the truth rule of `{A} zol wrodol gamahum.` (`src/grammar/joins/structure.ts`) says that exactly one of everyone ranks above A, though its row says the group is unstated, as the rule of `{A} zol gamahum.` now does. A named fact fits better.
- 2026-12-26 (`shared-adjective-then-genitive`, phase 1): the solver does not read a rank with an `om` after its scale: `zodozel zogozel zol garolem om blahelan.` leaves `shared:scale` unused, and the same sentence asked with `yel` answers `beyond`, because `Translator.ranked` (`src/interpret/translate.ts`) takes a list with one SHARED word only. The scale alone, `zodozel zogozel zol garolem.`, is read.

**Files:** `src/grammar/joins/structure.ts`, `src/interpret/steps.ts`, `src/grammar/restrictors/core.ts`, `src/interpret/translate.ts`

## Part 2: What a word points back to, and replies

**Items:**

- 2026-12-24 (`prose-claims-trial`, phase 3): the solver reads a time hinge on `-r` as no resume: after `zalazun vowurol habam blerulal. zazozon vowurol habar.` the question `zazozon vowurol habam blerulal.` is *unknown* (`halar` and `harur` too), where `thoher` gives its condition again (`resume-sense.md#how-english-approximates-r`).
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24-2`, phase 2): the solver drops what a resumed name is said to be in a verbless sentence with an owner: after `zahelan vehohel.`, `zahelar godozel om blazozon.` is left as `dropped slot:adj` and `dropped hookJob:genitive`, so `yel zahelan godozel.` is *unknown*, where `zahelan godozel om blazozon.` is read whole. `namedAdjectives` (`src/interpret/translate.ts`) reads the details of the name, and a pronoun's own details are written nowhere.
- 2026-12-24 (`solver-wrong-answers`, phase 2): a short sentence of a name and `vul` after a hook loses the verb it takes from the sentence before: `zual vowurol. ul zazozon vul.` (*except Azozon, who doesn't*) reads as a verb list `vul` with no item, so the solver leaves the sentence (`noRow joinSeries:not`) and *does Azozon walk?* is *unknown* where it should be *no*; `ul zazozon.` does take the verb (`replyReader`, `src/interpret/reply-clause.ts`).
- 2026-12-25 (`solver-truth-rest`, phase 5): the solver reads *does not do it either* with the act resumed on another person (`zazozon vowurol. zalazun vazozor vul.` ? `zalazun vowurol.`) as *unknown* with nothing reported left out, and should say *no*: `recastOf` (`src/interpret/read-recast.ts`) marks only a verb that is no list. `zalazun vazozor vahelar val.` answers *no* to `zalazun vowurol.` and should say *yes*.
- 2026-12-25 (`solver-truth-rest`, phase 5): after `zazozon el zalazun vowurol.`, the pointer of `zwezer vozuyel.` is taken for Azozon, whom *instead* replaced, and should be Alazun: `throughAntecedent` (`src/interpret/steps.ts`) follows a link without `saidIn`, which the role compounds use.

**Files:** `src/interpret/translate.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read-recast.ts`, `src/interpret/steps.ts`

## Part 3: Sakes, conditions and the rest of the clause

**Items:**

- 2026-12-24 (`prose-claims-trial`, phase 3): the solver doesn't match an adjective before its noun with the same one after it: after `glelazem zazozon vowurol.` the questions `zazozon gelazem.` and `zazozon gelazem vowurol.` are *unknown*, where `zazozon gelazem vowurol.` gives both. `left-bound-adjectives.md` says when the two differ, so check there first that this pair is not meant to.
- 2026-12-24 (`prose-claims-trial`, phase 4): the solver has no reading of a lone sake word: after `thawethal.` the questions `thawethal.` and `thawethal bluwen.` are `beyond` (`noRow lexReading:sake`), where the same word on a clause is read (`zazozon vezuyol thawethom.` gives `zazozon vezuyol thawethom bluwen.`). `how-you-feel.md#feeling-word` says that the sake is the speaker's; once it is read, the `untestable` claim on that sentence (`src/grammar/feelings/core.ts`) becomes a `given` one.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24-2`, phase 1): the solver answers `beyond` to a question whose *if* clause is denied: after `zazozon veruvol thohem blarl zalazun vowurol.`, `yel zazozon veruvol thohem blarl. zalazun vowurol vul.` leaves the question as `noRow overlay:clause_hinge:stance`. Only the form with a period was tried.
- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24-2`, phase 3): the solver reads an open *and* list in the condition of *if*, *only if*, *iff*, *unless* and *because* by its members (row 98, `src/interpret/translate-condition-items.ts`), but not a list in a hinge's outcome (`zazozon zalazun zam vehohel thohem blarl zahelan vowurol.` is left `unused joinSeries:and`), nor a condition of two joined clauses (`zahelan vehohel thohem blarl zazozon vowurol xam zalazun vowurol.` is `noRow overlay:clause_hinge:stance`), so a question about each is *unknown*. The condition of *although* was not tried.
- 2026-12-25 (`solver-truth-rest`, phase 3): the solver takes *hasn't yet seen a dog* to say that there is a dog: `zalazun thelom dodozel vayebel.` brings the dog in, which a plain denial and *no longer* do not (`src/interpret/translate.ts#heldWrap`).
- 2026-12-25 (`solver-truth-rest`, phase 3): an aside on the kind word of *every* leaves the whole sentence out: `zual godozel g(zodozer vezuvel) vowurol.` gives `noRow unit:writingSpan` (`src/interpret/translate-aside.ts#dropAsides` does not reach it).
- 2026-12-25 (`solver-truth-rest`, phase 3): `zalazun vowurol. ? zalazun gwuzowurol.` is unknown, though `role-parts.md#reach` says "one act is enough"; the other way round it is yes.
- 2026-12-25 (`solver-truth-rest`, phase 5): `zazozon vowurol hruwul el vozuyel.` ? `zazozon vozuyel.` is *unknown*, since the second verb keeps the *almost* said before the hook (`hookedClaims`, `src/interpret/translate-phrase-hooks.ts`).
- 2026-12-27 (`rulings-claims-hope-should`, phase 1): the solver has no row for a sake word over a denied claim, in a plain statement or in a reply: `zazozon thunathal vowurol vul.` and `yuol thunathal.` after `yel zazozon vowurol.` are left out whole (`noRow lexReading:sake`), so *is he walking?* is *unknown* where a met sake or a motive beside a denial should still answer *no*, as `zazozon thunathal vowurol.` answers *yes*. The rows are in `src/interpret/translate-sake.ts`.
- 2026-12-27 (`rulings-claims-hope-should`, phase 3): the solver leaves out a prescription with an *I* or a *you* in it (`zawan vowurol thawethem blawan.`, *you should walk*, `noRow lexReading:sake`), so nothing answers *Should I walk, for my health?* (`yel zuwen vowurol thobathel.`), the question `ought-for-a-sake.md` teaches. `prescriptionOf` in `src/interpret/translate-sake.ts` refuses every link but a pronoun's; taking the `speaker` and `listener` links too makes the other person's `zawan vowurol thobathem blawan.` answer *yes*. `npm run word-test` then fails on `zuwen vanuvel thawethem.` with `zuwenx` in place of `zuwen`, which the solver does not tell apart, so the plural goes with it. It was so before the story.
- 2026-12-27 (`claims-intermediate-first`, phase 1): the solver has no reading of a sake word with `hual` anywhere before it (`zuwen vezuyol hual thawethom.`, `zuwen hual vezuyol thawethal.`; `noRow lexReading:sake`), so it answers *unknown* to the sentence itself and to its verb. The parser takes both. `for-a-sake.md#motive-tho-time-horizon` puts `hual` after the motive word when the reason is the usual one, and says nothing of `hual` before it: settle what that says on the row of the sake word, then give it a reading.

**Files:** `src/grammar/feelings/core.ts`, `src/interpret/translate-condition-items.ts`, `src/interpret/translate.ts`, `src/interpret/translate-aside.ts`, `src/interpret/translate-phrase-hooks.ts`, `src/interpret/translate-sake.ts`

## Dropped

- 2026-12-24 (`prose-claims-trial`, phase 3): the solver doesn't match an adjective before its noun with the same one after it: already fixed. After `glelazem zazozon vowurol.`, `zazozon gelazem.` and `zazozon gelazem vowurol.` are both *yes* (`reading.mjs probe`, 2026-12-28).
- 2026-12-25 (`solver-truth-rest`, phase 3): an aside on the kind word of *every* leaves the whole sentence out: already fixed. After `zual godozel g(zodozer vezuvel) vowurol. zazozon godozel.`, `zazozon vowurol.` is *yes*, and nothing is left out.
- 2026-12-25 (`solver-truth-rest`, phase 5): after `zazozon vowurol hruwul el vozuyel.` ? `zazozon vozuyel.`: the parser rejects the sentence (`hookSameRole`), so the log was empty and the answer *unknown* came from that.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- `npm run sweep -- --diff` shows no right answer lost
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run claims -- --solver`, `npm run truth-check` and `npm run word-test` pass
- `npm test` passes
- `npm run verify -- --changed`
