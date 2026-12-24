# Claims for the other rule sentences

**Status:** IDEA, 2026-12-24. The trial shipped as `prose-claims-trial.md`: 163 sentences have claims, and [grammar tables](../../meta/grammar-tables.md#claims) owns how a claim works.
**Related:** [claims](../../meta/grammar-tables.md#claims), [cites and verdicts](../../meta/grammar-tables.md#verdicts), `src/grammar/claims.ts`, `src/lint/claim-sentences.ts`, `npm run grammar-rows -- --claims`.

## Problem

A **claim** is typed data in a grammar file that says what a page's sentence says, and the build tries it on every word the sentence speaks of. The trial wrote claims for the sentences that say one thing works like another (*like any noun*, *the same way*). The build still checks no other rule sentence, only the examples beside it, so *never*, *only* or *every* can be wrong there with nothing to show it.

## What the trial found

**Five of the 163 sentences were false.** Two of them prompted the trial, so the search itself found three in 161.

| Sentence | What was wrong | What happened |
|---|---|---|
| [Here and there](../../grammar/beginner/here-there.md#place-indefinites) | named `bar` as *somewhere*, where only `el blar` is a sentence | wording fixed |
| [Sentence linkers](../../grammar/intermediate/sentence-linkers.md#continue-x-overview), with the message and advice of `choiceJoinOpens` | told the reader to join the clauses in one sentence, which `xer` refuses | wording fixed: they name the joins that do it |
| [Topic](../../grammar/intermediate/topic.md#topic): a topic word takes the same adjectives and hooks as any noun | it takes no adjective at all (`xodozel gadamul zalen vezuvel.`), nor a hook with a stand-in clause (`xodozel ul blarl …`) | `pending`. The parser may be the side to change: *now, about the tired dog* is a natural thing to say |
| [Everything](../../grammar/beginner/joins.md#everything-ua): a new-one pointer after a noun | refused after a noun on a pronoun's root, such as `duwel` *a microphone* | `pending`. The parser looks wrong: it reads the root alone, and the rule is about the special pronouns |
| [Locative relations](../../grammar/intermediate/locative-relations.md#locative-relations): a hook and a relation root take their landmark the same way | a tag on `-l` is a landmark after a hook (`al blwal`) and not after a relation root (`hegalom blwal`) | `pending`. The parser looks wrong: its message asks for the host that stands there |

The three `pending` ones wait for the user to rule which side changes.

**How the sentences came out.** A sentence with several kinds counts in each:

| Kind | Sentences | Claims |
|---|---|---|
| `works`: the parser takes every word | 111 | 178 |
| `given`: the solver says it follows | 46 | 75 |
| `worksIn`: what one frame takes, the other takes | 31 | 47 |
| `refused`: the parser refuses every word | 7 | 8 |
| `untestable`: a part no tool can check | 24 | 24 |

Only 5 sentences have nothing but an `untestable` claim. Half of the 24 reasons are the same one: the sentence says what does *not* follow (*says nothing about who does it*), and no kind of claim can say that.

**The weak point is a claim narrower than its sentence.** About 40 of the 110 sentences of phase 3 failed on their first draft, most often because the words tried went wider than the sentence, and the author then narrowed them. No check sees a claim narrowed too far: that rests on the author. An `untestable` reason can be wrong too: one of 25 said that the solver could not answer a question it does answer.

**The time is small.** With no pass kept, the claims' job took 62 s inside a build whose slowest job, the tests, took 125 s; alone it takes 31 to 35 s. The solver's claims add a test file of 48 s, which runs beside the others. After a page edit neither runs, and checking the 332 quotes takes about 0.1 s. A changed claim costs about 15 s, nearly all of it spent finding the words.

## Sketch

Write claims next for the sentences where one is most likely to run and to matter: those that a grammar row quotes and that speak of a whole group (*any*, *every*, *all*, *always*, *never*, *no*, *only*, *none*, *each*). There are 641, of which the trial covered 35. At the trial's pace that is five or six phases, one story a band or part of one, each ending with its false sentences fixed or `pending`. If they are false as often as the trial's, that is about a dozen more; they may differ, since many state a rule that a rejection already backs.

Where that number comes from: the stage pages hold 7,236 prose sentences that name a form, and most teach by example or tell what an example shows. In an even sample of 40 outside the trial, 13 said something a tool could check. Of the 14 in it that a row quotes, 11 did; of the other 26, 2 did. So the rows' quotes already pick out the rule sentences.

## Open questions

1. **Which sentences get a claim next?** Options: (a) every rule sentence; (b) the 606 left that a row quotes and that speak of a whole group; (c) none beyond the trial. **Recommendation (medium):** (b). A reader who trusts a false *any* or *never* builds a wrong sentence, and three new ones in 161 is too many to leave. (a) would add mostly sentences that only describe an example, where `untestable` reasons pile up and nobody reads them.
2. **Does a new sentence need a claim?** Options: (a) the build fails on a sentence of question 1's kind with no claim, once a page has all of its own; (b) only the rule for authors in [grammar docs](../../meta/grammar-docs.md#newcomer), as now. **Recommendation (medium):** (a), page by page, as the verdicts on *always* and *never* were brought in. Without it the pages drift back.
3. **Do rows quote whole sentences, as claims do?** Of the 2,035 quotes rows take from stage pages, 345 stop inside a sentence, so an exception added to the rest of it goes unseen. 105 of them leave out only an example or a word or two. The other 240 leave out words that say something, and in 57 those words can limit the rule: the row on [right-close](../../grammar/beginner/joins.md#right-close) quotes *The join applies to every item right before it*, and the page goes on *back to the last fence*. Options: (a) whole sentences for every quote; (b) a part may stay, and the build fails when the words left out hold *except*, *unless*, *only* or the like; (c) as now. **Recommendation (medium):** (a). A script can widen each quote to its sentence, and the check exists (`quoteProblem`). Someone then reads the 57 to see that each row says as much as its sentence. The cost is that rows which each quote one clause of a sentence, such as the three endings of [already and still](../../grammar/beginner/already-still-yet.md#stage-of-change), all quote the same one. Another 43 quotes are table rows or run over sentences, and need the rule to say what is whole there.
4. **A sixth kind, for what does not follow?** The solver could answer it: `given` a frame, the sentence must not get *yes*. Options: (a) add it; (b) leave such parts `untestable`. **Recommendation (medium):** (a), with a paired frame for which the solver does say *yes*, since *unknown* is also its answer to a sentence it cannot read. It would settle about 12 of the trial's 24.
5. **A second reader for narrow claims?** A model reads the sentence alone, writes a claim, and the two are compared. It is a paid run, so the user starts it. Options: (a) try it on 30 of the trial's claims before question 1's work; (b) go on without. **Recommendation (medium):** (a). It tests the one weakness no check covers, and its result says how far to trust the rest.
