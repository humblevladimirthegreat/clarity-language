# Guess test: results on the suggested forms

**Status:** ideas only. Nothing here is assigned, and no page, row or engine changed. Written 2026-12-24.

The guess test asks readers who were never told what a form means what they take it to mean ([the guess test](../../../meta/procedures/fresh-reader.md#guess-test)). It ran on three sets of the audit's ideas: the shortlist first, to see whether the test can tell good forms from bad ones, and then every idea rated strong or possible. The new shortlist in `00-summary.md` is picked from these results.

## What came out

- Readers guessed 178 of the 322 strong ideas (55%), 166 of the 383 possible ones (43%), and 2 of 9 weak ones (22%). They guessed 10 of 26 taught forms that they could have worked out (38%).
- So the audit's ratings point the right way, but loosely. Nearly half of the strong ideas were not guessed, and many of the possible ones were.
- Understanding a form is much easier than coming up with it. Most readers could also say 88 of the 344 guessed forms before they had seen them.
- Treat one form's result as a hint. When the same form was asked twice, the answer changed for 5 of 17 ([how far to trust one result](#how-far-to-trust-one-result)).

## The runs

| Run | Forms asked | Estimate | Cost |
|---|---|---|---|
| `shortlist`, first bar | 26 ideas and 26 taught forms | $83.13 | $58.72 |
| `shortlist`, fair bar | the same ideas and 26 taught forms, 15 of them new | $40.71 | $28.92 |
| `shortlist`, second judge | the same replies, judged again | $0.96 | $1.46 |
| `strong` | 322 ideas | $146.96 | $95.41 |
| `possible` | 383 ideas | $164.71 | $106.64 |
| all | | | $291.15 |

The readers were `claude-sonnet-5-5`, three for reading a form and three others for saying it. The judge was `claude-opus-5-5`, and the second judge `claude-fable-5-2`. In every run the judge got none of its 24 known pairs wrong.

What each reader said, in their own words, is in the reports under `tmp/state/guess-test/` of the main checkout, which git doesn't track.

## The bar

The rule was written before any run: the shortlist fails when the weak ideas are guessed at least as often as the taught forms, or when the judge gets more than one in ten known pairs wrong.

**The first run failed.** Readers guessed 5 of 25 taught forms (20%) and 3 of 9 weak ideas (33%). The comparison was unfair, though. A taught form is asked just before the section that introduces it, so it often held a stem or a letter that its readers had no way to know, while an idea is made only of parts already taught.

**The user chose to make the bar fair and check again.** A taught form now counts only when the summaries its readers get show every part of it. Of the 243 taught forms that can be asked, 119 pass. The 11 fair ones from the first run were kept, though only 3 of them had been guessed, and 15 others took the places of the rest.

**The second run passed.**

| Forms | Guessed | Readings right | Words right |
|---|---|---|---|
| taught | 10 of 26 (38%) | 31 of 78 (40%) | 18 of 78 (23%) |
| taught, beginner | 3 of 10 (30%) | 10 of 30 (33%) | 6 of 30 (20%) |
| taught, intermediate | 3 of 10 (30%) | 10 of 30 (33%) | 9 of 30 (30%) |
| taught, advanced | 4 of 6 (67%) | 11 of 18 (61%) | 3 of 18 (17%) |
| ideas on the shortlist, strong | 13 of 17 (76%) | 37 of 51 (73%) | 7 of 51 (14%) |
| ideas on the shortlist, weak | 2 of 9 (22%) | 7 of 27 (26%) | 6 of 27 (22%) |
| all strong ideas | 178 of 322 (55%) | 529 of 966 (55%) | 266 of 966 (28%) |
| all possible ideas | 166 of 383 (43%) | 490 of 1149 (43%) | 145 of 1149 (13%) |

**It was a narrow pass.** The judge read 111 of the first run's answers again and changed its mind on 13 of them, 12 on taught forms. With its first verdicts on those answers, the taught forms would have had 8 of 26 (31%) and the weak ideas 3 of 9 (33%), which fails. So a second judge read all the answers before the larger sets ran, on the understanding that they would not run if it disagreed. It found 9 of 25 taught forms guessed (36%), leaving out one that a reader knew with no summaries, and the same 2 of 9 weak ideas. The two judges agreed on every idea, guessed or not. With only 9 weak ideas, though, the bar shows a direction and not a measured gap.

## How far to trust one result

- **A second asking can change it.** The 17 strong ideas of the shortlist were asked again in `strong`, by other readers. Five changed: `throbawal`, `godaxal` and `gwuzur` were guessed the first time only, and `voern` and `zalen zwal` the second time only. The tables below give the `strong` run's result.
- **The judge compares whole sentences.** A reader can take the form as meant and be marked wrong for another word. So another model read the guesses behind every verdict but *split*. It found 66 forms marked down that way. They still count as not guessed, and their rows say what was marked down.
- **The judge can also be too kind.** In 28 guessed forms, the readers gave something near the suggested meaning and not the meaning itself. Their rows start with *near it*.
- **No sentence gave its form away.** The same check looked for forms that readers got from the rest of the sentence alone, and found none. Readers usually named the form's own letters and parts.
- **The readers are models.** They spot patterns better than most learners do. A form that failed here will probably fail with people, and one that passed still wants a try with a few of them.

## The ideas

*Reading* counts the readers who gave the idea's meaning, and *Saying* those who gave the form for a gap. The last column but one gives, for a form not guessed, the meaning that at least two of its three readers shared.

### Rated strong

| Form | Suggested meaning | Reading | Saying | What readers took it for | Report |
|---|---|---|---|---|---|
| `zol wrobawal gelazem` | the umpteenth biggest | 3 of 3 | 3 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `zal zol wrodol` | both share second place | 3 of 3 | 3 of 3 | guessed | `05-numbers-free-forms-5.md` |
| `uom thevemem` | contrary to my doubts | 3 of 3 | 3 of 3 | guessed | `19-hooks-in-clause-4.md` |
| `hewem blexual blohahal` | like everyone at the house | 3 of 3 | 3 of 3 | guessed | `21-hooked-joins.md` |
| `zuwen zwal` | I, call me A | 3 of 3 | 3 of 3 | guessed | `29-tag-pronouns-2.md` |
| `hanel` | on behalf of B and no one else | 3 of 3 | 3 of 3 | guessed | `33-closed-root-endings.md` |
| `voern` | won't say whether … | 3 of 3 | 3 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `herol thahum` | only while B, and because of it | 3 of 3 | 3 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `yel xror` | Which point is that? | 3 of 3 | 3 of 3 | guessed | `36-sentence-linkers.md` |
| `yalazun yul` | Alazun, don't! | 3 of 3 | 3 of 3 | guessed | `37-turn-words-1.md` |
| `glugomam y<Diwali>` | Happy Diwali! | 3 of 3 | 3 of 3 | guessed | `37-turn-words-1.md` |
| `thodetham` | and that's a pleasure to me | 3 of 3 | 3 of 3 | guessed | `44-role-letter-structure-3.md` |
| `wamezem halam blozulul` | a little after the storm | 3 of 3 | 3 of 3 | guessed | `untaught-01-clause.md` |
| `hazabanam` | in the Japanese way | 3 of 3 | 3 of 3 | guessed | `untaught-02-endings-names.md` |
| `yuwen` | a call to yourself | 3 of 3 | 3 of 3 | guessed | `untaught-03-pronouns-topic.md` |
| `yael hanurul` | sure, at night | 3 of 3 | 3 of 3 | guessed | `untaught-05-questions.md` |
| `yavulul yavulul` | Fire! Fire! | 3 of 3 | 3 of 3 | guessed | `untaught-06-speech-acts.md` |
| `dual om bluwen` | everything of mine | 3 of 3 | 3 of 3 | guessed | `untaught-10-relations.md` |
| `hodaxal zoel halozum` | as quietly as you can | 3 of 3 | 3 of 3 | guessed | `untaught-17-comparatives.md` |
| `zol war` | sometimes more than | 3 of 3 | 3 of 3 | guessed | `untaught-17-comparatives.md` |
| `gorel blar` | is who? | 3 of 3 | 3 of 3 | guessed | `untaught-18-predication-labels.md` |
| `wodetham halozum` | pleasantly quietly | 3 of 3 | 3 of 3 | guessed | `untaught-20-sakes.md` |
| `theyom thudathumum` | from the signs, something is off for me, and I want to get away | 3 of 3 | 3 of 3 | guessed | `untaught-21-feelings.md` |
| `welazem thalom` | really want to | 3 of 3 | 3 of 3 | guessed | `untaught-22-intention.md` |
| `thogem huvum` | have decided to stop | 3 of 3 | 3 of 3 | guessed | `untaught-22-intention.md` |
| `gwuhezuyol` | is a way of talking | 3 of 3 | 3 of 3 | guessed | `untaught-25-roles.md` |
| `wruwul gradomol` | almost twenty | 3 of 3 | 3 of 3 | guessed | `untaught-28-numbers.md` |
| `yral` | More! | 3 of 3 | 3 of 3 | guessed | `untaught-28-numbers.md` |
| `dogozelx wruwul grazal` | almost five cats | 3 of 3 | 3 of 3 | guessed | `untaught-29-special-numbers.md` |
| `wrawal golamal` | infinitely dear | 3 of 3 | 2 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `yom xevewom` | Please move on | 3 of 3 | 2 of 3 | guessed | `36-sentence-linkers.md` |
| `zazozoln zar` | which Azozon, of those with that name? | 3 of 3 | 2 of 3 | guessed | `untaught-02-endings-names.md` |
| `yom xazozon` | Please talk about Azozon | 3 of 3 | 2 of 3 | guessed | `untaught-03-pronouns-topic.md` |
| `yalazun yul al blorahol` | Alazun, not in the road! | 3 of 3 | 2 of 3 | guessed | `untaught-06-speech-acts.md` |
| `ul zragel` | all but three of them | 3 of 3 | 2 of 3 | guessed | `untaught-12-hooks.md` |
| `zar zwal` | one of the two; call that one A | 3 of 3 | 2 of 3 | guessed | `untaught-15-joins.md` |
| `vun dorl` | refuses to | 3 of 3 | 2 of 3 | guessed | `untaught-16-verb-stance-joins.md` |
| `yol hawum vowurol` | Keep walking. | 3 of 3 | 2 of 3 | guessed | `untaught-24-residue.md` |
| `wuxal blozulul guzemel` | never sleepy since the thunderstorm, said of the quality alone | 3 of 3 | 1 of 3 | guessed | `21-hooked-joins.md` |
| `yel xahom` | So? (tell me the rest) | 3 of 3 | 1 of 3 | guessed | `36-sentence-linkers.md` |
| `yel xan` | And then? | 3 of 3 | 1 of 3 | guessed | `36-sentence-linkers.md` |
| `yavulul al blohahal` | Fire in the house! | 3 of 3 | 1 of 3 | guessed | `untaught-06-speech-acts.md` |
| `thezem thohem blurl` | even if … not | 3 of 3 | 1 of 3 | guessed | `untaught-19-causation.md` |
| `thebam blrubawal` | ages ago | 3 of 3 | 1 of 3 | guessed | `untaught-29-special-numbers.md` |
| `zol w+20% garolem` | 20% heavier | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `zol wrobal gelazem` | first in size | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `woen blalazun guremem` | as calm as Alazun | 3 of 3 | 0 of 3 | guessed | `11-restrictors.md` |
| `xarx` | some things happened | 3 of 3 | 0 of 3 | guessed | `12-joins-1.md` |
| `zoer` | who is equally … (as the one named)? | 3 of 3 | 0 of 3 | guessed | `13-joins-2.md` |
| `dedudal dogudal duer` | anything else, whichever you like (after tea and coffee) | 3 of 3 | 0 of 3 | guessed | `13-joins-2.md` |
| `thovam blubuval zoel` | enough for the party | 3 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `uom blarl` | despite the fact that | 3 of 3 | 0 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `uom helam` | unlike before | 3 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom howam` | despite trying not to | 3 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thobathem` | against my advice for the sake of health | 3 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `zaxuan blazabanan guwozul` | the wolf of Japan, as a kind | 3 of 3 | 0 of 3 | guessed | `19-hooks-in-clause-4.md` |
| `yagayuthun` | you on guard this time! | 3 of 3 | 0 of 3 | guessed | `22-label-reach.md` |
| `hwohowurol` | the way one usually walks, as usual | 3 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `ywozebebul` | A doctor! (a reaction, not a call) | 3 of 3 | 0 of 3 | near it: two take it as a shout calling for a doctor | `23-role-compounds-1.md` |
| `blodaxol` | not being able right now, as a thing you can talk about | 3 of 3 | 0 of 3 | guessed | `24-role-compounds-2.md` |
| `yodaxal` | Can do! | 3 of 3 | 0 of 3 | guessed | `24-role-compounds-2.md` |
| `vwuver` | does so too | 3 of 3 | 0 of 3 | guessed | `26-role-pointers-1.md` |
| `gwudel` | is one too | 3 of 3 | 0 of 3 | guessed | `26-role-pointers-1.md` |
| `blwudom` | what this does to them | 3 of 3 | 0 of 3 | guessed | `27-role-pointers-2.md` |
| `zodozelx zwalx` | some dogs, call them A | 3 of 3 | 0 of 3 | guessed | `28-tag-pronouns-1.md` |
| `daler` | the star (the one already mentioned, or the one you both know) | 3 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `hazozonx` | by the standard of Azozon and associates | 3 of 3 | 0 of 3 | near it: in the style or manner of Azozon and associates, not by their standard | `31-pronouns-and-plurality.md` |
| `gazozoln` | who is named Azozon | 3 of 3 | 0 of 3 | guessed | `32-name-instances.md` |
| `dedudal eln dogudal` | a Coffee-Instead-of-Tea (one of what the hook phrase names) | 3 of 3 | 0 of 3 | guessed | `32-name-instances.md` |
| `blaerth` | what was agreed | 3 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `thahum thebem` | because, and only because | 3 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `thezem herom` | even while | 3 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `yael xezem` | Sure, but… | 3 of 3 | 0 of 3 | guessed | `36-sentence-linkers.md` |
| `welazem y<Wow>` | truly “wow!” | 3 of 3 | 0 of 3 | guessed | `37-turn-words-1.md` |
| `yel waburom yaol` | …, is that sort of right? | 3 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `x=<kimchi>` | that same kimchi | 3 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `vwuver` | does that too, after a span as the verb | 3 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `yowethar` | Aha! | 3 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `yudathumum` | Eek! Get me away! (a feeling as a cry) | 3 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `glelazem godozel` | is a big dog | 3 of 3 | 0 of 3 | guessed | `43-role-letter-structure-2.md` |
| `waburom duzudal` | a sort of soup | 3 of 3 | 0 of 3 | guessed | `43-role-letter-structure-2.md` |
| `waburom vezuvel` | sort of sleeps | 3 of 3 | 0 of 3 | guessed | `43-role-letter-structure-2.md` |
| `wemem zahelan` | even Ahelan, of all people | 3 of 3 | 0 of 3 | guessed | `43-role-letter-structure-2.md` |
| `yol azozon` | Let it be Azozon! | 3 of 3 | 0 of 3 | guessed | `44-role-letter-structure-3.md` |
| `yom ozemem` | Silence, please. | 3 of 3 | 0 of 3 | guessed | `44-role-letter-structure-3.md` |
| `bazozon balazun bal` | for Azozon and Alazun, written on the thing they get | 3 of 3 | 0 of 3 | guessed | `45-role-letter-structure-4.md` |
| `bual` | For everyone. | 3 of 3 | 0 of 3 | guessed | `45-role-letter-structure-4.md` |
| `hodaxoel` | is getting there | 3 of 3 | 0 of 3 | guessed | `46-vowel-series-and-tone-marks.md` |
| `wuhuram thahum blerulal` | entirely because of the rain | 3 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `welazem wamezem gonumul` | very slightly angry | 3 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `zeyen gadamul` | people who are tired, as a rule | 3 of 3 | 0 of 3 | guessed | `untaught-03-pronouns-topic.md` |
| `yol vur zawan` | do something else | 3 of 3 | 0 of 3 | guessed | `untaught-05-questions.md` |
| `yom vunuvem zuwen` | Let me rest. | 3 of 3 | 0 of 3 | guessed | `untaught-06-speech-acts.md` |
| `?hanurul` | maybe at night, that part being open | 3 of 3 | 0 of 3 | guessed | `untaught-07-tone-thanks.md` |
| `gamahum zorl` | it's hard to … | 3 of 3 | 0 of 3 | guessed | `untaught-08-dependents.md` |
| `thahum blorth` | because he was told to | 3 of 3 | 0 of 3 | guessed | `untaught-08-dependents.md` |
| `thezem thohem bler` | no matter what | 3 of 3 | 0 of 3 | guessed | `untaught-08-dependents.md` |
| `xan hal` | never after that | 3 of 3 | 0 of 3 | guessed | `untaught-09-linkers-sequence.md` |
| `gozowum bledavol` | taken off a train | 3 of 3 | 0 of 3 | guessed | `untaught-10-relations.md` |
| `hanurul ewem homurol` | at night, just as in the morning | 3 of 3 | 0 of 3 | guessed | `untaught-11-same-role-as-of.md` |
| `thenam blar` | at one point, at some moment I'm not naming | 3 of 3 | 0 of 3 | guessed | `untaught-11-same-role-as-of.md` |
| `ul zal` | with no one left out | 3 of 3 | 0 of 3 | guessed | `untaught-12-hooks.md` |
| `theyom ol thomam` | the signs say, or rather, it may be, that … | 3 of 3 | 0 of 3 | guessed | `untaught-12-hooks.md` |
| `zodebem al bluwen` | there is a sadness in me | 3 of 3 | 0 of 3 | guessed | `untaught-12-hooks.md` |
| `yol em bluwen` | Over here! | 3 of 3 | 0 of 3 | guessed | `untaught-13-hook-compounds.md` |
| `zemxuwen` | this one | 3 of 3 | 0 of 3 | near it: the one near me, or something near me; not plainly "this one" | `untaught-13-hook-compounds.md` |
| `huexanurul` | all night | 3 of 3 | 0 of 3 | guessed | `untaught-13-hook-compounds.md` |
| `wal hadurom` | never hastily | 3 of 3 | 0 of 3 | guessed | `untaught-14-restrictors.md` |
| `zarx gradol` | two of them | 3 of 3 | 0 of 3 | guessed | `untaught-15-joins.md` |
| `zoel zol` | tied for the most | 3 of 3 | 0 of 3 | guessed | `untaught-17-comparatives.md` |
| `thagom thubom thal zol` | more than both planned and usual | 3 of 3 | 0 of 3 | guessed | `untaught-20-sakes.md` |
| `wal hwudam` | they never agreed to it | 3 of 3 | 0 of 3 | guessed | `untaught-21-feelings.md` |
| `howam guremem` | trying to be calm | 3 of 3 | 0 of 3 | guessed | `untaught-22-intention.md` |
| `webam thahum blerulal` | reportedly because of the rain | 3 of 3 | 0 of 3 | guessed | `untaught-23-knowing.md` |
| `womam hanurul` | maybe at night | 3 of 3 | 0 of 3 | guessed | `untaught-23-knowing.md` |
| `yawaxen` | you there, I have time for one thing | 3 of 3 | 0 of 3 | guessed | `untaught-26-compounds.md` |
| `dodozel g(yel)` | a dog (?): I'm not sure about this word | 3 of 3 | 0 of 3 | guessed | `untaught-27-spans.md` |
| `h_9 blomurol` | at 9 in the morning | 3 of 3 | 0 of 3 | guessed | `untaught-28-numbers.md` |
| `vral` | goes up | 3 of 3 | 0 of 3 | guessed | `untaught-29-special-numbers.md` |
| `thohem blerulal zol` | more than if it rains | 2 of 3 | 3 of 3 | guessed | `14-comparison-bars.md` |
| `xuoxuvuvul` | now, about an opponent of fighting (a topic) | 2 of 3 | 3 of 3 | guessed | `20-hook-prefixes.md` |
| `dozuyexel` | not being able to sing yet | 2 of 3 | 3 of 3 | guessed | `24-role-compounds-2.md` |
| `hehal` | in exchange for B and nothing more | 2 of 3 | 3 of 3 | guessed | `33-closed-root-endings.md` |
| `azozon guzemel` | Hello, sleepy Azozon here | 2 of 3 | 3 of 3 | guessed | `untaught-02-endings-names.md` |
| `abam zual` | ahead of everyone else | 2 of 3 | 3 of 3 | guessed | `untaught-11-same-role-as-of.md` |
| `thahur blar` | what's part of the reason? | 2 of 3 | 3 of 3 | guessed | `untaught-19-causation.md` |
| `vezuvexowurol` | sleepwalks | 2 of 3 | 3 of 3 | guessed | `untaught-26-compounds.md` |
| `veruvol bunobam grazal hrubal blugorum` | runs five miles an hour | 2 of 3 | 3 of 3 | guessed | `untaught-30-measures.md` |
| `hradol hrugel` | two times out of three | 2 of 3 | 3 of 3 | guessed | `untaught-30-measures.md` |
| `guoxrazamoyoxunugem` | against half-truths | 2 of 3 | 2 of 3 | guessed | `06-numbers-numeric-prefixes-1.md` |
| `aol blarl` | by means of that, by doing that | 2 of 3 | 2 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `yol vehohel zahelan` | have Ahelan sit | 2 of 3 | 2 of 3 | guessed | `untaught-06-speech-acts.md` |
| `hanem bluwen` | for myself, in my own name | 2 of 3 | 2 of 3 | guessed | `untaught-10-relations.md` |
| `gohamul gogomul gaol` | hot, then cold | 2 of 3 | 2 of 3 | guessed | `untaught-15-joins.md` |
| `thevum blrur` | how long ago, as you remember it? | 2 of 3 | 2 of 3 | guessed | `untaught-29-special-numbers.md` |
| `yel wrar halam blozulul` | how long after the storm? | 2 of 3 | 2 of 3 | guessed | `untaught-29-special-numbers.md` |
| `uom th_3` | contrary to source 3 | 2 of 3 | 1 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `waburom yaol` | sort of true | 2 of 3 | 1 of 3 | guessed | `38-turn-words-2.md` |
| `wrual grazal` | five, give or take | 2 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `zol wruodol gelazem` | second from last in size | 2 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `balazun bahelan banx` | the Alazun-and-Ahelan pair and the people around them | 2 of 3 | 0 of 3 | guessed | `12-joins-1.md` |
| `theyomalazun thevum zol` | more than Alazun remembers | 2 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `wewel bladozal gelazem` | exactly as big as a duck | 2 of 3 | 0 of 3 | near it: as big as a duck, the only measure; nothing about exactly | `15-hosted-relations.md` |
| `aer gamezem` | is small on it | 2 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `wuxuzubam gadamul` | tired from effort: the relation belongs to the adjective | 2 of 3 | 0 of 3 | guessed | `20-hook-prefixes.md` |
| `duonxawulol` | "Against the Wind": the whole phrase is a name | 2 of 3 | 0 of 3 | guessed | `20-hook-prefixes.md` |
| `vexual blohahal` | does everything there is to do at the house | 2 of 3 | 0 of 3 | guessed | `21-hooked-joins.md` |
| `xagayuthul` | as for whoever is on guard this time | 2 of 3 | 0 of 3 | guessed | `22-label-reach.md` |
| `welazethum` | very much so this time | 2 of 3 | 0 of 3 | guessed | `22-label-reach.md` |
| `hwuhowuror` | the same way | 2 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `dwugwuzer` | the state it left the doer in | 2 of 3 | 0 of 3 | near it: one of the two says the state of the person punched | `25-role-compounds-3.md` |
| `zwuyom` | what saying this does | 2 of 3 | 0 of 3 | guessed | `27-role-pointers-2.md` |
| `hwar` | on A, the night named earlier | 2 of 3 | 0 of 3 | guessed | `28-tag-pronouns-1.md` |
| `zalen zwal` | the topic, call it A | 2 of 3 | 0 of 3 | guessed | `29-tag-pronouns-2.md` |
| `xalenx` | now, about the topic and the people around it | 2 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `yezozulx` | a shout at more than one snake | 2 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `dogudal dedudal daln` | a Coffee-and-Tea (one of what the list names) | 2 of 3 | 0 of 3 | guessed | `32-name-instances.md` |
| `thahum blarl hwuvol` | because the rules require it | 2 of 3 | 0 of 3 | guessed | `34-stand-ins-and-dependents-1.md` |
| `thaorn` | I confirm | 2 of 3 | 0 of 3 | guessed | `34-stand-ins-and-dependents-1.md` |
| `thebem thohem` | if and only if | 2 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `y<Bravo> gelazem` | a big “bravo!” | 2 of 3 | 0 of 3 | guessed | `37-turn-words-1.md` |
| `welazem yrowal` | At long last! | 2 of 3 | 0 of 3 | guessed | `37-turn-words-1.md` |
| `d(gerulol)` | something, with a side comment that it's red | 2 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `el blohahal blezahol bal blal` | at just those two places | 2 of 3 | 0 of 3 | guessed | `42-role-letter-structure-1.md` |
| `wuzulel gogomul` | ice-cold | 2 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `xewal thawetham` | about the present: thank you | 2 of 3 | 0 of 3 | guessed | `untaught-07-tone-thanks.md` |
| `xahom xan` | so then | 2 of 3 | 0 of 3 | guessed | `untaught-09-linkers-sequence.md` |
| `thewemum erom theguyom` | I'm worried and hopeful at the same time | 2 of 3 | 0 of 3 | guessed | `untaught-11-same-role-as-of.md` |
| `dodozel gar` | some kind of dog | 2 of 3 | 0 of 3 | guessed | `untaught-15-joins.md` |
| `yalazun yul vehohel zahelan thewom blawan` | Alazun, don't make Ahelan sit | 2 of 3 | 0 of 3 | guessed | `untaught-19-causation.md` |
| `womam gragel` | maybe three | 2 of 3 | 0 of 3 | guessed | `untaught-23-knowing.md` |
| `yom thelom vudurul` | Please don't leave yet. | 2 of 3 | 0 of 3 | guessed | `untaught-24-residue.md` |
| `dwuwelazem om blazozon` | how big Azozon is, Azozon's size | 2 of 3 | 0 of 3 | guessed | `untaught-25-roles.md` |
| `g[gonumul]` | "angry", in someone else's word and not mine | 2 of 3 | 0 of 3 | near it: the quoted word itself describes him; nothing about someone else's word | `untaught-27-spans.md` |
| `wruwul thrawal` | almost certain | 2 of 3 | 0 of 3 | guessed | `untaught-29-special-numbers.md` |
| `guburom blovuvam gradomol` | is twenty years old | 2 of 3 | 0 of 3 | guessed | `untaught-30-measures.md` |
| `h_#1 blamalom` | on the first of the month | 2 of 3 | 0 of 3 | guessed | `untaught-30-measures.md` |
| `x_#22,7` | 22 July:, as the heading of a diary entry or a log | 2 of 3 | 0 of 3 | near it: a date label for a point in a list or agenda | `untaught-30-measures.md` |
| `wruar grazal` | five, give or take how many? | 1 of 3 | 3 of 3 | the suggested meaning, but marked down: "how much" for "how many", and a yes/no opening | `01-numbers-free-forms-1.md` |
| `gruwuxahuyayethul` | a quasi-friend, this time | 1 of 3 | 3 of 3 | the suggested meaning, but marked down: the wrong person's name (Azozon for Ahelan) | `06-numbers-numeric-prefixes-1.md` |
| `drobayezaxobewom` | a one-and-a-halfth draft, in between the first and the second | 1 of 3 | 3 of 3 | the suggested meaning, but marked down: "1.2" or "first" in the English; the notes say rank 1.5 | `10-numbers-numeric-prefixes-5.md` |
| `hoerxual` | always until then | 1 of 3 | 3 of 3 | the suggested meaning, but marked down: "always" left out of the first sentence | `21-hooked-joins.md` |
| `zwaor zwul` | A and O, call the two of them U | 1 of 3 | 3 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `glugomam yrogel` | Happy third! | 1 of 3 | 3 of 3 | the suggested meaning, but marked down: English said "first" in places; explanation says third | `37-turn-words-1.md` |
| `thebam blar` | heard from whom? | 1 of 3 | 3 of 3 | no meaning they agreed on | `untaught-05-questions.md` |
| `dwam dwol` | what A did, call it O | 1 of 3 | 2 of 3 | the suggested meaning, but marked down: last sentence given as "I see A"; explanation has what A did, tagged O | `29-tag-pronouns-2.md` |
| `zahelan gwozebebun` | Doctor Ahelan | 1 of 3 | 2 of 3 | no meaning they agreed on | `untaught-02-endings-names.md` |
| `dunonal gaham blazurom grubal` | a newspaper from yesterday | 1 of 3 | 2 of 3 | no meaning they agreed on | `untaught-10-relations.md` |
| `vruobawal` | umpteenth from the end | 1 of 3 | 1 of 3 | no meaning they agreed on | `04-numbers-free-forms-4.md` |
| `wewem gelazem` | about the same size as each other | 1 of 3 | 1 of 3 | the suggested meaning, but marked down: an elephant named first as the measure, before "as each other" | `15-hosted-relations.md` |
| `buoxual blarl zalazun vudurul` | everyone against Alazun's leaving | 1 of 3 | 1 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `harul` | only until B | 1 of 3 | 1 of 3 | no meaning they agreed on | `33-closed-root-endings.md` |
| `gadal` | holding only B | 1 of 3 | 1 of 3 | with something in it; containing | `33-closed-root-endings.md` |
| `yel xevewom xar` | what's next? | 1 of 3 | 1 of 3 | the suggested meaning, but marked down: "next, what happened?" for "what's next?"; read-1 passed with it | `untaught-05-questions.md` |
| `el blohahal ol el blezahol` | at the house, or rather at the station | 1 of 3 | 1 of 3 | no meaning they agreed on | `untaught-12-hooks.md` |
| `gamezem uor gelazem` | of some size between small and big | 1 of 3 | 1 of 3 | no meaning they agreed on | `untaught-12-hooks.md` |
| `gahul` | is the fault of | 1 of 3 | 1 of 3 | because of it, and someone is to blame | `untaught-19-causation.md` |
| `hwuvul bluzahal` | the school's rules forbid it | 1 of 3 | 1 of 3 | the suggested meaning, but marked down: saying that Ahelan does run, against the school's rule | `untaught-21-feelings.md` |
| `throl` | passed on to me, through I don't say how many hands | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "third-hand" in the English; the notes say an unstated number of hands | `01-numbers-free-forms-1.md` |
| `zol wruor gelazem` | which place from the end, in size? | 1 of 3 | 0 of 3 | no meaning they agreed on | `01-numbers-free-forms-1.md` |
| `th+70%` | 70% likely, the same as th+70 | 1 of 3 | 0 of 3 | no meaning they agreed on | `02-numbers-free-forms-2.md` |
| `bl_#e` | on the last day | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "at some point" in the English; the notes say the last point | `04-numbers-free-forms-4.md` |
| `gwozruxonom` | someone whose practice is to take tales apart | 1 of 3 | 0 of 3 | someone who regularly undoes things | `06-numbers-numeric-prefixes-1.md` |
| `druobawaxobewom` | an umpteenth-to-last draft (the end is nowhere in sight) | 1 of 3 | 0 of 3 | an umpteenth draft, comically late in a long series (the meaning of `drobawaxobewom`) | `10-numbers-numeric-prefixes-5.md` |
| `er danal` | a book there, at that place | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: nothing wrong in the text; their English matches the reading that passed | `18-hooks-in-clause-3.md` |
| `uom thegowom` | against my trust | 1 of 3 | 0 of 3 | no meaning they agreed on | `19-hooks-in-clause-4.md` |
| `guaxaraxem` | can't be debt-free yet | 1 of 3 | 0 of 3 | no meaning they agreed on | `20-hook-prefixes.md` |
| `thevemethum` | I doubt it, this once | 1 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `hwahowurol` | walking-style | 1 of 3 | 0 of 3 | as a walker, the way a typical walker would (the meaning of `hwazowurol`) | `23-role-compounds-1.md` |
| `godaxal` | is able | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: hedges in the English (can't, a bowl) before "is able" | `24-role-compounds-2.md` |
| `zeyelx gradol zwaon` | two people, call them A and O; I keep their names back | 1 of 3 | 0 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `hwuzalx` | one joint vow, one joint agreement that binds them as a unit | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "marry" read as holding a wedding; the joint vow itself was right | `30-say-words.md` |
| `halal` | only after B | 1 of 3 | 0 of 3 | no meaning they agreed on | `33-closed-root-endings.md` |
| `haorn` | in confirmation | 1 of 3 | 0 of 3 | English made it a second verb ("affirms", "agrees"); explanations say nodding in confirmation (the meaning of `vaorn`) | `34-stand-ins-and-dependents-1.md` |
| `th<inshallah>` | a borrowed stance word: inshallah | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "is leaving" read as "has left"; the word itself was given as "God willing" | `39-spans.md` |
| `wobather goyom` | is something I'd recommend, for that sake | 1 of 3 | 0 of 3 | good for your body right now (the meaning of `wobathar goyom`) | `41-values-and-sakes-2.md` |
| `duvobam aban duvugom` | a name: “Safety Before Speed” | 1 of 3 | 0 of 3 | no meaning they agreed on | `45-role-letter-structure-4.md` |
| `&zahelan` | Ahelan, or is it someone else? | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-07-tone-thanks.md` |
| `yel ael` | For example? | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-13-hook-compounds.md` |
| `goxalazun` | pro-Alazun | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-13-hook-compounds.md` |
| `zual gradol` | both | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-15-joins.md` |
| `thahum blaral thal thul` | not only because of the money | 1 of 3 | 0 of 3 | because of the money and for no other reason | `untaught-16-verb-stance-joins.md` |
| `vuel` | do whatever you like | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-16-verb-stance-joins.md` |
| `dogozel gelazem thubom gol` | an unusually big cat | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-17-comparatives.md` |
| `vuzuvem bawan` | there is … for you | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "dish" or "plate" for "help", another word in the sentence | `untaught-18-predication-labels.md` |
| `gonumuthual bluburol` | an angry type, except on a birthday | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-18-predication-labels.md` |
| `wevum thebam` | as I remember being told | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: muddled wording around "I remember it as hearsay" | `untaught-23-knowing.md` |
| `vezuvel wuvum el blohahal` | sleeps, no longer at the house | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: English word order: "no longer sleeps at the house" | `untaught-24-residue.md` |
| `yol vewuhothawan` | go left! (your left) | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "walk" or "west" added beside "to your left" | `untaught-25-roles.md` |
| `{ hual zalazun }` | it's always Alazun who | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-27-spans.md` |
| `g<proud> blalazun` | proud of Alazun | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: other wordings offered beside "proud of Alazun" | `untaught-27-spans.md` |
| `grobal bluvayal` | first in the family | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "eldest" added beside "first in the family" | `untaught-28-numbers.md` |
| `throbawal` | umpteenth-hand | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: "third-hand" in the English; the notes say umpteenth-hand | `01-numbers-free-forms-1.md` |
| `bl_#e-` | the first day | 0 of 3 | 3 of 3 | the first form of something; its beginning | `04-numbers-free-forms-4.md` |
| `drarxezuyol` | a dialogue in how many parts? | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: yes/no English; the notes say it asks how many parts | `06-numbers-numeric-prefixes-1.md` |
| `vrobaxal` | can come first | 0 of 3 | 3 of 3 | to come first; to take first place | `06-numbers-numeric-prefixes-1.md` |
| `yrowubaxon` | Mom, I have a few minutes to talk | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: the few minutes left out of the English; two notes give them | `06-numbers-numeric-prefixes-1.md` |
| `drawamoyamoxaram` | a debt measured as zero in whole units | 0 of 3 | 3 of 3 | no meaning they agreed on | `08-numbers-numeric-prefixes-3.md` |
| `druwugexezuyol` | an as-if three-part dialogue | 0 of 3 | 3 of 3 | no meaning they agreed on | `09-numbers-numeric-prefixes-4.md` |
| `huor` | at the least preferred time: when's worst? | 0 of 3 | 3 of 3 | at the best time; when is best? (the meaning of `hor`) | `11-restrictors.md` |
| `galx` | with these qualities as one group (the pile, not each box) | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: files or piles in place of the boxes | `12-joins-1.md` |
| `thenam bl_#22,7 thagom zol` | more than was planned on 22 July | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: the date put on the whole sentence; the notes date the plan | `14-comparison-bars.md` |
| `vodaxan` | can do Odan, the thing with that name | 0 of 3 | 3 of 3 | to be able to do it, without saying what | `25-role-compounds-3.md` |
| `zawanx gradol` | two of you | 0 of 3 | 3 of 3 | all of you, and two things (you all do it to two) (the meaning of `zawanx dradol`) | `untaught-03-pronouns-topic.md` |
| `zawanx zar` | one of you | 0 of 3 | 3 of 3 | no meaning they agreed on | `untaught-04-plurality.md` |
| `yel thawethum blawan` | did that hurt you? | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: "Are you sorry?" put first; explanations ask whether you were hurt | `untaught-07-tone-thanks.md` |
| `welazem halam` | long after | 0 of 3 | 3 of 3 | very soon after, right after | `untaught-08-dependents.md` |
| `yel hur` | when else? | 0 of 3 | 3 of 3 | does it also happen at some other time? (a yes-or-no question) | `untaught-14-restrictors.md` |
| `welazem thawetham` | thank you very much | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: "serve me a plate" for "help me", in the sentence before | `untaught-20-sakes.md` |
| `druwamoyamoxaram` | a debt too small for whole units to show | 0 of 3 | 2 of 3 | a tiny remainder, with almost nothing left | `08-numbers-numeric-prefixes-3.md` |
| `huxel` | either one of these, since | 0 of 3 | 2 of 3 | except when that happens (the meaning of `huel`) | `21-hooked-joins.md` |
| `dorl var` | to do what? | 0 of 3 | 2 of 3 | no meaning they agreed on | `untaught-05-questions.md` |
| `xuon vayebel` | but look first | 0 of 3 | 2 of 3 | and then don't look (the meaning of `xun vayebel`) | `untaught-09-linkers-sequence.md` |
| `gedam bluwen blawan bal` | between you and me | 0 of 3 | 2 of 3 | the suggested meaning, but marked down: "nod" for "agreement", another word in the sentence | `untaught-10-relations.md` |
| `wadurom alam zahelan` | right behind Ahelan | 0 of 3 | 2 of 3 | behind someone, as quickly as possible | `untaught-11-same-role-as-of.md` |
| `zoel hral hradol vowurol` | walks twice as often as | 0 of 3 | 2 of 3 | the suggested meaning, but marked down: adding "as often as" beside "twice as often" | `untaught-17-comparatives.md` |
| `welazem thral` | very likely | 0 of 3 | 2 of 3 | the suggested meaning, but marked down: "leaves" for "left", and "probably" beside "very likely" | `untaught-28-numbers.md` |
| `dor wrodol gelazem` | whatever ranks second biggest | 0 of 3 | 1 of 3 | the suggested meaning, but marked down: an elephant added to the English | `05-numbers-free-forms-5.md` |
| `droexorebem` | a dated promise: it has a date, which is not named | 0 of 3 | 1 of 3 | no meaning they agreed on | `07-numbers-numeric-prefixes-2.md` |
| `vaor` | is at one of these steps, in their order | 0 of 3 | 1 of 3 | first one and then the other, in that order (the meaning of `vaol`) | `13-joins-2.md` |
| `xozuyexar` | now, about being able to do that | 0 of 3 | 1 of 3 | so can someone else; can do it too | `24-role-compounds-2.md` |
| `thar zol` | more … than what? | 0 of 3 | 1 of 3 | on what grounds do you say so? | `untaught-20-sakes.md` |
| `zol wragel gral` | three more (cats than dogs) | 0 of 3 | 0 of 3 | in third place by amount | `01-numbers-free-forms-1.md` |
| `zol w+3e- gelazem` | the biggest, by three gazillionths | 0 of 3 | 0 of 3 | the biggest, but only by a tiny margin | `01-numbers-free-forms-1.md` |
| `growamoyamol` | that very person, zero steps away | 0 of 3 | 0 of 3 | no meaning they agreed on | `03-numbers-free-forms-3.md` |
| `y_#e` | Last day! | 0 of 3 | 0 of 3 | no meaning they agreed on | `04-numbers-free-forms-4.md` |
| `dradoyuxabuhom` | a two-point rise | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: another verb (examines), and "percentage points" for "points" | `06-numbers-numeric-prefixes-1.md` |
| `droebathebaxorebem` | a 1 January promise: the kind that belongs to that day of the year | 0 of 3 | 0 of 3 | no meaning they agreed on | `07-numbers-numeric-prefixes-2.md` |
| `drawamoxadowem` | a voice of a few: the kind in single figures, one to nine | 0 of 3 | 0 of 3 | a voice that has been emptied or silenced | `07-numbers-numeric-prefixes-2.md` |
| `drawamoyagexobeval` | a three-piece puzzle | 0 of 3 | 0 of 3 | no meaning they agreed on | `08-numbers-numeric-prefixes-3.md` |
| `druwamoyagexezuyol` | a dialogue without a three-part structure | 0 of 3 | 0 of 3 | a dialogue without a twelve-part structure | `08-numbers-numeric-prefixes-3.md` |
| `drowubaxovaham` | a parent company, the one that another company came from | 0 of 3 | 0 of 3 | a second-rank or secondary office | `09-numbers-numeric-prefixes-4.md` |
| `grubamoyoxunugem` | a fact with a tenth missing | 0 of 3 | 0 of 3 | something only partly true | `10-numbers-numeric-prefixes-5.md` |
| `homurol hanurul haor` | in the morning or at night, whichever comes first | 0 of 3 | 0 of 3 | preferably in the morning, or else at night | `11-restrictors.md` |
| `huer` | any other time, whichever you pick | 0 of 3 | 0 of 3 | there, or about that: the thing just mentioned (the meaning of `hruer`) | `11-restrictors.md` |
| `wuan blahelan ganomul` | anxious without Ahelan, said of the quality alone | 0 of 3 | 0 of 3 | no meaning they agreed on | `11-restrictors.md` |
| `xoen` | A, and at the same time B | 0 of 3 | 0 of 3 | and before that; the second thing happened first | `12-joins-1.md` |
| `zuor` | whoever ranks lowest, here asked | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: yes/no English; two notes say it picks out the lowest-ranked one | `13-joins-2.md` |
| `vaer` | which of these, one or more? | 0 of 3 | 0 of 3 | yes/no English; the notes say it asks which of the acts (the meaning of `vaern`) | `13-joins-2.md` |
| `thuor` | I have an objection, which I'm not naming | 0 of 3 | 0 of 3 | for an unstated reason that counts for little | `13-joins-2.md` |
| `than blerulal` | taking the rain into account | 0 of 3 | 0 of 3 | because of the rain | `13-joins-2.md` |
| `thogem dol` | more than I decided | 0 of 3 | 0 of 3 | as many as was decided (the meaning of `thogem doel`) | `14-comparison-bars.md` |
| `thobathem dol` | more than I should, for my health | 0 of 3 | 0 of 3 | as much as is good for one's health | `14-comparison-bars.md` |
| `hwuzem doel` | as much as they like (their own call) | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "requires of himself" in the English; the notes say his own choice | `14-comparison-bars.md` |
| `duxern` | a question from | 0 of 3 | 0 of 3 | no meaning they agreed on | `19-hooks-in-clause-4.md` |
| `dezahoxaexowulan` | Station-on-Water: a name with a hook inside | 0 of 3 | 0 of 3 | no meaning they agreed on | `20-hook-prefixes.md` |
| `xexar` | something happened at | 0 of 3 | 0 of 3 | now, about someone at (a place) | `21-hooked-joins.md` |
| `theguyothuom` | speaking for myself, I hope | 0 of 3 | 0 of 3 | hopefully, though not as part of one's role | `22-label-reach.md` |
| `thavewothuom` | frankly, as myself and not in my role | 0 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `thwozebebul` | speaking as a doctor | 0 of 3 | 0 of 3 | as a patient; as someone who takes medicine | `23-role-compounds-1.md` |
| `zuwethuon` | me as myself, off duty | 0 of 3 | 0 of 3 | no meaning they agreed on | `23-role-compounds-1.md` |
| `dwudayebexul` | something that can never be seen | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "finds" read as "scrutinizes"; one slip to "can be seen" in the English | `24-role-compounds-2.md` |
| `gwuzur` | is the one who did it | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: serving or providing in place of eating | `26-role-pointers-1.md` |
| `gwuger` | is in that same state, is that way too | 0 of 3 | 0 of 3 | no meaning they agreed on | `26-role-pointers-1.md` |
| `zwuzemx` | what they all did, what it was for all of them | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: the rest of the sentence (pleasing, a stimulus) | `27-role-pointers-2.md` |
| `vahuyal vwal` | hugs, call that act A | 0 of 3 | 0 of 3 | just hugs, and does nothing else (the meaning of `vahuyal val`) | `28-tag-pronouns-1.md` |
| `zwaol` | two new ones, call them A and O; suppose A and O | 0 of 3 | 0 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `zogozelx gradol zwaol` | two cats, call them A and O | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "O eats" read as something about silverware; the tags A and O were right | `29-tag-pronouns-2.md` |
| `hwudamx` | they agreed as one: one shared yes, not a yes from each | 0 of 3 | 0 of 3 | with their agreement; both of them said yes | `30-say-words.md` |
| `hwuzemx` | it's their call together: one joint decision | 0 of 3 | 0 of 3 | no meaning they agreed on | `30-say-words.md` |
| `vozuyeln` | does one performance or one running of the named event | 0 of 3 | 0 of 3 | no meaning they agreed on | `32-name-instances.md` |
| `hogareln` | at one of them (one Christmas) | 0 of 3 | 0 of 3 | in the manner of a particular Christmas tree or Christmas tradition | `32-name-instances.md` |
| `theyurazozon` | suppose Azozon thinks … | 0 of 3 | 0 of 3 | in a situation that Azozon imagines or supposes | `32-name-instances.md` |
| `thebamazozoln` | I hear someone named Azozon thinks so | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: English had the person named Azozon leaving; explanations say it is their view | `32-name-instances.md` |
| `haral` | has happened, and the outcome is for good | 0 of 3 | 0 of 3 | with the result still in effect now | `33-closed-root-endings.md` |
| `doern` | a refusal to answer, a no-comment | 0 of 3 | 0 of 3 | a refusal; saying no to something proposed (the meaning of `duern`) | `35-stand-ins-and-dependents-2.md` |
| `hobatham` | in a way that is good for my health | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "eats" read as serving silverware, and "for a while" added | `40-values-and-sakes-1.md` |
| `thobathuem` | ought not to, for the sake of health | 0 of 3 | 0 of 3 | bad for one's body, with a feeling or pull about it | `40-values-and-sakes-1.md` |
| `vowurol eron vezuyol` | a named act: Walk-While-Talking | 0 of 3 | 0 of 3 | no meaning they agreed on | `45-role-letter-structure-4.md` |
| `?&zalazun` | Alazun and no one else, I think | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: worded as a question, and "ate" read as "serves" | `46-vowel-series-and-tone-marks.md` |
| `thobathuem` | ought not to, for the sake of health | 0 of 3 | 0 of 3 | ought to, for the good of one's own body | `46-vowel-series-and-tone-marks.md` |
| `dazozorn` | that Azozon again, not the swan (points back to the word used as a name) | 0 of 3 | 0 of 3 | that same swan, the one named Azozon | `untaught-02-endings-names.md` |
| `huwen` | by my standard | 0 of 3 | 0 of 3 | no meaning they agreed on | `untaught-03-pronouns-topic.md` |
| `yewum` | Likewise! Same to you! | 0 of 3 | 0 of 3 | Hooray! | `untaught-04-plurality.md` |
| `erom val` | and does nothing else meanwhile | 0 of 3 | 0 of 3 | while also doing something else | `untaught-11-same-role-as-of.md` |
| `zarx zal` | only some of them | 0 of 3 | 0 of 3 | and some other people as well | `untaught-15-joins.md` |
| `thahum blalazun thur` | for some reason other than Alazun | 0 of 3 | 0 of 3 | because of Alazun, but only in a passing way | `untaught-16-verb-stance-joins.md` |
| `gorethul blazozon` | is Azozon this time, as in a play | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: wording: "just this time", "acting as" for "as in a play" | `untaught-18-predication-labels.md` |
| `thugem blebal` | I can hear it | 0 of 3 | 0 of 3 | I can see or hear it through some device | `untaught-23-knowing.md` |
| `wuvum hadurom vowurol` | walks, no longer hastily | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: English word order: "no longer walks hastily" | `untaught-24-residue.md` |
| `gewuhotheyen` | is on one's left | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: the word for "heart" left untranslated | `untaught-25-roles.md` |
| `hrogel blazurom` | for the third time that day | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "today" for "that day" | `untaught-28-numbers.md` |

### Rated possible

| Form | Suggested meaning | Reading | Saying | What readers took it for | Report |
|---|---|---|---|---|---|
| `zol wrowal gelazem` | last in size | 3 of 3 | 3 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `gruwuxuoxuvuvul` | a quasi-opponent of fighting | 3 of 3 | 3 of 3 | guessed | `06-numbers-numeric-prefixes-1.md` |
| `thagom blrodol` | I plan it as the second step | 3 of 3 | 3 of 3 | guessed | `15-hosted-relations.md` |
| `uom hodaxul` | though it had seemed impossible for them | 3 of 3 | 3 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thewemum` | contrary to my fears | 3 of 3 | 3 of 3 | guessed | `19-hooks-in-clause-4.md` |
| `yozuyexal` | Able to sing! (a cheer) | 3 of 3 | 3 of 3 | guessed | `24-role-compounds-2.md` |
| `gwal` | call that quality A | 3 of 3 | 3 of 3 | guessed | `28-tag-pronouns-1.md` |
| `xrobar` | Back to point one. | 3 of 3 | 3 of 3 | guessed | `36-sentence-linkers.md` |
| `welazem yrobal` | Truly first! | 3 of 3 | 3 of 3 | guessed | `37-turn-words-1.md` |
| `balazun bahelan bal` | to Alazun and Ahelan | 3 of 3 | 3 of 3 | guessed | `42-role-letter-structure-1.md` |
| `zawanx zar` | which of you? | 3 of 3 | 3 of 3 | guessed | `untaught-03-pronouns-topic.md` |
| `yel xahol` | does it follow that …? | 3 of 3 | 3 of 3 | guessed | `untaught-09-linkers-sequence.md` |
| `guzemel gonumul gol` | more sleepy than angry | 3 of 3 | 3 of 3 | near it: both sleepy and angry, with sleepy ranked first or preferred | `untaught-15-joins.md` |
| `yom vehohel thahum blarl` | please sit, because … | 3 of 3 | 3 of 3 | guessed | `untaught-19-causation.md` |
| `wamezem hwudam` | they agreed, but only faintly | 3 of 3 | 3 of 3 | guessed | `untaught-21-feelings.md` |
| `yel thebam` | is that something you heard? | 3 of 3 | 3 of 3 | guessed | `untaught-23-knowing.md` |
| `vodozexowurol` | dog-walks | 3 of 3 | 3 of 3 | guessed | `untaught-26-compounds.md` |
| `druadoyuxuruyol` | research with a margin of two points | 3 of 3 | 2 of 3 | guessed | `07-numbers-numeric-prefixes-2.md` |
| `yel xevewom` | What's next? | 3 of 3 | 2 of 3 | guessed | `36-sentence-linkers.md` |
| `yaol thebam` | yes, so I hear | 3 of 3 | 2 of 3 | guessed | `untaught-23-knowing.md` |
| `yol theyul vozuyel` | Practice singing. | 3 of 3 | 2 of 3 | guessed | `untaught-24-residue.md` |
| `zaor` | the one whose turn it is, here asked | 3 of 3 | 1 of 3 | guessed | `13-joins-2.md` |
| `thebam blrogel` | according to the third one (of my sources) | 3 of 3 | 1 of 3 | guessed | `15-hosted-relations.md` |
| `uol blarl zalazun vudurul` | against Alazun's leaving | 3 of 3 | 1 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `zuwen zwan` | I, call me A; I am not giving my name | 3 of 3 | 1 of 3 | guessed | `29-tag-pronouns-2.md` |
| `hradozayol` | a quarter of the time | 3 of 3 | 1 of 3 | guessed | `untaught-30-measures.md` |
| `w+50% guhuram` | 50% complete | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `wramol gonumul` | zero angry, not angry at all | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `wregel gonumul` | a 3 for anger, as a rating | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `wrer gonumul` | what number for anger? | 3 of 3 | 0 of 3 | near it: how angry, not what number or rating | `01-numbers-free-forms-1.md` |
| `th-70` | 70% unlikely | 3 of 3 | 0 of 3 | guessed | `01-numbers-free-forms-1.md` |
| `g+#10%` | in the top 10 percent | 3 of 3 | 0 of 3 | guessed | `02-numbers-free-forms-2.md` |
| `th+110` | 110% sure | 3 of 3 | 0 of 3 | guessed | `02-numbers-free-forms-2.md` |
| `zruowamoyabal` | the most distant relative, as the noun | 3 of 3 | 0 of 3 | near it: the last one at the current level, with no mention of a relative | `03-numbers-free-forms-3.md` |
| `zoel wrodol gelazem` | tied for second biggest | 3 of 3 | 0 of 3 | guessed | `05-numbers-free-forms-5.md` |
| `zal wrodol gelazem` | are both second biggest | 3 of 3 | 0 of 3 | guessed | `05-numbers-free-forms-5.md` |
| `h_#22,7,2e3` | on 22 July 2000 | 3 of 3 | 0 of 3 | guessed | `05-numbers-free-forms-5.md` |
| `vragemxal` | can add about three | 3 of 3 | 0 of 3 | guessed | `06-numbers-numeric-prefixes-1.md` |
| `gruazayoxunugem` | a fact, give or take five percent | 3 of 3 | 0 of 3 | guessed | `07-numbers-numeric-prefixes-2.md` |
| `druobayezaxobewom` | a draft in between the second-to-last and the last | 3 of 3 | 0 of 3 | guessed | `10-numbers-numeric-prefixes-5.md` |
| `xaon` | starting with A, then B | 3 of 3 | 0 of 3 | guessed | `12-joins-1.md` |
| `balx` | none of them | 3 of 3 | 0 of 3 | near it: nobody at all, not none of a known group | `12-joins-1.md` |
| `duer` | anything else | 3 of 3 | 0 of 3 | guessed | `13-joins-2.md` |
| `hwubum bol` | past the point where they said no | 3 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `ul gadamul` | except the tired ones | 3 of 3 | 0 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `al vowurol` | also walks | 3 of 3 | 0 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `ol blarl` | for that to happen: what the act serves | 3 of 3 | 0 of 3 | guessed | `17-hooks-in-clause-2.md` |
| `gelazem aer gamezem` | the big one is small on it | 3 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thrul` | against the odds | 3 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `zuoxuan` | those against it, as one body (the opposition) | 3 of 3 | 0 of 3 | near it: everyone against the policy, not one body or an opposition | `19-hooks-in-clause-4.md` |
| `yexuan bluzahal` | everyone in the school! (a call) | 3 of 3 | 0 of 3 | guessed | `21-hooked-joins.md` |
| `zayathen` | us, as this pair | 3 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `hwuwowurol` | as much as one walks | 3 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `wozuyexol` | too much so to sing right now | 3 of 3 | 0 of 3 | guessed | `24-role-compounds-2.md` |
| `vodaxorth` | can't do that right now (what was just said) | 3 of 3 | 0 of 3 | guessed | `25-role-compounds-3.md` |
| `vwuzer` | does the same to them | 3 of 3 | 0 of 3 | guessed | `26-role-pointers-1.md` |
| `gwuzer` | is the one who did it | 3 of 3 | 0 of 3 | guessed | `26-role-pointers-1.md` |
| `zodozel zogozel zam zwalx` | a dog and a cat, call that group A | 3 of 3 | 0 of 3 | guessed | `28-tag-pronouns-1.md` |
| `haduromx` | hastily as a group, though perhaps no one member is hasty | 3 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `darl hwuvul` | (says) that it is forbidden | 3 of 3 | 0 of 3 | guessed | `34-stand-ins-and-dependents-1.md` |
| `tharth` | with that in mind, bearing in mind that B | 3 of 3 | 0 of 3 | near it: they say "so, as I said" | `34-stand-ins-and-dependents-1.md` |
| `vaorth` | confirms that | 3 of 3 | 0 of 3 | guessed | `34-stand-ins-and-dependents-1.md` |
| `daerl` | says yes to … (says yes, …) | 3 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `duorl` | says no, it isn't so that … | 3 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `yrawagel gelazem` | Thousands more big ones! | 3 of 3 | 0 of 3 | guessed | `37-turn-words-1.md` |
| `wamezem yuel` | I'd slightly rather not | 3 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `wual yaol` | yes, always | 3 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `welazem yel` | I'm really asking: … | 3 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `d[=]` | the same words again | 3 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `v[=]` | says the same words | 3 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `g[=]` | described by that same word again | 3 of 3 | 0 of 3 | guessed | `39-spans.md` |
| `zobathum` | harm to my health | 3 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `hobathom` | with health in mind | 3 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `hlogugem dodozel` | possibly a dog | 3 of 3 | 0 of 3 | guessed | `42-role-letter-structure-1.md` |
| `wamezem vowurol` | barely walks | 3 of 3 | 0 of 3 | near it: they say "walks slightly, a little", not "barely walks" | `43-role-letter-structure-2.md` |
| `vowurol werulal har` | sometimes walks when it rains | 3 of 3 | 0 of 3 | guessed | `43-role-letter-structure-2.md` |
| `guwemul zahelan` | Ahelan, in a weary state | 3 of 3 | 0 of 3 | near it: they say plain "weary Ahelan", not a passing state | `43-role-letter-structure-2.md` |
| `yom ogudal` | Coffee, please. | 3 of 3 | 0 of 3 | guessed | `44-role-letter-structure-3.md` |
| `danal balazun` | a book for Alazun, on a label or a list | 3 of 3 | 0 of 3 | guessed | `45-role-letter-structure-4.md` |
| `!;` | with all my heart | 3 of 3 | 0 of 3 | guessed | `46-vowel-series-and-tone-marks.md` |
| `gonumul blalazun` | angry at Alazun | 3 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `hewum blawan` | mutually with you, each of us the other | 3 of 3 | 0 of 3 | guessed | `untaught-04-plurality.md` |
| `gabobemx` | strong together with others | 3 of 3 | 0 of 3 | guessed | `untaught-04-plurality.md` |
| `yom dowulal buwen` | Water for me, please. | 3 of 3 | 0 of 3 | guessed | `untaught-06-speech-acts.md` |
| `yom thodetham blawan` | enjoy yourself! | 3 of 3 | 0 of 3 | guessed | `untaught-07-tone-thanks.md` |
| `?thebam` | I was told so, I think | 3 of 3 | 0 of 3 | guessed | `untaught-07-tone-thanks.md` |
| `?yalazun` | Alazun? Is that you? | 3 of 3 | 0 of 3 | guessed | `untaught-07-tone-thanks.md` |
| `war thahum` | sometimes because of … | 3 of 3 | 0 of 3 | guessed | `untaught-08-dependents.md` |
| `hegobom blazozon` | as Azozon's boss, in the tie to Azozon | 3 of 3 | 0 of 3 | guessed | `untaught-10-relations.md` |
| `hon blomurol` | in the morning, by preference | 3 of 3 | 0 of 3 | guessed | `untaught-11-same-role-as-of.md` |
| `hual ul al bledavol` | always, except on the train | 3 of 3 | 0 of 3 | guessed | `untaught-12-hooks.md` |
| `haxual blohahal` | always, when in the house | 3 of 3 | 0 of 3 | guessed | `untaught-13-hook-compounds.md` |
| `horem blazozon` | the same way as Azozon | 3 of 3 | 0 of 3 | guessed | `untaught-18-predication-labels.md` |
| `thebem thahur` | it wouldn't have happened without that, but that isn't the whole reason | 3 of 3 | 0 of 3 | guessed | `untaught-19-causation.md` |
| `wobathom gabobem` | strong for safety's sake | 3 of 3 | 0 of 3 | guessed | `untaught-20-sakes.md` |
| `glegol d^@[odoze]` | one "odoze" on the page, one place where the word stands | 3 of 3 | 0 of 3 | guessed | `untaught-27-spans.md` |
| `v[gonumul] dalazun` | calls Alazun "angry" | 3 of 3 | 0 of 3 | near it: says the word "angry" to Alazun | `untaught-27-spans.md` |
| `hual h_9` | every day at nine | 3 of 3 | 0 of 3 | guessed | `untaught-30-measures.md` |
| `uom thovam blarl` | which works against my aim that … | 2 of 3 | 3 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `wwozeduyol` | in the role of a teacher, about that one quality | 2 of 3 | 3 of 3 | guessed | `23-role-compounds-1.md` |
| `thahum thezem` | because of B, and in spite of it | 2 of 3 | 3 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `thohem halam` | if B happens, then after it | 2 of 3 | 3 of 3 | near it: walks on condition that it is already after the rain | `35-stand-ins-and-dependents-2.md` |
| `yel xrodol` | And point two? | 2 of 3 | 3 of 3 | guessed | `36-sentence-linkers.md` |
| `zohahal gobatham gegunum blazozon` | my home, which Azozon owns, is good for my body | 2 of 3 | 3 of 3 | near it: they say the home that is good for me belongs to Azozon | `41-values-and-sakes-2.md` |
| `yol haram vudurul` | Leave, and stay gone. | 2 of 3 | 3 of 3 | guessed | `untaught-24-residue.md` |
| `grobaxal` | can be first | 2 of 3 | 2 of 3 | guessed | `06-numbers-numeric-prefixes-1.md` |
| `uom theyum` | contrary to what I pictured | 2 of 3 | 2 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `yoxazozon` | Supporter of Azozon! (a call) | 2 of 3 | 2 of 3 | guessed | `20-hook-prefixes.md` |
| `zuwenx gragel` | three of us | 2 of 3 | 2 of 3 | guessed | `untaught-04-plurality.md` |
| `wruwul al blohahal` | almost in the house | 2 of 3 | 2 of 3 | guessed | `untaught-29-special-numbers.md` |
| `gowurothal` | is the walking type | 2 of 3 | 1 of 3 | guessed | `untaught-18-predication-labels.md` |
| `th+10%*` | 10 points likelier than before | 2 of 3 | 0 of 3 | guessed | `02-numbers-free-forms-2.md` |
| `gruowum` | somewhere among the last few | 2 of 3 | 0 of 3 | guessed | `04-numbers-free-forms-4.md` |
| `h~_#e-` | in the first days, around the start date | 2 of 3 | 0 of 3 | guessed | `04-numbers-free-forms-4.md` |
| `droedodotherethedomodovoxagom` | the 22 July 2026 plan: the one fixed by that date | 2 of 3 | 0 of 3 | guessed | `07-numbers-numeric-prefixes-2.md` |
| `drozamoyoxobewom` | a halfway draft | 2 of 3 | 0 of 3 | guessed | `10-numbers-numeric-prefixes-5.md` |
| `wen` | for … only, and for nobody else | 2 of 3 | 0 of 3 | guessed | `11-restrictors.md` |
| `hwuvul zol` | past the point where the rules forbid it | 2 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `hwuvem zoel` | as much as they like; I leave it to them | 2 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `thomamalazun zol` | more than Alazun may think | 2 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `thahum blerulal zol` | more than the rain accounts for | 2 of 3 | 0 of 3 | guessed | `14-comparison-bars.md` |
| `aen` | The stock example: … | 2 of 3 | 0 of 3 | near it: plain "for example", with nothing about a stock example | `16-hooks-in-clause-1.md` |
| `ar blohahal` | somewhere in the house | 2 of 3 | 0 of 3 | near it: in the house, without "somewhere" | `18-hooks-in-clause-3.md` |
| `uom hwudem` | though it was Alazun's call to make | 2 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thebem blerulal` | though it was only to happen if it rains | 2 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thelom` | sooner than expected | 2 of 3 | 0 of 3 | guessed | `18-hooks-in-clause-3.md` |
| `uom thonumum` | despite my anger | 2 of 3 | 0 of 3 | guessed | `19-hooks-in-clause-4.md` |
| `yuoxuvuvul` | No to fighting! (a slogan or a shout) | 2 of 3 | 0 of 3 | guessed | `20-hook-prefixes.md` |
| `goxazuvoxal` | can be for swimming (ability after an act) | 2 of 3 | 0 of 3 | guessed | `20-hook-prefixes.md` |
| `thahuthum blerulal` | because of the rain, this time | 2 of 3 | 0 of 3 | guessed | `22-label-reach.md` |
| `vwozeduyol` | do the teacher's part | 2 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `zuwethun` | me as I am this time | 2 of 3 | 0 of 3 | guessed | `23-role-compounds-1.md` |
| `hayebexol` | without being able to see right now | 2 of 3 | 0 of 3 | guessed | `24-role-compounds-2.md` |
| `blwuzom` | through their own doing | 2 of 3 | 0 of 3 | guessed | `27-role-pointers-2.md` |
| `blwozom` | out of their own practice at it | 2 of 3 | 0 of 3 | guessed | `27-role-pointers-2.md` |
| `zwarl` | A and no one else | 2 of 3 | 0 of 3 | near it: just A, the one named before; nobody says "only" or "no one else" | `28-tag-pronouns-1.md` |
| `hwuvamx blalazun blazozon blal` | Alazun and Azozon allow it together | 2 of 3 | 0 of 3 | guessed | `30-say-words.md` |
| `hanurulx` | on some nights | 2 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `yobevamx` | Problems! | 2 of 3 | 0 of 3 | guessed | `31-pronouns-and-plurality.md` |
| `hahol` | with B as the only result | 2 of 3 | 0 of 3 | guessed | `33-closed-root-endings.md` |
| `thahum blarl thagom` | because that is my plan | 2 of 3 | 0 of 3 | guessed | `34-stand-ins-and-dependents-1.md` |
| `thahum theyom` | B is the reason, and B is how I can tell | 2 of 3 | 0 of 3 | guessed | `35-stand-ins-and-dependents-2.md` |
| `xugorol` | all that while, … | 2 of 3 | 0 of 3 | near it: they say only "meanwhile", not "all that while" | `36-sentence-linkers.md` |
| `xavedal` | purely as an aside, … | 2 of 3 | 0 of 3 | near it: they say only "by the way", without "purely" | `36-sentence-linkers.md` |
| `yul yaol` | don't tell me that … | 2 of 3 | 0 of 3 | near it: they say "don't answer yes" | `38-turn-words-2.md` |
| `y(zalazun vezuvel) yol` | (Alazun is asleep:) do …, a side comment on why you say it | 2 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `y(zalazun vezuvel)` | (Alazun is asleep.), a remark that asks for no reply | 2 of 3 | 0 of 3 | guessed | `38-turn-words-2.md` |
| `glegon y[azozon alazun]` | What a name! | 2 of 3 | 0 of 3 | near it: the name as it is spelled, with no exclamation about it | `38-turn-words-2.md` |
| `th[thanal]` | “surely”, in someone else's word, not mine | 2 of 3 | 0 of 3 | near it: they say the word is quoted, not that it is someone else's | `39-spans.md` |
| `dobathel` | a piece of health advice | 2 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `vobatham` | does my health good | 2 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `xudatham` | On what does me good: … | 2 of 3 | 0 of 3 | guessed | `40-values-and-sakes-1.md` |
| `gonumul wlelazem` | angry, very much so | 2 of 3 | 0 of 3 | guessed | `42-role-letter-structure-1.md` |
| `thlevemem zodozel vowurol` | something walks, and I doubt it is a dog | 2 of 3 | 0 of 3 | guessed | `42-role-letter-structure-1.md` |
| `zlagayul` | the guard, as a second name for the subject | 2 of 3 | 0 of 3 | guessed | `42-role-letter-structure-1.md` |
| `dogozel ewen dodozel` | a name: “A Cat Like a Dog” | 2 of 3 | 0 of 3 | guessed | `45-role-letter-structure-4.md` |
| `eror` | at the same time as him, the one just named | 2 of 3 | 0 of 3 | guessed | `45-role-letter-structure-4.md` |
| `thaburom` | in a way | 2 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `wamezem haburom vunuvem` | rest just a little | 2 of 3 | 0 of 3 | guessed | `untaught-01-clause.md` |
| `wazabanan gelazem` | big by Japan's measure | 2 of 3 | 0 of 3 | guessed | `untaught-02-endings-names.md` |
| `vazozon` | plays the part of Azozon | 2 of 3 | 0 of 3 | near it: they say "performs an act or event called Azozon" | `untaught-02-endings-names.md` |
| `yom gugomam zahelan` | May Ahelan be glad. | 2 of 3 | 0 of 3 | near it: they ask Ahelan directly: "please be glad, Ahelan" | `untaught-06-speech-acts.md` |
| `hragel hal` | three times and no more | 2 of 3 | 0 of 3 | guessed | `untaught-14-restrictors.md` |
| `zoel guderem hradol` | twice as expensive (as the one we are talking about) | 2 of 3 | 0 of 3 | guessed | `untaught-17-comparatives.md` |
| `zeyelx grobal gragel` | the first three people | 2 of 3 | 0 of 3 | guessed | `untaught-28-numbers.md` |
| `zual gruwul` | almost everyone | 2 of 3 | 0 of 3 | guessed | `untaught-29-special-numbers.md` |
| `thebem halam` | only after | 1 of 3 | 3 of 3 | only if something else happens afterward | `35-stand-ins-and-dependents-2.md` |
| `zazozothuon` | Azozon as himself, off duty | 1 of 3 | 3 of 3 | no meaning they agreed on | `untaught-18-predication-labels.md` |
| `yol yaol` | admit that … | 1 of 3 | 2 of 3 | yes, go ahead and do it! | `38-turn-words-2.md` |
| `yuwen` | me, as a call to yourself | 1 of 3 | 2 of 3 | no meaning they agreed on | `untaught-06-speech-acts.md` |
| `gruwumoxaram` | a debt wiped in appearance only | 1 of 3 | 1 of 3 | a debt with only a tiny trace left | `09-numbers-numeric-prefixes-4.md` |
| `vuoxuvuvul` | oppose fighting | 1 of 3 | 1 of 3 | no meaning they agreed on | `20-hook-prefixes.md` |
| `buoxual blorl vehohel` | everyone against the instruction to sit | 1 of 3 | 1 of 3 | the suggested meaning, but marked down: "against sitting" without saying "instruction", though read-3 names the instruction | `21-hooked-joins.md` |
| `dawathoen` | the you that you are becoming | 1 of 3 | 1 of 3 | no meaning they agreed on | `23-role-compounds-1.md` |
| `daler` | the star | 1 of 3 | 1 of 3 | no meaning they agreed on | `31-pronouns-and-plurality.md` |
| `thobathum blodebul` | bad for the teeth | 1 of 3 | 1 of 3 | no meaning they agreed on | `untaught-20-sakes.md` |
| `graebal` | labeled +1, a label above zero | 1 of 3 | 0 of 3 | no meaning they agreed on | `03-numbers-free-forms-3.md` |
| `yrowamoyamon` | Self!, said to yourself | 1 of 3 | 0 of 3 | Cousin! (calling out to a cousin) | `03-numbers-free-forms-3.md` |
| `gruowul` | the very last, where a count back begins | 1 of 3 | 0 of 3 | no meaning they agreed on | `04-numbers-free-forms-4.md` |
| `drawubaxonom` | part of a story: less than a whole one, how much left open | 1 of 3 | 0 of 3 | no meaning they agreed on | `07-numbers-numeric-prefixes-2.md` |
| `drowamoxovaham` | a sister company, with the same source as another company | 1 of 3 | 0 of 3 | no meaning they agreed on | `09-numbers-numeric-prefixes-4.md` |
| `druobamoyoxuhunam` | a bottom-ten-percent team | 1 of 3 | 0 of 3 | the last tenth of some teamwork | `10-numbers-numeric-prefixes-5.md` |
| `wubam var` | one does the one and the other does the other; I'm not saying who | 1 of 3 | 0 of 3 | respectively, each in the order named | `11-restrictors.md` |
| `zoer` | which of these are tied | 1 of 3 | 0 of 3 | are they all equally so? | `13-joins-2.md` |
| `themel zol` | more than I expected, to my surprise | 1 of 3 | 0 of 3 | no meaning they agreed on | `14-comparison-bars.md` |
| `thevum blruobal zol guzemel` | sleepier than the last time I remember | 1 of 3 | 0 of 3 | no meaning they agreed on | `15-hosted-relations.md` |
| `wewem gelazem` | about that big | 1 of 3 | 0 of 3 | as big as something, which goes unnamed | `15-hosted-relations.md` |
| `um blarl` | since around the time that | 1 of 3 | 0 of 3 | no meaning they agreed on | `17-hooks-in-clause-2.md` |
| `uom thudatham` | against what is good for that need | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "my needs" in the English; both also say against Alazun's needs | `18-hooks-in-clause-3.md` |
| `doxar blarl` | something for that to happen | 1 of 3 | 0 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `duxual blarl` | everything that came from … | 1 of 3 | 0 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `thevuthum` | I remember it from one occasion | 1 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `welazethoem gonumul` | getting very angry | 1 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `yenumuthal` | Always these untruths! | 1 of 3 | 0 of 3 | Lies, as a kind of thing! | `22-label-reach.md` |
| `wanuruthul wal gonumul` | angry only on this one night | 1 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `hwuxowuror` | as a result of that walk | 1 of 3 | 0 of 3 | no meaning they agreed on | `23-role-compounds-1.md` |
| `dwuzamx` | what they and those around them did (or went through) | 1 of 3 | 0 of 3 | no meaning they agreed on | `27-role-pointers-2.md` |
| `glwar` | of A's kind, said before the noun | 1 of 3 | 0 of 3 | that same one called A, said before the noun | `28-tag-pronouns-1.md` |
| `vwar` | does the same to A, with A | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: "does so too", though read-2 explains it as hugging the same dog | `28-tag-pronouns-1.md` |
| `dwamx` | the things A did | 1 of 3 | 0 of 3 | no meaning they agreed on | `28-tag-pronouns-1.md` |
| `zodozel zogozel zam zwaol` | a dog and a cat, call them A and O, in that order | 1 of 3 | 0 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `zual gogozel zwaol` | every two cats, A and O | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: read-2 has "every pair of cats, A and O"; marked down for "if A speaks" | `29-tag-pronouns-2.md` |
| `hwuvamx` | we're allowing it, the speaker together with others | 1 of 3 | 0 of 3 | no meaning they agreed on | `30-say-words.md` |
| `hwudarx` | I assume they're OK with it as a group | 1 of 3 | 0 of 3 | no meaning they agreed on | `30-say-words.md` |
| `huronoln` | according to one version of Uronon | 1 of 3 | 0 of 3 | no meaning they agreed on | `32-name-instances.md` |
| `theyuruwen` | suppose I thought … | 1 of 3 | 0 of 3 | as I imagine it; I suppose | `32-name-instances.md` |
| `gulol` | made of B and nothing else | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: read-2 left "nothing else" out of its English, but its meaning says it | `33-closed-root-endings.md` |
| `hurl` | without doing that | 1 of 3 | 0 of 3 | no meaning they agreed on | `34-stand-ins-and-dependents-1.md` |
| `horth` | as instructed | 1 of 3 | 0 of 3 | as I said | `34-stand-ins-and-dependents-1.md` |
| `wuarn` | disputedly | 1 of 3 | 0 of 3 | rejects what a claim or question takes for granted (the meaning of `vuarn`) | `34-stand-ins-and-dependents-1.md` |
| `thohel thahum` | because of B, and B was all it took | 1 of 3 | 0 of 3 | only if B happens, and because of B | `35-stand-ins-and-dependents-2.md` |
| `thahum thewom` | because of B, which is what makes it happen | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: English left out "because of" | `35-stand-ins-and-dependents-2.md` |
| `blobathom` | a health reason | 1 of 3 | 0 of 3 | no meaning they agreed on | `40-values-and-sakes-1.md` |
| `yawethom` | To friendship! (a toast) | 1 of 3 | 0 of 3 | hooray, I feel close to someone | `40-values-and-sakes-1.md` |
| `zedudal wodethem gohamul` | the tea ought to be hot, to be enjoyed | 1 of 3 | 0 of 3 | no meaning they agreed on | `41-values-and-sakes-2.md` |
| `zanal wudatham gegunum blawan` | the book is yours, and that does me good | 1 of 3 | 0 of 3 | no meaning they agreed on | `41-values-and-sakes-2.md` |
| `vowuroxuel` | can walk by now (couldn't before) | 1 of 3 | 0 of 3 | no meaning they agreed on | `46-vowel-series-and-tone-marks.md` |
| `waburom hual` | pretty much always | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-01-clause.md` |
| `valen` | do it | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: clumsy English naming the swimming; both explain it as "I always do it" | `untaught-03-pronouns-topic.md` |
| `xugohum zalazun` | but the same holds of Alazun | 1 of 3 | 0 of 3 | but Alazun does not | `untaught-09-linkers-sequence.md` |
| `ar gul` | isn't in there | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-12-hooks.md` |
| `yewuhothuwen` | you there, on my left! | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-25-roles.md` |
| `hanuruxomurol` | in the small hours, the night part of the morning | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: wording "around dawn" beside "in the small hours" | `untaught-26-compounds.md` |
| `ayaxen` | we have time for one thing, all of us here | 1 of 3 | 0 of 3 | hello from Aya, who has time for one question or comment | `untaught-26-compounds.md` |
| `d[#] vezuyol` | starts to say something, and stops | 1 of 3 | 0 of 3 | the suggested meaning, but marked down: wording "cut-off or faulty quote" for a broken-off utterance | `untaught-27-spans.md` |
| `v_#22,7` | put the date 22 July on it | 1 of 3 | 0 of 3 | no meaning they agreed on | `untaught-30-measures.md` |
| `howam zuol` | less than I'm trying to | 0 of 3 | 3 of 3 | no meaning they agreed on | `14-comparison-bars.md` |
| `bexual blarl` | everyone who was there when … | 0 of 3 | 3 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `odaxon` | Odan here, I have a few minutes | 0 of 3 | 3 of 3 | no meaning they agreed on | `24-role-compounds-2.md` |
| `vodaxarl` | can do that, the concrete one | 0 of 3 | 3 of 3 | can do that same thing too | `25-role-compounds-3.md` |
| `zwar zwel` | A, call them E | 0 of 3 | 3 of 3 | A and someone new, called E | `29-tag-pronouns-2.md` |
| `hrobal hal` | only the first time | 0 of 3 | 3 of 3 | never, not even a first time | `untaught-14-restrictors.md` |
| `thodethom blar` | for whose enjoyment? | 0 of 3 | 3 of 3 | no meaning they agreed on | `untaught-20-sakes.md` |
| `wuhuram gonuhothawan` | directly ahead of you | 0 of 3 | 3 of 3 | the suggested meaning, but marked down: mentioning north beside "straight ahead of you" | `untaught-25-roles.md` |
| `drowamoyadoxobewom` | a cousin draft, made from a sister of the draft that another one came from | 0 of 3 | 2 of 3 | a second-ranked draft at the current level | `09-numbers-numeric-prefixes-4.md` |
| `thewom blazozon zol` | more than Azozon makes them | 0 of 3 | 1 of 3 | more often than Azozon does | `14-comparison-bars.md` |
| `danozal aen dodozel` | a title: Animals, for Example Dogs | 0 of 3 | 1 of 3 | an animal, for example a dog, not as a title | `17-hooks-in-clause-2.md` |
| `thuoxuvuvul` | speaking as someone against fighting | 0 of 3 | 1 of 3 | in a peaceful spirit, being against fighting | `20-hook-prefixes.md` |
| `hoxar` | at some time set aside for | 0 of 3 | 1 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `thewol` | B alone makes it happen | 0 of 3 | 1 of 3 | makes someone do it (the meaning of `thewom`) | `33-closed-root-endings.md` |
| `hodaxol valamal vul` | can't help laughing right now | 0 of 3 | 1 of 3 | can't laugh right now | `untaught-22-intention.md` |
| `yalazuxan` | Alazun, I have more time after all | 0 of 3 | 1 of 3 | no meaning they agreed on | `untaught-26-compounds.md` |
| `zol wragel gelazem` | the biggest, by three | 0 of 3 | 0 of 3 | third biggest, third in the ranking by size | `01-numbers-free-forms-1.md` |
| `graogel` | the first three | 0 of 3 | 0 of 3 | third in order (the meaning of `grogel`) | `02-numbers-free-forms-2.md` |
| `growamoyamom` | like a second self to that person | 0 of 3 | 0 of 3 | no meaning they agreed on | `03-numbers-free-forms-3.md` |
| `gruowamoyabal` | the most distant relative of that generation | 0 of 3 | 0 of 3 | youngest brother or sister | `03-numbers-free-forms-3.md` |
| `zrowamoyamol` | the person themself, the one a family is counted from | 0 of 3 | 0 of 3 | first cousin (the meaning of `zrowamoyadol`) | `03-numbers-free-forms-3.md` |
| `xruowal` | And so, right back to the first one: | 0 of 3 | 0 of 3 | finally; the last one in the list | `04-numbers-free-forms-4.md` |
| `gruowal` | the very first, all the way back | 0 of 3 | 0 of 3 | the very last, counted from the end (the meaning of `gruobal`) | `04-numbers-free-forms-4.md` |
| `h_#1e` | on the umpteenth of never | 0 of 3 | 0 of 3 | on some date or other, left unsaid | `04-numbers-free-forms-4.md` |
| `g_#0e` | with its date called off | 0 of 3 | 0 of 3 | struck out or disqualified, with number zero | `04-numbers-free-forms-4.md` |
| `x_#e` | Last day:, as a heading | 0 of 3 | 0 of 3 | finally; the last point in a list | `04-numbers-free-forms-4.md` |
| `drabamomoyonxuhudal` | juice titled "100 percent" | 0 of 3 | 0 of 3 | one-hundred-percent juice, pure juice | `06-numbers-numeric-prefixes-1.md` |
| `dragerxezuyol` | a dialogue in that same three | 0 of 3 | 0 of 3 | in three parts, the same number as before | `06-numbers-numeric-prefixes-1.md` |
| `vruxonoxam` | can take a tale apart | 0 of 3 | 0 of 3 | no meaning they agreed on | `06-numbers-numeric-prefixes-1.md` |
| `droebaxaral` | the first-of-the-month money | 0 of 3 | 0 of 3 | money labelled with a negative number, minus one (the meaning of `druebaxaral`) | `07-numbers-numeric-prefixes-2.md` |
| `druabaxegayal` | a group, give or take one | 0 of 3 | 0 of 3 | no meaning they agreed on | `07-numbers-numeric-prefixes-2.md` |
| `druabawaxudowom` | a forecast, give or take a gazillion | 0 of 3 | 0 of 3 | no meaning they agreed on | `07-numbers-numeric-prefixes-2.md` |
| `drowamoyamoxobewom` | a zeroth draft, on the level we are on now | 0 of 3 | 0 of 3 | a draft ranked like a second cousin in a family | `08-numbers-numeric-prefixes-3.md` |
| `drowabaxonom` | a story that came from another story | 0 of 3 | 0 of 3 | no meaning they agreed on | `09-numbers-numeric-prefixes-4.md` |
| `druwagexabowam` | a gathering that isn't thousands strong | 0 of 3 | 0 of 3 | a gathering that lacks a three-thousand-part structure | `10-numbers-numeric-prefixes-5.md` |
| `druowaxonom` | the story as far back as it goes | 0 of 3 | 0 of 3 | no meaning they agreed on | `10-numbers-numeric-prefixes-5.md` |
| `huar` | always, except at some time I'm not naming | 0 of 3 | 0 of 3 | sometimes, at a time I'm not naming (the meaning of `har`) | `11-restrictors.md` |
| `xor` | A or B, whichever matters more | 0 of 3 | 0 of 3 | something unnamed happens, whatever matters most (the meaning of `xar`) | `12-joins-1.md` |
| `xuel` | anything but A or B | 0 of 3 | 0 of 3 | or anything but the one named next | `12-joins-1.md` |
| `xuen` | A, and then anything but B | 0 of 3 | 0 of 3 | no meaning they agreed on | `12-joins-1.md` |
| `zualx` | all of them | 0 of 3 | 0 of 3 | everyone together, as one group | `12-joins-1.md` |
| `zaer` | at least one person | 0 of 3 | 0 of 3 | someone there, at the place just mentioned | `13-joins-2.md` |
| `zuar` | everyone but who | 0 of 3 | 0 of 3 | who else? | `13-joins-2.md` |
| `thobathum zoel` | enough to do harm | 0 of 3 | 0 of 3 | as much as is safe for the body | `14-comparison-bars.md` |
| `thomam zol` | more than I guessed | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: "than I may have guessed" and "than a guess would give", marked down for the "may" wording | `14-comparison-bars.md` |
| `thagom thubom zol` | more than planned, and the plan was already more than usual | 0 of 3 | 0 of 3 | I plan for it to be more than usual | `14-comparison-bars.md` |
| `thagom theyomalazun zol` | more than Alazun planned | 0 of 3 | 0 of 3 | I plan for it to be more than Alazun planned | `14-comparison-bars.md` |
| `thebam blruobal` | the last I heard | 0 of 3 | 0 of 3 | according to the last one of the sources | `15-hosted-relations.md` |
| `wewem gelazem` | about the same size as each other | 0 of 3 | 0 of 3 | no meaning they agreed on | `15-hosted-relations.md` |
| `ual blarl` | outside the times when | 0 of 3 | 0 of 3 | once that is over; after coming out of that state | `17-hooks-in-clause-2.md` |
| `uom blorl vehohel` | against the instruction to sit | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: loose English ("contrary to he sits"); all three explain it as against an instruction to sit | `17-hooks-in-clause-2.md` |
| `aer bluwen` | somewhere on me | 0 of 3 | 0 of 3 | no meaning they agreed on | `18-hooks-in-clause-3.md` |
| `ar blohahal` | whereabouts in the house? | 0 of 3 | 0 of 3 | in, inside the place named next | `18-hooks-in-clause-3.md` |
| `duxarl` | a statement from someone, that … | 0 of 3 | 0 of 3 | no meaning they agreed on | `19-hooks-in-clause-4.md` |
| `danaxoxohoyol` | a book for a child: a hook between two roots | 0 of 3 | 0 of 3 | a child's eye, or something like one | `20-hook-prefixes.md` |
| `zwuzuaxaram` | the one who got out of debt | 0 of 3 | 0 of 3 | no meaning they agreed on | `20-hook-prefixes.md` |
| `humxual` | always, in the aftermath of | 0 of 3 | 0 of 3 | never since that event | `21-hooked-joins.md` |
| `thaxual blonam` | all things in the policy considered | 0 of 3 | 0 of 3 | for everyone the policy covers | `21-hooked-joins.md` |
| `huaxual blozulul` | always, outside the times of the thunderstorm | 0 of 3 | 0 of 3 | no meaning they agreed on | `21-hooked-joins.md` |
| `huxuer blozulul` | any other time since | 0 of 3 | 0 of 3 | at any time since (the meaning of `huxer blozulul`) | `21-hooked-joins.md` |
| `thevemethem blazozon` | I doubt it, as I do in my dealings with Azozon | 0 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `thevemethoem` | I'm coming to doubt it | 0 of 3 | 0 of 3 | no meaning they agreed on | `22-label-reach.md` |
| `thogethum` | I've decided to, just this once | 0 of 3 | 0 of 3 | I've decided to, though it does some harm | `22-label-reach.md` |
| `wemethum gonumul` | angry, surprisingly so this time | 0 of 3 | 0 of 3 | surprisingly, more than expected | `22-label-reach.md` |
| `hwugabuvur` | in the state that punch left them in | 0 of 3 | 0 of 3 | no meaning they agreed on | `23-role-compounds-1.md` |
| `hwuyowurol` | with a remark about walking | 0 of 3 | 0 of 3 | as someone who walks (the meaning of `hwuzowurol`) | `23-role-compounds-1.md` |
| `thwuthowurol` | as a reason to walk | 0 of 3 | 0 of 3 | no meaning they agreed on | `23-role-compounds-1.md` |
| `dagayuxal` | someone who can be a guard | 0 of 3 | 0 of 3 | no meaning they agreed on | `24-role-compounds-2.md` |
| `thodaxel` | it feels to me as if it can't be done yet | 0 of 3 | 0 of 3 | no meaning they agreed on | `24-role-compounds-2.md` |
| `gwuzuwen` | be me, play my part | 0 of 3 | 0 of 3 | is the one speaking, the one who says "I" | `24-role-compounds-2.md` |
| `gwozwodeduyol` | someone who teaches themself (is self-taught) | 0 of 3 | 0 of 3 | a teacher, as their regular role | `25-role-compounds-3.md` |
| `dwuthwudabuvul` | what the one punched thinks or feels about it | 0 of 3 | 0 of 3 | no meaning they agreed on | `25-role-compounds-3.md` |
| `zwuzul` | another one who did it | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: wording: "another one of whoever did the serving" is another who did it | `26-role-pointers-1.md` |
| `thwuther` | for that same reason | 0 of 3 | 0 of 3 | this does a little harm, for now | `26-role-pointers-1.md` |
| `gwuver` | is doing so | 0 of 3 | 0 of 3 | is the one who is doing that | `26-role-pointers-1.md` |
| `wwuzer` | as … as they are | 0 of 3 | 0 of 3 | too, likewise | `26-role-pointers-1.md` |
| `zwuzumx` | what was done, by whoever they were | 0 of 3 | 0 of 3 | no meaning they agreed on | `27-role-pointers-2.md` |
| `zwozemx` | their practices, their crafts | 0 of 3 | 0 of 3 | the people who do that work, as a group | `27-role-pointers-2.md` |
| `zwuyemx` | what those remarks did | 0 of 3 | 0 of 3 | no meaning they agreed on | `27-role-pointers-2.md` |
| `blwudomx` | what this does to them and those around them | 0 of 3 | 0 of 3 | what was done to the one it happened to | `27-role-pointers-2.md` |
| `gwar` | of A's kind | 0 of 3 | 0 of 3 | that same one, the one called A | `28-tag-pronouns-1.md` |
| `vwam` | does what A did | 0 of 3 | 0 of 3 | no meaning they agreed on | `28-tag-pronouns-1.md` |
| `zwarm` | A, for one | 0 of 3 | 0 of 3 | both of them, A and O, together | `28-tag-pronouns-1.md` |
| `zwaomx` | the things A and O did | 0 of 3 | 0 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `zeyen zwal` | one, call them A (anyone at all, kept track of) | 0 of 3 | 0 of 3 | no meaning they agreed on | `29-tag-pronouns-2.md` |
| `hwudun` | gave the agreed stop word | 0 of 3 | 0 of 3 | with that person's agreement | `30-say-words.md` |
| `xahomx` | from all that together, therefore | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: English says only "therefore"; both explain it as because of both together | `31-pronouns-and-plurality.md` |
| `yohumalx` | hooray from all of us! | 0 of 3 | 0 of 3 | hooray for someone and the people with them | `31-pronouns-and-plurality.md` |
| `theyulazozon` | let's practice seeing it as Azozon does | 0 of 3 | 0 of 3 | as Azozon imagines it | `32-name-instances.md` |
| `duln` | a no (one time someone says no) | 0 of 3 | 0 of 3 | no meaning they agreed on | `32-name-instances.md` |
| `helal` | used to, and that is over for good | 0 of 3 | 0 of 3 | used to, with nothing said about now | `33-closed-root-endings.md` |
| `thezel` | although B, and B is the only thing against it | 0 of 3 | 0 of 3 | no meaning they agreed on | `33-closed-root-endings.md` |
| `thewol thahum` | because of B, which is the whole of what makes it happen | 0 of 3 | 0 of 3 | because of B, which is definitely how it happens | `33-closed-root-endings.md` |
| `hedal` | exactly halfway between | 0 of 3 | 0 of 3 | between these two things and no others (the meaning of `hedam`) | `33-closed-root-endings.md` |
| `wubal` | respectively, each with its own and no other | 0 of 3 | 0 of 3 | respectively, the two lists matched in order | `33-closed-root-endings.md` |
| `hern` | as a question | 0 of 3 | 0 of 3 | no meaning they agreed on | `34-stand-ins-and-dependents-1.md` |
| `harth` | by doing that | 0 of 3 | 0 of 3 | no meaning they agreed on | `34-stand-ins-and-dependents-1.md` |
| `herth` | either way, whether that is so or not | 0 of 3 | 0 of 3 | in that case, going by the question just asked | `34-stand-ins-and-dependents-1.md` |
| `thorm` | with a mind to B, partly so that B | 0 of 3 | 0 of 3 | on the understanding that …, expecting it in return | `34-stand-ins-and-dependents-1.md` |
| `warth` | that heavy, to the degree just described | 0 of 3 | 0 of 3 | no meaning they agreed on | `34-stand-ins-and-dependents-1.md` |
| `blaerm` | roughly what was agreed | 0 of 3 | 0 of 3 | no meaning they agreed on | `35-stand-ins-and-dependents-2.md` |
| `blaerl` | it's agreed that … | 0 of 3 | 0 of 3 | that …, simply what the next sentence says | `35-stand-ins-and-dependents-2.md` |
| `zoerm` | whether …, left unanswered, the unanswered question | 0 of 3 | 0 of 3 | no meaning they agreed on | `35-stand-ins-and-dependents-2.md` |
| `thoern` | I'm not saying whether | 0 of 3 | 0 of 3 | it is so, but I won't say more about it | `35-stand-ins-and-dependents-2.md` |
| `thahum hahom` | B is both the reason and the result (a vicious circle) | 0 of 3 | 0 of 3 | because of a fear so strong that it has this result | `35-stand-ins-and-dependents-2.md` |
| `yel xahol` | What must follow from that? | 0 of 3 | 0 of 3 | does that follow? | `36-sentence-linkers.md` |
| `yom xezem` | Please give the other side | 0 of 3 | 0 of 3 | however, please … (the meaning of `yom xezerm`) | `36-sentence-linkers.md` |
| `welazem yalazun` | Alazun, I really need you! | 0 of 3 | 0 of 3 | Alazun!, called out with extra force | `37-turn-words-1.md` |
| `glegol y[odoze]` | that word!, said of the word just quoted | 0 of 3 | 0 of 3 | the word as it is spelled, said as a call | `38-turn-words-2.md` |
| `glegon y@<Sam>` | calling a name as it is written | 0 of 3 | 0 of 3 | the name Sam as it is spelled | `38-turn-words-2.md` |
| `y[=]` | the same call or cry again | 0 of 3 | 0 of 3 | "Equals!", calling out the sign itself | `39-spans.md` |
| `d=[]` | what exact words? | 0 of 3 | 0 of 3 | the same words as before | `39-spans.md` |
| `v(zazozon vezuvel)` | says in passing that … | 0 of 3 | 0 of 3 | says the words in the brackets | `39-spans.md` |
| `th@<Sam>` | according to Sam | 0 of 3 | 0 of 3 | a side remark that names Sam | `39-spans.md` |
| `x(yel zawan vehohel)` | a side remark on where the talk is going: are you sitting down? | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: not saying that the side remark is about the talk's direction | `39-spans.md` |
| `hobathem` | the way one should, for health | 0 of 3 | 0 of 3 | for the good of the body | `40-values-and-sakes-1.md` |
| `thobathaom` | for my health, and it's working | 0 of 3 | 0 of 3 | no meaning they agreed on | `40-values-and-sakes-1.md` |
| `thobathuom` | at the expense of my health, and I choose that | 0 of 3 | 0 of 3 | it harms my body, and I want to push back | `40-values-and-sakes-1.md` |
| `thuwathoem` | on the way to serving the sake, not there yet | 0 of 3 | 0 of 3 | no meaning they agreed on | `40-values-and-sakes-1.md` |
| `zudathumum` | this urge to get away, as a thing to talk about | 0 of 3 | 0 of 3 | I feel a need unmet and want to get away (the meaning of `thudathumum`) | `40-values-and-sakes-1.md` |
| `hudathumum` | in a way that makes me want to get away | 0 of 3 | 0 of 3 | feeling uneasy and wanting to get away while doing it | `40-values-and-sakes-1.md` |
| `gawetharl` | gives that same lasting payoff | 0 of 3 | 0 of 3 | good for our bond, in a way the next sentence tells | `40-values-and-sakes-1.md` |
| `gowethem` | this thing of mine is one to use, for that sake | 0 of 3 | 0 of 3 | meant to help someone understand | `41-values-and-sakes-2.md` |
| `danal weyomazozon guwatham` | Azozon's book, which I gather serves their competence | 0 of 3 | 0 of 3 | no meaning they agreed on | `41-values-and-sakes-2.md` |
| `glohamul waburom duzudal` | a hot thing that is sort of soup | 0 of 3 | 0 of 3 | a soup that is sort of hot | `43-role-letter-structure-2.md` |
| `globulol` | a blue one | 0 of 3 | 0 of 3 | blue, describing Azozon | `43-role-letter-structure-2.md` |
| `zalazun bazozon` | From Alazun to Azozon. | 0 of 3 | 0 of 3 | no meaning they agreed on | `45-role-letter-structure-4.md` |
| `vowuroxuol` | can walk just now, though usually can't | 0 of 3 | 0 of 3 | can never walk (the meaning of `vowuroxul`) | `46-vowel-series-and-tone-marks.md` |
| `vozuyexael` | can sing as things stand (the situation allows it) | 0 of 3 | 0 of 3 | no meaning they agreed on | `46-vowel-series-and-tone-marks.md` |
| `guwathoel` | on the way to building my skill, not there yet | 0 of 3 | 0 of 3 | no meaning they agreed on | `46-vowel-series-and-tone-marks.md` |
| `guwathaol` | puts my skill to use | 0 of 3 | 0 of 3 | used as a tool for some purpose | `46-vowel-series-and-tone-marks.md` |
| `thobathuom` | at the expense of my health, by choice | 0 of 3 | 0 of 3 | it harms my body, and I want to push back | `46-vowel-series-and-tone-marks.md` |
| `gobathuel` | one to avoid, for my health | 0 of 3 | 0 of 3 | no meaning they agreed on | `46-vowel-series-and-tone-marks.md` |
| `%&zalazun` | Alazun, of all people (teasing) | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: describing it as "joking" and "singling out Alazun" | `46-vowel-series-and-tone-marks.md` |
| `?%` | or so I say, with a grin | 0 of 3 | 0 of 3 | no meaning they agreed on | `46-vowel-series-and-tone-marks.md` |
| `vugugem` | becomes Christian | 0 of 3 | 0 of 3 | is a Christian, or acts like one | `untaught-02-endings-names.md` |
| `yol vawan` | Be yourself | 0 of 3 | 0 of 3 | do something, you! | `untaught-03-pronouns-topic.md` |
| `zazozonx gradol` | Azozon and one other, two in all | 0 of 3 | 0 of 3 | no meaning they agreed on | `untaught-04-plurality.md` |
| `dodozel dar dul` | which dog … not? | 0 of 3 | 0 of 3 | something other than the dog | `untaught-05-questions.md` |
| `zuwen vuern dabuyom` | I decline the apology | 0 of 3 | 0 of 3 | I refuse to apologize | `untaught-08-dependents.md` |
| `theguyom alam thewemum` | I'm hopeful now, after being worried | 0 of 3 | 0 of 3 | I'm hopeful about it and also worried | `untaught-11-same-role-as-of.md` |
| `war thevemem` | I sometimes doubt that … | 0 of 3 | 0 of 3 | no meaning they agreed on | `untaught-14-restrictors.md` |
| `hal hual` | not all the time | 0 of 3 | 0 of 3 | never, at any time | `untaught-14-restrictors.md` |
| `hual blohahal` | in every house | 0 of 3 | 0 of 3 | always, at the house | `untaught-14-restrictors.md` |
| `zar gradol` | one of the two | 0 of 3 | 0 of 3 | some two of them | `untaught-15-joins.md` |
| `thol thul` | I'm not impartial about it | 0 of 3 | 0 of 3 | my first reason is the main one; I give no judgment | `untaught-16-verb-stance-joins.md` |
| `thar zol` | more … than what? | 0 of 3 | 0 of 3 | on what grounds do you say it is more …? | `untaught-17-comparatives.md` |
| `gonumuthuol blagayul` | angry as herself, not as the guard | 0 of 3 | 0 of 3 | angry at the guard personally, not as part of a role | `untaught-18-predication-labels.md` |
| `gewom blazozon` | made by Azozon, brought about by Azozon | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: English "is Azozon's", though two explained it as caused by him | `untaught-19-causation.md` |
| `thobatham thul` | it does nothing for my health | 0 of 3 | 0 of 3 | it's good for my health, but I give no judgment | `untaught-20-sakes.md` |
| `thagom thul` | not by any plan of mine | 0 of 3 | 0 of 3 | I plan to, and I give no judgment about it | `untaught-22-intention.md` |
| `thubom bluwen` | judging by myself | 0 of 3 | 0 of 3 | the suggested meaning, but marked down: English "for me", though they explained it as their own cases | `untaught-23-knowing.md` |
| `yum huvum` | please don't stop doing it | 0 of 3 | 0 of 3 | please don't do it anymore | `untaught-24-residue.md` |
| `honuhothahozum` | downstream | 0 of 3 | 0 of 3 | ahead, in the direction a jellyfish is facing (the meaning of `honuhothahozul`) | `untaught-25-roles.md` |
| `dogudaxogudal` | coffee coffee: the ordinary, real kind | 0 of 3 | 0 of 3 | a drink made with coffee | `untaught-26-compounds.md` |
| `vudurul h[zuwen guzemel]` | leaves with the words "I'm sleepy" | 0 of 3 | 0 of 3 | by the way, I'm sleepy | `untaught-27-spans.md` |
| `hradol blazurom` | twice that day | 0 of 3 | 0 of 3 | twice a day | `untaught-28-numbers.md` |

### Rated weak

Only the weak ideas picked for the shortlist were asked.

| Form | Suggested meaning | Reading | Saying | What readers took it for | Report |
|---|---|---|---|---|---|
| `thun` | no comment, as a set phrase | 3 of 3 | 0 of 3 | guessed | `13-joins-2.md` |
| `wwuwer` | … to that extent | 3 of 3 | 0 of 3 | guessed | `26-role-pointers-1.md` |
| `uom tholezem` | unluckily | 0 of 3 | 0 of 3 | against luck, whoever's it is | `19-hooks-in-clause-4.md` |
| `xahothum` | so, this time, … | 0 of 3 | 0 of 3 | therefore, with no judgment given | `22-label-reach.md` |
| `gobol` | part of B and of nothing else | 0 of 3 | 3 of 3 | part of B, with nothing said of anything else | `33-closed-root-endings.md` |
| `zwaolx` | two new groups, A and O | 1 of 3 | 0 of 3 | some new ones named A and O | `29-tag-pronouns-2.md` |
| `wrewar` | the same letter grade as before | 0 of 3 | 3 of 3 | to that same degree | `01-numbers-free-forms-1.md` |
| `hwuthowurol` | for a reason to walk | 0 of 3 | 0 of 3 | for a reason that has to do with walking | `23-role-compounds-1.md` |
| `thern` | I question whether | 0 of 3 | 0 of 3 | no meaning they agreed on | `34-stand-ins-and-dependents-1.md` |

## Ideas not asked

The readers' summaries already hold each of these words, so asking would have given it away. They are untested, and have not failed.

### Rated strong, not asked

- `groewal` (04-numbers-free-forms-4.md): There is a party on the last day.
- `zol wrodol gelazem` (05-numbers-free-forms-5.md): Azozon and Alazun are equally big. There is no second biggest.
- `xer` (12-joins-1.md): Wash the plates or sweep the doorway, whichever you like.
- `uor` (16-hooks-in-clause-1.md): It rains. Alazun is tired. Against all that, Azozon walks.
- `uar` (16-hooks-in-clause-1.md): It rains. The family cooks. Leaving all that aside, Azozon is tired.
- `ul zalazun` (17-hooks-in-clause-2.md): The family walks, except Alazun.
- `aer` (18-hooks-in-clause-3.md): Azozon sits on a chair. Alazun sits on it too.
- `zwuzel` (26-role-pointers-1.md): People make mistakes. One of them makes a correction.
- `xrodol` (36-sentence-linkers.md): Point one. Azozon walks. Alazun runs. Point two. Ahelan sits.
- `yul` (37-turn-words-1.md): I'm leaving. Don't.
- `yol` (37-turn-words-1.md): Should I leave, I wonder? Do.
- `yul yul` (37-turn-words-1.md): I'm punching the box. Don't. I mean it.
- `yal yal` (37-turn-words-1.md): Alazun is asleep. What?! I'm telling you!
- `yol yel` (37-turn-words-1.md): Maybe I'll write to Azozon. Would you?
- `yel yaol` (38-turn-words-2.md): Ahelan is asleep, right?
- `yel yael` (38-turn-words-2.md): Okay if I look at you?
- `bladozal` (42-role-letter-structure-1.md): How does Azozon walk? Like a duck.
- `hewum` (untaught-04-plurality.md): We hear each other.
- `yaol` (untaught-05-questions.md): Alazun! Yes?
- `thahum blar` (untaught-08-dependents.md): Ahelan is crying for some reason.
- `xan zalazun` (untaught-09-linkers-sequence.md): Azozon sings, then Alazun, then Ahelan.
- `gewem` (untaught-10-relations.md): The dogs are alike.
- `ur` (untaught-13-hook-compounds.md): Azozon is sleeping. Never mind. Alazun is walking.
- `ul zalazun` (untaught-13-hook-compounds.md): The family walks. Except Alazun.
- `her` (untaught-14-restrictors.md): Please rest, any time you like.
- `ven` (untaught-16-verb-stance-joins.md): Please make your choice.
- `thohem blar` (untaught-19-causation.md): Will you walk? It depends.
- `hwuzam` (untaught-21-feelings.md): Please let yourself rest.
- `hwuzam` (untaught-21-feelings.md): I let myself be sad.
- `theguyom` (untaught-21-feelings.md): Is Azozon walking? I hope so.
- `howam` (untaught-22-intention.md): Azozon walks. Alazun tries to.
- `howam vowurol` (untaught-22-intention.md): Try to walk; failing that, sit.
- `havem` (untaught-24-residue.md): Please rest. I already have.
- `hwozeduyol` (untaught-25-roles.md): As a teacher, Azozon is kind.
- `alazuxen` (untaught-26-compounds.md): Alazun here, just one question: when does Azozon leave?

### Rated possible, not asked

- `zol wrodol gelazem` (05-numbers-free-forms-5.md): Ahelan is the biggest. Azozon and Alazun come second and third.
- `wrodol gelazem` (05-numbers-free-forms-5.md): Ahelan is the biggest. Azozon is second.
- `xar` (12-joins-1.md): Either Azozon or Alazun opened the window. I'm not saying which.
- `xur` (12-joins-1.md): It wasn't that Alazun cooked or that Ahelan danced. It was something else.
- `xual` (12-joins-1.md): Everything went ahead except Alazun's cooking and Ahelan's dancing.
- `xuan` (12-joins-1.md): Azozon leaves without paying.
- `xon` (12-joins-1.md): First wash the plate, then eat the bread.
- `thuar` (13-joins-2.md): Azozon walks. I have an overall view, which I'm not giving.
- `uom` (16-hooks-in-clause-1.md): It rains. Despite that, Azozon walks.
- `uol` (16-hooks-in-clause-1.md): Azozon is tired. Against that, Azozon cooks.
- `ual` (16-hooks-in-clause-1.md): Alazun doesn't walk. Apart from that, the family walks.
- `aer` (16-hooks-in-clause-1.md): The family sings. It rains. An example of what I said earlier: Alazun sings.
- `aor` (16-hooks-in-clause-1.md): Azozon is tired. It rains. In fact, on that earlier point, Azozon is sick.
- `oer` (16-hooks-in-clause-1.md): Alazun wishes for recovery. It rains. To that end, Alazun rests.
- `uer` (16-hooks-in-clause-1.md): It rains. It storms. Through all that, Alazun sleeps.
- `en` (16-hooks-in-clause-1.md): Please write. Failing that, talk.
- `on` (16-hooks-in-clause-1.md): Alazun wishes for home. As the saying goes, home is kinship.
- `ael` (17-hooks-in-clause-2.md): Animals, for example dogs, sleep.
- `zwuzel` (26-role-pointers-1.md): I make mistakes. Someone else does too.
- `xaler` (31-pronouns-and-plurality.md): Azozon sees a star. A dog runs. Back to the star: it's big.
- `xalen` (31-pronouns-and-plurality.md): Now, about Azozon: Azozon walks. Alazun runs. Staying with Azozon: Azozon sits.
- `varm` (34-stand-ins-and-dependents-1.md): Azozon states, more or less, that Alazun sits.
- `xugohul` (36-sentence-linkers.md): Alazun is asleep. On the contrary.
- `xezel` (36-sentence-linkers.md): Azozon will walk. Azozon is tired. Even so.
- `xezem` (36-sentence-linkers.md): Azozon will walk. However…
- `xahom` (36-sentence-linkers.md): Azozon is tired. So…
- `yal` (37-turn-words-1.md): Is Alazun sleeping? She is.
- `yal yel` (37-turn-words-1.md): Azozon sings beautifully. Doesn't he just!
- `yal yol` (37-turn-words-1.md): Alazun is asleep. Take note.
- `yul yal` (37-turn-words-1.md): I'm punching the box. We don't do that.
- `yul yol` (37-turn-words-1.md): I'm punching the box. Go ahead, try it.
- `yel yuol` (38-turn-words-2.md): Alazun is asleep. Or am I wrong, and Alazun is sitting?
- `yal yaol` (38-turn-words-2.md): Surely Ahelan is asleep.
- `zol wrodol` (43-role-letter-structure-2.md): Azozon comes second.
- `wewom` (43-role-letter-structure-2.md): Something is making Alazun cry.
- `glonumul` (43-role-letter-structure-2.md): Who's walking? An angry one.
- `hogugem dodozel }` (44-role-letter-structure-3.md): Azozon sees what is possibly a dog.
- `bar` (45-role-letter-structure-4.md): For someone.
- `hewum` (untaught-04-plurality.md): Azozon helps Alazun. Alazun helps Azozon back.
- `yaol` (untaught-05-questions.md): Don't walk. All right, I won't.
- `&dogozel` (untaught-07-tone-thanks.md): The cat, Ahelan doesn't see.
- `halam` (untaught-08-dependents.md): Alazun spoke. Azozon left afterwards.
- `xen` (untaught-09-linkers-sequence.md): Don't drink beer. And if you do, don't drive.
- `xan` (untaught-09-linkers-sequence.md): Don't pay and then look.
- `hegalom` (untaught-10-relations.md): Azozon sits. Alazun walks past.
- `thar` (untaught-16-verb-stance-joins.md): Please write. I have reasons I'm not giving.
- `thual` (untaught-16-verb-stance-joins.md): All things considered, does Ahelan walk?
- `thudatham zol gral` (untaught-17-comparatives.md): Too much!
- `hwudar` (untaught-21-feelings.md): Don't hug Alazun on a yes you only assume.
- `thogem vowurol` (untaught-22-intention.md): Please make up your mind to walk.

## Taught forms that were not guessed

These are for the user's pass over all forms; nothing here was changed. Each had fewer than two of three readers right, so a form with one right reading is here too.

### Forms their readers could have worked out

The second judge counted `dan` as guessed.

- `blal` (joins.md#standalone-phrase, beginner): Azozon walks like nobody. Readers: another meaning: *an and-join closing the list of the like-partner: the 'and' that ends the items, closed so only these*, *closed and-join (bl- role, -l = only these items) ending a list of the like-partner*
- `xel` (joins.md#clause-joins, beginner): Azozon walks, or Alazun runs, or Ahelan sleeps: exactly one of the three. Readers: another meaning: *clause join 'and' (closed, these are the only clauses), linking sentences*, *clause-joining 'and' (closed): links the clauses*
- `zol` (joins.md#rank-o, beginner): tea before coffee Readers: split: *open choice join: pick one, optional (may pick none)*, *closed join with vowel o: inclusive or, one or more of the listed items*, *open and-join in the subject role: 'and possibly more'*
- `dan` (proper-names.md#titled-phrases, intermediate): Alazun sees Coffee-and-Tea. Readers: another meaning: *an 'and' join closing the list with -n: the listed items as one fixed unit*, *and-join closing the object list, with -n making the list one fixed unit*, *the and-join ending -n: the listed items taken as one fixed unit*
- `alazuxen` (conversation-length.md#conversation-length, intermediate): Alazun here. I only have time for one thing. Readers: another meaning: *root + x + e (can't yet) + -n (name): a name meaning roughly "one who can't yet (lion/courage)"*, *root alazu + x + vowel e + -n: the 'can't yet' ability form, taken as a name ending in -n*, *Greeting by a name. The name has an ability seam `xe` ("can't yet") inside it, so it reads roughly as "the one who can't yet be brave/lion-like". The `-n` makes it a name.*
- `thawethol` (for-a-sake.md#motive-tho-time-horizon, intermediate): I talk to feel connected in the long term. Readers: mistaken for `thawethal`
- `thawethor` (for-a-sake.md#motive-tho-time-horizon, intermediate): I talk to feel connected right now. Readers: mistaken for `thawethar`
- `gohem` (causation.md#if, beginner): There is rain if there are clouds. Readers: another meaning: *a relation word meaning roughly 'caused by' or 'resulting from'. Its partner is the cause.*, *caused by / resulting from (a cause relation word)*, *a relation word meaning caused by / because of, linking the rain to the cloud*
- `venumuthul` (label-seams.md#reach-vowels, beginner): Azozon said something untrue this once. Readers: another meaning: *a verb built on 'untruth' with a mid-word th + u + l seam. It marks the act as my unfavorable view of it, a lasting or irreversible harm.*, *mid-word th + u + -l: the speaker's view that the act detracts from something, with the lasting/irreversible ending.*, *a mid-word th + u + -l seam: the untruth is viewed as harmful and irreversible*
- `wuwatham` (sakes.md#personal-possession, beginner): The book serves competence. Readers: another meaning: *a /w/ detail word on the next adjective: the quality serves the speaker's competence sake, for a while (middle time horizon)*, *a detail word on the next adjective: that quality serves the competence sake, payoff lasting for a while*, *A `/w/` detail word on the next adjective: the competence sake, met (serves), with a for-a-while horizon. It says the quality serves my competence for a while.*
- `zarx` (joins.md#unspecified-member-r-phrase, beginner): Some of them walk. Readers: another meaning: *a plural pronoun-like subject: the previously known one and associates, a group (they)*, *a resumed, already-known one plus associates, as a group (they)*, *a resumed, already-known subject with -x: an earlier one plus associates, as a group*
- `dodozerm` (resume-sense.md#resume-sense, intermediate): Azozon walks. Azozon sees the loyalty. Readers: another meaning: *a loose, open resume of 'dog': roughly the same one, not exactly pinned down*, *a resumed 'the dog' with a looser, open ending: the known dog, or one like it*, *loose, open version of 'the same dog': a resume that doesn't claim exact identity*
- `garolemx` (collectives.md#adjectives-g, intermediate): The file-boxes are heavy as a pile. (but not individually) Readers: another meaning: *-x after the ending on an adjective: a group/some, applied to the adjective's quality*, *-x on the adjective: a group of heavy things; some of the kind, here on both noun and adjective, so several (not one) are heavy.*
- `vradol` (number-roles.md#number-as-verb-by-marker, intermediate): Alazun adds two to the score. Readers: another meaning: *a number word (the count two, exact) used as the verb: to amount to / make two*, *a number word used as the verb: 'amounts to two' (the count 2 as the action)*, *a number word (two) used as the verb: 'amounts to two / is two'*
- `blwozeluyolx` (stance-bars.md#who-sets-the-bar, advanced): Azozon sings well for a sleepy learner. Readers: mistaken for `bwozeluyolx`
- `gruwuxahuyayel` (numeric-derivation.md#quasi-the-shape-of-a-kind, advanced): Ahelan is a quasi-friend. Readers: another meaning: *quasi- / almost-a-kind: a hair short of the root's kind, used as an adjective*, *quasi- / almost-X: the kind named by the root, at its near-limit (just short of the real thing)*, *quasi- / almost-but-not-quite: the number body `ruwu` (negative, near end) plus `x` before the root `ahuyaye`*

### Forms with a part their readers had not met

These are from the first run. That they weren't guessed says only that they must be taught.

- `derl` (dependents.md#dependent-clauses, beginner): Azozon sees whether Alazun walks. Readers: mistaken for `darl`
- `gebem` (causation.md#only-if, beginner): There is rain only if there are clouds. Readers: another meaning: *a relation word like 'from' or 'out of' (source), linking the rain to the cloud*, *from / coming out of (a relation word linking the noun to its source)*
- `gwoezeduyol` (label-seams.md#reach-stacks, beginner): Alazun is becoming a teacher. Readers: another meaning: *a practiced role (teacher) held within one particular pair or relationship, with the other party left unstated*, *reach slot with two vowels (o + e): a practiced role narrowed to one pair*, *the double reach vowel 'oe' combines practiced role (o) with this one pair or relationship (e), so a teacher in one specific relationship*
- `vezuyothuol` (label-seams.md#reach-stacks, beginner): I'm telling you this as myself, not in my role. Readers: mistaken for `vezuyothul`
- `zwuazeduyol` (label-seams.md#reach-stacks, beginner): A teacher type, except this time, runs. Readers: another meaning: *the reach vowel pair `ua` makes it a universal: every one who teaches, all teachers*, *a role compound with a two-vowel reach 'ua', read as 'every' or 'all': every one who does the teaching*, *the reach vowel pair ua makes the role compound mean every one who teaches (all such doers)*
- `haver` (already-still-yet.md#stage-of-change, beginner): Alazun has already left, for now. Readers: another meaning: *an adverb with root ave and -r, a resumed or known way or time*, *an adverb resuming an earlier word with the stem `ave`, meaning the same one mentioned before*
- `azozom` (word-endings.md#word-endings, beginner): grace Readers: mistaken for `azozol`
- `thagor` (intention.md#plan, beginner): I intend to walk; the details are open. Readers: another meaning: *a stance word with root ago and the passing -r ending, a tentative, for-now attitude toward the claim*, *a stance word on the whole claim, root ago with the passing ending -r: held only for now*
- `dwuxer` (role-parts.md#content-of-the-event, intermediate): Azozon punches. Therefore Alazun screams. Ahelan sees what came of it. Readers: another meaning: *a role pointer whose part is the event itself: the latest sentence's whole event, as an object*, *a role pointer to the whole latest event, the thing that happened, used as the object*, *a role pointer with part x, picking out the latest sentence's event itself, so 'that / that event'*
- `helam` (residue-and-former.md#former-climate, intermediate): Azozon always used to sing. (no claim about now) Readers: another meaning: *an /h/ adverb built on an unmet root 'ela' with abstract -m, saying how the singing is done*, *an ordinary adverb on /h/ (abstract sense of a root 'ela'), a manner or quality of the singing*
- `wewom` (cause.md#mechanism, intermediate): Azozon walks, straining. (something is causing the strain) Readers: split: *a cause word on /w/ tying the next adjective (strenuous) to the event as a result or cause*, *a /w/ word that adds detail to the next adjective, probably a degree word like 'quite' or 'really' on 'effortful'.*, *a /w/ word meaning 'because of / caused by', applied to the next adjective*
- `guoxuvuvul` (hook-compounds.md#hook-prefixes, advanced): Azozon is anti-fighting. Readers: another meaning: *a prefix 'uo' (like the hook 'against') before x on the root, meaning 'against / in opposition' to the fight*, *a prefix 'uo' before x on the root 'fight', probably meaning against or contrary*
