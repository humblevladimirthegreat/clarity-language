---
band: intermediate
checkpoint:
  path: 94
  status: exists
  setting: a zoo
  introduces: >-
    **`uom`** + the stance the event goes against: a plan; a say word (a ban, a requirement, a refusal; never a yes or
    *their call*); a channel; a holder for whose plan or view
  notes: >-
    New sitting: *Contrary to a stance* from `for-a-sake.md`, say words after **`uom`** from `permission-consent.md`,
    the holder's plan from `holder.md`, and *Channels after `uom`* from `residue-and-former.md`. Their items were
    dropped (no setting yet): pick a new setting. A noun after **`uom`** (*despite the rain*) is Beginner on
    `extra-noun-hooks.md`. WANT and DECISION after **`uom`** are Intermediate on `want-and-decide.md`, after this
    sitting. Recycle = all Beginner + earlier Intermediate (PLAN, say words, channels, holder)
movedFrom:
  - from: /for-a-sake.html#contrary-to-stance
    to: contrary-to-stance
  - from: /residue-and-former.html#channel-zone
    to: channel-zone
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #contrary-to-stance: 1 construction home, 1 rejection, 1 interpreter class, 1 frame key, 9 pair-table rules, 21 grammar row cites (src/grammar/)
- #contrary-to-say: 9 grammar row cites (src/grammar/)
- #channel-zone: 12 grammar row cites (src/grammar/)
- #contrary-to-holder: 1 construction home, 15 grammar row cites (src/grammar/)
- #intermediate-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- contrary-to.md
-->

# Contrary to {#contrary-to}

English *contrary to the plan*, *against the rules*, and *contrary to what I was told* each name what an event goes against. Ageben puts the hook `uom` right before the word that says it: a plan, a say word, or a channel. A holder word after `uom` makes that plan or view someone else's.

### Contrary to a stance (`uom`) {#contrary-to-stance}
<!-- Agent summary: hook `uom` *contrary to* right before a `/th/` stance word or an intention adverb → `uom` + that word = one unit, about just that word: it says what the event goes against and no longer applies to the claim: `zazozon vowurol thagom.` = I plan for Azozon to walk (no claim that the walk happens); `zazozon vowurol uom thagom.` = Azozon walks, contrary to my plan. The stance keeps its endings (`thagor` / `thagom` / `thagol`); a plan after `uom` is your own. On a command, request or prohibition = a reluctant or defiant order: `yol vowurol uom thagom.` In a question, `uom` + its stance stay yours and outside what is asked: `yel zazozon vowurol uom thagom.` Only the stance right after `uom` is what the event goes against; a stance or plan anywhere else in the clause still applies to the claim on its own, and neither it nor the `uom` pair covers the other: `zazozon vowurol uom thagom thomam.` = may be walking, contrary to my plan. Before a fence (`uom thagom zual godozel vowurol.`) the pair still goes with each member. The word after `uom` must say something the event can go against: a plan, a say word, a channel, or hope, the one speaker attitude there: `zazozon vowurol uom theguyom.` = Azozon walks, against my hopes (the outcome was still open); no other attitude (`tholezem`) follows `uom`. Not a sake word → an unmet sake word on the clause: `zazozon vowurol thudathum blalazun.` ≠ *despite the rain* = `uom` or `thezem` + a noun in `/b/` (`zazozon vowurol uom blerulal.`); ≠ *although* + sentence = `thezem blarl` + that sentence (goes against an event; a stance word alone cannot fill the sentence after `blarl`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #contrary-to-stance | rows a59960317582 | prose 3a3026484d41 | confirmed by agent 2026-12-23, prose unchanged
rows: 3 (src/grammar/residue/contrary.ts)
family contrary | seat body | order text | forms hookJob:zone/clause
  composes with: stance.may, force, stance.channel, intention, attitude, sake, mirative
  in a short reply: carried
  boundary: outerFrames
row sentence.hookUnit.zone | placement | allowed
  slot: hook vowels closeBack -m job zone
  template: [clause] hook:(hook vowels closeBack -m job zone) stance:th|h
  reads: frame:contrary | family contrary | reach clause | key hookJob:zone
  prefer: slot zones | realizer zoneGloss
  predicate: isZoneStance (kept as code)
  solve: fn zoneOf
  also cites: contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#contrary-to-say, contrary-to.md#contrary-to-say, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-stance, contrary-to.md#contrary-to-say, contrary-to.md#contrary-to-say, contrary-to.md#contrary-to-say, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, contrary-to.md#channel-zone, dated-channel.md#counting-from-now, dated-channel.md#counting-from-now
  accept: zazozon vowurol uom thagom.
  teach: zazozon vowurol uom thagom. ; yol vowurol uom thagom. ; yel zazozon vowurol uom thagom. ; zazozon vowurol uom thagom thomam. ; zazozon theguyom vowurol uom thagom. ; uom thagom zual godozel vowurol. ; zazozon vowurol uom thebam. ; zazozon vowurol uom thabem. ; zazozon vowurol uom thubom. ; zazozon vowurol uom hwuvul. ; zazozon vowurol uom theguyom. ; zazozon vowurol uom theyom blarl zalazun vezuvel. ; zazozon vezuyol balazun uom hwubum. ; zazozon vowurol uom thebam blalazun. ; zazozon vowurol uom thevum blazurom grubal.
  reject: zazozon vowurol uom thomam. (zoneKind)
pair attitude over sake: data-driven
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the word it attaches to](/clause#which-covers-which) · Order: [takes no part](/clause#which-covers-which) · [Your own comment, outside what a question asks](/clause#which-covers-which)*
<!-- /trait-badge -->

English *contrary to the plan* says that the event happens even though a plan says otherwise. Put the hook **`uom`** *contrary to* right before a `/th/` stance word or an [intention adverb](/can-and-cant#intention-adverbs), an `/h/` word about the whole claim. `uom` and that word are one unit, about just that word: it says what the event goes against, and it no longer applies to the claim. (cue: `uo`{data-form=form.vowelSeries.closeBack} is contrary, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the side the event goes against, which the stance word names)

Watch what the plan word is about in these two sentences. Without `uom`, it's your stance on the claim:

> `zazozon vowurol thagom.`
>
> z-Azozon | v-walk | th-plan-itinerary
>
> "I plan for Azozon to walk."

With `uom`, the plan is what the walk goes against:

> `zazozon vowurol uom thagom.`
>
> z-Azozon | v-walk | [contrary-to | th-plan-itinerary]
>
> "Azozon walks, contrary to my plan."

The first sentence states a plan and doesn't claim that the walk happens. The second claims the walk: Azozon walks anyway.

The stance keeps its endings, so after `uom`, `thagor` is still a sketch of a plan, `thagom` an itinerary and `thagol` an atlas. A [plan](/intention#plan) after `uom` is your own, like any stance.

On a command, request, or prohibition, `uom` and its stance make a reluctant or defiant order: the event you ask for goes against the stance, and you are still asking for it.

> `yol vowurol uom thagom.`
>
> y-command | v-walk | [contrary-to | th-plan-itinerary]
>
> "Walk, even though it's not what I planned."

In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does. The question asks only whether the event happens, not anything about your plan.

> `yel zazozon vowurol uom thagom.`
>
> y-question | z-Azozon | v-walk | [contrary-to | th-plan-itinerary]
>
> "Is Azozon walking, against my plan?"

Only the stance right after `uom` is what the event goes against. A stance anywhere else in the clause, MAY or a plan alike, still applies to the claim on its own, so neither it nor the `uom` pair covers the other, whichever comes first, as with `thomam` here:

> `zazozon vowurol uom thagom thomam.`
>
> z-Azozon | v-walk | [contrary-to | th-plan-itinerary] | th-MAY
>
> "Azozon may be walking, contrary to my plan."

Any other comment of yours on the whole claim works the same way beside the pair, such as a channel, a [speaker attitude](/feelings#speaker-attitude), or a sake word on the clause: it still says what it says about the claim, and the event still goes against the stance after `uom`. So `zazozon theguyom vowurol uom thagom.` is *hopefully Azozon is walking, contrary to my plan*.

`uom` and its stance may also come before a fence, as in `uom thagom zual godozel vowurol.`, and they still go with each member, just as they do after the fence.

The word after `uom` has to say something the event can go against, such as a plan. Say words and channels do too, as the next sections show, and so does hope, the [speaker attitude](/feelings#speaker-attitude) `theguyom`:

> `zazozon vowurol uom theguyom.`
>
> z-Azozon | v-walk | [contrary-to | th-hope]
>
> "Azozon walks, against my hopes."

Hope says the outcome was still open when you hoped, so the walk is the outcome you hoped would not happen. Hope is the one attitude that follows `uom`: *luckily* (`tholezem`) can't follow it.

| After `uom` | English |
|-----------------|---------|
| plan `thagor` / `thagom` / `thagol` | *contrary to my plan* |
| hope `theguyom` | *against my hopes* |

Sake words cannot follow `uom`: to say an act goes against someone's interest, put an [unmet](/sakes#sake-changeability) sake word on the clause (`zazozon vowurol thudathum blalazun.` *Azozon's walking harms Alazun's interests*).

**Compare with:** *despite the rain* is `uom` or `thezem` with a [noun](/extra-noun-hooks#extra-noun-intermediate) in `/b/` (`zazozon vowurol uom blerulal.`). *Although Alazun said no* goes against an event, so it is `thezem blarl` plus that sentence. `uom` goes against a stance, and the hinge `thezem` goes against an event: the sentence after `blarl` needs an event or a thing, so a stance word alone cannot fill it.

### Say words after `uom` {#contrary-to-say}
<!-- Agent summary: `uom` right before a say word for a rule or a refusal → that word names what the event goes against and no longer applies to the claim: `zazozon vowurol hwuvul.` = the rules forbid Azozon to walk; `zazozon vowurol uom hwuvul.` = Azozon walks against the rules; `zazozon vezuyol balazun uom hwubum.` = Azozon tells Alazun, against Alazun's will (Alazun said no). No say word with answer `a`{data-form=form.letter.openVowel} after `uom`, since a yes only lifts a restriction: not permission `hwuvam`, not consent `hwudam`, `hwuzal`. Answer `e`{data-form=form.letter.frontVowel} (their call) sets nothing to go against either. A yes taken back = a no → the refusal: `zazozon vezuyol bahelan uom hwubum.` A broken promise → the promise in its own sentence after `thezem blarl` *although*: `zuwen vezuvel thezem blarl zuwen vowurol hwuzal.` = I sleep, although I promised to walk. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #contrary-to-say | rows b333338dba87 | prose b81da00994ec | first stamp by agent 2026-12-12
rows: 1 (src/grammar/knowing/say.ts)
pair say over contrary: data-driven
-->

English *against the rules* and *against their will* say the event breaks a rule or someone's refusal. A [say word](/permission-consent#say-words) is a single `/h/` word that says who has a say over an act and what they say. Put `uom` right before the say word for that rule or refusal.

On its own, a say word states the say and not the act. After `uom`, the sentence claims the act, and the say is what the act goes against:

> `zazozon vowurol hwuvul.`
>
> z-Azozon | v-walk | h-episode-event-FORBID-rule
>
> "The rules forbid Azozon to walk."

> `zazozon vowurol uom hwuvul.`
>
> z-Azozon | v-walk | [contrary-to | h-episode-event-FORBID-rule]
>
> "Azozon walks against the rules."

The say can be a person's refusal too. Here `hwubum` is the recipient's no:

> `zazozon vezuyol balazun uom hwubum.`
>
> z-Azozon | v-tell | b-Alazun | [contrary-to | h-episode-recipient-FORBID-said]
>
> "Azozon tells Alazun, against Alazun's will." (Alazun said no)

A yes only lifts a restriction, so no say word with answer `a`{data-form=form.letter.openVowel} follows `uom`: not permission (`hwuvam`), and not consent (`hwudam`, `hwuzal`). *Their call* (`e`{data-form=form.letter.frontVowel}) sets nothing to go against either.

Two cases look as if they need a yes after `uom`, and neither does. A yes that was taken back is a no, so use the refusal: `zazozon vezuyol bahelan uom hwubum.` To say you broke a promise, give the promise its own sentence after `thezem blarl` *although*:

> `zuwen vezuvel thezem blarl zuwen vowurol hwuzal.`
>
> z-speaker | v-sleep | [th-although | bl-that-clause] | z-speaker | v-walk | h-episode-agent-ALLOW-rule
>
> "I sleep, although I promised to walk."

### Channels after `uom` {#channel-zone}
<!-- Agent summary: a channel after `uom` → the pair names what the event goes against (what that source led you to expect), and the channel then says nothing about how you know the claim: `zazozon vowurol thebam.` = Azozon walks, so they say; `zazozon vowurol uom thebam.` = Azozon walks, contrary to what I was told; `zazozon vowurol uom thabem.` = against my gut. After `uom`: LIVE `thugem` = contrary to appearances; MEMORY `thevum` = contrary to what I remember; PATTERN `thubom` = contrary to habit, unusually (`zazozon vowurol uom thubom.`); CLUES `theyom` = contrary to my calculations; DEDUCED `thanam` = contrary to what follows, against what I deduced; REPORTED `thebam` = contrary to what I was told, contrary to legend; INTUITION `thabem` = against my gut. A channel that takes grounds keeps them after `uom`: `blarl` right after CLUES `theyom`, PATTERN `thubom` or DEDUCED `thanam` + the next sentence = the fact the expectation rested on (`zazozon vowurol uom theyom blarl zalazun vezuvel.` = Azozon walks, contrary to what I worked out from the fact that Alazun sleeps); no other stance after `uom` takes `blarl`. A channel after `uom` keeps its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} source as it does without `uom`: `zazozon vowurol uom thebam blalazun.` = Azozon walks, contrary to what Alazun told me. *Off schedule* goes against a plan: `uom thagom`. MAY does not follow `uom`: not something the event could go against. -->

English *contrary to what I was told* and *against my gut* say the event went against what a source led you to expect. Put the channel after the hook `uom` (*contrary to*), the same way as a plan ([contrary to a stance](#contrary-to-stance)) or a ban ([say words after `uom`](#contrary-to-say)). The pair names what the event goes against, and the channel then says nothing about how you know the claim.

Compare REPORTED on the claim with REPORTED after `uom`:

> `zazozon vowurol thebam.`
>
> z-Azozon | v-walk | th-REPORTED
>
> "Azozon walks, so they say."

> `zazozon vowurol uom thebam.`
>
> z-Azozon | v-walk | [contrary-to | th-REPORTED]
>
> "Azozon walks, contrary to what I was told."

With INTUITION `thabem` after `uom`, the walk goes against your gut expectation:

> `zazozon vowurol uom thabem.`
>
> z-Azozon | v-walk | [contrary-to | th-INTUITION]
>
> "Azozon walks, against my gut."

The table gives the channels with what the event goes against after `uom`. You already know each channel as a way of knowing, and that's the pattern to learn the rows by: what the channel led you to expect is what the event goes against.

<!-- table-source: overlay@evidentiality.md#evidentiality+overlay@knowing.md#live-vs-memory complete -->
| After `uom` | Goes against | English |
|-----------------|--------------|---------|
| LIVE `thugem` | how it looks | *contrary to appearances* |
| MEMORY `thevum` | how you remember it | *contrary to what I remember* |
| PATTERN `thubom` | the trail of cases | *contrary to habit* / *unusually* |
| CLUES `theyom` | what was worked out | *contrary to my calculations* |
| DEDUCED `thanam` | what must follow from the premises | *contrary to what follows* / *against what I deduced* |
| REPORTED `thebam` | what was said or written | *contrary to what I was told* / *contrary to legend* |
| INTUITION `thabem` | your gut expectation | *against my gut* |

The PATTERN row is how you say *unusually*: `zazozon vowurol uom thubom.` is *Azozon walks, contrary to habit*.

The three channels that take grounds, CLUES `theyom`, PATTERN `thubom` and DEDUCED `thanam`, keep them after `uom`. Put `blarl` right after the channel, and the next sentence is the fact your expectation rested on, as in an [evidence clause](/evidentiality#evidence-clause):

> `zazozon vowurol uom theyom blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [contrary-to | [th-CLUES | bl-that-clause]] | z-Alazun | v-sleep
>
> "Azozon walks, contrary to what I worked out from the fact that Alazun sleeps."

No other stance after `uom` takes `blarl`.

A channel after `uom` keeps its [source](/evidentiality#source) too, as it does without `uom`: a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun right after the channel says who or what led you to expect otherwise.

> `zazozon vowurol uom thebam blalazun.`
>
> z-Azozon | v-walk | [contrary-to | [th-REPORTED | bl-Alazun]]
>
> "Azozon walks, contrary to what Alazun told me."

*Off schedule* goes against a plan: `uom thagom` ([contrary to a stance](#contrary-to-stance)). MAY does not follow `uom`: it is not something the event could go against.

### Whose plan or view (`uom` + holder) {#contrary-to-holder}
<!-- Agent summary: a plan or a channel after `uom` is yours unless a holder word names someone else's. Someone else's plan = `uom` + holder word + plan: `zazozon vowurol uom theyomalazun thagom.` = Azozon walks, against Alazun's plan, as far as I can tell (vs `zazozon vowurol uom thagom.`, my plan). A holder on a channel after `uom` = whose view the event goes against: `zazozon vowurol uom thebamalazun.` = contrary to what I hear Alazun thinks. The holder owns only that expectation and the event is still your claim. *Despite* the rain, against someone else's expectation → the rain as its own sentence, then `uom` + holder: `verulal. zazozon vowurol uom theyomalazun.` ≠ a holder right before `thezem`, which covers the whole clause as anywhere (holder.md#what-the-holder-covers): `zazozon vowurol theyomalazun thezem blerulal.` = I gather Alazun thinks Azozon walks despite the rain. MAY right before `thezem` hedges only the expectation: `zazozon vowurol thomam thezem blerulal.` MAY earlier hedges the event, the obstacle and the expectation together: `thomam zazozon vowurol thezem blerulal.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #contrary-to-holder | rows 91c2d1ae9310 | prose 12fa0f6a7178 | confirmed by agent 2026-12-23, prose unchanged
rows: 2 (src/grammar/knowing/may.ts)
pair stance.may right before hinge.although: holds(Out) :- on(Id). holds(Cond) :- on(Id). { maybe(Id) } :- on(Id). holds(although(Cond, Out)) :- maybe(Id), on(Id). holds(may(although(Cond, Out))) :- on(Id).
pair stance.may over hinge.although: holds(may(Out)) :- on(Id). holds(may(Cond)) :- on(Id). holds(may(although(Cond, Out))) :- on(Id). { maybe(Id) } :- on(Id). holds(Out) :- maybe(Id), on(Id). holds(Cond) :- maybe(Id), on(Id). holds(although(Cond, Out)) :- maybe(Id), on(Id).
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #contrary-to-holder | rows 4c81e4928792 | prose 12fa0f6a7178 | confirmed by agent 2026-12-23, prose unchanged
rows: 1 (src/grammar/residue/contrary.ts)
row sentence.hUnitRule.Held | placement | allowed
  slot: th
  template: [clause] hook:(hook vowels closeBack -m job zone) holder:(th {parser.HOLDER_HOST_KINDS} +x) intention:th
  also cites: contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder, contrary-to.md#contrary-to-holder
  accept: zazozon vowurol uom theyomalazun thagom.
  teach: zazozon vowurol uom theyomalazun thagom. ; zazozon vowurol uom thebamalazun. ; verulal. zazozon vowurol uom theyomalazun.
-->

English *against their plan* names whose plan the event goes against. A plan or a channel after `uom` is yours, unless a [holder](holder.md#naming-a-holder) word names someone else's. A holder word is a channel or MAY with the person's name joined onto its end, such as `theyomalazun`. For someone else's plan, after `uom`, write the holder word, then the plan:

> `zazozon vowurol uom theyomalazun thagom.`
>
> z-Azozon | v-walk | [contrary-to | th-CLUES-Alazun | th-plan-itinerary]
>
> "Azozon walks, against Alazun's plan, as far as I can tell."

Without the holder word, `zazozon vowurol uom thagom.` is *contrary to my plan*. The channel in the holder word says how you know Alazun's plan, and here CLUES gives *as far as I can tell*.

A holder on a channel after `uom` names whose view the event goes against. Either way, `uom` and the words after it are one unit about what the event goes against, so a holder there owns only that expectation: the event is still your claim.

> `zazozon vowurol uom thebamalazun.`
>
> z-Azozon | v-walk | [contrary-to | th-REPORTED-Alazun]
>
> "Azozon walks, contrary to what I hear Alazun thinks."

The hinge `thezem` *although* / *despite* goes against an expectation too, and that expectation is yours. A holder word right before `thezem` [covers the whole sentence](holder.md#what-the-holder-covers), so `zazozon vowurol theyomalazun thezem blerulal.` is *I gather Alazun thinks Azozon walks despite the rain*. To claim the walk and the rain yourself and name whose expectation the walk goes against, give the rain its own sentence and use `uom`:

> `verulal. zazozon vowurol uom theyomalazun.`
>
> v-rain . z-Azozon | v-walk | [contrary-to | th-CLUES-Alazun]
>
> "It's raining. Azozon walks, contrary to what I gather Alazun thinks."

Place matters for [MAY](/knowing#may): right before `thezem` it hedges only the expectation. Azozon still walks and the rain is still a fact; only *the rain would stop them* is a guess.

> `zazozon vowurol thomam thezem blerulal.`
>
> z-Azozon | v-walk | th-MAY | [th-although | bl-rain]
>
> "Azozon walks despite the rain, which might have stopped them."

Earlier in the sentence, MAY hedges everything together: the walk, the rain, and the expectation. You claim none of them as fact:

> `thomam zazozon vowurol thezem blerulal.`
>
> th-MAY | z-Azozon | v-walk | [th-although | bl-rain]
>
> "It may be that it's raining and Azozon is walking despite it."

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a zoo

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *monkey* | `amozal` | 🐒 |
| *penguin* | `obozal` | 🐧 |
| *giraffe* | `ehazol` | 🦒 |
| *banana* | `obedol` | 🍌 |

**Review:**

| English | Ageben |
|---------|--------|
| *CLUES* | `theyom` |
| *REPORTED* | `thebam` |
| *eat* | `vozedal` |
| *sleep* | `vezuvel` |
| *walk* | `vowurol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *The monkey eats a banana against the rules.*

::: details Show answer
`zamozal dobedol vozedal uom hwuvul.`

z-monkey | d-banana | v-eat | [contrary-to | h-episode-event-FORBID-rule]
:::

**2.** *The penguin sleeps, contrary to my plan.*

::: details Show answer
`zobozal vezuvel uom thagom.`

z-penguin | v-sleep | [contrary-to | th-plan-itinerary]
:::

**3.** *The giraffe walks, contrary to what I was told.*

::: details Show answer
`zehazol vowurol uom thebam.`

z-giraffe | v-walk | [contrary-to | th-REPORTED]
:::

**4.** *The monkey eats, against Ahelan's plan, as far as I can tell.*

::: details Show answer
`zamozal vozedal uom theyomahelan thagom.`

z-monkey | v-eat | [contrary-to | th-CLUES-Ahelan | th-plan-itinerary]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zobozal vowurol uom thubom.`

::: details Show answer
z-penguin | v-walk | [contrary-to | th-PATTERN]

*The penguin walks, contrary to habit.*
:::

**2.** `zamozal dobedol vozedal uom thebamahelan.`

::: details Show answer
z-monkey | d-banana | v-eat | [contrary-to | th-REPORTED-Ahelan]

*The monkey eats a banana, contrary to what I hear Ahelan thinks.*
:::

**3.** `zobozal dobedol vozedal uom thabem.`

::: details Show answer
z-penguin | d-banana | v-eat | [contrary-to | th-INTUITION]

*The penguin eats a banana, against my gut.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *The penguin sleeps, contrary to my plan.* `zobozal vezuvel uom thagom.` or `zobozal vezuvel thagom.`

::: details Show answer
`zobozal vezuvel uom thagom.`

z-penguin | v-sleep | [contrary-to | th-plan-itinerary]

Without **`uom`**, `thagom` is your stance on the claim: *I plan for the penguin to sleep*.
:::

#### Fix it {#intermediate-fix-it}

**1.** *The monkey eats a banana against the rules.* <!-- lint: error -->`zamozal dobedol vozedal uom hwuvam.`

::: details Show answer
`zamozal dobedol vozedal uom hwuvul.`

z-monkey | d-banana | v-eat | [contrary-to | h-episode-event-FORBID-rule]

A yes only lifts a restriction, so permission (`hwuvam`) sets nothing to go against. Put the ban **`hwuvul`** after **`uom`**.
:::
