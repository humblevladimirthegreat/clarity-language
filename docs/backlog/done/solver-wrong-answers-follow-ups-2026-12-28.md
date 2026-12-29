---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 5,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 23 follow-ups where the solver gives a wrong answer with no error or misreads a question or a reply, and where the parser and `topic.md` differ on a topic word.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: each item changes a solver encoding, where a mistake gives a wrong answer that no check sees.

Four items of Part 1 (`claims-beginner`, `claims-intermediate-first`, `claims-intermediate-rest`, `claims-advanced`) each list several wrong answers. One that needs a ruling is sent on alone, and the rest of its item stays.

The topic word is here and not with the parser's follow-ups, since Part 2 changes the claims of `src/grammar/topic.ts` too. The user has ruled on both of its items.

`solver-unread-sentences-2026-12-28` changes the solver too, in other files; the one built second rebases.

Parts, in order: Part 1, Wrong answers; Part 2, Questions and replies; Part 3, The topic word.

## Part 1: Wrong answers

**Items:**

- 2026-12-25 (`solver-wrong-answers`, phase 5): a claim measured from a snapshot nobody claims (`zazozon hunom bl_#22,7 vehohel.`, *would be sitting*) still clashes with a plain denial (`zazozon vehohel vul.`), since its term is held. The mark `would(H)` (`src/interpret/translate-marks.ts`) keeps it only from answering a question. Give the claim a term of its own, as NOTIONAL has.
- 2026-12-25 (`solver-wrong-answers`, phase 5): `triggerOf` (`src/interpret/standing-orders.ts`) takes a command with a bounded *always* (`yol vowurol haxual blozulul.`, `yol vowurol huxual blarl …`) for one with a bare `hual`, done after each turn, though the bound limits it to a stretch of time.
- 2026-12-25 (`solver-wrong-answers`, phase 5): `zazozon vozuyel. xan zazozor vozuyel vul.` (*he sang, and then he didn't*) clashes with itself, and `zazozon vozuyel.` is then both yes and no. `xuon` has a time of its own since phase 5 (`beforeThat`, `src/interpret/translate-links.ts`); `xan` and `xun` at the front of a sentence have none.
- 2026-12-25 (`solver-truth-rest`, phase 5): after `zual vowurol. ul zuwen vowurol vul.` the solver answers `zayan vowurol.` with *yes*, though a *we* that takes in someone taken out by *except* need not walk (`excepted`, `src/interpret/translate-links.ts`).
- 2026-12-25 (`solver-truth-rest`, phase 5): `zuam gebayol vowurol thahum blarl zazozon vozuyel. zalazun gebayol.` ? `zalazun vowurol.` is *yes*, and with an open *every* it should be *could be*, as without the reason (`because`, `src/interpret/translate-conditions.ts`).
- 2026-12-26 (`solver-verb-senses`, phase 1): the solver gives a wrong answer with no error. A verb on `-r` that resumes no word is written as the everyday sense and fits both: `zazozon vuvuvur.` with nothing before it answers `zazozon vuvuvul.` and `zazozon vuvuvum.` with *yes*, though it means one of the two. An adjective does the same: `zazozon gebayor.` with nothing before it answers `zazozon gebayol.` with *yes*. `sameSense` in `src/interpret/sense.ts` lets an unknown sense fit either.
- 2026-12-26 (retro of `solver-question-ids.md`): the solver gives a wrong answer with no error. `readQuestion` in `src/interpret/log.ts` (line 372) turns the ids in a question's links into the log's own ids, but not those in `Reading.people` (the sentence a person word was said in), so the *I* that a short reply carries is read as the asker's: after `a` says `zuwen vowurol.`, `vul.` read as a question with speaker `b` and asked with asker `b` answers *unknown*, and *no* once that id is mapped to the log's `t:0.0` (probed by hand; with asker `a` it is *no* either way). Map the ids with `loggedId` as the links are, with a test.
- 2026-12-26 (`solver-every-order`, phase 1): the solver gives a wrong answer with no error. It tells which of a new noun and another word covers the other only where that word is an *every* or *no* phrase. Beside `hual` and a say word it answers either order with the other: after `hual zodozel vowurol.` it says *yes* to `zodozel hual vowurol.`, and after `zazozon vowurol hwuvam aen blohahal.` to `zazozon vowurol aen blohahal hwuvam.`, though the earlier covers the later (`word-reach.md#earlier-covers-later`). `frontNouns` (`src/interpret/translate-cover.ts`) is where a further word would go; a say word first needs a check of what `agent-permissions.md` reads from *you may delete a file*.
- 2026-12-26 (`rulings-lists-before-instead`, phase 2): the outcome of an *if and only if* or an *if* with a same-role word, denied, is taken as met when only one of the two is denied: after `zazozon abam zalazun vowurol vul thohel blarl zahelan vozuyel. zazozon vowurol vul.`, `zahelan vozuyel.` is *yes* and `zalazun vowurol.` is *no*, though Alazun may walk. `same-role-words.md#same-role-words` says that the denied outcome is both of them not walking. The outcome's truth pair is read by `fits` alone (`hingeSlots`, `src/interpret/translate-conditions.ts`), where the denial of A's own claim fits the claim with the word.
- 2026-12-27 (`claims-beginner`, phase 1): the solver gives four wrong answers with no error, each found while a claim was written. After `zazozon vowurol vul.` it says *no* to `hual zazozon vowurol thomam.`, though `restrictors.md#always-hual` lets both be true (he may always walk). After `zahelan vazuvol hanurul hal.` it says *no* to `zahelan vazuvol hual h_23.`, as if night and 11 p.m. never overlap. After `zahelan thevum vagamul.` it says *yes* to `thevul` and to `thevur`, though `evidentiality.md` makes the three a fair, a vivid and a hazy memory; the plan endings have the same fault, and those claims are `pending` (`prose-claims.md#found`). After `zazozon zalazun zurx vowurol.` it says *no* to `zazozon vowurol.`, where `zur` (*someone else*) leaves it open.
- 2026-12-27 (`claims-intermediate-first`, phase 1): the solver gives wrong answers with no error, each found while a claim was written, besides the `pending` ones of `prose-claims.md#found`. After `zazozon vanam derl zalazun vowurol.` (*knows whether Alazun walks*) it says *yes* to `yel zazozon vanam derl zar vowurol.` (*knows who walks*). After `zazozon dazozonx vayebel.` it says *yes* to `zazozonx dazozonx vayebel.`, and after `zazozon vazozonx.` to `zazozonx vazozonx.`. After `zazozon duwedal dogudal dal ven.` it says *yes* to `zazozon duwedal ven.`, though then the peanuts would be the only pick. After `zerulal gohel blugalal. zugalal vuzuvem vul.` it says *yes* to `zerulal vuzuvem.` (*there is rain*). After `zalazun vezuvel. xugohul zalazun veruvol.` it still says *yes* to the claim that `xugohul` takes back (`sentence-linkers.md#sentence-linkers`). After `zazozon vowurol. yel. yuol.` it still says that Azozon walks. A question with a motive asks only about the act, so `zazozon vezuyol thawethom blalazun.` gets *yes* after the same with `bluwen`, and the claim on `for-a-sake.md#whose-stake` that asks it passes for the wrong reason.
- 2026-12-27 (`claims-intermediate-rest`, phase 1): the solver says *yes* or *no* where the page does not, on the Intermediate pages. After `zazozon hogugem vowurol.` (*possibly walks*) it says *yes* to `zazozon vowurol.`. It leaves out a channel's frame, source, offset and time, so `thebam blazozon` gives `thebam blahelan`, and tomorrow follows from today with `thagom`. It takes the strengths of a channel and of NOTIONAL as one (`theyom` gives `theyol`). It says *yes* to `gragel oel grazal` after `gragel al grazal`, which `in-clause-hooks.md` says is no range. Settle each on its row, with a claim that holds it.
- 2026-12-27 (`claims-advanced`, phase 2): the solver says *yes* where the page does not, on the Advanced pages, each with no error. It takes `zexam blohahal` for `zexal blohahal` (`hooked-joins.md`), and a fused verb's `-l` relation for its `-m` one (`vezuyolul` gives `vezuyomul`, `hook-compounds.md`). It drops a count of zero, so *there are zero cats* (`zogozelx gramol vuzuvem.`) and *absolutely no cats* (`gramowal`) both give *there are cats* (`zogozelx vuzuvem.`, `special-values.md`). It leaves out the date of WANT (`zazozon thalom bl_#22,7 vowurol.` gives the same with `bl_#23,7`), as it does a channel's, which the item of `claims-intermediate-rest` on *yes* or *no* names. Settle each on its row, with a claim that holds it.

**Files:** `src/interpret/translate-marks.ts`, `src/interpret/standing-orders.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-conditions.ts`, `src/interpret/sense.ts`, `src/interpret/log.ts`, `src/interpret/translate-cover.ts`

## Part 2: Questions and replies

**Items:**

- 2026-12-24 (`solver-interpreter-follow-ups-2026-12-24-2`, phase 2): the solver leaves an *or* list, a *neither* or a said sentence of clauses when a clause resumes an earlier word: `zazozon varn zalazun vehohel xal zalazur veruvol.` is `noRow clauseJoin`, since `clauseNode` (`src/interpret/translate-links.ts`) refuses an item with a link. A first mention there has a row since this story.
- 2026-12-27 (`rulings-claims-hope-should`, phase 1): `yaol thomam.` (*yes, maybe*) and `yuol thomam.` (*no, maybe*) after `yel zazozon vowurol.` still answer *yes* and *no* outright, since `talkOf` in `src/interpret/translate-links.ts` writes the polar word's claim beside the MAY. `openAnswer` in `src/interpret/translate-answers.ts` puts the answer under *hopefully* and *I doubt*; MAY wants the same, by its choice rule.
- 2026-12-27 (`rulings-claims-hope-should`, phase 2): the solver never takes a named person for one of a kind that a question asks about. After `zalazun gebayol. zalazun vowurol.` (*Alazun is a police officer. Alazun walks.*), `zebayol vowurol.` is *unknown*, and so is `zebayol vuzuvem.` after the first sentence alone, though both follow. `claimHits` in `src/interpret/solve-questions.ts` fits the question to the claims as they were said, where Alazun's kind does not show. No truth rule has such a pair, so the truth check does not see it: a rule `{A} {K}. {A} {P}.` would.
- 2026-12-27 (`rulings-claims-hope-should`, phase 2): after `zul gebayol vuzuvem.` (*there is no police officer*), `zebayol vowurol vul.` (*does some police officer not walk?*) is *unknown*, where `universals-domains.md#universals-domains-generics` makes any question about a new noun *no* once there is none. `zebayol vowurol.` is *no* there. The question's kind stays on as a witness only where its claim is not denied.
- 2026-12-27 (`rulings-claims-hope-should`, phase 3): *yes* and *no* after a question with a stance word or a sake word are left out (`unused edge:polar`): after `yel zazozon vowurol thobathel.`, `yaol.` should say that Azozon ought to walk, and after `yel zazozon vowurol thobatham.` it should say that he walks. MAY and a channel in the question are the same. The polar word's claim is written by `talkOf` in `src/interpret/translate-links.ts`.
- 2026-12-27 (`planner-look-ahead`, phase 3): the solver can't tell from *the bell is in the hall* that the bell exists in the hall. After `z<bell> al bl<hall>.` it answers *unknown* to `z<bell> vuzuvem al bl<hall>.` and to `z<bell> vuzuvem vul al bl<hall>.`, and after the denial with `vuzuvem vul` *unknown* to `z<bell> al bl<hall>.`; the other way round (`vuzuvem al` said, plain place asked) it answers. A place denied on its landmark (`al bl<hall> blul`) works both ways. The trial copy words every place as *exists in* instead (`src/interpret/solve-questions.ts#follows`, marked in `src/plan/sayings.ts`).
- 2026-12-27 (`claims-not-follow`, phase 1): the solver joins two dogs into one: after `zodozel vowurol. xodozel zalen vehohel.` (*a dog walks; now about a dog: it sits*) it answers *yes* to `zodozel vowurol vehohel vam.` (*does a dog do both?*), and the same after `zodozel vowurol. zodozel vehohel.`, though `topic.md#topic-return` says the introduce brings in something new and a noun on `-l` is a new one at each mention. Each part of the question finds a dog of its own: `follows` in `src/interpret/solve-questions.ts` checks the parts of a goal one by one where a list of verbs shares its subject. Once it answers *unknown*, the `untestable` claim on that sentence in `src/grammar/topic.ts` becomes one with `notFollows`, and the claims beside it then show a return.
- 2026-12-27 (`claims-intermediate-first`, phase 1): the solver answers a question of several sentences by the first alone: after `zazozon vowurol.` it says *yes* to `zazozon vowurol. zalazun vowurol.`, though nobody said that Alazun walks. So a claim whose `follows` holds two sentences tries one, and passes for the wrong reason. Have the question in `src/interpret/solve-questions.ts` hold every sentence, or refuse more than one, and then split the claims under `src/grammar/` that still have several (about 20, all older than this story).

**Files:** `src/interpret/translate-links.ts`, `src/interpret/translate-answers.ts`, `src/interpret/solve-questions.ts`, `src/plan/sayings.ts`, `src/grammar/topic.ts`

## Part 3: The topic word

**Items:**

- 2026-12-25 (user): the parser should accept an adjective on a topic word, as `topic.md#topic` says (*A topic word takes the same adjectives and hooks as any noun*). `xodozel gadamul zalen vezuvel.` (*now, about a tired dog: it sleeps*) is refused with `predicateBeforeNoun`, as is every adjective there (`gelazem`, the count `gradol`), while `zodozel gadamul vezuvel.` and `xodozel om blazozon zalen vezuvel.` parse. The user ruled on 2026-12-25 that the parser is the side to change, so what the page's sentence says of adjectives stays. The claim on that sentence in `src/grammar/topic.ts` is `pending` for this and for a second gap, a hook with a stand-in clause (`xodozel ul blarl …`, `shortReplyNoSentence`), which is the next item's: when adjectives parse, claim them without `pending` and leave the mark on the hook part until that item is built. Give the page an example with an adjective, and update the topic row of `prose-claims.md#found`. An adjective before the topic word (`gladamul xodozel …`, `linkerMidSentence`) is not part of this.
- 2026-12-25 (user): `topic.md#topic` says *A topic word takes the same adjectives and hooks as any noun*, and the hook half says too much. A topic word takes a hook with a noun (`xodozel om blazozon`, `xodozel ul blahelan zalen vezuvel.`) and not one with a stand-in clause: `ul blarl`, `el blarl` and `al blarl` after it are refused (`shortReplyNoSentence`). The user ruled on 2026-12-25 that the parser stays and the page changes. Say that the hook takes a noun there and not a clause, in the sentence and in the section's agent summary if it says the same, and that the time goes after the main clause instead: `xodozel zalen vezuvel ul blarl zalazun vowurol.` (*now, about a dog: it has been sleeping since Alazun walked*). Why: those three hooks give the time of an event and do not describe a noun, and the sentence after `blarl` runs to the period, so it would take in the main sentence. Then narrow the hook part of the claim on that sentence in `src/grammar/topic.ts` to hooks with a noun and take `pending` off it, and update the topic row of `prose-claims.md#found`. Adjectives are the item before this one.

**Files:** `src/grammar/topic.ts`

## Dropped

- 2026-12-27 (`claims-intermediate-rest`, phase 1), its answer *yes* to `gragel oel grazal` after `gragel al grazal` alone: the answer is right. A count of 3 lies in the range 3 to 5, so the question is *yes* after a plain `gragel` too (`meetsRange`, `src/interpret/match.ts`), and `grazal oel grazal` is *unknown* after it. The solver takes nothing from `al` as a range, and reports it dropped. The item's other answers are fixed.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: an adjective on a topic word parses, with an example on `topic.md`, and `topic.md#topic` says that the hook there takes a noun and not a clause
- Part 3: the claims on that sentence hold with no `pending`
- `npm run sweep -- --diff` shows no right answer lost
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run claims`, `npm run claims -- --solver` and `npm run truth-check` pass
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
