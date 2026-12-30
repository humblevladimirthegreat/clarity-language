---
{
  "epic": "follow-ups.md",
  "after": [
    "reader-reads-every-part",
    "hook-host-from-the-parse"
  ],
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
Fixes 19 follow-ups where the reader or the solver leaves out a part of a sentence, answers *unknown* to what a page settles, or in two items gives a wrong answer with no error.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for every part: each item adds to a reading or a solver encoding, where a mistake gives a wrong answer that no check sees.

Take first the two items with a wrong answer: the order of a new noun and a PLAN, WANT, *not yet* or prescription (`solver-wrong-answers-follow-ups-2026-12-28`, phase 2), and the *no* after a resumed `-n` (`engine-follow-ups-2026-12-28`, phase 1).

It waits on `reader-reads-every-part` and `hook-host-from-the-parse`, which change the same reader files and may settle the hook after a topic word or after a set's kind word. Phase 1 probes those two items again after them.

The item on the two cases of something nobody has said (C7, *if* and *unless*) may need a design of its own, since every other question about an open claim has to keep its *unknown*. When it does, it is sent on as an idea.

Two ideas hold what the claims of `prose-claims.md` found unread or unanswered: `solver-reads-taught-words.md` and `solver-answers-what-pages-settle.md`. This story takes only its own items.

Parts, in order: Part 1, Quotes and hooks in the reader; Part 2, Sakes, *should*, conditions and replies; Part 3, Order, lists, labels and what points back.

## Part 1: Quotes and hooks in the reader

**Items:**

- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 5): a quote before a `/w/` restrictor is its occasion in the gloss alone: `zalazun w[azozon] wal guzemel.` glosses `w-only-when`, but the reader gives the restrictor no occasion (`wOccasions` in `src/interpret/read-terms.ts`), while in `zalazun h[azozon] hal guzemel.` both take the quote as one.
- 2026-12-29 (`solver-wrong-answers-follow-ups-2026-12-28`, phase 4): a hook right after a topic word is read as a detail of what the sentence claims, and not of the noun it describes: `xodozel om blazozon zalen vezuvel.` (*now, about Azozon's dog: it sleeps*) reads `om blazozon` on the sleeping, so the solver answers *unknown* to `zodozel om blazozon vezuvel.` after it, and the realizer has no rule for it (`gap:noRule hookJob:genitive`). The branch that reads a hook with `onLeft` in `src/interpret/read-units.ts` finds no noun on its left, since the topic word is not in the clause. The adjectives there are on the topic's term already (`topicDetails` in `src/interpret/read-terms.ts`), so the hook's detail can go beside them and on the word's link, and `LINKER_LINKS` in `src/realize/link-linker.ts` then writes it.
- 2026-12-28 (`solver-unread-sentences-2026-12-28`, phase 1): the solver reads an exception after a set's kind word as a detail of the act: after `zual godozel ul zazozon vowurol. zalazun godozel.` the question `zalazun vowurol.` is *unknown*, with nothing reported left out, where `zazozon zual godozel vowurol.` gives *yes*. The reader hangs that hook on the claim, and after the join alone (`zual ul zazozon`) on the list, where `exceptions` (`src/interpret/steps.ts`) reads it.

**Files:** `src/interpret/read-terms.ts`, `src/interpret/read-units.ts`, `src/realize/link-linker.ts`, `src/interpret/steps.ts`

## Part 2: Sakes, *should*, conditions and replies

**Items:**

- 2026-12-29 (`solver-wrong-answers-follow-ups-2026-12-28`, phase 2): two sentences with a *should* have no row in the solver, so their questions are not answered. One is about *I* (`zuwen vowurol thobathel.`, `lexReading:sake`), said or asked, since `prescriptionOf` (`src/interpret/translate-sake.ts`) takes a reading whose links are all `anaphor`, and *I* brings another kind. The other is a *yes* with a body or a short reply after a *should* question (`yel zazozon vowurol thobathel. yaol zazozor vowurol.`, `yaol hanurul.`, unused `edge:polar`), since `sayAgain` (`src/interpret/translate-answers.ts`) says only a lone *yes* again.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, phase 2): the solver has no reading of a sake word on a noun that isn't yours: `zedudal wodetham goyom.` and `zewal wawethal goyom.` are left out whole (`noRow overlay:stimulus:adjective`), where the same sake word on `/ɡ/` (`zewal gawethal.`) is read by `sakeOf` (`src/interpret/translate-sake.ts`). `sakes.md#personal-possession` and `for-a-sake.md#attachment-sites` teach both.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C5): the solver has no reading of a feeling word, on a clause or alone, though it now reads a lone sake word: the `untestable` claim on `how-you-feel.md#feeling-word` (`src/grammar/feelings/core.ts`) waits on it.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C6): a denied condition under *because* and *although* has no row: `zahelan vehohel thahum blarl. zazozon vowurol vul.` leaves `noRow overlay:clause_hinge:stance`, so neither *Ahelan sits* nor *Azozon doesn't walk* is answered. `deniedClaim` (`src/interpret/translate-helpers.ts`) gives the claim inside, as `hingeCondition` in `src/interpret/translate-conditions.ts` uses it for *if*; `becauseParts` there and `although` in `src/interpret/translate-although.ts` need the same, with the denial claimed.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C7): the solver does not reason by the two cases of something nobody has said: after `zazozon vowurol thohem blarl zalazun vozuyel.` and `zazozon vowurol thohem blurl zalazun vozuyel.` (*if Alazun sings*, *unless Alazun sings*) `zazozon vowurol.` is *unknown* and should be *yes*, and so it is with `thohem blarl zalazun vozuyel vul`. A truth rule for a denied condition (`{A} {P} thohem blarl {B} {Q} vul.`, on row 5 in `src/grammar/causation/core.ts`) shows eight such pairs in `npm run truth-check`, with *only if* and *iff* too. It is left out until the solver has an answer: a choice between a condition and its denial, where one hinge has it held and another denied, gives the right one, but every other question about an open claim has to keep its *unknown*. Add the rule with the fix.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C5): the solver has no row for a *should* beside a denial (`zazozon thawethem vowurol vul.`, and the reply `yuol thawethem.`), so a claim on `fill-ask-jobs.md#short-replies` (`src/grammar/fill-ask.ts`) lists those words as unanswered: `prescriptionOf` in `src/interpret/translate-sake.ts`.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C4): the claims on *a noun before `vul` takes the place of the noun in the same role* (`fill-ask-jobs.md#short-replies`, `src/grammar/fill-ask.ts`) try a noun on `/z/` and on `/d/`, none on `/b/`, and none says that the first noun's own act still stands.

**Files:** `src/interpret/translate-sake.ts`, `src/interpret/translate-answers.ts`, `src/grammar/feelings/core.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/translate-although.ts`, `src/grammar/causation/core.ts`, `src/grammar/fill-ask.ts`

## Part 3: Order, lists, labels and what points back

**Items:**

- 2026-12-29 (`solver-wrong-answers-follow-ups-2026-12-28`, phase 2): the solver gives a wrong answer with no error. Beside PLAN, WANT, *not yet* and a prescription it answers either order of a new noun with the other: after `zazozon thagom vowurol ael blohahal.` (*plans to walk by a lake*) it says *yes* to `zazozon vowurol ael blohahal thagom.` (*there is a lake he plans to walk by*), and so with `thalom`, with `thobathem`, and with `huvum zodozel vowurol.` and `zodozel huvum vowurol.`, though the earlier covers the later (`word-reach.md#earlier-covers-later`). *Always*, *never* and the say words have marks for it since this story: `orders` (`src/interpret/translate-marks.ts`) names the words, and whether each denies what it covers, so each of these is one more case there, with a claim. A channel gives either order too, which may be right, since it says only how you know.
- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): after `zazozon thelon vowurol. zalazun thelor vehohel.` the solver answers *no* to `zalazun thelon vehohel.`, and `huvun` / `huvur` do the same; it answers *unknown* to `zayam vowurol.` right after that same sentence. The claims of `resume-sense.md#how-english-approximates-r` (`src/grammar/pronouns/resume.ts`) leave these words out under their `-n` reason, which hides the *no*.
- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): `zazozon vezuyol balazun bahelan bam darl zalazun zahelan zam vehohel.` leaves `dropped joinSeries:and` in the solver, and a list of people told with a clause join in what they are told gives `noRow clauseJoin` (`toldSubjects` in `src/interpret/read-told.ts` gives each clause its subject).
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 1): the solver answers `unknown` to `yel zar dwuzor vayebel.` (*Who sees themself?*) after `zazozon dwuzor vayebel.`, though the reader binds the pointer to the blank, and `yel zazozon dwuzor vayebel.` gives `yes`.
- 2026-12-28 (`parser-follow-ups-2026-12-28`, phase 4): the solver answers *unknown* about each verb of a list that holds an island (`zazozon vowurol { vehohel val } vam.`, unused `joinSeries:and`), where it answers about each verb of a list with none.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C4): the solver takes a relation word resumed on `-r` for a relation with nothing after it: after `zazozon hewem blalazun vowurol. zahelan vowurol hewer.` the noun is lost, as it was after `habar`, though `resume-sense.md#how-english-approximates-r` says that a relation word's resume brings its noun back. `src/interpret/read-values.test.ts` (line 249) and the realizer rely on the present reading, so change them with it.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C4): the solver leaves a time hinge resumed after a denied verb: `zazozon vowurol vul habar.` after a sentence with `habam blerulal` gives `unused shared:ordinary`.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C4): a question drops a new adjective on a resumed noun beside a verb: `zodozer gadamul vezuvel.` asked after `zodozel vowurol.` reports `dropped slot:adj` (`namedAdjectives` in `src/interpret/translate.ts`), so it is never *yes* or *no*.
- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C7): the solver draws `zalazun gwuzowurol.` from the act only where it is asked by itself (`askedLabel` in `src/interpret/translate-body.ts`): as the condition of a hinge (`zahelan vehohel thohem blarl. zalazun gwuzowurol.` after `zalazun vowurol.`), of a list (`zalazun zazozon zal gwuzowurol.`, `unused shared:distribute`) and in *who?* (`yel zar gwuzowurol.`, `dropped slot:adj`) it stays *unknown*. Nor does `roleEvent` (`src/interpret/steps.ts`) take the `b` part, so `zalazun gwubezuyol.` does not follow from `zazozon balazun vezuyol.`, which an `untestable` claim on `roles.md#the-extra-b-party-b` says.

**Files:** `src/interpret/translate-marks.ts`, `src/grammar/pronouns/resume.ts`, `src/interpret/read-told.ts`, `src/interpret/read-values.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-body.ts`, `src/interpret/steps.ts`

## Dropped

- "two sentences with a *should* have no row in the solver", the first sentence alone (`zuwen vowurol thobathel.`): fixed by 1fdca44a2, which has its test in `src/interpret/translate-sake.test.ts` (said, it answers *yes* to the same question). The second, a *yes* with a body or a short reply, is open.
- "after `zazozon thelon vowurol. zalazun thelor vehohel.` the solver answers *no*": the answers are right, and the claims now say so (b0142bf19). `thelor` and `huvur` are grades of *not yet* and *no longer*, a meaning of their own on `-r` and no resume (`resume-sense.md#how-english-approximates-r`), so they deny what is said of Alazun. The claims name that *no* (`says: "no"`), and any other *no* to what a claim says follows now fails it. `zayam vowurol.` asked after itself is *unknown* by row 95 (`src/interpret/translate-soft-we.ts`): said, it claims the walk of the speaker alone, and asked, it asks about both.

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
- `npm run round-trip -- --check` and `npm test` pass
- `npm run verify -- --changed`
