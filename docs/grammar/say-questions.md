<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: a recipe table has an Ageben column of code-span forms and an English or Reading column, italic English, for the design search's long recipes (scripts/lib/design-search/gaps.ts)
- tables: a recipe row has its English in italics and its Ageben in code spans, for the English helper's prompt (src/english-helper/load.ts)
Inbound links: npm run page-refs -- say-questions.md
-->

# Asking and answering

Recipes for English question shapes beyond plain *yes/no* and *who / what*, and for the small replies around them. The sections cover echo and reported questions, replies that keep a speaker going or soften an answer, exclamations and side remarks, offers and confirmations built on a list, and English verbs for speech acts such as *ask* and *offer*. Every form here is taught on a grammar page; each recipe links what it needs.

## Echo and reported questions {#echo-reported}

### Echo questions {#echo}
<!-- Agent summary: echo question = the sentence repeated under `yel`, with tone mark `?!` (surprised and doubtful) on the word you are checking, or on a blank in its place: `yel ?!dar zawan vayebel.` *You saw WHAT?*, `yel ?!zazozon vowurol.` *AZOZON walked?* No mark → the plain question `yel zazozon vowurol.` A tone mark is voice only: `?!` with no `yel` is still a statement (`?! zalazun dodozel vayebel.` *Alazun saw a dog?!*), so an echo question needs both. -->

**Needs:** [Ask](/questions#question) · [tone marks](/tone-marks#showing-your-tone)

An echo question repeats what someone just said, because you doubt it or didn't catch it (*You saw WHAT?*). Repeat the sentence under the question word **`yel`**, and put the [tone mark](/tone-marks#showing-your-tone) `?!` (surprised and doubtful) on the word you're checking, or on a blank in its place. The mark tells the speaker which word that is.

Here the mark is on the blank `dar` (*what*), which stands where the thing seen would be:

> `yel ?!dar zawan vayebel.`
>
> y-question | ?!d-wh | z-listener | v-see
>
> "You saw WHAT?"

And here it's on a name you heard and doubt:

> `yel ?!zazozon vowurol.`
>
> y-question | ?!z-Azozon | v-walk
>
> "AZOZON walked?"

Without the mark, that sentence is the plain question `yel zazozon vowurol.` (*Did Azozon walk?*).

A tone mark shows only your tone of voice, and it never changes what a sentence does. With `?!` and no `yel`, the sentence is still a statement, said in a surprised and doubtful voice, so an echo question needs both:

> `?! zalazun dodozel vayebel.`
>
> ?! | z-Alazun | d-dog | v-see
>
> "Alazun saw a dog?!"

### *Really?*, *Is that so?* {#really}
<!-- Agent summary: *Really?* as a reply = `yel yaol` (*Is that so?*), your own short question asking the speaker to confirm what they just said. Plain = only asks; `yel ?!yaol` = disbelief. The same words from the speaker after their own claim = a check-back (*…, right?*). Compare `yel.` *Huh?* (say it again), `yaor` *I see* (takes the news in for now, asks nothing). -->

**Needs:** [Polar particle](/questions#polar-particle) · [tone marks](/tone-marks#showing-your-tone) · [Check-backs](/polar-inventory#check-backs)

English *Really?* asks the speaker to confirm what they just said. Reply with a short question of your own, **`yel yaol`** (*Is that so?*): `yel` asks, and `yaol` (*yes*, *true*) is the answer you're asking them for. Plain, it only asks:

> `zazozon vowurol. yel yaol.`
>
> z-Azozon | v-walk . y-question | y-yes
>
> "Azozon walks." "Is that so?"

With the tone mark `?!` (surprised and doubtful) on `yaol`, it shows disbelief:

> `zazozon vowurol. yel ?!yaol.`
>
> z-Azozon | v-walk . y-question | ?!y-yes
>
> "Azozon walks." "Really?!"

Who says it matters. When the speaker adds `yel yaol` after their own claim, it's a [check-back](/polar-inventory#check-backs), *Azozon walks, right?*, and then you're the one being asked.

**Compare with:** `yel.` (*Huh?*) asks the speaker to say it again. With `yaor` (*I see*) you take the news in for now and ask nothing.

### Reported questions {#reported-questions}
<!-- Agent summary: report a *who* / *what* question inside a claim = the same blank as in the direct question, inside `derl` (*whether*), with no `yel`: direct `yel zar vowurol.` → `zazozon vezuyol derl zar vowurol.` *Azozon asks who walks.* Quote the question as wording = keep `yel` inside a cite: `zazozon d[yel zalazun vowurol] vezuyol.` Ask the listener whether they know such an answer = `yel` at the front, blank still inside `derl`; the blank belongs to `derl`, so the outer question is yes/no: `yel zawan vanam derl zar vowurol.` *Do you know who walks?* -->

**Needs:** [Fill-ask](/questions#fill-ask-r) · [whether](/questions#embedded-whether)

A direct question such as `yel zar vowurol.` (*Who walks?*) has a blank, `zar`, for the listener to fill. To report that question inside a claim (*Azozon asks who walks*), put the same blank inside [**`derl`**](/questions#embedded-whether) (*whether*). The report is a claim about Azozon, so it has no `yel`:

> `zazozon vezuyol derl zar vowurol.`
>
> z-Azozon | v-tell | d-whether-clause | z-wh | v-walk
>
> "Azozon asks who walks."

To quote the question as wording instead, keep `yel` inside a [cite](/quote-contents#quote-acts):

> `zazozon d[yel zalazun vowurol] vezuyol.`
>
> z-Azozon | d-CITE[y-question | z-Alazun | v-walk] | v-tell
>
> "Azozon said, “Does Alazun walk?”"

To ask someone else whether they know such an answer (*Do you know who walks?*), put `yel` at the front of the whole sentence and leave the blank inside `derl`. [A blank inside a dependent](/fill-ask-roles#blank-in-dependent) explains why this is a *yes/no* question: the blank belongs to `derl`, so the outer `yel` asks only whether they know.

> `yel zawan vanam derl zar vowurol.`
>
> y-question | z-listener | v-knowledge | d-whether-clause | z-wh | v-walk
>
> "Do you know who walks?"

## Listening and hedged replies {#listening}

### *Mm-hm* while someone talks {#continuer}
<!-- Agent summary: continuer *mm-hm* / *I see* = `yaor` after each point: `yaol` (*true*) with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (*for now*); takes the point on board for now, without committing to it. Contrast after `zazozon vowurol.`: `yaor` *Mm-hm* (neither agrees nor disagrees), `yaom` *Yeah* (agrees with the claim), `yem.` *Hm?* (asks about what was just said, so the speaker stops to explain). -->

**Needs:** [Three endings](/polar-inventory#polar-endings) · [Polar particle](/questions#polar-particle) · [Ask](/questions#question)

While someone tells you something, English keeps them going with *mm-hm* or *I see*, without agreeing or disagreeing. Reply **`yaor`** after each point. It's `yaol` (*true*) with the ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, which on a [polar word](/polar-inventory#polar-endings) marks a stance you hold only for now. So with `yaor` you take the point in for now, without committing to it.

> `zazozon vowurol. yaor.`
>
> z-Azozon | v-walk . y-yes-for-now
>
> "Azozon walked." "Mm-hm."

Two other short replies look close and do different jobs. `yaom` (*I think so*, *yeah*) agrees with the claim:

> `zazozon vowurol. yaom.`
>
> z-Azozon | v-walk . y-yes-soft
>
> "Azozon walked." "Yeah."

`yem.` (*Hm?*) asks about what was just said, so the speaker stops to explain:

> `zazozon vowurol. yem.`
>
> z-Azozon | v-walk . y-soft-question
>
> "Azozon walked." "Hm?"

### *Well…* before an unwelcome answer {#well}
<!-- Agent summary: *well…* before an answer that is not the plain *yes* the question hoped for = start the reply with `yuam` (*it's more complicated than that*), then give the answer: `yel zazozon vowurol. yuam zazozon vehohel.` `yuam` = the question does not quite fit, and the sentence after it says what happened instead. `yuol` = only that the claim is false: `yel zazozon vowurol. yuol.` *No.* -->

**Needs:** [Three endings](/polar-inventory#polar-endings) · [Polar particle](/questions#polar-particle)

English *well…* warns that the answer isn't the plain *yes* the question hoped for. Start the reply with **`yuam`** (*it's more complicated than that*), then give the answer.

> `yel zazozon vowurol. yuam zazozon vehohel.`
>
> y-question | z-Azozon | v-walk . y-reject-frame-soft | z-Azozon | v-sit
>
> "Did Azozon walk?" "Well… Azozon sat."

Compare a plain *no*. `yuol` says only that the claim is false:

> `yel zazozon vowurol. yuol.`
>
> y-question | z-Azozon | v-walk . y-no
>
> "Did Azozon walk?" "No."

`yuam` says the question doesn't quite fit, and the sentence after it says what happened instead.

### *It sounds like…*, *I hear that you…* {#reflecting}
<!-- Agent summary: *it sounds like you're…* / *I hear that you're…* = give the listener's feeling back with the listener as holder on CLUES, `theyomawan` (`theyom` + `awan`): you worked it out from what they said; someone else's feeling cannot be stated outright. `thomam thuwathumuem theyomawan.` *It sounds like you're anxious.* *Makes sense* = your own stance in the main sentence, theirs in a dependent with what the feeling is about: `wowetham goyom zarl zezuyol wawethumam goyom theyomawan.` REPORTED (`thebamawan`) = they told you so in as many words; a reflection is your reading of them, not hearsay → CLUES. -->

**Needs:** [Whose view](/holder#what-the-holder-covers) · [How you know](/evidentiality#evidentiality) · [Feeling with no object](/how-you-feel#feeling-no-object) · [A feeling about what may happen](/how-you-feel#predicted-feeling)

English *it sounds like you're anxious* and *I hear that you're upset* give the speaker's feeling back to them. You can't state someone else's feeling outright, so name the listener as the [holder](/holder#what-the-holder-covers), the person whose view it is, on CLUES (**`theyom`**): you worked it out from what they said. The word is `theyomawan`, which is `theyom` with `awan` (the listener) joined on.

> `thomam thuwathumuem theyomawan.`
>
> th-MAY | th-competence-unmet-modifiable-UNPLACED-LINGERING | th-CLUES-listener
>
> "It sounds like you're anxious."

English *I hear that* suggests a different channel, that is, a different kind of evidence: REPORTED (`thebam`). The holder page shows the two channels side by side, with Azozon as the holder:

> `zalazun theyomazozon vudurul.`
>
> z-Alazun | th-CLUES-Azozon | v-departure
>
> "I gather Azozon thinks Alazun left."

> `zalazun thebamazozon vudurul.`
>
> z-Alazun | th-REPORTED-Azozon | v-departure
>
> "I hear Azozon thinks Alazun left."

REPORTED with the listener as holder (`thebamawan`) says they told you so in as many words. *I hear that* in a reflection is your reading of them, not hearsay, so it takes CLUES.

To say the feeling *makes sense*, put your own stance in the main sentence and theirs in a dependent clause, with what the feeling is about:

> `wowetham goyom zarl zezuyol wawethumam goyom theyomawan.`
>
> [w-understanding-met-for-a-while | g-stimulus] | z-that-clause | z-speech | [w-relatedness-unmet-modifiable-STAYING-LINGERING | g-stimulus] | th-CLUES-listener
>
> "It makes sense to me that the talk weighs on you."

Your own stance comes first. After `zarl` comes theirs, marked with `theyomawan` as before, and `zezuyol` (*the talk*) is what it's about.

### *Admittedly*, *granted* before a *but* {#admittedly}
<!-- Agent summary: concede, then push back = `yaol` (*true*), then `xugohum` (*but*) at the start of the next sentence. `yaol` before a sentence concedes that sentence: `yel zazozon vowurol. yaol zazozon vowurol. xugohum zalazun vehohel.` `yaol` alone, with a period of its own, concedes what was just said: `zazozon vowurol. yaol. xugohum zalazun vehohel.` *Even so* after the concession = *despite that*, `thezem blarth`. `yaom` (*I think so*) agrees only softly. -->

**Needs:** [Polar particle](/questions#polar-particle) · [Linking sentences](/sentence-linkers#sentence-linkers)

English *admittedly*, *granted* and *that's true, but* concede a point before pushing back. Open with **`yaol`** (*true*), then push back with **`xugohum`** (*but*) at the start of the next sentence. Where `yaol` stands says what you concede. Before a sentence, it concedes that sentence, here in reply to a question:

> `yel zazozon vowurol. yaol zazozon vowurol. xugohum zalazun vehohel.`
>
> y-question | z-Azozon | v-walk . y-yes | z-Azozon | v-walk . x-but | z-Alazun | v-sit
>
> "Does Azozon walk?" "Admittedly, Azozon walks. But Alazun sits."

Alone, with a period of its own, it concedes what was just said:

> `zazozon vowurol. yaol. xugohum zalazun vehohel.`
>
> z-Azozon | v-walk . y-yes . x-but | z-Alazun | v-sit
>
> "Azozon walks." "That's true, but Alazun sits."

**Compare with:** *even so* after the concession is *despite that*, `thezem blarth` ([pointing back](/stand-in-vowels#stand-in-back)). `yaom` (*I think so*) agrees only softly.

## Exclamations and side remarks {#reactions}

### *What a big dog!* {#exclamations}
<!-- Agent summary: *What a big dog!* / *How big the dog is!* = two things, each with its own form: the degree = `welazem` (*very*), the feeling = tone mark `!` before the sentence, `!!` for more: `! zodozel welazem gelazem.` Without the mark = the plain claim `zodozel welazem gelazem.` *The dog is very big.* Bare *So big!* = the reaction as an interjection with `!` attached: `!yelazem.` -->

**Needs:** [tone marks](/tone-marks#showing-your-tone) · [extra detail on an adjective](/clause#adjective-detail-w) · [interjections](/speech-moves#interjections-reactions)

English *What a big dog!* and *How big the dog is!* say the dog is very big and that you feel strongly about it. Those are two things, and each has its own form. Say the degree with *very* **`welazem`**, and the feeling with the tone mark **`!`** before the sentence.

> `! zodozel welazem gelazem.`
>
> ! | z-dog | [w-very | g-big]
>
> "What a big dog!"

Without the mark, `zodozel welazem gelazem.` is the plain claim *The dog is very big.* Use `!!` for more feeling.

For a bare *So big!*, give the reaction as an interjection with `!`. The interjection is `gelazem` (*big*) with `y`{data-form=form.roleLetter.act} as its first letter, and the mark is attached to it:

> `!yelazem.`
>
> !y-big
>
> "So big!"

### *By the way* {#by-the-way}
<!-- Agent summary: *by the way* = an aside `th(` … `)` at the start of the sentence, holding the side remark; the closing `)` is the return to the main point (*anyway*): `th(zalazun vezuvel) zazozon vowurol.` The same aside at the end of the sentence = a remark in parentheses: `zazozon vowurol th(zalazun vezuvel).` *Azozon walks (Alazun is asleep).* -->

**Needs:** [asides](/spans#asides)

English *by the way* adds a side remark, then goes back to the main point. Put an [aside](/spans#asides) **`th(`** … **`)`** at the start of the sentence, with the side remark inside it. The closing `)` is the return to the main point, which English says with *anyway*.

> `th(zalazun vezuvel) zazozon vowurol.`
>
> th-ASIDE[z-Alazun | v-sleep] | z-Azozon | v-walk
>
> "By the way, Alazun is asleep. Anyway, Azozon walks."

Put the same aside at the end of the sentence, and it's the remark English writes in parentheses:

> `zazozon vowurol th(zalazun vezuvel).`
>
> z-Azozon | v-walk | th-ASIDE[z-Alazun | v-sleep]
>
> "Azozon walks (Alazun is asleep)."

## Offers and confirmations with joins {#join-questions}

### Confirming or offering a choice (*How about X?*) {#single-item-and-standalone-inventory}
<a id="single-item-standalone-inventory"></a>
<!-- Agent summary: a check or an offer about a choice = a join word in a question of its own, after a single item or standing alone in place of the items. Ending = what you ask: single-item `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = confirm a reading (`zal`: this one item alone is meant), single-item `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = offer one (`zam`: the item) (`yel zarx vowurol. yel zahelan zam.` *How about Ahelan?* vs `yel zarx vowurol. yel zahelan zal.` *Just Ahelan?*); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} → fill-ask; rows marked stock / as usual end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Vowels = the join's kind, Rank or Set: `yel zarx vowurol. yel zazozon zol.` *Is Azozon the only priority?* Standalone: `yel dar zazozon vayebel. yel dal.` *Nothing?*; standalone endings read as in a statement, and the question asks the listener to confirm that: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the reading as a fact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* (`…am` *Got nothing?*); the one standalone `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that offers = `…uem`. In the tables `…` = the join's role letter; group rows by vowel, by the gloss names of a join after an item: Rank `o`{data-form=parser.JOIN_SERIES.rankMore} rank/more, `ao`{data-form=parser.JOIN_SERIES.inOrder} in order, `uo`{data-form=parser.JOIN_SERIES.rankLess} rank/less, `oe`{data-form=parser.JOIN_SERIES.equalRank} equal rank; Set `a`{data-form=parser.JOIN_SERIES.and} and, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} or-exactly-one, `ua`{data-form=parser.JOIN_SERIES.everythingBut} everything but, `ue`{data-form=parser.JOIN_SERIES.anythingBut} anything but, `ae`{data-form=parser.JOIN_SERIES.andOr} and/or, `u`{data-form=parser.JOIN_SERIES.not} not. List of two or more, no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} picks from that closed menu, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} allows another name (with `e`{data-form=parser.JOIN_SERIES.orExactlyOne}, also *or none*), `u`{data-form=parser.JOIN_SERIES.not} none of the listed, `ua`{data-form=parser.JOIN_SERIES.everythingBut} / `ue`{data-form=parser.JOIN_SERIES.anythingBut} everything except the listed, `uo`{data-form=parser.JOIN_SERIES.rankLess} ranks the listed in reverse, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the stock or usual answer. Not proper-name `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; fill-ask length uses join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. The four tables give every reading. -->

**Needs:** [Ask](/questions#question) · [Fill-ask](/questions#fill-ask-r) · [How many items](/joins#standalone-phrase) · [Checking one guess](/polar-inventory#yes-no-with-single-item-standalone)

English checks and offers such as *How about X?* ask about a choice. Put a join word in a question of its own, after a single item or standing alone in place of the items. [Checking one guess](/polar-inventory#yes-no-with-single-item-standalone) teaches four of these questions: *Just X?*, *How about X?*, *Not X?* and *Nothing?*

The tables below give the reading of each join, so you can choose between confirming a reading and offering one.

The join's ending says what you ask. After a single item, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} asks the listener to confirm a reading, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} offers one for them to take up. With `zal`, the reading to confirm is that this one item alone is meant, and `zam` offers the item. Watch the ending in this pair:

> `yel zarx vowurol. yel zahelan zam.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Ahelan | z-and.open]
>
> "Who all walks?" "How about Ahelan?"

> `yel zarx vowurol. yel zahelan zal.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Ahelan | z-and]
>
> "Who all walks?" "Just Ahelan?"

The join's vowels say which kind of join it is, Rank or Set. `zal` and `zam` are Set joins. `zol` is a Rank join, and after one item it asks about priority:

> `yel zarx vowurol. yel zazozon zol.`
>
> y-question | z-wh-x | v-walk . y-question | [z-Azozon | z-rank/more]
>
> "Who all walks?" "Is Azozon the only priority?"

A standalone join has no items before it, so there is no X to name:

> `yel dar zazozon vayebel. yel dal.`
>
> y-question | d-wh | z-Azozon | v-see . y-question | d-none
>
> "What does Azozon see?" "Nothing?"

Each of the four tables below covers one kind of join, Rank or Set, either after a single item or standalone. A row writes the join as `…` plus its vowels and ending. The `…` is the join's role letter, so `…ol` in the first table is the `zol` above, and X is the item before it.

To learn the rows, read a row's ending first. The two single-item tables follow the pair above: each `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} row asks the listener to confirm, and each `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} row is an offer. In all four tables `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} turns the join into a fill-ask, a blank for the listener to fill, and the rows marked *stock* or *as usual* end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}.

In the two standalone tables the endings read as they do in a statement: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} gives the reading as a fact, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} adds *as far as I know* to it ([how many items](/joins#standalone-phrase)). The question asks the listener to confirm that reading. So `…al` is *Nothing?* and `…am` is *Got nothing?* The one standalone `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} row that offers is `…uem`, *anything offered*.

Then group the rows by vowel, using the names the gloss lines give a join after an item. For Rank these are `o`{data-form=parser.JOIN_SERIES.rankMore} *rank/more*, `ao`{data-form=parser.JOIN_SERIES.inOrder} *in order*, `uo`{data-form=parser.JOIN_SERIES.rankLess} *rank/less* and `oe`{data-form=parser.JOIN_SERIES.equalRank} *equal rank*. For Set they are `a`{data-form=parser.JOIN_SERIES.and} *and*, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} *or-exactly-one*, `ua`{data-form=parser.JOIN_SERIES.everythingBut} *everything but*, `ue`{data-form=parser.JOIN_SERIES.anythingBut} *anything but*, `ae`{data-form=parser.JOIN_SERIES.andOr} *and/or* and `u`{data-form=parser.JOIN_SERIES.not} *not*.

After a list of two or more, with no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the endings and vowels read as follows. Join `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} here is the stock or usual answer.

| Ending or vowel | Meaning |
|-----------------|---------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | picks from that closed menu |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | allows another name (with `e`{data-form=parser.JOIN_SERIES.orExactlyOne}, also *or none*) |
| `u`{data-form=parser.JOIN_SERIES.not} | *none of* the listed |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} / `ue`{data-form=parser.JOIN_SERIES.anythingBut} | everything except the listed |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | ranks the listed in reverse |

For example, the second question in `yel zarx vowurol. yel zazozon zalazun zol.` asks *Azozon ahead of Alazun?* about just those two, and with `zom` in place of `zol` the answer may add another name.

**Not the same job as:** the `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} that ends a proper name ([word ending](/proper-names#proper-name--n)).

**Related form:** a join that ends in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} asks the listener to fill a blank, and the number of items you list before it changes what it asks ([join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](/fill-ask-roles#fill-ask-arity)).

#### Rank: single-item (under question)

| Ageben | English |
|--------|---------|
| `…om` | *Is X the top priority?* / *Prefer X?* (offer) |
| `…ol` | *Is X the only priority?* |
| `…aom` | *Maybe start with X?* (offer) |
| `…aol` | *Start with X?* |
| `…uom` | *X last?* (offer) |
| `…uol` | *X last only?* |
| `…on` | *X first, as usual?* |
| `…or` | *Which X is first?* (fill-ask) |

#### Rank: standalone (under question)

| Ageben | English |
|--------|---------|
| `…ol` | *No favorite?* |
| `…om` | *Easy-going?* |
| `…oel` | *Tie?* |
| `…oem` | *Probably a tie?* |
| `…oen` | *Draw?* (stock) |
| `…aom` | *Not sure where to start?* |
| `…aol` | *Any order?* |
| `…uom` | *Don't mind?* / *No objection?* |
| `…uol` | *No least-favorite?* / *No one last?* |
| `…on` | *No favorite?* (stock) |
| `…or` | *What’s the priority?* (fill-ask) |

#### Set: single-item (under question)

| Ageben | English |
|--------|---------|
| `…al` | *Just X?* / *Only X?* |
| `…am` | *How about X?* / *Want X?* (offer) |
| `…el` | *Has to be X?* |
| `…em` | *How about X?* / *X, or skip?* (offer; empty-allowed) |
| `…ual` | *Everything but X?* |
| `…uam` | *Everything but X (at least)?* (offer) |
| `…uel` | *Anything but X?* |
| `…uem` | *Anything but X?* (offer) |
| `…ael` | *Is X enough?* |
| `…aem` | *Would X do?* (offer) |
| `…ar` | *What/which (unknown) X?* (fill-ask) |
| `…er` | *Any X?* (fill-ask) |
| `…ul` | *Not X?* |
| `…um` | *Not X (at least)?* (offer) |
| `…un` | *Not X, as usual?* |
| `…ur` | *What else (besides X)?* (fill-ask) |

#### Set: standalone (under question)

| Ageben | English |
|--------|---------|
| `…al` | *Nothing?* / *Nobody?* |
| `…am` | *Got nothing?* |
| `…an` | *Null?* / *Void?* |
| `…el` | *No options?* |
| `…em` | *No pick?* / *Skip OK?* |
| `…ual` | *Everything?* / *Everyone?* |
| `…uam` | *Everything you can think of?* |
| `…uel` | *Anything?* |
| `…uem` | *Anything?* (offer) |
| `…ael` | *All set?* |
| `…aem` | *Nothing you need?* |
| `…ul` | *No?* |
| `…um` | *Soft no?* |
| `…un` | *No?* (stock) |
| `…ar` | *Who/what?* (fill-ask) |
| `…er` | *Anything?* (fill-ask) |
| `…ur` | *What else?* (fill-ask) |

## Speech acts in everyday talk {#speech-acts}

### Ask, interview, conversation {#ask-words}
<!-- Agent summary: English *ask* = four jobs, each with its own shape; pick the row by the job. Put a question = act word `yel`. Ask for something = request `yom`. Report a question = a telling + `derl` + the blank (`zazozon vezuyol derl zar vowurol.`). Ask / tell someone to do something = a telling + to-clause stand-in `dorl`, the person told plain `/b/` (`zazozon vezuyol balazun dorl vehohel.`); *not to* = `durl`. *Ask* vs *tell* is politeness → on the act word, not the verb: `yom vezuyol balazun zawan dorl vehohel.` *Please ask Alazun to sit.* Two act words in a row: first = what you really do, second = how it sounds (rows for *could you…?*, quiz, rhetorical question, demanded question); `?` on the front of the fill-ask word (`?zar`) = the question tone, the written raised voice, no other change. Question with WANT or PLAN alone asks the listener's; with a holder, how the listener can tell. One question as a bid for time = `alazuxen.`; interview = call (`yalazun.`), then a run of `yel` questions; conversation = `zezuyom`, *speech* in its abstract sense, no verb of its own. -->

**Needs:** [Ask](/questions#question) · [Reported questions](#reported-questions) · [Stand-in vowels](/stand-in-vowels#stand-in) · [Firm and soft](/firm-soft#firm-or-soft-act) · [Stacking two act words](/more-turn-words#stacked-acts) · [Conversation length](/conversation-length#conversation-length) · [Call someone](/speech-moves#vocative) · [Someone else's want](/want-and-decide#whose-intention)

English *ask* covers four jobs: putting a question to someone, asking for something, asking someone to do something, and reporting that a question was asked. Each job has its own shape in Ageben, so pick the row by the job.

A question is the act word **`yel`**, and a request is **`yom`** (*please*). A reported question is a telling, with the question's blank inside `derl` ([reported questions](#reported-questions)). To *ask* or *tell someone to do* something, use a telling with the to-clause stand-in **`dorl`**, and make the person told plain `/b/`. For *not to*, use **`durl`**:

> `zazozon vezuyol balazun dorl vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-to-clause | v-sit
>
> "Azozon tells Alazun to sit."

> `zazozon vezuyol balazun durl vehohel.`
>
> z-Azozon | v-tell | b-Alazun | d-lest-clause | v-sit
>
> "Azozon tells Alazun not to sit."

English picks *ask* or *tell* by how polite the telling is. In Ageben the verb is the same for both, and the politeness is on the act word. A polite request that someone do the telling starts with `yom`:

> `yom vezuyol balazun zawan dorl vehohel.`
>
> y-request | v-tell | b-Alazun | z-listener | d-to-clause | v-sit
>
> "Please ask Alazun to sit."

| English | Ageben | Reading |
|---------|--------|---------|
| *ask* (a question) | `yel zazozon vowurol.` | question |
| *ask* (for something, *could you*) | `yom vowurol zawan.` | request |
| *could you…?* (a request phrased as a question) | `yom yel vowurol zawan.` | soft request that sounds like a question |
| *would you maybe…?* (not really optional) | `yol yem vowurol zawan.` | command that sounds like a gentle ask |
| *ask* (a question you know the answer to, as a test) | `yel yal zar vowurol.` | quiz |
| *so who* (you know who; they say it) | `yel yal ?zar vowurol.` | quiz |
| *who even* (nobody does; no answer is owed) | `yal yel zar vowurol.` | rhetorical question |
| *tell me* (who, where: an answer is required) | `yel yol ?zar vowurol.` | question demanded as an order |
| *do you want to…?* / *do you plan to…?* (the listener's own wish or plan) | `yel zawan vowurol thalom.` | question: WANT or PLAN alone asks the listener's |
| *can you tell whether Azozon wants to…?* | `yel zazozon vowurol theyomazozon thalom.` | question with a holder: how the listener can tell |
| *ask* (report) | `zazozon vezuyol derl zar vowurol.` | telling + whether-clause |
| *ask* / *tell someone to* | `zazozon vezuyol balazun dorl vehohel.` | telling + to-clause |
| *ask* / *tell someone not to* | `zazozon vezuyol balazun durl veruvol.` | telling + lest-clause |
| *please ask her to* | `yom vezuyol balazun zawan dorl vehohel.` | request: tell Alazun to sit |
| *ask* (one question, as a bid for time) | `alazuxen.` | one slot |
| *interview* | `yalazun.` then a run of `yel` questions | call, then ask |
| *conversation* / *chat* / *dialog* | `zezuyom` | *discourse* |

The table runs in groups. First come the direct acts: a question, a request, and the rows with two act words.

In a row with two act words, the first is what you really do, and the second is how it sounds ([stacking two act words](/more-turn-words#stacked-acts)). `yom yel` is a request that sounds like a question, and `yol yem` is a command that sounds like a gentle ask. `yel yal` is a quiz, a question whose answer you know, and `yal yel` is a rhetorical question, to which no answer is owed. `yel yol` demands the answer as an order.

The `?` in two of these rows is the [question tone](/questions#question-tone), the written mark for a question's raised voice. It sits on the front of the fill-ask word, the word that marks the blank you ask about, and changes nothing else, so the *so who* row is the quiz of the row above it with the voice shown.

The two rows with `thalom` (WANT) ask about a wish. Alone in a question, WANT or PLAN asks about the listener's own. With a holder such as `theyomazozon`, the question asks how the listener can tell what Azozon wants.

The next four rows are the report and the tellings shown above. The last three are about talk as a whole. `alazuxen.` (*Alazun here. I only have time for one thing.*) is a bid for the time to ask one question. For an *interview*, call the person by name (`yalazun.`), then ask a run of `yel` questions. A conversation has no verb of its own: it is *speech*, `zezuyom`, with the abstract sense for the social practice.

### Offer, suggest, recommend, invite {#offer-words}
<!-- Agent summary: *offer* / *suggest* / *propose* / *recommend* / *advise* = put something forward that the other person may take or leave; you choose how firmly. Soft act word (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) leaves the choice open: `yem` + a giving (*would you like…?*: `yem zuwen vewal dedudal bawan.`), `yam` (*for what it's worth*), soft request with *we* = a joint act (`yom vowurol zayan.` *Let's walk.*). Check-back after a suggestion: `yom vowurol zayan. yel yael.` (*…, okay?*) asks them to take it up; `yel yuel` (*…, or would you rather not?*) offers them the refusal. Prescription `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} on a sake = the act ought to serve it; ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the person invited it (`thawethel`), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = unasked (`thawethem`). *Advice* as a noun = the suggestion as a sentence, then point back. *Invite* = `vabodum` (*hospitality*); *welcome* (you may) = `hwuvam`, permission granted. -->

**Needs:** [Firm and soft](/firm-soft#firm-or-soft-act) · [Check-backs](/polar-inventory#check-backs) · [Prescription](/ought-for-a-sake#sake-force) · [Permission](/permission-consent#permission) · [Resume](/pronouns#resume-r)

English *offer*, *suggest*, *propose*, *recommend* and *advise* all put something forward that the other person may take or leave. In Ageben you choose how firmly you put it. A soft act word (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) leaves the choice open, and a soft request with *we* proposes a joint act:

> `yom vowurol zayan.`
>
> y-request | v-walk | z-interlocutors
>
> "Let's walk." (a suggestion)

A [check-back](/polar-inventory#check-backs) after a suggestion or a request asks whether they take it up. `yel yael` asks them to take it up, and `yel yuel` offers them the refusal:

> `yom vowurol zayan. yel yael.`
>
> y-request | v-walk | z-interlocutors . y-question | y-sure
>
> "Let's walk, okay?"

> `yom vowurol zawan. yel yuel.`
>
> y-request | v-walk | z-listener . y-question | y-refuse-option
>
> "Please walk, or would you rather not?"

To *recommend* or *advise*, use a prescription. A prescription **`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}** on a sake, a named thing that is good for a person, says the act ought to serve it, and its ending says whether the person invited it (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) or you are offering it unasked (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}). Here the sake is relatedness, and the advice is unasked:

> `zawan vowurol thawethem blawan.`
>
> z-listener | v-walk | [th-relatedness-ought-unasked | bl-listener]
>
> "You should walk; it would help you feel connected." (unasked advice)

When they asked for your advice, the same sentence takes `thawethel`:

> `zawan vowurol thawethel blawan.`
>
> z-listener | v-walk | [th-relatedness-ought-invited | bl-listener]
>
> "You should walk; it would help you feel connected." (you asked for my advice)

| English | Ageben | Reading |
|---------|--------|---------|
| *offer* (a thing) | `yem` + a giving | soft question: *would you like…?* |
| *suggest* / *propose* (a joint act) | `yom vowurol zayan.` | soft request with *we* |
| *…, okay?* / *…, deal?* (after a suggestion) | `yel yael` | check-back: asks them to take it up |
| *…, or would you rather not?* | `yel yuel` | check-back: offers them the refusal |
| *suggest* (a view) | `yam` | soft statement: *for what it's worth* |
| *recommend* / *advise* (unasked) | `thawethem` | prescription, unasked |
| *recommend* (you asked for it) | `thawethel` | prescription, invited |
| *advice* / *suggestion* / *proposal* | the suggestion as a sentence, then point back | [resume](/pronouns#resume-r) |
| *invite* / *welcome* (someone) | `vabodum` | *hospitality* |
| *welcome* (you may) | `hwuvam` | permission granted |

The first five rows are acts, soft ones and their check-backs. To offer a thing, ask a soft question with `yem` about a giving, and to suggest a view, start the statement with `yam` (*for what it's worth*). The two *recommend* rows are the prescription above. For *advice* or *a suggestion* as a thing, say the suggestion as a sentence, then point back to it ([resume](/pronouns#resume-r)). *Welcome* in the sense *you may* is permission granted, `hwuvam`, and *invite* is the verb `vabodum` (*hospitality*):

> `zazozon dalazun vabodum.`
>
> z-Azozon | d-Alazun | v-hospitality
>
> "Azozon invites Alazun."

An offer of a thing is a soft question about a giving. For example, an offer of tea:

> `yem zuwen vewal dedudal bawan.`
>
> y-soft-question | z-speaker | v-give | d-tea | b-listener
>
> "Shall I give you some tea, I wonder?" (*Would you like some tea?*)

### Hello, sir, yeah, quote, mention {#reply-words}
<!-- Agent summary: everyday reply words → forms taught elsewhere; one English word can split across rows, so pick the row by what the word does. *hello* = `SELFn.`, your own name with a period (names you, not the person greeted); *sir* / *madam* = call them by name (`yalazun.`). Yes / no: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} firm, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} soft (`yaol` / `yaom`, `yuol` / `yuom`); to an offer, `yael` (`yom vowurol zayan. yael.` *Sure.*). *Quote*: the exact words = cite (`zazozon d[zalazun vezuyol] vezuyol.`); roughly the words = approximate cite with `~` (`zazozon d~[zalazun vezuyol] vezuyol.`); in your own words = dependent clause with `darl`. *Mention*: a word = `glegol z[odoze]`; in passing = an aside; acknowledge someone = `vowuyal`. -->

**Needs:** [Greeting](/word-endings#greeting) · [Polar particle](/questions#polar-particle) · [Three endings](/polar-inventory#polar-endings) · [Cite](/spans#writing) · [Dependent clauses](/dependents#dependent-clauses) · [Mention](/spans-as-words#mention) · [Asides](/spans#asides)

These everyday English words each map to a form taught elsewhere: a greeting, a call by name, a yes or no particle, a cite, a dependent clause, a mention, or an aside. One English word can split across rows, as *quote* and *mention* do, so pick the row by what the word does.

| English | Ageben | Reading |
|---------|--------|---------|
| *hello* / *hi* | `SELFn.` | your own name, said with a period |
| *sir* / *madam* | `yalazun.` | call them by name |
| *yeah* / *yep* | `yaom` / `yaol` | yes, soft / firm |
| *nope* / *nah* | `yuol` / `yuom` | no, firm / soft |
| *yeah, sure* | `yael` | take up the offer |
| *quote* (the exact words) | `d[zalazun vezuyol]` | cite |
| *quote* (roughly the words) | `d~[zalazun vezuyol]` | approximate cite |
| *paraphrase*, *gist*, *in other words* (what was said, in your own words) | `darl zalazun vowurol` | dependent clause |
| *mention* (a word) | `glegol z[odoze]` | mention |
| *mention* (in passing) | `th(…)` | aside |
| *mention* (acknowledge someone) | `vowuyal` | *acknowledgment* |

*Hello* is your own name said with a period, so write your name where the table has `SELF`. It names you, not the person you greet. For *sir* or *madam*, call the person by name: `yalazun.`

For *yes* and *no*, the ending says how firm you are: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is firm and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is soft. `yaol` and `yuol` answer a claim. To take up an offer or a suggestion, the word is `yael`:

> `yom vowurol zayan. yael.`
>
> y-request | v-walk | z-interlocutors . y-sure
>
> "Let's walk." "Sure."

*Quote* splits by how close you stay to the words. A cite gives the exact words:

> `zazozon d[zalazun vezuyol] vezuyol.`
>
> z-Azozon | d-CITE[z-Alazun | v-tell] | v-tell
>
> "Azozon said, “Alazun talks.”"

With `~` before the bracket, the cite gives roughly the words:

> `zazozon d~[zalazun vezuyol] vezuyol.`
>
> z-Azozon | d-CITE.about[z-Alazun | v-tell] | v-tell
>
> "Azozon said something like “Alazun talks.”"

To give what was said in your own words, use a dependent clause with `darl` in place of the cite.

*Mention* splits three ways. To talk about a word itself, put `glegol` before a cite of it: `glegol z[odoze]` is *the word “odoze”*. To mention something in passing, use an aside `th(…)`, as in [by the way](#by-the-way). To acknowledge someone, use `vowuyal` (*acknowledgment*).

## Practice {#practice}

### Offers and confirmations {#questions-joins-practice}

Short drills for these recipes. Try each item before opening **Show answer**.

**Setting:** a quiz show

**Roots used here:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *trophy* | `odoral` |
| *bell* | `eboral` |
| *walk* | `vowurol` |
| *find* | `vumewel` |

#### English → Ageben {#questions-joins-english-to-ageben}

**1.** *Who all walks? Is Azozon the only priority?*

::: details Show answer
`yel zarx vowurol. yel zazozon zol.`

y-question | z-wh-x | v-walk . y-question | [z-Azozon | z-rank/more]
:::

**2.** *Who all walks? Prefer Alazun?* / *Alazun first?* (as an offer)

::: details Show answer
`yel zarx vowurol. yel zalazun zom.`

y-question | z-wh-x | v-walk . y-question | [z-Alazun | z-rank/more.open]
:::

**3.** *Who all walks? Has to be Ahelan?*

::: details Show answer
`yel zarx vowurol. yel zahelan zel.`

y-question | z-wh-x | v-walk . y-question | [z-Ahelan | z-or-exactly-one]
:::

**4.** *Who all walks? Tie?* (no names given)

::: details Show answer
`yel zarx vowurol. yel zoel.`

y-question | z-wh-x | v-walk . y-question | z-equal-rank
:::

**5.** *What does Azozon find? Is the trophy enough?*

::: details Show answer
`yel zazozon dar vumewel. yel zodoral zael.`

y-question | z-Azozon | d-wh | v-find . y-question | [z-trophy | z-and/or]
:::

#### Ageben → English {#questions-joins-ageben-to-english}

**1.** `yel zazozon vowurol. yaol.` vs `yom vowurol zayan. yael.`

::: details Show answer

y-question | z-Azozon | v-walk . y-yes

*Does Azozon walk?* *Yes.* / *True.* (it matches)

y-request | v-walk | z-interlocutors . y-sure

*Let's walk.* *Sure.* / *I’ll take that.* (taking up the offer)
:::

**2.** `yel zazozon vowurol. yuol.` vs `yom vowurol zayan. yuel.`

::: details Show answer

y-question | z-Azozon | v-walk . y-no

*Does Azozon walk?* *No.* / *False.* (the claim is wrong)

y-request | v-walk | z-interlocutors . y-refuse-option

*Let's walk.* *Not that.* (turning down this option)
:::

**3.** `yel zazozon dar vumewel. yel zeboral zual.`

::: details Show answer

y-question | z-Azozon | d-wh | v-find . y-question | [z-bell | z-everything-but]

*What does Azozon find? Everything but the bell?*
:::

**4.** `yel zarx vowurol. yel zaol.`

::: details Show answer

y-question | z-wh-x | v-walk . y-question | z-in-order

*Who all walks? Any order?* / *In no particular order?*
:::

**5.** `yel zarx vowurol. yel zalazun zahelan zol.`

::: details Show answer

y-question | z-wh-x | v-walk . y-question | [z-Alazun | z-Ahelan | z-rank/more]

*Who all walks? Alazun ahead of Ahelan?* (just those two)
:::
