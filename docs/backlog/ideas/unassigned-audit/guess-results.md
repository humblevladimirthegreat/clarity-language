# Guess test: results on the suggested forms

**Status:** ideas only. Nothing here is assigned, and no page, row or engine changed. Written 2026-12-24.

The guess test asks readers who were never told what a form means what they take it to mean ([the guess test](../../../meta/procedures/fresh-reader.md#guess-test)). It was to run on three sets of the audit's ideas: the shortlist first, to see whether the test can tell good forms from bad ones, and then the ideas rated strong and possible. Only the shortlist has run. It failed the check set for it, so the other two wait for the user.

## The runs

| Set | Forms asked | Estimate | Cost |
|---|---|---|---|
| `shortlist` | 26 ideas and 26 taught forms | $83.13 | $58.72 |
| `strong` | not run (322) | $146.96 | none |
| `possible` | not run (383) | $164.71 | none |

The readers were `claude-sonnet-5-5`, three for reading a form and three others for saying it. The judge was `claude-opus-5-5`. It got none of its 24 known pairs wrong.

## The bar

The rule was written before the run: the shortlist fails when the weak ideas are guessed at least as often as the taught forms. They were guessed more often.

| Forms | Guessed | Readings right | Words right |
|---|---|---|---|
| taught | 5 of 25 (20%) | 16 of 75 (21%) | 13 of 75 (17%) |
| taught, beginner | 1 of 13 (8%) | 3 of 39 (8%) | 4 of 39 (10%) |
| taught, intermediate | 3 of 8 (38%) | 9 of 24 (38%) | 6 of 24 (25%) |
| taught, advanced | 1 of 4 (25%) | 4 of 12 (33%) | 3 of 12 (25%) |
| ideas | 16 of 26 (62%) | 45 of 78 (58%) | 13 of 78 (17%) |
| ideas, strong | 13 of 17 (76%) | 37 of 51 (73%) | 7 of 51 (14%) |
| ideas, weak | 3 of 9 (33%) | 8 of 27 (30%) | 6 of 27 (22%) |

One more taught form, `d=_7`, is left out, since a reader gave its meaning with no summaries at all.

**Why the taught forms did badly.** The two groups were not asked the same question. A taught form is asked just before the section that introduces it, and it is picked because it shows something new. So part of it is often a stem or a rule that its readers had no way to know. The stems of `gebem`, `haver`, `thagor`, `helam` and `wewom` appear nowhere in what their readers were given, and none of the five was guessed. An idea is asked at the end of the path, and is made only of parts that the pages teach. So the bar mostly measures how much of the language must be taught, not how well its forms can be guessed. Other wording in the prompts would not change that, so the one rerun the story allows was not used.

**What the run does show.** Strong ideas were guessed more than twice as often as weak ones, so the readers and the audit's own ratings mostly agree. That is a comparison of 17 forms with 9, and the readers are models, as the raters were. It was not the check set for the run.

## The ideas

*Reading* counts the readers who gave the idea's meaning, and *saying* those who gave the form for a gap. The judge compares whole sentences, so a reader can take the form as meant and still be marked wrong for another word. That happened with `zalen zwal`: all three read it as the topic tagged A, and all three got the next sentence the wrong way round.

| Form | Suggested meaning | Audit | Reading | Saying | What readers took it for |
|---|---|---|---|---|---|
| `throbawal` | umpteenth-hand | strong | 3 of 3 | 3 of 3 | guessed |
| `yel xan` | And then? | strong | 3 of 3 | 2 of 3 | guessed |
| `uom helam` | unlike before | strong | 3 of 3 | 0 of 3 | guessed |
| `godaxal` | is able | strong | 3 of 3 | 0 of 3 | guessed |
| `gazozoln` | who is named Azozon | strong | 3 of 3 | 0 of 3 | guessed |
| `wrual grazal` | five, give or take | strong | 3 of 3 | 0 of 3 | guessed |
| `hwohowurol` | the way one usually walks, as usual | strong | 3 of 3 | 0 of 3 | guessed |
| `vwuver` | does so too | strong | 3 of 3 | 0 of 3 | guessed |
| `yowethar` | Aha! | strong | 3 of 3 | 0 of 3 | guessed |
| `bual` | For everyone. | strong | 3 of 3 | 0 of 3 | guessed |
| `gwudel` | is one too | strong | 3 of 3 | 0 of 3 | guessed |
| `gwuzur` | is the one who did it | strong | 2 of 3 | 0 of 3 | guessed |
| `yodaxal` | Can do! | strong | 2 of 3 | 0 of 3 | guessed |
| `voern` | won't say whether … | strong | 0 of 3 | 2 of 3 | mistaken for `vaern` |
| `thogem dol` | more than I decided | strong | 0 of 3 | 0 of 3 | mistaken for `thogem doel` |
| `thwozebebul` | speaking as a doctor | strong | 0 of 3 | 0 of 3 | another meaning: *stance on th with role compound: acting-as/role word on /th/ marking a patient's view*, *role compound under `/th/`: a stance word of the 'one who takes pills' kind*, *stance with a role compound: a patient's view, th + w role word* |
| `zalen zwal` | the topic, call it A | strong | 0 of 3 | 0 of 3 | another meaning: *topic pronoun with a tag: the topic assigned tag A*, *topic pronoun zalen assigned a tag A* |
| `thun` | no comment, as a set phrase | weak | 3 of 3 | 0 of 3 | guessed |
| `wwuwer` | … to that extent | weak | 3 of 3 | 0 of 3 | guessed |
| `zwaolx` | two new groups, A and O | weak | 2 of 3 | 0 of 3 | guessed |
| `gobol` | part of B and of nothing else | weak | 0 of 3 | 3 of 3 | another meaning: *gobol: part-of relation `gobom` with -l closed: part of only B*, *`gobol`: `/ɡ/` bone-root meaning part-of, here 'structure' attached to the noun* |
| `wrewar` | the same letter grade as before | weak | 0 of 3 | 3 of 3 | another meaning: *wrewal is a degree word (a number-type word on /w/) giving some extreme or unspecified degree; wrewar resumes it, meaning 'the same degree again'*, *wrewal is a degree word before 'big', and wrewar is its resume, 'to that same degree'.*, *wrewal is a degree word before the adjective (an extreme or special degree); wrewar resumes that same degree, 'to that same degree'* |
| `uom tholezem` | unluckily | weak | 0 of 3 | 0 of 3 | another meaning: *`uom` + attitude word tholezem 'luckily': goes against luck*, *uom + luckily attitude: contrary to the speaker's luck* |
| `xahothum` | so, this time, … | weak | 0 of 3 | 0 of 3 | another meaning: *a sentence linker xahom 'therefore' joined with thum; probably a linker plus a stance join, 'therefore, no judgment' or an opened join*, *linker xahom 'therefore' with a feeling/stance ending: therefore, in a way that is a letdown* |
| `hwuthowurol` | for a reason to walk | weak | 0 of 3 | 0 of 3 | another meaning: *an /h/ role-style word whose part is 'th': the reason or thought behind the act, built on the walk stem*, *An /h/ role word with part th, 'for a reason or thought about walking'.* |
| `thern` | I question whether | weak | 0 of 3 | 0 of 3 | split: *th + er + n: a stance word with e... perhaps named speech-manner stance*, *`thern`: a `/th/` stance word with `-n`, a named stance*, *th + er + n: stance with front vowel e and -n* |

Few readers could say an idea first. For many of the guessed ones they gave a word the language already has: `valamar` for `vwuver`, `gebayor` for `gwudel`, `hodaxal` for `godaxal`, `gazozon` for `gazozoln`, and `wruabal grazal` for `wrual grazal`, each from all three readers.

## Ideas not asked

The readers' summaries already hold each of these words, so asking would have given it away. They are untested, and have not failed.

- `groewal` (04-numbers-free-forms-4.md): There is a party on the last day.
- `won` (11-restrictors.md): Azozon is calm, above all with Ahelan.
- `xer` (12-joins-1.md): Wash the plates or sweep the doorway, whichever you like.
- `uor` (16-hooks-in-clause-1.md): It rains. Alazun is tired. Against all that, Azozon walks.
- `uar` (16-hooks-in-clause-1.md): It rains. The family cooks. Leaving all that aside, Azozon is tired.
- `oel` (16-hooks-in-clause-1.md): Azozon cooks. Equally, Alazun writes.
- `yul` (37-turn-words-1.md): I'm leaving. Don't.
- `yol` (37-turn-words-1.md): Should I leave, I wonder? Do.
- `yal yal` (37-turn-words-1.md): Alazun is asleep. What?! I'm telling you!
- `yel yoem` (38-turn-words-2.md): Would you rather not say whether Alazun is asleep?

## Taught forms that were not guessed

These are for the user's pass over all forms. Each had fewer than two of three readers right, so a form with one right reading is here too. Read them with the bar's fault in mind: many could not have been guessed.

- `blal` (joins.md#standalone-phrase, beginner): Azozon walks like nobody. Readers: another meaning: *an and-join closing the list of the like-partner: the 'and' that ends the items, closed so only these*, *closed and-join (bl- role, -l = only these items) ending a list of the like-partner*
- `derl` (dependents.md#dependent-clauses, beginner): Azozon sees whether Alazun walks. Readers: mistaken for `darl`
- `gebem` (causation.md#only-if, beginner): There is rain only if there are clouds. Readers: another meaning: *a relation word like 'from' or 'out of' (source), linking the rain to the cloud*, *from / coming out of (a relation word linking the noun to its source)*
- `gwoezeduyol` (label-seams.md#reach-stacks, beginner): Alazun is becoming a teacher. Readers: another meaning: *a practiced role (teacher) held within one particular pair or relationship, with the other party left unstated*, *reach slot with two vowels (o + e): a practiced role narrowed to one pair*, *the double reach vowel 'oe' combines practiced role (o) with this one pair or relationship (e), so a teacher in one specific relationship*
- `vezuyothuol` (label-seams.md#reach-stacks, beginner): I'm telling you this as myself, not in my role. Readers: mistaken for `vezuyothul`
- `zwuazeduyol` (label-seams.md#reach-stacks, beginner): A teacher type, except this time, runs. Readers: another meaning: *the reach vowel pair `ua` makes it a universal: every one who teaches, all teachers*, *a role compound with a two-vowel reach 'ua', read as 'every' or 'all': every one who does the teaching*, *the reach vowel pair ua makes the role compound mean every one who teaches (all such doers)*
- `haver` (already-still-yet.md#stage-of-change, beginner): Alazun has already left, for now. Readers: another meaning: *an adverb with root ave and -r, a resumed or known way or time*, *an adverb resuming an earlier word with the stem `ave`, meaning the same one mentioned before*
- `azozom` (word-endings.md#word-endings, beginner): grace Readers: mistaken for `azozol`
- `thagor` (intention.md#plan, beginner): I intend to walk; the details are open. Readers: another meaning: *a stance word with root ago and the passing -r ending, a tentative, for-now attitude toward the claim*, *a stance word on the whole claim, root ago with the passing ending -r: held only for now*
- `vam` (joins.md#and-lists-a, beginner): walks and runs. (and possibly more) Readers: mistaken for `val`
- `xel` (joins.md#clause-joins, beginner): Azozon walks, or Alazun runs, or Ahelan sleeps: exactly one of the three. Readers: another meaning: *clause join 'and' (closed, these are the only clauses), linking sentences*, *clause-joining 'and' (closed): links the clauses*
- `zol` (joins.md#rank-o, beginner): tea before coffee Readers: split: *open choice join: pick one, optional (may pick none)*, *closed join with vowel o: inclusive or, one or more of the listed items*, *open and-join in the subject role: 'and possibly more'*
- `dwuxer` (role-parts.md#content-of-the-event, intermediate): Azozon punches. Therefore Alazun screams. Ahelan sees what came of it. Readers: another meaning: *a role pointer whose part is the event itself: the latest sentence's whole event, as an object*, *a role pointer to the whole latest event, the thing that happened, used as the object*, *a role pointer with part x, picking out the latest sentence's event itself, so 'that / that event'*
- `helam` (residue-and-former.md#former-climate, intermediate): Azozon always used to sing. (no claim about now) Readers: another meaning: *an /h/ adverb built on an unmet root 'ela' with abstract -m, saying how the singing is done*, *an ordinary adverb on /h/ (abstract sense of a root 'ela'), a manner or quality of the singing*
- `alazuxen` (conversation-length.md#conversation-length, intermediate): Alazun here. I only have time for one thing. Readers: another meaning: *root + x + e (can't yet) + -n (name): a name meaning roughly "one who can't yet (lion/courage)"*, *root alazu + x + vowel e + -n: the 'can't yet' ability form, taken as a name ending in -n*, *Greeting by a name. The name has an ability seam `xe` ("can't yet") inside it, so it reads roughly as "the one who can't yet be brave/lion-like". The `-n` makes it a name.*
- `thawethol` (for-a-sake.md#motive-tho-time-horizon, intermediate): I talk to feel connected in the long term. Readers: mistaken for `thawethal`
- `wewom` (cause.md#mechanism, intermediate): Azozon walks, straining. (something is causing the strain) Readers: split: *a cause word on /w/ tying the next adjective (strenuous) to the event as a result or cause*, *a /w/ word that adds detail to the next adjective, probably a degree word like 'quite' or 'really' on 'effortful'.*, *a /w/ word meaning 'because of / caused by', applied to the next adjective*
- `dramoxaram` (numeric-derivation.md#scalar-digit-morphs-n-n, advanced): Azozon sees a wiped debt. Readers: another meaning: *a numeric prefix: zero + the kind of the root `ara` (debt), abstract sense, meaning a debt-free or zero-obligation kind*, *a numeric prefix 'zero' on a root, a kind at the value zero, here a zero-debt or debt-free thing*
- `guoxuvuvul` (hook-compounds.md#hook-prefixes, advanced): Azozon is anti-fighting. Readers: another meaning: *a prefix 'uo' (like the hook 'against') before x on the root, meaning 'against / in opposition' to the fight*, *a prefix 'uo' before x on the root 'fight', probably meaning against or contrary*
- `womam` (mood-on-one-adjective.md#mood-on-one-adjective, advanced): Azozon sees a hat that may be red; I'm not saying what I'll do about it. Readers: another meaning: *MAY ("could be so") on /w/, applying only to the next adjective, "red"; the follow-up ending is left unpicked.*, *MAY (could be so) on the adjective only, "possibly", with the follow-up ending left unpicked*
