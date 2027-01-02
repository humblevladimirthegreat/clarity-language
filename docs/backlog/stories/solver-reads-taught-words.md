---
{
  "epic": "agent-ideas.md",
  "after": [
    "solver-words-on-an-adjective"
  ],
  "related": [
    "solver-answers-what-pages-settle"
  ],
  "effort": "xhigh",
  "size": 7,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "feature",
  "audit": "review"
}
---
Gives the solver a row for each word that a grammar page teaches and that it leaves out or drops.

**Why `xhigh`:** it is solver encoding for some seventy forms, and a reading that is wrong by a little passes the parser's checks.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `solver-reads-taught-words.md`, *The solver reads every word the pages teach*:

  > **Problem.**
  >
  > The stories of the epic `prose-claims.md` wrote a claim for each sentence of the grammar pages. Where the solver has no row for a word, or drops it, the claim says `untestable` or `unanswered`, or asks the parser alone. So a learner who asks about a sentence that a page teaches gets no answer, and no check holds the page's promise about it.
  >
  > The items, as they were found, each to be probed again before it is taken:
  >
  > - 2026-12-27 (`claims-not-follow`, phase 1): the solver has no reading of a few forms that pages teach, so claims in the grammar files say `untestable` or `unanswered` for them: `howam` *tries* (`zazozon howam vayebel.` leaves `noRow overlay:attempt:adverb`, `try.md#trying`), `-x` on `gorel` after a list (`zalazun zazozon zal gorelx blagayulx.` leaves `unused shared:collective`, `collectives.md#adjectives-g`), and the blanks `zor`, `zer`, `zur` and `zarx` as someone unnamed (`zer vowurol.` leaves `joinSeries:orExactlyOne`, `digitless-exponents.md#a-number-with-no-digits`).
  > - 2026-12-27 (`claims-beginner`, phase 1): the solver has no reading of some words that Beginner pages teach, so claims say `untestable` or `unanswered` for them: a lone `ham` (`zalazun vowurol ham.`, `noRow lexReading:restrictor`), with `har`, `her`, `hor`, `hur` and `huam` after an occasion; a restrictor on `/w/` (`zazozon wal guzemel.`, `noRow slot:adj`); the joins `xen`, `xaen`, `xol`, `xaol`, `xoel` and `xuol` between clauses, and `zen`; the rank join before a verb (`zazozon zalazun zol vowurol.`); a marked sake word (`zewal wohevem gunatham.`); `wamezem`, `wuhuram` and `wemem` before an adjective that is what the sentence says; and `gewem`, `gewel`, `hewem` and `hewel` with their landmark (`zazozon gewem bladozal vowurol.` leaves `zazozon gewem bladozal.` *unknown*). `restrictors.md`, `beginner/joins.md#clause-joins`, `clause-sequence.md`, `relations.md`.
  > - 2026-12-27 (`claims-intermediate-first`, phase 1): the solver has no reading of some words that Intermediate pages teach, so claims say `untestable` or `unanswered` for them: a tone mark (`!yal zazozon vowurol.`, which should give the plain sentence); a time offer (`alazuxen.`); the join `xen` between clauses; a clause join with no clause beside it (`xual.`); a feeling word on a sentence (`thunathumaem`) and two sake words in one sentence; `thoval` and `goval` (*only so that*); an intention adverb (`hodaxol`); a `zuam` fence, and a bare `zul zwal` with an *if*; `-x` on the verb after *every* (`zual gogozel vehohelx.`); `thul` after two hinge words, and `thal` or `thel` after any; what stands in quote brackets; an act word beside `yal` that asks or commands (`yal yel`); and what the linkers but `xahom` say of two sentences.
  > - 2026-12-27 (`claims-intermediate-rest`, phase 1): the solver can't answer yet about lists, numbers and islands, so claims on the Intermediate pages ask the parser alone there. It reads no island with an `/h/` or `/th/` binder (`noRow unit:island`), leaves an island out of the outer join's list, and leaves out a list after a relation word (`zazozon hewem blodozel bl@<Ann> bal vezuvel.`; `dropped joinSeries:and`), `gul` on adjectives, an empty list and a blank there. It answers *unknown* to `z_b3 vowurol.` after `z_b0x vowurol.`, loses the count of a resumed number on a new noun (`dogozelx g=+3`), does not take *some number* (`drar`) from a stated one, reads `wror` as a place and not as a blank, drops `wrar`, has no reading of a number on `/th/` or a blank on `/v/`, drops the scale's place on an adverb (`zol wrodol hadurom`), and does not read a number shared after a set join (`zogozelx zodozelx zal gral.`).
  > - 2026-12-27 (`claims-intermediate-rest`, phase 1): the solver can't answer yet about hooks and restrictors on the Intermediate pages. It leaves out a hook on `-r` with no landmark, ties one to its landmark only when the clause has a verb, does not reach a B that is a plural name (`zalazun al zagebenx vowurol.`), drops `/w/` on `al`, and has no answer for `al` or `ul` between two adjectives of a common noun or between two adverbs, nor for `zual ul zazozon vowurol.`. It has no reading of `ham`, of the `e` and `u` restrictors in `src/grammar/restrictors/occasions.ts` with their ranked ones and `-r` forms, nor of any restrictor on `/w/`; and after `herulal hanurul hal` it says nothing of either time. `hanurul hual` it reads as left open, where `same-role-words.md` reads *except at night* as ruled out.
  > - 2026-12-27 (`claims-intermediate-rest`, phase 1): the solver can't answer yet about stances and holders on the Intermediate pages. A clause join with a holder in one member has no row, a guess with `thomam` and a holder that is a kind do not follow from themselves, and a holder clause with a *because* sentence that has its own holder is left out. Half the say words with answer `u` after `uom` get *unknown* for the act (`zazozon vowurol uom hwadul.`), `thezem blerulal` does not give `verulal`, and `zol waburom gamahum` does not give `zol gamahum`. On role words it gives no role compound from a pointer to the same quality (`dwuher` for `dwuhowurol`), has no reading of a pair of reach vowels (`gwuozeduyol`), and leaves out a feeling word (`zanal guwathamel.`).
  > - 2026-12-27 (`claims-advanced`, phase 2): the solver has no reading of some joins that Advanced pages teach, so claims there ask the parser alone or say `untestable`. A hooked join drops or lacks its join: `zexal`, `zexam` and `zexur` are left out in part (`dropped joinSeries`), `zexuam`, `huxam` and `huxar` have no row, `zexual` with a `/ɡ/` word leaves the sentence out (`zexual blohahal gogozel vezuvel.`, `noRow joinSeries:everythingBut`), and one in a `yel` question is dropped (`word:hookedJoin`). A `/v/` join drops its `-x`, so `zazozon zalazun zal vozuyelx.` does not give `zazozon zalazun zal varx.` (`join-limits.md`).
  > - 2026-12-27 (`claims-advanced`, phase 2): the solver has no reading of some words of the Advanced pages, or of a word where one stands. A bar on a stance word (`zazozon thagom zol bral vavurol.`, `noRow slot:bar`, `stance-bars.md`); a mood word or an *already* word on `/w/` (`zazozon wevum guzemel vezuvel.`, `noRow slot:adj`, `mood-on-one-adjective.md`); a `/ɡ/` word after an object stand-in (`darl gamahum`, `noRow slot:adj`), where the subject pair `zarl gamahum` reads; a digitless number on `/ɡ/` (`gruol`, `gral`, `grawal`: `dropped lexReading:number`), which it reads on `/d/`, `/h/` and `/v/`; a number that calls (`yrowuban.`, `noRow edge:interjection`); and the date an as-of resume brings back (`henar`, `genar`, `thenar`, `as-of.md#as-of`), so no claim shows which of two pairs a resume takes.
  > - 2026-12-30 (`claims-follow-ups-2026-12-29`, phase 1): the solver gives no answer for some forms that claims now name as not tried. A `u` join under `/h/` or `/w/` (`hul`, `wul`), and `thul` or `thur` after two stances, is left out. A closed list under `/ɡ/` or `bl-` does not rule out one more item (`zazozon gelazem guzemel gal.`, asked `zazozon godozel.`), and `blael`, `blel`, `blaem` and `blem` are left out. A number, an ability word, a sake word or a feeling word beside a `/w/` sake word gets no *yes* (`zedudal wodetham gramol.`, asked `zedudal gramol.`), nor does a hinge or a relation word with no landmark. A reply of two stances after a *no* is left out (`yuol thevum thomam.`). The members of a plural are not named, so `zodozelx gewem.` answers nothing about one beside another.

  > **Sketch.**
  >
  > Take the words one mechanism at a time, since one family of rows answers several pages: the restrictors (`ham` and the `e` and `u` ones) with their `/w/` forms, the joins between clauses, the hooked joins, islands and lists after a relation word, numbers and blanks, holders and say words, the marks and turn words. Each story adds the rows, and turns the claims that waited on them into ones the solver answers. A word whose page does not say enough for a row goes to the user as a question about the page.

**The change.** As the Sketch has it, a mechanism a cluster, each a landable end, with the claims that waited on it. The lines on a `/w/` word before an adjective are left to `solver-words-on-an-adjective`, which this story waits on. Seven phases: one to probe every case again, and six for the seven mechanisms. A word whose page does not say enough for a row goes under `## Dropped`, and to a new idea as a question about the page. `solver-answers-what-pages-settle` works in the solver too, so give the two priorities apart.

**Files:** `src/grammar/restrictors/occasions.ts`, the solver rows and the claims in `src/grammar/` of the other words that the items name, and the tests beside them

## Open decisions

1. **In what order it is built.**
   - (a) By mechanism, since one family of rows answers several pages, in the order a learner meets them: the restrictors, the joins between clauses, lists and islands after a relation word, numbers and blanks, holders and say words, the hooked joins, then the marks and turn words.
   - (b) By page band, Beginner first.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). The first clusters still help the Beginner pages most, and no row is opened twice.
2. **What to do with a word that says nothing a question can ask about,** such as a tone mark or an offer of time.
   - (a) It gets a row that says so, and the rest of its sentence is answered.
   - (b) It stays unread, and a question about its sentence gets *unknown*.

   **Class:** review later, Meanings.
   **Recommendation (medium):** (a). `!yal zazozon vowurol.` says that Azozon walks, and a learner who asks should hear *yes*.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason, word by word.
- Decisions 1 and 2 of this story's **Open decisions** are built as their User decisions say.
- Each word built has a row whose sentence is its page's own, quoted in the test, with a question that it answers.
- Each claim that waited on a word built asks the solver, and `npm run claims` passes.
- No edit under `docs/grammar/`.
- `npm run truth-check` lists no wrong answer that it did not list before.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only the story's rows.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.
