# Unassigned forms: Stand-ins and dependents, part 1

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `thahum blarl hwuvol`, `thezem blarl hwavul`, `thebem blarl hwudam` | *because the rules require it*, *although it is forbidden*, *only if they agree to it* | strong |
| `haorn`, `huorn`, `haern`, `huern`, `huarn` | *in confirmation*, *in denial*, *in agreement*, *in refusal*, *in dispute* | strong |
| `thaorn`, `thuorn`, `thaern`, `thuern`, `thuarn` | *I confirm*, *I deny*, *I agree*, *I decline*, *I dispute the premise* | strong |
| `harn`, `hern`, `horn`, `hurn` | *as a statement*, *as a question*, *as an order*, *as a prohibition* | possible |
| `thahum blarl thagom`, `thahum blarl thewemum` | *because that is my plan*, *because that worries me* | possible |
| `darl hwuvul` (after an earlier sentence) | *(says) that it is forbidden* | possible |
| `harth`, `harl`, `harm` | *by doing that*, *by doing B* | possible |
| `hurth`, `hurl`, `hurm` | *without doing that*, *without doing B* | possible |
| `herth`, `herl`, `herm` | *either way*, *whether B or not* | possible |
| `horth` | *as instructed* | possible |
| `tharth`, `tharl`, `tharm` (and `therth`, `therl`) | *with that in mind*, *bearing in mind that B* | possible |
| `thorl`, `thorm`, `thorth` (and `thurl`, `thurm`, `thurth`) | *with a mind to B*, *so as not to B* | possible |
| `warth` | *that heavy*, to the degree just described | possible |
| `waorn`, `wuorn`, `wuarn` | *confirmedly*, *by a denied account*, *disputedly* | possible |
| `vaorth`, `vuorth`, `vaerth`, `vuerth`, `vuarth`, `verth` | *confirms that*, *denies that*, …, *asks that* | possible |
| `varl`, `varm`, `vorl`, `vaorl` | *states exactly B*, *states the gist of B*, and so on | possible |
| `varth`, `vorth`, `vurth` | *says so*, *orders that*, *forbids that* | weak |
| `warl` | *so heavy that B* | weak |
| `thahum blarl thevemem`, `thezem blarl thebam` | *because I doubt it*, *although it is only hearsay* | weak |
| `tharn`, `thern`, `thorn`, `thurn` | *I state it*, *I question it*, … | weak |
| `worth`, `werth`, `wurth` | *as much as you were told to* | weak |
| `warn`, `wern`, `worn`, `wurn`, `waern`, `wuern` | *by its own statement*, … | weak |
| `thahum blarl hadurom` | *because it is done in haste* | weak |
| `horl`, `horm` | no good meaning | none |
| `waern vowurol` | no good meaning | none |

**A few words used below.** A *stand-in* is a short word such as `darl` or `blarl` that holds the place of a whole sentence. Its vowel says what kind: `a` a statement, `e` a question, `o` an instruction, `u` something to avoid. `-rl` says the sentence after it is the whole content, `-rm` that it is only the gist, `-rth` that the content was already said, and `-rn` names the act (`varn` *states*, `darn` *the statement*). "B" is the sentence after the word.

**What the group shows.** None of the three reasons holds for its whole entry.

- *"A lone stance there adds nothing"* (entry 1) fails for the say words (allowed, forbidden, required, agreed). `uom` *contrary to* covers only *although*. It gives no *because it is required* and no *only if they agree*.
- *"Manner, time, or condition"* (entry 2) is a fair doubt about `harl` and `harth`. It says nothing about `-rn`, about `/th/`, or about the other vowels, and most of those are clearer.
- *"Does so, says so or is so"* (entry 3) is a real tie for `varth`. It is not one for `vaorth`, because two vowels already mean confirming and denying.

**One cost all the stand-ins share.** The page `stand-in-vowels.md` says a stand-in takes only the letters that hold a person or thing: `/z/`, `/d/`, `/b/`. Every new word on `/h/`, `/w/`, `/th/` or `/v/` needs that rule reworded. The closed decisions D-32 (no `garl`) and D-82 (no `xarl`, no `yarl`) can stay: `/x/` and `/y/` fill no slot, and `garl` would be a *who / that* clause on a noun.

I checked the sentences below with the parser, using a live form in place of each proposed one.

## Because it is required, only if they agree

**Forms:** `zazozon vowurol thezem blarl hwavul.` (entry `dependentStanceOnly`), and the same with any hinge and any say word

**Today:** Rejected, because the sentence after a stand-in needs a noun or a verb. But with a period after `blarl`, the parser accepts it. For `zazozon vowurol thahum blarl. hwuvol.` the interpreter (`reading.mjs`) already reads *the rules require that Azozon walks* as the ground.

**Parts:** `thahum blarl` is *because*, `thezem blarl` *although*, `thohem blarl` *if*, `thebem blarl` *only if*. `hwuvol` is *the rules require it*, `hwudam` *the one it is done to agrees*. A sentence of say words alone is a short reply, and it repeats the sentence before it: `zazozon vowurol. hwuvul.` is *Azozon walks. The rules forbid it.*

**Meanings considered:**

1. *Because the rules require it*, where *it* is the main sentence. This is the short-reply rule, applied inside one sentence. Nothing speaks against it.
2. *Because there is a rule*, about nothing in particular. A say word is always about an act, so this is not a real guess.

**Best:** the first. Example: `zuwen dalazun vayebel thebem blarl hwudam.` "I look at Alazun only if Alazun agrees to it." A second: `zazozon vowurol thahum blarl hwuvol.` "Azozon walks because the rules require it." Today you say the act twice: `zuwen dalazun vayebel thebem blarl zuwen dalazur vayeber hwudam.` The short form serves consent: the condition people most need to say becomes the easiest one to say.

**Clashes:** `thebem blarth hwudam` is one sound away and parses. There the *only if* points back to an earlier sentence, and the agreement is part of the main claim. A longer sentence may also begin with a say word: `thezem blarl hwuvul zalazun vehohel` is *although Alazun is forbidden to sit*. That stays clear, because the short reading needs the sentence to end there. `uom hwuvul` *against the rules* is close to `thezem blarl hwuvul`, and that is only a second way to say it.

**Rating:** strong, because two live rules give the meaning with no added step, and the interpreter already finds it when a period is written.

## In confirmation, in agreement, in dispute

**Forms:** `haern`, `huarn`, `zazozon vowurol huarn.` (entry `reserved.standInRole.hwth`), and `haorn`, `huorn`, `huern` by the same rule

**Today:** Rejected. The reason given is about a sentence filling an adverb slot, but `-rn` names an act and needs no sentence.

**Parts:** `daorn` is *a confirmation*, `duorn` *a denial*, `daern` *an agreement*, `duern` *a refusal*, `duarn` *a disputed premise*. On `/h/` a word for an attitude says how the act is done: `hanumom` *in agreement*, `hehemum` *in refusal*, `hevemem` *doubtfully*.

**Meanings considered:**

1. *In confirmation*, *in dispute*: the act is done as that kind of answer.
2. *By agreement*, meaning that it was settled beforehand. This is a rival for `haern` only, and the say words (`hwudal`, *the one it is done to has signed on*) already cover it.

**Best:** *in confirmation*, *in denial*, *in agreement*, *in refusal*, *in dispute*. Example: `zazozon vanumol haorn.` "Azozon nods in confirmation." A second: `zazozon vowurol huarn.` "Azozon walks, to dispute the premise", as someone does who was told they can't. Today `hanumom` and `hehemum` cover agreeing and refusing. For confirming, denying and disputing you add a sentence with `vaorn`, `vuorn` or `vuarn`.

**Clashes:** On `/z/`, `/d/` and `/v/`, a word in `-rn` may take the sentence after it as its content. On `/h/` it should take none, or it could not stand in the middle of a sentence as other adverbs do. `haern` is near `henam` *as of*, which always takes a `bl-` word. No other clash found among `hanumom`, `hehemum` and `hevemem`.

**Rating:** strong, because each word is a known act on a letter that already turns acts and attitudes into *how*.

## I confirm, I deny

**Forms:** `thuorn` (entry `reserved.standInRole.hwth`), and `thaorn`, `thaern`, `thuern`, `thuarn` by the same rule

**Today:** Rejected, for the same reason as the last group.

**Parts:** `vaorn` is *confirm* and `vuorn` *deny*. `/th/` is the speaker's own stand on the whole claim: `thevemem` is *I doubt*, from the root for *think, doubt*.

**Meanings considered:**

1. *I confirm*, *I deny*, *I dispute the premise*: exactly how `thevemem` is built.
2. *It has been confirmed*, by someone: some `/th/` words say how a claim reached you (`thebam` *so they say*). But with nobody named, `/th/` is the speaker's.

**Best:** *I confirm*, *I deny*, *I agree to it*, *I decline*, *I dispute the premise*. Example: `thuorn zazozon vowurol.` "I deny that Azozon walks." As a reply: `zazozon vowurol. thaorn.` "Azozon walks." "I confirm that." Today you say `zuwen vuorn zazozon vowurol.` and `zuwen vaorn darth.` The words serve honest claims: a speaker can put their name to a claim in one word.

**Clashes:** `thaorn` and `thuorn` differ in one vowel and mean the opposite, as `vaorn` and `vuorn` already do. If `thuorn` comes last (`zazozon vowurol thuorn.`), the listener hears the claim before its denial, as with a late `thevemem`. The replies `yaol` *true* and `yuol` *false* say nearly the same thing.

**Rating:** strong, because it repeats the pattern of the first stance word a learner meets.

## As a question, as an order

**Forms:** `harn`, `hern`, `horn`, `hurn` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `darn` is *the statement*, `dern` *the question*, `dorn` *the command*, `durn` *the prohibition*. `/h/` says how.

**Meanings considered:**

1. *As a statement*, *as a question*, *as an order*, *as a prohibition*: the way something is said.
2. *By order*, because someone ordered it: natural for `horn` with a verb such as *walk*.

**Best:** *as a question*, *as an order*. Example: `zawan vehohel. zuwen vezuyol darth hern.` "You sit. I say that as a question." Today you say `zuwen vern darth.` *I question that*, which can sound like doubt. It serves authentic choice: you can make plain that something was a question and not an order.

**Clashes:** `hern` and `haern` differ by one vowel. `horth` *as instructed* (below) would be the word for the second guess, so the two would share the work. No live word is close.

**Rating:** possible, because it is clear with verbs of speaking, and `horn` with any other verb leans toward *by order*.

## Because that is my plan, because that worries me

**Forms:** `thahum blarl thagom`, `thahum blarl thewemum`, `thahum blarl theguyom` (entry `dependentStanceOnly`)

**Today:** Rejected, and accepted when a period follows `blarl`.

**Parts:** `thagom` is *I plan for it*, `thewemum` *it worries me*, `theguyom` *I hope for it*. As a short reply, each is about the sentence before: `zazozon vowurol. thagom.`

**Meanings considered:**

1. *Because that is my plan*, *because that worries me*, where *that* is the main sentence.
2. *Because I am worried*, about nothing named. A lone sake word there is accepted today and is about the speaker alone (`thahum blarl thudathum`), so a learner may carry that over.

**Best:** the first. Example: `zazozon vudurul thahum blarl thagom.` "Azozon leaves because that is my plan." Today you say `zazozon vudurul thahum blarl zazozor vudurur thagom.`

**Clashes:** The plan is the speaker's, not Azozon's. An English speaker may hear *because they plan to*. That trap exists today for `thagom` anywhere.

**Rating:** possible, because the short-reply rule gives it, but the lone sake word next to it points the other way.

## Says that it is forbidden

**Forms:** `darl hwuvul`, `darl thevemem` (*untaught*, refused by the same row)

**Today:** Rejected by `dependentStanceOnly`.

**Parts:** `darl` is *that …* as what is said. `hwuvul` alone repeats the sentence before it and forbids it.

**Meanings considered:**

1. *Says that it is forbidden*, where *it* is the sentence before the telling.
2. *Says that the telling is forbidden*. The main sentence is nearer, but it can hardly be its own content.

**Best:** the first. Example: `zalazun vowurol. zazozon vezuyol darl hwuvul.` "Alazun walks. Azozon says it is forbidden." Today you say `zazozon vezuyol darl zalazur vowuror hwuvul.`

**Clashes:** After a hinge, the lone word is about the main sentence. After `darl` it would be about the sentence before that. The listener has to know both. With nothing said before, it has no meaning. With `darl thevemem` it is also unclear whose doubt it is.

**Rating:** possible for say words, because English does the same, but *it* has to be looked for in another place than after a hinge.

## By doing that

**Forms:** `harth`, `harl` (entry `reserved.standInRole.hwth`), and `harm`

**Today:** Rejected, because the sentence could be a manner, a time or a condition.

**Parts:** `darth` is *that*, a whole statement already said. On `/h/`, a word that points back to a verb is *by doing so*: `zawan vebal. zawan duwen vebodal hebar.` *You listened. You helped me by doing so.* `-r` picks up one word, and `-rth` picks up everything that was said.

**Meanings considered:**

1. *By doing that*, *by doing B*: `hebar`, widened from one word to a whole sentence.
2. *Then*, *when B*: on `/h/`, a time that was named is *then* (`hanurur` *that night*). A sentence names no time, though, and `herom blarl` is *while*.
3. *Like that*: `hewem blarth` already says it, and it names the likeness.

**Best:** *by doing that*, *by doing B*. Example: `zawan duwen vebodal harl zawan vebal.` "You helped me by listening." Pointing back: `zawan vebal. zawan duwen vebodal harth.` "You listened, and helped me by doing that." `harm` is *by B, among other things*. Today you use `hebar`, or `aol blarth` *using that*. It serves gratitude: it names exactly what the person did that helped.

**Clashes:** The vowels in `harl`, `harm` sit close to longer live words: `haral` (an adverb from *money*), `haram` *the outcome is still there*, `harum` *until*. `harm` and `haram` are the pair most easily misheard. `thahum blarth` is *because of that*, which gives a cause and not a means.

**Rating:** possible, because the pointing-back rule leads to *by doing that*, while *when* stays a fair second guess.

## Without doing that

**Forms:** `hurm` (entry `reserved.standInRole.hwth`), and `hurl`, `hurth`

**Today:** Rejected, for the same reason.

**Parts:** The vowel `u` is what is not to happen: `durl` *not to …*. After a hinge it is a plain *not*: `thohem blurl` is *if not*, *unless*. `/h/` says how.

**Meanings considered:**

1. *Without doing B*: the act goes on, and how it goes is that B does not happen.
2. *To avoid B*: from *something to avoid*. But an aim is on `/th/` (`thovam blurl`), so this belongs to `thurl` below.

**Best:** *without doing B*. Example: `zazozon vudurul hurl zazozon vezuyol.` "Azozon leaves without speaking." `hurth` is *without doing that*. `hurm` is *without really doing B*, or *without B and the like*. Today you say `huan blezuyol` *without speech*. That has no room for who does what to whom, and `huan blarl` is rejected.

**Clashes:** `hur` is *some other time*, and `hurm` adds one sound to it. The slot is different enough, since a sentence follows `hurm`. If only `hurl` were adopted and not `harl`, the *without* would have no partner to be guessed from.

**Rating:** possible, because *not* plus *how* gives *without*, but *so as not to* is a real rival.

## Whether or not, either way

**Forms:** `herl`, `herm`, `herth` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `derl` is *whether …*, a yes or no left open. `derth` is the last question. `/h/` says under what circumstances.

**Meanings considered:**

1. *Whether B or not*, *either way*: the claim is made, and the circumstance is left open, so it holds both ways.
2. *Depending on whether B*: also natural, but then the main claim would not be stated as so, and here it is.

**Best:** *whether B or not*. Example: `zazozon vowurol herl verulal.` "Azozon walks, whether it rains or not." Pointing back: `yel zalazun vowurol. zahelan vehohel herth.` "Is Alazun walking? Ahelan sits either way." Today the nearest is `thezem thohem blarl` *even if*, which leans to one side. *Either way* has no short form.

**Clashes:** None found. I checked `herom` *while* and `herol` *only while*, which both need a `bl-` word. `herom` and `herm` are close in sound, and *while it rains* against *whether it rains or not* is a costly mix-up.

**Rating:** possible, because the parts lead there and English *whether* does the same, but *depending on* has to be ruled out by thinking.

## As instructed

**Forms:** `horth` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `dorth` is the last instruction. `/h/` says how.

**Meanings considered:**

1. *As instructed*, *the way they were told to*.
2. *By giving that instruction*: from *by doing that* on `harth`. It fits only when the subject is the one who gave the order.

**Best:** *as instructed*. Example: `zalazun vezuyol bazozon dorl vehohel. zazozon vehohel horth.` "Alazun tells Azozon to sit. Azozon sits, as instructed." Today you say `aol blorth` *going by that instruction*.

**Clashes:** `uom blorth` is *contrary to that instruction*, a good opposite. `horn` *as an order* is about giving one, and `horth` about following one.

**Rating:** possible, because it is easy to guess here, but it does not quite follow the *by doing that* of `harth`.

## With that in mind

**Forms:** `tharl`, `tharth`, `tharm`, and with a question `therl`, `therth` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected. The reason given speaks only of an adverb slot, and `/th/` is not one.

**Parts:** `/th/` is what is in the speaker's mind now. `darl` holds a statement. Together they are a statement in the speaker's mind beside the claim.

**Meanings considered:**

1. *Bearing in mind that B*, *with that in mind*.
2. *Given that B*, as the ground for the claim: `theyom blarl` and `thanam blarl` say this, and they say what kind of ground.
3. *I think that B*: this would make B the claim, and then nothing is left for the rest of the sentence to do.

**Best:** *bearing in mind that B*. Example: `zalazun gazamam tharl zalazun varal buwen.` "Alazun is kind, and I say so bearing in mind that Alazun pays me." Pointing back: `tharth zazozon vowurol.` "With that in mind, Azozon walks." `therth` is *with that question in mind*. Today you say two sentences and leave the link unsaid. It serves bias awareness: the speaker lays open what may be coloring their claim, without calling it a reason.

**Clashes:** `thahum blarl` *because* and `theyom blarl` *judging by* both claim more. `tharl` would claim only that B is on your mind. A listener may still hear a reason in it, as in English.

**Rating:** possible, because it follows from what `/th/` means, but *given that* is close by.

## With a mind to

**Forms:** `thorm` (entry `reserved.standInRole.hwth`), and `thorl`, `thorth`, `thurl`, `thurm`, `thurth`

**Today:** Rejected.

**Parts:** `dorl` is *to …* and `durl` *not to …*. `/th/` is the speaker's mind, and the speaker's aim already sits there: `thovam blarl` *so that*.

**Meanings considered:**

1. *With a mind to B*, *so as to B*: something to be done, in the speaker's mind, is an aim. With `u` it is *so as not to B*, *lest*.
2. *With that instruction in mind*: the same pattern as `tharl`. For `thorth` this comes first. It is something somebody said.

**Best:** *with a mind to B*, and with `-rm`, *partly so as to B*. Example: `zuwen dahelan vebodal thorm zahelan varal buwen.` "I help Ahelan, partly so that Ahelan pays me." Today `thovam blarm` says it. The open ending serves honest claims about motives, because it admits an aim that is not the only one.

**Clashes:** The aim is the speaker's and not the subject's, as with `thovam`. After `zazozon` a listener may wrongly hear Azozon's aim. D-64 closed the aim on `/h/` and kept it on `/th/`, so this agrees with it. The root words nearby (`thohem` *if*, `thovam`) are longer by a beat.

**Rating:** possible, because *to …* plus the speaker's mind gives an aim, though `thorth` wavers between an aim and a remembered instruction.

## That heavy

**Forms:** `warth` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `/w/` tells more about the next describing word, most often how much: `welazem` *very*, and `welazer` *that much again*. `darth` is what was said, in English *so* or *that*.

**Meanings considered:**

1. *That heavy*, as heavy as what was just said shows.
2. *Heavy in that respect*: a `/w/` word that points back to a verb frames the quality by that doing (`wemowur gelazem` *big as far as muting goes*).

**Best:** *that heavy*. Example: `zalazun darowel velunexol. zarower warth garolem.` "Alazun can't lift the radio just now. It is that heavy." Today you turn it round: `zarowel garolem hahom blarl zalazun darower velunexol.` *The radio is so heavy that Alazun can't lift it.*

**Clashes:** `war` is the blank *how much?*, and `warth` adds one sound to it. In `yel war garolem …` the `yel` in front keeps them apart. `hewem blarth` after the quality is *like that*, close in meaning.

**Rating:** possible, because English *that heavy* is the same picture, but the live pointing-back word leaves a second reading.

## So heavy that

**Forms:** `warl` (entry `reserved.standInRole.hwth`), and `warm`

**Today:** Rejected.

**Parts:** As for `warth`, with the sentence still to come.

**Meanings considered:**

1. *So heavy that B*: the degree is the one that B shows.
2. *Heavy, given that B*: from the frame sense of `/w/`.

**Best:** *so heavy that B*. Example: `zarowel warl garolem zalazun darower velunexol.` "The radio is so heavy that Alazun can't lift it." Today `hahom blarl` says this, and it says so clearly.

**Clashes:** The sentence of a stand-in comes right after it. Here the describing word has to come between, because `/w/` must stand before its word. When an adverb follows (`warl hadurom …`), the listener can't tell at once whether it is the word described or the start of B. Only the rule that `/w/` needs a word settles it.

**Rating:** weak, because the meaning is easy but the order breaks how every other stand-in works.

## Confirmed, denied, disputed

**Forms:** `waorn`, `wuorn`, `wuarn` before a describing word (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `daorn` *a confirmation*, `duorn` *a denial*, `duarn` *a disputed premise*. `/w/` colors only the next word: `wevemem hadurom` *hastily, doubtfully so*.

**Meanings considered:**

1. *Confirmedly*, *disputedly*: somebody has confirmed or disputed that this word fits.
2. *In a confirming way*, *in a disputing way*: natural on `/h/`, odd before a quality.

**Best:** *disputedly* and so on. Example: `zalazun wuarn gazamam.` "Alazun is kind, though that is disputed." Today: `zalazun gazamam. zuwen vuarn darth.` *Alazun is kind. I dispute that*, which names one person who disputes it. It serves honest claims: it marks the one word that is in question, as a careful reporter does.

**Clashes:** It does not say who disputes it. `thuarn` in the same sentence would be the speaker's own dispute of the whole claim. `wuorn gazamam` could be heard as *not kind*, when it only means that somebody denies it.

**Rating:** possible, because `/w/` and the act give it, but who did the confirming or denying is left open.

## Confirms that, asks that

**Forms:** `verth` (entry `reserved.standInRole.verb`), and `vaorth`, `vuorth`, `vaerth`, `vuerth`, `vuarth` by the same rule

**Today:** Rejected. The reason given is the three guesses *does so*, *says so*, *is so*.

**Parts:** On a verb, two vowels mean accepting or rejecting: `vaorn` *confirm*, `vuorn` *deny*. `vern` is *question*. `-rth` says that the content was already said.

**Meanings considered:**

1. *Confirms that*, *denies that*, *asks that*: `vaorn darth` and `vern derth`, each in one word.
2. *Does so*: this can't be meant here, since nobody can *do* a question, and two vowels never stand for an act other than an answer.
3. *Repeats the last confirmation*: `darth` points to the last content of its kind, so `vaorth` could point to a confirmation somebody gave.

**Best:** the first. Example: `zalazun vehohel. zazozon vaorth.` "Alazun sits. Azozon confirms that." With a question: `zalazun vezuyol bazozon derl zazozon vowurol. zahelan verth.` "Alazun asks Azozon whether Azozon walks. Ahelan asks that too." Today you say `vaorn darth` and `vern derth`.

**Clashes:** `vaorn` and `vaorth` differ in the last sound. After `vaorn` the listener waits for a sentence, and after `vaorth` for none. `voerth` has no meaning, since `voern` has none.

**Rating:** possible, because the parts are clear, but the page says only `-rn` makes these verbs, and the third guess has some pull.

## States exactly, states the gist

**Forms:** `varl`, `varm`, `vorl`, `vaorl` (entry `reserved.standInRole.verb`)

**Today:** Rejected.

**Parts:** `varn` is *states*, `vorn` *commands*, `vaorn` *confirms*, each with the sentence after it. `-rl` says that the sentence is the whole content, `-rm` that it is the gist.

**Meanings considered:**

1. *States exactly B* and *states, more or less, B*: the verbs in `-rn`, with the ending pair of `darl` and `darm`.
2. *Is that B*, *is to B*, as in *the problem is that …*, *the plan is to …*: this fits a subject such as *problem*. With a person it makes no sense.
3. *Does B*, *brings B about*: loose, and `thewom` is there for causing.

**Best:** the first. Example: `zazozon varm zalazun vehohel.` "Azozon states, more or less, that Alazun sits." `vaorm` is *confirms the gist of it*. Today you say `zazozon vezuyol darm zalazun vehohel.` For the second meaning, `gobevam zarl zalazun vehohel.` *It is a problem that Alazun sits* is there. The `-rm` form serves honest claims: it marks a report as a paraphrase.

**Clashes:** `stand-in-roles.md` says that these verbs *have no such pair*, so that line would have to change. `varl` and `varn` would mean almost the same. `varal` *pays* is one vowel longer than `varl`. `voerl` has no meaning, since `voern` has none.

**Rating:** possible, because anyone who knows `varn` and `darm` will guess `varm`, but `varl` adds little and a stated rule has to go.

## Says so, or does so

**Forms:** `varth`, `zalazun vehohel. zazozon varth.` (entry `reserved.standInRole.verb`), and `vorth`, `vurth`

**Today:** Rejected, because the learner can't tell *does so* from *says so*.

**Parts:** `varn` is *states*, and `darth` is what was said. But a verb that points back is *does so*: `zazozon vehohel. zalazun vehoher.` *Azozon sits. Alazun does too.*

**Meanings considered:**

1. *Says so*: `varn darth` in one word. It matches `vaorth` *confirms that*.
2. *Does all of that*: `-r` picks up one word and `-rth` picks up everything said. So after *Azozon sees a dog in haste*, `zalazun vayeber` repeats only the seeing (so the interpreter reads it), and `varth` would take in the dog and the haste as well. This would be new and useful.
3. For `vorth`: *orders that*, or *does as told*. Both are natural, and they are opposite sides of one order.

**Best:** *says so*, *orders that*, *forbids that*, but only so that the whole row stays alike. Example: `zalazun vehohel. zazozon varth.` "Alazun sits. Azozon says so." Today you say `zazozon varn darth.` or `zazozon vezuyol darth.`

**Clashes:** Between the two guesses, the listener can't know whether Azozon sat or only spoke. That is a serious mix-up, and nothing in the sentence settles it.

**Rating:** weak, because the reason given is right here: two guesses are equally good and neither wins.

## Because I doubt it

**Forms:** `zazozon vowurol thahum blarl thevemem.` (entry `dependentStanceOnly`), and the same with words for how you know (`thebam`, `thugem`, `thomam`)

**Today:** Rejected, and accepted when a period follows `blarl`. `dependents.md` names this very sentence as not a sentence.

**Parts:** `thevemem` is *I doubt it*, and `thahum blarl` is *because*.

**Meanings considered:**

1. *Because I doubt it*, where *it* is the main sentence. But then the speaker says that Azozon walks and also doubts it.
2. *Because I have doubts*, about nothing named: sensible, but it is not how the short-reply rule works.

**Best:** *because I doubt it*, or better with *although*: `zazozon vowurol thezem blarl thebam.` "Azozon walks, although I only have it from others." Today you put the word on the claim itself: `zazozon vowurol thebam.`

**Clashes:** It pulls apart what one stance word says cleanly: the claim is first stated flat, then weakened. For a language that cares about honest claims, that is the wrong way round.

**Rating:** weak, because the first guess nearly contradicts itself and the second breaks the rule that gives the good cases.

## I state it, I question it

**Forms:** `tharn`, `thern` (entry `reserved.standInRole.hwth`), and `thorn`, `thurn`

**Today:** Rejected.

**Parts:** `varn` *states*, `vern` *questions*, `vorn` *commands*, `vurn` *prohibits*, on `/th/`, the speaker's own stand.

**Meanings considered:**

1. *I state it*, *I question it*, *I order it*, *I forbid it*: the pattern of `thaorn` *I confirm*.
2. *I am only asking*: the word at the front of a sentence already does that (`yel`), as `yal` states and `yol` orders.

**Best:** *I state it*, *I question it*. Example: `thern zazozon vowurol.` "I question whether Azozon walks." Today you say `zuwen vern zazozon vowurol.`, or `thevemem` *I doubt*.

**Clashes:** An act word opens the sentence and settles whether it is a statement, a question or an order. A second word for the same thing in the middle could contradict it (`yal … thorn`). `thern` can mean *I ask* or *I call it into question*, and these are far apart.

**Rating:** weak, because the act words already hold this job, and `thern` has two meanings, as English *question* does.

## As much as you were told to

**Forms:** `worth` (entry `reserved.standInRole.hwth`), and `werth`, `wurth`, `worl`, `werl`, `wurl`

**Today:** Rejected.

**Parts:** `dorth` is the last instruction. `/w/` says how much the next word holds.

**Meanings considered:**

1. *As hastily as instructed*: the degree that the instruction set.
2. *Hastily, as instructed*: the instruction as a frame.
3. *Too heavy to B* for `wurl`: *so heavy that not B*. It is a neat guess, but it needs two steps.

**Best:** *as much as instructed*. Example: `zahelan vezuyol bazozon dorl veruvol. zazozon worth hadurom vowurol.` "Ahelan tells Azozon to run. Azozon walks as hastily as that order asks." Today `aol blorth` *going by that instruction* says it for the whole act.

**Clashes:** Few instructions name a degree, so the listener often has nothing to measure by. A question (`werth`) gives none at all.

**Rating:** weak, because an instruction is seldom a measure, and few people would ever need it.

## Called so, agreed so

**Forms:** `warn`, `wern`, `worn`, `wurn`, `waern`, `wuern` before a describing word (covered by the row `reserved.standInRole.hwth`; only `waern` is listed, before a verb)

**Today:** Rejected.

**Parts:** `darn` *the statement*, `dern` *the question*, `daern` *an agreement*, with `/w/` on the next word.

**Meanings considered:**

1. *Statedly*: somebody has said that this word fits, perhaps the person themself.
2. *Questionably* for `wern`, *as agreed* for `waern`, *as ordered* for `worn`: each one leans on an English word and not on the parts.

**Best:** *statedly*. Example: `zalazun warn gazamam.` "Alazun is, so it is stated, kind." Today you say `zalazun gazamam thebam.` *so they say*, which marks the whole claim.

**Clashes:** An agreement or an order is about an act, and `/w/` stands on a quality or a manner. So `waern gazamam` *agreed kind* means little. `warn` and `waorn` *confirmedly* differ by one vowel.

**Rating:** weak, because only `warn` gives anything clear, and it does not say who made the statement.

## Because it is done in haste

**Forms:** `thahum blarl hadurom` (*untaught*, refused by the same row as entry 1)

**Today:** Rejected as *stance words alone*, though `hadurom` is an ordinary adverb. As a short reply it is fine: `zazozon vowurol. hadurom.` *Azozon walks. Hastily.*

**Parts:** `thahum blarl` *because*, `hadurom` *hastily*.

**Meanings considered:**

1. *Because Azozon walks hastily*: the short-reply rule, as with the say words.
2. *Because of the haste*: `thahum bladurom`, with a noun, already says that.

**Best:** *because it is done in haste*. Example: `zazozon vowurol thahum blarl hadurom.` "Azozon walks because it is done in haste." Today you say `zazozon vowurol thahum blarl zazozor vowuror hadurom.` The example is odd in both forms, and I found no better one.

**Clashes:** The main act can hardly be the reason for itself, done in some way. So the sentence is seldom one a person would say.

**Rating:** weak, because the rule gives a meaning but almost no sentence needs it.

## An instruction on `/h/`

**Forms:** `horl`, `horm` (covered by the row `reserved.standInRole.hwth`, not listed)

**Today:** Rejected.

**Parts:** `dorl` is *to …*, and `/h/` says how or when.

**Meanings considered:**

1. *In order to B*: almost everyone would guess this from *to …*.
2. *By the instruction to B*, as `horth` is *as instructed*: possible, but a listener would not get past the first.

**Best:** no good meaning. The live way for an aim is `zuwen vudurul thovam blarl zuwen vehohel.` "I leave in order to sit."

**Clashes:** The first guess is what D-64 turned down. An aim is on `/th/`, so that it is clear whose aim it is, and `hovam` was removed for that reason. The second guess would be misheard as the first every time.

**Rating:** none, because the one natural guess is a meaning that was closed on purpose.

## A named act before a verb

**Forms:** `zazozon waern vowurol.` (entry `reserved.standInRole.hwth`)

**Today:** Rejected, for its ending. It would be rejected for its place as well.

**Parts:** `daern` is *an agreement*. `/w/` belongs to the describing word right after it, and `vowurol` is a verb.

**Meanings considered:**

1. *Walks in agreement*: this is `haern`, on the letter for *how*.
2. *Agrees to walk*: this is `vaern`, the verb.

**Best:** no good meaning. Say `zazozon vaern zazozon vowurol.` "Azozon agrees to walk."

**Clashes:** No `/w/` word stands before a verb: `clause.md` leaves that open because *very* on a verb could mean how strongly, how often or how fully. Giving `waern` a meaning there would break that rule for one word.

**Rating:** none, because `/w/` has nothing to describe there, and the letters next to it already say both things a learner could mean.
