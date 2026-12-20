---
band: intermediate
checkpoint:
  path: 79
  status: exists
  setting: a witness stand
  introduces: "**Holder** seam (someone else's view)"
  notes: Channels are Intermediate on `evidentiality.md`
movedFrom:
  - from: /evidentiality.html#holder
    to: naming-a-holder
  - from: /evidentiality.html#holder-seam
  - from: /holder.html#holder
    to: naming-a-holder
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #whose-view: 1 grammar row cite (src/grammar/)
- #naming-a-holder: 3 construction homes, 2 rejections, 2 interpreter classes, 1 frame key, 1 discourse slot cell, 27 grammar row cites (src/grammar/)
- #holder-plans-and-motives: 4 grammar row cites (src/grammar/)
- #what-the-holder-covers: 2 rejections, 27 pair-table rules, 4 boundary cells, 52 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- holder.md
-->

# Whose view {#whose-view}

To report what someone else thinks or feels, you join their name onto the word that says how you know their view, so you never report someone's mind without saying how you know it. Someone else's plan, aim, or motive takes their name the same way. Once the name is on, the rest of the clause gives their view, not yours. The word that carries the name is still your own claim, and a few other things stay yours, such as the pronouns.

### Naming whose view a sentence gives {#naming-a-holder}
<!-- Agent summary: holder = whose view the sentence gives: their name joined onto a channel or MAY after that word's own last letter (the seam: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}): `theyom` + `azozon` → `theyomazozon`. `zalazun theyomazozon vudurul.` = I gather Azozon thinks Alazun left, vs no holder `zalazun theyom vudurul.` (your own claim). The only way to name a holder, so a report of someone's view always says how you know it. Other hosts: `zalazun thebamazozon vudurul.` (I hear), `zalazun thomamazozon vudurul.` (maybe). Holder ≠ source: `zalazun thebam blazozon vudurul.` = according to Azozon, the claim stays yours. The seam letter keeps its meaning: evidence strength on a channel (`theyolazozon` strong clues, `thebarazozon` rumor; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when unsure of the strength), follow-up ending on MAY (`thomarazozon`); the name keeps its `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, never a seam. A holder's seam word is a ground frame, as a channel is (evidentiality#carry-forward): your later statements keep it until a new frame, a question skips it; on MAY the holder carries, the MAY (part of the claim) covers only its own sentence. Holder word ending: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} someone already named (`zazozon vowurol. zalazun theyomazozor vudurul.`); `-x`{data-form=form.roleLetter.joiner} after the ending = the person and their associates (`theyomazozonx`); `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} on a kind of person = some people of that kind (`theyomeyelx`); unnamed holder = the kind of person (`theyomeyel` someone). No tag in the seam. The topic pronoun (`theyomalen`) and the generic pronoun (`theyomeyen`, no `-x`{data-form=form.roleLetter.joiner}) can be the holder. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #naming-a-holder | rows 1b2d5fc0de7b | prose a369ab8dac97 | confirmed by agent 2026-12-19, prose unchanged
rows: 6 (src/grammar/knowing/holder.ts)
form evidential / may | set parser.HOLDER_HOST_KINDS
family holder | seat body | order covers | forms xFamily:holder/clause
  covers: view (premises wrapped)
  composes with: force, polarity, hinge, binder, occasion, say, stance.channel, attitude
  carries: carriedFrame
  in a short reply: dropped
  asks: changes what a question asks
  boundary: holder | member blocks, standInDependent passes (nesting), slotDependent passes (nesting), grounds passes (link), island passes (nesting), quote blocks, aside blocks
row word.xFamily.holder | word | allowed
  slot: th {parser.HOLDER_HOST_KINDS} +x
  reads: frame:holder | family holder | reach clause | key xFamily:holder
  compare: byReferent then byRoot
  prefer: slot late | implied when absent: carried | realizer placeStanceWords
  predicate: orderPair (kept as code)
  solve: takes xFamily:holder, carry:holder | holds(view(H, T)) :- on(Id). % trace Id
  solve: fn wrapOf | via(Id, Channel) :- on(Id).
  solve: fn wrapOf
  also cites: holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#what-the-holder-covers, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#naming-a-holder, holder.md#holder-plans-and-motives, holder.md#holder-plans-and-motives, holder.md#holder-plans-and-motives, holder.md#what-the-holder-covers, holder.md#what-the-holder-covers, holder.md#what-the-holder-covers, holder.md#what-the-holder-covers, holder.md#what-the-holder-covers
  accept: zalazun theyomazozon vudurul.
  teach: zalazun theyomazozon vudurul. ; zalazun thebamazozon vudurul. ; zalazun thomamazozon vudurul. ; zalazun theyolazozon vudurul. ; zalazun thebarazozon vudurul. ; zalazun thomarazozon vudurul. ; zazozon vowurol. zalazun theyomazozor vudurul. ; zalazun theyomazozonx vudurul. ; zalazun theyomeyelx vudurul. ; zalazun theyomeyel vudurul. ; xazozon theyomalen zalazun vudurul. ; theyomeyen zalazun vudurul. ; zalazun theyomazozon vudurul. zalazun vezuvel. ; zazozon vowurol theyomalazun thezem blerulal. ; zazozon thebamazozon thagom vowurol. ; zalazun thebamazozon blral vudurul.
  reject: theyomeyenx zalazun vudurul.
row resolve.carry.holder | binding | allowed
  slot: th {parser.HOLDER_HOST_KINDS} +x
  depends on: priorSentence
  reads: link | key carry:holder
  also cites: holder.md#naming-a-holder
  accept: zalazun theyomazozon vudurul. zalazun vehohel.
  teach: zalazun theyomazozon vudurul. zalazun vezuvel.
row holderSeamW | word | allowed | rejects holderSeamW
  slot: th {parser.HOLDER_HOST_KINDS} -l|m|r
  predicate: isHolderSeamW (kept as code)
  also cites: holder.md#naming-a-holder
  accept: zalazun theyomeyel vudurul.
  teach: zalazun theyomeyel vudurul.
  reject: zalazun theyomwar vudurul.
pair holder over stance.channel (seam): data-driven
pair stance.channel (seam) over polarity|occasion|binder|stance.channel|intention|sake|notional: data-driven
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [covers its whole clause, wherever it sits](/clause#which-covers-which) · [Backs or frames the claim](/clause#which-covers-which) · Carry: [your later statements, until you write out the statement word](evidentiality.md#carry-forward)*
<!-- /trait-badge -->

English *Azozon thinks…*, *she's upset*, and *he doubts it* report what is in someone else's mind as if you could see it. In Ageben you say how you know their view, and you name them on that same word. The person whose view a sentence gives is its **holder**. Start with a claim of your own, one that rests on clues:

> `zalazun theyom vudurul.`
>
> z-Alazun | th-CLUES | v-departure
>
> "I gather Alazun left."

To give Azozon's view instead, join the name onto the channel. Keep the channel's own last letter (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) and write the name straight after it: `theyom` plus `azozon` is `theyomazozon`.

> `zalazun theyomazozon vudurul.`
>
> z-Alazun | th-CLUES-Azozon | v-departure
>
> "I gather Azozon thinks Alazun left."

The letter the name is joined after is the **seam**, and the joined word is the seam word. Now the leaving is what Azozon thinks, and CLUES says how you know that Azozon thinks so. A holder has no root of its own to remember: the name is attached to the word that says how you know. This is the only way to name a holder, so you can never report someone's view without saying how you know it.

The name can go on any channel, the `/th/` words that say how you know, or on [MAY](/knowing#may), the word for a guess. With REPORTED you heard about their view, and with MAY you're guessing at it:

> `zalazun thebamazozon vudurul.`
>
> z-Alazun | th-REPORTED-Azozon | v-departure
>
> "I hear Azozon thinks Alazun left."

> `zalazun thomamazozon vudurul.`
>
> z-Alazun | th-MAY-Azozon | v-departure
>
> "Maybe Azozon thinks Alazun left."

**Compare with:** a name in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the channel is the [source](evidentiality.md#source), who or what you got the claim from. Watch whether the name is a separate `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word or is joined on:

> `zalazun thebam blazozon vudurul.`
>
> z-Alazun | [th-REPORTED | bl-Azozon] | v-departure
>
> "Alazun left, according to Azozon."

With the source, the claim stays yours to pass on. `zalazun thebamazozon vudurul.` gives Azozon's view instead, and you do not claim it yourself. English *Azozon says Alazun left* can mean either.

The seam letter keeps its meaning. On a channel it is the [evidence strength](evidentiality.md#evidence-strength): `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} when you could show your evidence, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when you could describe it, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} when you could only gesture at it. As on a plain channel, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the one to use when you're unsure how strong your evidence is.

> `zalazun theyolazozon vudurul.`
>
> z-Alazun | th-CLUES.strong-Azozon | v-departure
>
> "I have strong clues that Azozon thinks Alazun left."

> `zalazun thebarazozon vudurul.`
>
> z-Alazun | th-REPORTED.weak-Azozon | v-departure
>
> "Rumor has it Azozon thinks Alazun left."

On MAY the seam letter is the [follow-up ending](/knowing#follow-up-endings-may), which says what you mean to do about the guess, so `zalazun thomarazozon vudurul.` is *maybe Azozon thinks Alazun left, who knows*. The name keeps its own `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is never a seam.

A holder's seam word is a [ground frame](evidentiality.md#carry-forward), as a channel is: your later statements with no channel of their own keep it, and a question skips it. After a holder, your bare claims go on giving that person's view, until a new frame, so you can tell a stretch of the story as they see it. A holder on MAY carries too, but MAY itself is part of the claim, so it covers only its own sentence.

> `zalazun theyomazozon vudurul. zalazun vezuvel.`
>
> z-Alazun | th-CLUES-Azozon | v-departure . z-Alazun | v-sleep
>
> "I gather Azozon thinks Alazun left. Alazun is asleep." (the sleeping is Azozon's view too)

The holder doesn't have to be a name. The holder word ends the way a noun for that person would:

| Ending | Holder |
|--------|--------|
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | a name |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | someone already named, English *he* / *she* / *they* (it [resumes](/pronouns#resume-r) them) |
| [associative `-x`{data-form=form.roleLetter.joiner}](/plurality#associative) after the ending | the person and their associates |
| `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} on a kind of person | some people of that kind |

Every holder so far was a name on `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Here are the other three rows in order, with Azozon named in the sentence before the first one:

> `zazozon vowurol. zalazun theyomazozor vudurul.`
>
> z-Azozon | v-walk . z-Alazun | th-CLUES-←Azozon | v-departure
>
> "Azozon walks. I gather they think Alazun left."

> `zalazun theyomazozonx vudurul.`
>
> z-Alazun | th-CLUES-Azozon-x | v-departure
>
> "I gather Azozon and co. think Alazun left."

> `zalazun theyomeyelx vudurul.`
>
> z-Alazun | th-CLUES-person-x | v-departure
>
> "I gather some people think Alazun left."

For a holder you don't name, name the kind of person: `zalazun theyomeyel vudurul.` is *I gather someone thinks Alazun left*. A [tag](tag-pronouns.md#naming-with-a-tag), a label word that stays on the same person or thing, never goes in the seam, since the seam letter before its `w`{data-form=form.roleLetter.nextDescriber} would end a syllable mid-word.

The holder may also be the [topic pronoun](topic.md#topic-pronoun), whoever the conversation is about now, or the [generic pronoun](/pronouns#generic-pronoun), which means any person, as a rule. The generic pronoun takes no `-x`{data-form=form.roleLetter.joiner}.

> `xazozon theyomalen zalazun vudurul.`
>
> x-Azozon | th-CLUES-TOPIC | z-Alazun | v-departure
>
> "Now, about Azozon: I gather Azozon thinks Alazun left."

> `theyomeyen zalazun vudurul.`
>
> th-CLUES-ONE | z-Alazun | v-departure
>
> "I gather one would think Alazun left."

### Someone else's plan, aim, or motive {#holder-plans-and-motives}
<!-- Agent summary: someone else's plan = a holder + PLAN: `zazozon thagom vowurol.` (I plan for Azozon to walk) vs `zazozon thebamazozon thagom vowurol.` (I hear Azozon plans to walk); the seam word says how you know what they plan; the holder and the one who acts can differ (`zazozon theyomalazun thagom vowurol.`). The seam word keeps its `/b/` source like any channel; a schedule = a plan known from a record, not a forecast, the record in `/b/`: `zazozon thebalazozon blogorol thagom vezuyol.` Aim: `thovam` alone = your aim (`zazozon vowurol thovam blarl zazozon vehohel.`); with a holder in the clause it is the holder's, wherever the hinge sits: `zazozon thebamazozon vowurol thovam blarl zazozon vehohel.` Motive word alone = what the act serves for you, not why the actor does it (`zazozon vezuyol thawethom.`); with a holder, the holder's motive, before or after the seam word: `zazozon vezuyol thawethom theyomazozon.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #holder-plans-and-motives | rows 125a815504bc | prose 00da85a1637c | first stamp by agent 2026-12-12
rows: 1 (src/grammar/knowing/holder.ts)
pair holder over intention: holds(W(H, T)) :- on(Id). % trace Id
-->

English *Azozon plans to walk* reports a plan that is in someone else's mind. [PLAN](/intention#plan-predict), the stance word for what you mean to do, doesn't say that alone. It is your plan even when someone else does the walking:

> `zazozon thagom vowurol.`
>
> z-Azozon | th-plan-itinerary | v-walk
>
> "I plan for Azozon to walk."

Someone else's plan is their view, so it takes a holder. With a seam word in the clause, the plan is the holder's, and the seam word says how you know what they plan.

> `zazozon thebamazozon thagom vowurol.`
>
> z-Azozon | th-REPORTED-Azozon | th-plan-itinerary | v-walk
>
> "I hear Azozon plans to walk."

The holder and the one who walks can be different people:

> `zazozon theyomalazun thagom vowurol.`
>
> z-Azozon | th-CLUES-Alazun | th-plan-itinerary | v-walk
>
> "I gather Alazun plans for Azozon to walk."

The seam word keeps its `/b/` source like any channel. A schedule is not a forecast: it is a plan you know from a record, so put the record in `/b/`:

> `zazozon thebalazozon blogorol thagom vezuyol.`
>
> z-Azozon | [th-REPORTED.strong-Azozon | bl-calendar] | th-plan-itinerary | v-tell
>
> "Going by the official calendar, Azozon plans to speak."

**Compare with:** someone else's aim takes a holder the same way. The [so that](/dependents#so-that) hinge `thovam` names the outcome an event aims at, and alone it is your aim: `zazozon vowurol thovam blarl zazozon vehohel.` is *Azozon walks, and my aim is for Azozon to sit*. With a holder in the clause the aim is the holder's, wherever the hinge sits, so `zazozon thebamazozon vowurol thovam blarl zazozon vehohel.` is *I hear Azozon walks in order to sit*.

Someone else's motive goes the same way. A [motive](for-a-sake.md#sake-preference) word says why an act is happening. Alone, it names what the act serves for you, even when someone else acts:

> `zazozon vezuyol thawethom.`
>
> z-Azozon | v-tell | th-relatedness-motive-for-a-while
>
> "Azozon talks, and to me it is about feeling connected."

That sentence does not say why Azozon talks. With a holder, the motive is the holder's, before or after the seam word, and the seam word says how you know their reason.

> `zazozon vezuyol thawethom theyomazozon.`
>
> z-Azozon | v-tell | th-relatedness-motive-for-a-while | th-CLUES-Azozon
>
> "I gather Azozon talks to feel connected."

### What belongs to the holder {#what-the-holder-covers}
<!-- Agent summary: the seam word is yours wherever it sits: it says how you know the holder's view (inferred, heard, guessed), with no claim that the holder is right and none about your own view. The rest of the clause, before or after the seam word, is the holder's: the event (you do not assert it); MAY, CAUSE hinges (`zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.`), *so that*, PLAN, prescription (`zahelan vozuyel thobathel blwuzor theyomazozon.`); sake and feeling words with their endings; a `/ɡ/` sake's *my* reading (`zanal guwatham theyomazozon.`); another channel = how the holder knows (`zalazun theyomazozon thugem vudurul.`); a standalone stance join such as `thul` (`zazozon vowurol thul thevumazozon.`; your own *no judgment* → a sentence of its own, no holder); the grounds after another channel's `blarl` (the holder's, not asserted by you: `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`). Grounds after `blarl` on the seam word itself = yours, and you assert them (`zalazun vabuvul theyomazozon blarl zahelan vozumul.`). MAY joined to the name = your guess (`zalazun thomamazozon vudurul.`) vs MAY as its own word under the holder = the holder's guess (`zalazun theyomazozon thomam vudurul.`). Exception, one rule for expectation words: a holder on a word that names an expectation the event goes against owns only that expectation, and the event stays your claim; here `thezem`: the holder gets only the hinge's expectation, the event and the obstacle stay yours (`zazozon vowurol theyomalazun thezem blerulal.`). Interlocutors as holder = a view you claim you both share, on any host (`zayan theyomayan thagom vowurol.`); on MEMORY, a sweeping *never* / *always* covers only the times you both remember (`zawan vebal hal thevumayan.`). Stay yours: pronouns (`uwen`), speech moves, speaker attitudes (`theguyom`). You are never the holder. The holder's view is their view now. A channel with a holder still takes its own `/b/`: with `blral` the event is later, the view is now (`zalazun thebamazozon blral vudurul.` = I hear Azozon expects Alazun to leave). One holder per clause: it covers the clause and any dependent sentence inside it, except grounds on the seam word (yours); a new `/x/` sentence is yours again unless it has its own seam word; a dependent with its own seam word switches holder for that sentence only. A short reply drops the seam word with the act word, as the speaker's own (`yel zahelan vudurul theyomazozon. zalazun.` = a plain claim); to keep the holder's view the reply says its own seam word (`yel zahelan vudurul theyomazozon. zalazun theyomazozon.`). Only the seven channels and MAY take a holder; their own words → a cite. Near misses: upset *for* someone = your feeling about their stake (`thunathulam blazozon.`); *on behalf of* = proxy `hanem`; a `/b/` on permission or consent = who granted or agreed openly; a dictionary compound = a listed word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #what-the-holder-covers | rows 0e5a04a7deb6 | prose 64840f926ed3 | confirmed by agent 2026-12-19, prose unchanged
rows: 16 (src/grammar/knowing/holder.ts)
form evidential / may | set parser.HOLDER_HOST_KINDS
row holderSeamSpeaker | word | allowed | rejects holderSeamSpeaker
  slot: th {parser.HOLDER_HOST_KINDS} -l|m|r +x
  also cites: holder.md#what-the-holder-covers, holder.md#what-the-holder-covers, want-and-decide.md#whose-intention
  accept: zalazun theyomazozonx vudurul.
  teach: zayan theyomayan thagom vowurol. ; zayan theyomayan thalom vowurol.
  reject: zalazun theyomuwen vudurul.
row holderHost | word | allowed | rejects holderHost
  slot: th -l|m|r
  predicate: isNonHostSeam (kept as code)
  also cites: holder.md#what-the-holder-covers
  accept: zalazun theyomazozon vudurul.
  teach: zalazun thomamazozon vudurul.
  reject: zalazun thagomazozon vudurul. (holderHost)
row holderTwice | partner | allowed | rejects holderTwice
  slot: th +x
  partner: both th +x [forbidden, not adjacent] in clause
  depends on: clause
  also cites: holder.md#what-the-holder-covers
  accept: zalazun theyomazozon vudurul.
  teach: wawethum goyom zarl zalazun wawethum goyom theyomazozon.
  reject: zalazun theyomazozon thebamalazun vudurul. (holderTwice)
pair holder over stance.may (seam): { holds(view(H, T)) } :- on(Id). holds(may(view(H, T))) :- on(Id). % trace Id
pair holder over stance.may: holds(view(H, may(T))) :- on(Id). % trace Id
pair holder over sake: holds(view(H, T)) :- on(Id). % trace Id holds(view(H, sake(T, Who, S, V, E))) :- on(Id). % trace Id
pair holder over hinge.although: holds(view(H, although(Cond, Out))) :- on(Id). % trace Id
pair holder over mirative: no solver row
pair holder over contrary: no solver row
pair holder over ability: no solver row
pair holder over phase: no solver row
pair holder over residue: no solver row
pair stance.channel|stance.may (seam) over mirative|ability|phase|residue: no solver row
pair stance.may (seam) over intention|sake|notional: no solver row
pair stance.may (seam) over stance.channel: no solver row
pair stance.may (seam) over hinge: no solver row
-->

In a clause with a holder, the seam word is your own claim, wherever it sits. It says how you know about the holder's view: you inferred it, heard it, or guess it. You claim nothing about whether the holder is right, and nothing about your own view. The rest of the clause gives the holder's view, whether a word comes before the seam word or after it.

The table says what that means for each kind of word. After it come one exception and the few things that stay yours.

| In the clause | With no holder | With a holder |
|---------------|----------------|---------------|
| The event | you assert it | what the holder takes to be so; you do not assert it |
| MAY, CAUSE hinges, *so that*, PLAN, prescription | yours | the holder's |
| [Sake](/sakes) words and [feeling words](how-you-feel.md#feeling-word), with their endings | your stake and feeling | the holder's stake and feeling |
| A `/ɡ/` sake's *my* reading ([personal possession](/sakes#personal-possession)) | your belonging | the holder's belonging |
| Another channel | how you know | how the holder knows |
| A [standalone stance join](/verb-and-stance-joins#standalone-stance-joins) such as `thul` *no judgment* | how you take the claim | how the holder takes it |
| The grounds after another channel's [`blarl`](evidentiality.md#evidence-clause) | grounds you assert | the holder's grounds; you do not assert them |

You've seen the event, PLAN, and *so that* under a holder already, and the other words in the second row go to the holder the same way. With a CAUSE hinge such as `thahum` *because*, the reason is the one the holder gives:

> `zahelan thebamazozon vozumul thahum blarl zalazun vabuvul.`
>
> z-Ahelan | th-REPORTED-Azozon | v-scream | [th-because | bl-that-clause] | z-Alazun | v-punch
>
> "I hear Azozon thinks Ahelan screams because Alazun punched."

A prescription is the holder's *ought*:

> `zahelan vozuyel thobathel blwuzor theyomazozon.`
>
> z-Ahelan | v-sing | [th-physical-ought-invited | bl-←episode-agent.self] | th-CLUES-Azozon
>
> "I gather Azozon thinks Ahelan ought to sing, for Ahelan's own health."

MAY needs care, because it can also carry the name. Joined to the name it is your guess about Azozon's view, as in `zalazun thomamazozon vudurul.`, *maybe Azozon thinks Alazun left*. As a word of its own under a holder, it is Azozon's guess:

> `zalazun theyomazozon thomam vudurul.`
>
> z-Alazun | th-CLUES-Azozon | th-MAY | v-departure
>
> "I gather Azozon thinks Alazun may have left."

A second channel works the same way. The seam word is how you know, and the other channel is how Azozon knows:

> `zalazun theyomazozon thugem vudurul.`
>
> z-Alazun | th-CLUES-Azozon | th-LIVE | v-departure
>
> "I gather Azozon is watching Alazun leave."

A sake word or a feeling word under a holder gives the holder's stake and the holder's feeling:

> `zonal wawethumel goyom blalazun theyomazozon.`
>
> z-memo | [[w-relatedness-unmet-modifiable-AIMED-SETTLED | g-stimulus] | bl-Alazun] | th-CLUES-Azozon
>
> "I gather Azozon resents Alazun over the memo, and it has settled in."

A sake word on `/ɡ/` also says the noun is yours, so `zanal guwatham.` is *my book serves competence*. Under a holder the book is the holder's: `zanal guwatham theyomazozon.` is *I gather Azozon's own book serves their competence*.

A [feeling with no object](how-you-feel.md#feeling-no-object) works the same way: the holder makes it someone else's feeling.

> `thomam thuwathumuem theyomalazun.`
>
> th-MAY | th-competence-unmet-modifiable-UNPLACED-LINGERING | th-CLUES-Alazun
>
> "I gather Alazun is anxious."

A standalone stance join such as `thul` *no judgment* goes to the holder too:

> `zazozon vowurol thul thevumazozon.`
>
> z-Azozon | v-walk | th-not | th-MEMORY-Azozon
>
> "As Azozon remembers it, Azozon walks, and Azozon takes no view on it."

Here *no judgment* is Azozon's, like any other stance word under the holder. To take no view yourself, say it in a sentence of its own, with no holder.

The last row is about grounds, the fact that tells you a claim holds, given in the sentence after `blarl` on CLUES, PATTERN, or DEDUCED. With no holder you assert that fact. Under a holder, the grounds on a second channel are what the holder goes by, and you do not assert them:

> `zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.`
>
> z-Alazun | v-punch | th-REPORTED-Azozon | [th-CLUES | bl-that-clause] | z-Ahelan | v-scream
>
> "I hear Azozon thinks Alazun punched, judging by Ahelan's screaming." (the screaming is what Azozon goes by)

Grounds on the seam word itself are yours. In `zalazun vabuvul theyomazozon blarl zahelan vozumul.`, Ahelan's screaming is what tells you that Azozon thinks so, and you assert it.

One kind of word is different: a word that names an expectation the event goes against. A holder on such a word owns only that expectation, and the event stays your claim. The [*although* hinge](/dependents#hinges) `thezem` is one: a holder right before it gives the holder only the hinge's expectation, that the obstacle would have stopped the event, and the obstacle is still your claim too. Here the obstacle is a noun, English *despite*:

> `zazozon vowurol theyomalazun thezem blerulal.`
>
> z-Azozon | v-walk | th-CLUES-Alazun | [th-although | bl-rain]
>
> "Azozon walks despite the rain, which as far as I can tell Alazun expected to stop them."

With the interlocutors (you and the listener together) as holder, the view is one you both share. On MEMORY this is the history you both know, so a sweeping *never* or *always* covers only the times you both remember:

> `zawan vebal hal thevumayan.`
>
> z-listener | v-hear | h-never | th-MEMORY-interlocutors
>
> "From what I remember of what we both saw, you've never listened."

MEMORY says the claim rests on your memory, and the holder says the view is one you both share. You can't know the listener's memory, only claim the view is shared, and the listener can answer with a memory of their own. `ham thevumayan` adds *as far as I know*.

The interlocutors can be the holder on any channel or on MAY. With PLAN, the plan is one you claim you both have, and the seam word still says how you know:

> `zayan theyomayan thagom vowurol.`
>
> z-interlocutors | th-CLUES-interlocutors | th-plan-itinerary | v-walk
>
> "I gather we both plan to walk."

Pronouns, speech moves, and [speaker attitudes](feelings.md#speaker-attitude) stay yours: `uwen` is still you, the sentence is still your turn, and `theguyom` *hopefully* is still your hope.

You are never the holder, because your own view needs no seam.

The holder's view is their view now. A channel with a holder still takes its own `/b/`, so `thebamazozon blral` is *I hear Azozon expects it*. In the next sentence `blral` *later* puts the leaving after now, and the expecting is what Azozon thinks now:

> `zalazun thebamazozon blral vudurul.`
>
> z-Alazun | [th-REPORTED-Azozon | bl-later] | v-departure
>
> "I hear Azozon expects Alazun to leave."

Each clause has one holder, which covers the clause and any dependent sentence inside it. The one dependent sentence it leaves out is the grounds on the seam word, which are yours. A new `/x/` sentence is yours again unless it has its own seam word, and a dependent with its own seam word switches holder for that sentence only. That is how you take a stance on someone else's stance: your stance in the main sentence, theirs in a dependent.

> `wawethum goyom zarl zalazun wawethum goyom theyomazozon.`
>
> [w-relatedness-unmet-modifiable | g-stimulus] | z-that-clause | z-Alazun | [w-relatedness-unmet-modifiable | g-stimulus] | th-CLUES-Azozon
>
> "It sits badly with me that, as I gather, Alazun sits badly with Azozon."

The first sake word has no holder, so it is yours. The second is Azozon's. A second seam word in the same clause is an error: for two people's views, use two clauses.

The seam word is yours in a [short reply](/fill-ask-jobs#short-replies) too. A short reply drops the words that were the earlier speaker's own, and the seam word is one of them, so it goes with the act word. In the first exchange below, the reply is a plain claim in the replier's own view. A reply that keeps the holder's view says a seam word of its own, as in the second:

> `yel zahelan vudurul theyomazozon. zalazun.`
>
> y-question | z-Ahelan | v-departure | th-CLUES-Azozon . z-Alazun
>
> "Can you tell whether Azozon thinks Ahelan left?" "Alazun left."

> `yel zahelan vudurul theyomazozon. zalazun theyomazozon.`
>
> y-question | z-Ahelan | v-departure | th-CLUES-Azozon . z-Alazun | th-CLUES-Azozon
>
> "Can you tell whether Azozon thinks Ahelan left?" "I gather Azozon thinks Alazun did."

Only the seven channels and MAY take a holder: they are the ways you can have access to someone else's view. Any other `/th/` stance, such as PLAN `thagom`, takes no name joined on, so someone else's plan goes through a channel's holder (`thebamazozon thagom`). When they told you in their own words, a [cite](/spans#writing) keeps their wording instead.

**Compare with:** four things that are not a holder, though each can look like one.

| What you have | What it is |
|---------------|------------|
| Being upset *for* Azozon | Your own feeling about Azozon's stake ([whose stake](feelings.md#feeling-whose-stake) after a feeling word), as in `thunathulam blazozon.`, *Azozon lost their say for good, and I'm sitting with that*. With a holder the feeling is Azozon's |
| *On behalf of* Azozon | [Proxy](/relations#proxy) (`hanem`) |
| A `/b/` on [permission](permission-consent.md#permission) or [consent](permission-consent.md#consent) | Someone who granted or agreed openly, not a holder whose mind you report |
| A [dictionary compound](/compounds#dictionary-compounds) | A listed word. It also joins with an ending letter, but the holder seam is built on the spot, and only after a channel or MAY |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a witness stand

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *CLUES* | `theyom` |
| *REPORTED* | `thebam` |
| *MAY* | `thomam` |
| *MEMORY* | `thevum` |
| *LIVE* | `thugem` |
| *PLAN* | `thagom` |
| *departure* | `vudurul` |
| *scream* | `vozumul` |
| *sleep* | `vezuvel` |
| *tell* | `vezuyol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *I gather Azozon thinks Alazun has left.*

::: details Show answer
`zalazun theyomazozon vudurul.`

z-Alazun | th-CLUES-Azozon | v-departure
:::

**2.** *I hear Ahelan thinks Alazun screams.*

::: details Show answer
`zalazun thebamahelan vozumul.`

z-Alazun | th-REPORTED-Ahelan | v-scream
:::

**3.** *Maybe Azozon thinks Alazun is asleep.*

::: details Show answer
`zalazun thomamazozon vezuvel.`

z-Alazun | th-MAY-Azozon | v-sleep
:::

**4.** *I hear Ahelan plans to tell.*

::: details Show answer
`zahelan thebamahelan thagom vezuyol.`

z-Ahelan | th-REPORTED-Ahelan | th-plan-itinerary | v-tell
:::

**5.** *I gather Alazun watched Azozon scream.*

::: details Show answer
`zazozon theyomalazun thugem vozumul.`

z-Azozon | th-CLUES-Alazun | th-LIVE | v-scream

LIVE is in the holder's clause, so the watching is Alazun's, not yours.
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan thebamazozon vezuyol.`

::: details Show answer
z-Ahelan | th-REPORTED-Azozon | v-tell

*I hear Azozon thinks Ahelan told.*
:::

**2.** `zalazun thomamahelan vudurul.`

::: details Show answer
z-Alazun | th-MAY-Ahelan | v-departure

*Maybe Ahelan thinks Alazun has left.*
:::

**3.** `zazozon theyomalazun vozumul.`

::: details Show answer
z-Azozon | th-CLUES-Alazun | v-scream

*I gather Alazun thinks Azozon screams.*
:::

**4.** `zalazun thebamazozon thagom vudurul.`

::: details Show answer
z-Alazun | th-REPORTED-Azozon | th-plan-itinerary | v-departure

*I hear Azozon plans for Alazun to leave.*
:::

**5.** `zahelan vezuyol thul thevumazozon.`

::: details Show answer
z-Ahelan | v-tell | th-not | th-MEMORY-Azozon

*As Azozon remembers it, Ahelan told, and Azozon takes no view on it.* (the *no view* is Azozon's, not yours)
:::

#### Pick one {#intermediate-pick-one}

**1.** *Maybe Alazun thinks Ahelan is asleep.* `zahelan thomamalazun vezuvel.` or `zahelan thomam blalazun vezuvel.`

::: details Show answer
`zahelan thomamalazun vezuvel.`

z-Ahelan | th-MAY-Alazun | v-sleep

The holder is the name joined onto the channel, not a `/b/` source.
:::

**2.** *I hear Azozon plans to tell.* `zazozon thebamazozon thagom vezuyol.` or `zazozon thebam blazozon thagom vezuyol.`

::: details Show answer
`zazozon thebamazozon thagom vezuyol.`

z-Azozon | th-REPORTED-Azozon | th-plan-itinerary | v-tell

After a holder, PLAN is Azozon's. With Azozon only as the `/b/` source, the plan stays yours: *according to Azozon, I plan for Azozon to tell*.
:::

#### Fix it {#intermediate-fix-it}

**1.** *I hear Azozon thinks Alazun screams.* <!-- lint: error -->`zalazun thebam blazozon vozumul.`

::: details Show answer
`zalazun thebamazozon vozumul.`

z-Alazun | th-REPORTED-Azozon | v-scream

A holder is the name after the channel's last letter, not a `/b/` word.
:::
