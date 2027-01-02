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
Fixes 18 follow-ups where the solver leaves out a part of what was said, answers *unknown* to what a page settles, or gives a wrong answer with no error.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for every part: each item adds to a solver encoding, where a mistake gives a wrong answer that no check sees.

Most items are faults apart from each other, so size a cluster by its faults and not by its files: about 50k of context each, by a retro's measure (`solver-wrong-answers-follow-ups-2026-12-28`).

The items that give a wrong answer, and not just none, go first: in Part 1 the nine answers on which `npm run full-check -- --check truth-check` fails on `main`, and in Part 3 the resumed noun of a question, the number of a new one, and a telling inside a telling.

The short replies that the reader loses are in `claims-and-replies-follow-ups-2027-01-01`, which shares no file with this story.

Parts, in order: Part 1, Answers, *should* and sakes; Part 2, Conditions, reasons and questions; Part 3, Nouns, quotes, tellings and rankings.

## Part 1: Answers, *should* and sakes

**Items:**

- 2026-12-30 (`pair-truth-by-reach`, phase 1): `npm run full-check -- --check truth-check` fails on `main` (at 472a2faa1), on nine answers no story touched since its last pass (2026-12-26). Eight are about `zazozon vowurol hual thawethom.`: its rule (`sake.stance.back` in `src/grammar/sakes/stances.ts`) claims the walking and that the reason is the usual one, and the solver also takes it for *always walks*, so it answers *yes* to `zazozon vowurol hual.` and `zazozon vowurol hawum.`, *no* to `zazozon vowurol herulal hal.`, and a clash beside that sentence. The ninth: after `zazozon vanam derl zar vowurol. zazozon vowurol wrawul har.` the solver says that Azozon walks, where the count leaves it open. Settle each on its page, then correct the solver or the rule.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): a *yes* with a body after a question with a channel or a holder (`yel zazozon theyom vowurol. yaol zazozor vowurol.`) is left out whole, since a mark is held for a reading and not for each of its claims (`answerBeside`, `src/interpret/translate-answers.ts`).
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): the solver leaves out a *yes* or *no* to a *should* that is stated (`zazozon vowurol thobathel.`, then `yuol.`), where it reads one to a *should* that is asked. `sayAgain` (`src/interpret/translate-answers.ts`) takes only a question: letting it take a statement makes the argument map suggest *crux agreed* after a *no* to a proposed act, which `src/argument/ending.test.ts` says it should not, so change `src/argument/ending.ts` with it.
- 2027-01-01 (`rulings-replies-and-stand-ins`, phase 2): the answer to a fill question does not answer it in the solver: after `yel zar vowurol.` and the reply `zazozon.`, `zazozon vowurol.` is *unknown*, with `left t:1.0 unused answer:answer`, since no row reads the link `answer`; so is `yel har zazozon vowurol.` with `hanurul.`
- 2026-12-31 (`rulings-replies-and-stand-ins`, phase 2): the solver reads a bid only alone in its sentence (`bidRow`, the row `token.greeting` in `src/grammar/compounds.ts`), so one that opens a sentence is left out (`noRow reading:greeting`): after `azozoxun zalazun vezuvel.` nobody has offered any time, though `azozoxun. zalazun vezuvel.` says the same and is read. The sentence after the bid is read in both.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): two sake words in one sentence (`zalazun vowurol thunatham thodethar.`) drop the whole sentence, the walk too; a sake word on a noun beside a verb (`zazozon vanuvel dewal gawethal.`, and with `goyom`) or on a resumed noun (`zewar gawethal blazozon.`) has no row.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C4): from the code, not probed: `speakers` in `src/interpret/match.ts` takes any two speakers' own stakes as one, so Alazun's `yel zewal gawethal.` may get *yes* from Azozon's `zewal gawethal.`.

**Files:** `src/grammar/sakes/stances.ts`, `src/interpret/translate-answers.ts`, `src/argument/ending.ts`, `src/argument/ending.test.ts`, `src/grammar/compounds.ts`, `src/interpret/match.ts`

## Part 2: Conditions, reasons and questions

**Items:**

- 2026-12-30 (`solver-follow-ups-2026-12-29`, C5): `whyFillers` in `src/interpret/solve.ts` finds no denied reason: after `zahelan vehohel thahum blarl zazozon vowurol vul.`, `yel thahum blar zahelan vehohel.` is *unknown*. Joined clauses with one denied, and two denied people, have no row under *because*.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C5): two hinges on the two cases of an open claim are not followed through a chain (`caseLines`, `src/interpret/translate-facts.ts`): with `zazozon vowurol thohem blarl zahelan vehohel. zahelan vehohel thohem blarl zalazun vozuyel. zazozon vowurol thohem blurl zalazun vozuyel.`, `zazozon vowurol.` is *unknown* and should be *yes*; nor for hinges on a noun (`zerulal gohem …`).
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C6): `fill()` (`src/interpret/solve.ts`) skips denied claims, so `yel zar vowurol vul.` is *unknown* after `zazozon vowurol vul.`; and an *or* list with a shared adjective (`zalazun zazozon zael gadamul.`) is `beyond`.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C3): a hinge on `blarl` after a denied verb (`zahelan vowurol vul halam blarl. …`), and `hual` or `havem` there, are still left out, where a time on a noun is read (`sharedAdverbs`, `src/interpret/translate-rank.ts`).
- 2027-01-01 (`rulings-stances-and-viewpoint`, phase 2): a question is *unknown* where its own words were said with a period in the middle: after `zazozon vowurol herom blarl. zalazun vehohel.`, `zazozon vowurol herom blarl zalazun vehohel.` has no answer. The one-sentence form has the mark `closed(bl)` (`wholeContents` in `src/interpret/translate-marks.ts`, whose `hingeLink` sees only hinges inside the sentence), which the reading of the two sentences lacks. In the same area, a tag pair that fills two roles (`dwaom` after *Azozon told Orozon*) has no share of its own in `src/interpret/read-terms.ts`, so nothing said of both people reaches it.

**Files:** `src/interpret/solve.ts`, `src/interpret/translate-facts.ts`, `src/interpret/translate-rank.ts`, `src/interpret/translate-marks.ts`, `src/interpret/read-terms.ts`

## Part 3: Nouns, quotes, tellings and rankings

**Items:**

- 2026-12-30 (`solver-follow-ups-2026-12-29`, C6): a question's resumed noun fits any noun of its root: after `zodozel vezuvel. zodozel gadamul.`, `zodozer vezuvel.` gives *yes*, though the latest dog is the tired one; and `zodozel gadamul vowurol. zodozer gadamul gul.` shows no clash.
- 2026-12-30 (`rulings-nouns-and-describing-words`, phase 2): the solver gives a new one the number of the noun it copies. After `zazozon dogozelx vayebel. zalazun dwudel vayebel.` it answers *yes* to `zalazun dogozelx vayebel.`, though the pointer has no `-x`; and after `zazozon dogozel vayebel. zalazun dwudelx vayebel.` it answers *unknown* to the same question. `newOne` (`src/interpret/read-terms.ts`) sets the pointer's own number in `values`, and the solver seems to read the number from the head word instead.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C3): a telling with `xan` in what is told (`zazozon vezuyol balazun bahelan bam dorl vehohel xan vowurol.`) is `noRow clauseJoin`; a telling inside a telling that holds a list, and a told verb list with a denied or an *or* group in it (`… darl zalazun vowurol { vehohel vul } vam.`), leave `dropped joinSeries`; and `zazozon vezuyol balazun darl zalazun hogugem vehohel.` answers *yes* to being told plain `vehohel`.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C2): the solver leaves out what describes a topic word on `-r`: `zodozel vowurol. xodozer gadamul zalen vezuvel.` reports `dropped slot:adj`, and with `xodozer om blazozon` `dropped hookJob:genitive`, where after `xodozel` both are read.
- 2026-12-30 (`solver-follow-ups-2026-12-29`, C2): the solver has no row for a `/w/` restrictor with an occasion on a quality said of someone: `zazozon werulal wal guzemel.` and `zalazun w[azozon] wal guzemel.` leave `noRow slot:adj`, asked or said, where `zalazun h[azozon] hal guzemel.` is answered. The reader gives both occasions (`wOccasions` in `src/interpret/read-terms.ts`).
- 2026-12-30 (`hook-host-from-the-parse`, C3): the solver does not say whose an item of a ranking is when the sentence has a verb: after `zodozel zogozel zol om blahelan vowurol.` (`unused hookJob:genitive`), and after `zodozel zogozel zol hagamum om blahelan vowurol.` (`unused shared:scale`), `yel zogozel om blahelan vowurol.` is *unknown*. So the claims on `social-ties.md#genitive` (`src/grammar/relations/core.ts`) show that a shared `om` is each item's only after an *and* join, and for a comparison only that the last item is not the only one it belongs to. Add the first item's claim after `zol` with the fix.

**Files:** `src/interpret/read-terms.ts`, `src/grammar/relations/core.ts`

## Dropped

- "`npm run full-check -- --check truth-check` fails on `main`", the nine answers: fixed by 83f01beed (the rule of `zazozon vowurol hual thawethom.` says that the act always happens, as its page does) and 9eda587e8 (a `derl` clause ends with its sentence, so `har` in the next one is no blank of it). `npm run truth-check -- --rows sake.stance.back` and `--sentences` on the ninth find no difference.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 1: `npm run full-check -- --check truth-check` passes
- Part 1: `npm test -- src/argument/ending.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fixed item's sentences and questions are a test with the right answer, and a claim that waited on it says so no longer
- `npm run sweep -- --diff` shows no right answer lost
- `npm run engine-diff -- --diff` changes only what a fixed item names
- `npm run claims -- --solver`, `npm run truth-check` and `npm run word-test` pass
- `npm run round-trip -- --check` and `npm test` pass
- `npm run verify -- --changed`
