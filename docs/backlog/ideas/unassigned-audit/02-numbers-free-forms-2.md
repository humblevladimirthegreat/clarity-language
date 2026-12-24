# Unassigned forms: Numbers, free forms, part 2 of 5

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `th+70%` | *70% likely*, the same as `th+70` | strong |
| `graobal`, `graogel` (`g+#1`, `g+#3`) | *the first one*, *the first three* | possible |
| `g+#10%` | *the first 10 percent*, *the top 10 percent* | possible |
| `th+150`, `th+1,000`, `th+5e2`, `th+100.5` | *150% sure*, as in *I'm 110% sure* | possible |
| `th+70%*` | *70 points likelier than before* | possible |
| `vraogel` | *finish in the first three* | weak |
| `graol`, `graor` | *the first few*, *the first how many?* | weak |
| `thruodol` (`th#-2`) | *I can trace it back two places, and no further* | weak |
| `thruol` | no good meaning | none |

**What the group shows.** Two of the three entries bundle forms that differ in kind, and the reason given does not fit all of them.

- *"`%` would say it twice"* (entry 1) is no reason against `%`. A second way to say something is allowed, and a learner's guess at `th+70%` is right.
- *"No guessable reading"* over 100 (entry 1) is not quite true. English speakers say *110% sure*, and Ageben already has `thrabawal` *a gazillion percent sure*. The better objection is that digits are meant to be real figures.
- *"No reading composes"* (entry 3) gives two grounds. That labels carry no sign is true, but `rao` holds no label marker. That a count and a rank go on separate words only restates the rule. An amount plus a place does compose: *the first three*.
- *"No guessable reading"* for hands counted from the end (entry 2) holds up.

**How I checked.** The parser rejects every form proposed here. I checked the rest of each example sentence with a live form in its place.

## A likelihood with a percent sign

**Forms:** `zalazun vowurol th+70%.` (entry `number.reserved.stanceLikelihoodRange`)

**Today:** The parser rejects it and tells you to drop the `%`. It was left open because the digits on `/th/` are already a percent.

**Parts:** `th` is your stance on the whole claim. `ra` with digits there is how likely (`th+70`). `yo`, written `%`, closes a percent (`zogozelx g+25% vehohel.` *25% of the cats sit*). The spoken word would be `thraremoyol`, beside `thraremol`.

**Meanings considered:**

1. *70% likely*: every part says so, and it is how English writes the figure. Nothing speaks against it but the repetition.
2. *The claim is 70% true*, a partly true claim: from `yo` as a portion, as in the prefix word `grazamoyoxunugem` *a half-truth*. But `/th/` numbers say how likely, not how true, so few would guess this.
3. *0.7% likely*, a percent of a percent: only someone doing the arithmetic by rule would get there.

**Best:** *70% likely*. Example: `verulal thubom blral th+70%.` "There's a 70% chance of rain." A second: `zalazun vudurul th+0.5%.` "There's half a percent of a chance that Alazun left." Today you say `th+70` and `th+0.5`. The second example shows a real gain. `th+0.5` means half a percent, but someone who writes chances from 0 to 1 could take it for *50%*. With the `%` nobody can.

**Clashes:** None found. `zodozelx g+10% vowurol.` is *10% of the dogs walk*, a share of the dogs, and it has another role letter. `th+70` keeps its meaning. `th+70%*` differs by one mark, and in speech by one vowel (`yo`, `yu`), as `g+2%` and `g+2%*` already do. The sentence on the page that says not to add `%` would become *you may leave out the `%`*.

**Rating:** strong, because the learner who writes it means exactly this, and no other guess is close.

## A likelihood over 100

**Forms:** `zalazun vowurol th+150.`, `zalazun vowurol th+1,000.`, `zalazun vowurol th+5e2.`, `zalazun vowurol th+100.5.` (entry `number.reserved.stanceLikelihoodRange`)

**Today:** The parser rejects every value over 100. It was left open as having no guessable reading.

**Parts:** `th+N` is *N percent likely*, up to `th+100` *I'd put it at 100%*. Past the top there are already `thrawal` *certain* and the joke `thrabawal` *a gazillion percent sure*.

**Meanings considered:**

1. *More than sure*, said with a smile: *I'm 150% sure*. A chance can't pass 100%, so the listener knows the figure isn't meant literally. Against it: the lesson on exaggeration marks a joke by leaving the exponent empty (`th+1e`). With digits there, the number is a real one (`g+1e9` is a true billion). `th+150` would be the first joke made of plain digits.
2. *One and a half times as likely as usual*: news reports talk this way. But the word names no usual chance to compare with, and `th+50` is not *half as likely*. This guess loses.
3. *A slip*, such as `th+700` for `th+70`. The parser catches these now. With meaning 1 it could not.

**Best:** *150% sure*, a playful *surer than sure*. Example: `zahelan vevuyol th+110.` "Ahelan is winning, I'm 110% sure." `th+1,000` is *a thousand percent sure*. `th+5e2` is the same as `th+500`, *500% sure*, in a dress that suits a lab report better than a joke. `th+100.5` follows the same rule, but the decimal claims a precision that the joke does not have, so it looks most like a slip. Today you say `thrabawal` for the joke and `thrawal` for *certain*.

**Clashes:** No live form has this meaning, and `th+100` stays an estimate. The cost is to honest claims: figures on `/th/` are now all estimates you could be held to, and this would let in figures that are not. One odd neighbour: the parser already accepts `th+e2` and `th+e3`, which by the rule for sizes are *hundreds* and *thousands* of percent. That looks like a gap in the check, whatever is decided here.

**Rating:** possible, because English speakers would guess it, but it breaks the rule that digits are real figures and hides typing slips.

## A likelihood in points

**Forms:** `zalazun vowurol th+70%*.` (entry `number.reserved.stanceLikelihoodRange`)

**Today:** The parser rejects it with the same message as `th+70%`. The entry's reason speaks of `%` and never looks at points.

**Parts:** `yu`, written `%*`, is percentage points, *a point-scale amount or delta* (`g+2%*`). A rate of 10% that goes up two points is 12%. `ra` is the plus sign, and `th` is how likely. The spoken word would be `thraremoyul`.

**Meanings considered:**

1. *70 points likelier than before*: people use points for a change, and a likelihood is a rate that can change. Against it: the word does not say what it is measured from. The natural answer is the figure you held until now.
2. *70% likely*, as a level: the table allows an *amount* in points as well as a change. This guess gains strength when the figure is large, as in the entry's own example. At `th+10%*` almost nobody would make it.

**Best:** *N points likelier than before*. Example: `verulal th+10%* theyom blarl zugalal gagulel.` "Rain is ten points likelier, going by the gray cloud." There is no way today to say this in one stance word. You give the new figure (`th+80`) and leave the listener to compare. The idea serves honest claims and bias awareness: it says how far a piece of evidence moved you.

**Clashes:** `th+10` is *10% likely*, nearly the opposite message, and only `yu` tells them apart. A listener who misses that syllable is badly misled. A change and a level also sit badly side by side: with two stance words the earlier covers the later, so `th+10%* th+70` would come out as *ten points likelier that it is 70% likely*. The level would need a sentence of its own. The mirror, `th-30%*` *30 points less likely*, would follow. It would settle the doubt named in the entry on `th-70`, because the `%*` says that points are meant.

**Rating:** possible, because *points* suggests a change, but the starting figure is unsaid and the level is a close second guess for large numbers.

## Hands counted from the end

**Forms:** `zalazun vowurol thruodol.`, `zalazun vowurol th#-2.` (entry `number.reserved.stanceFromEnd`)

**Today:** The parser rejects any `ruo` number on `/th/`. It was left open because counting tellers from the end has no guessable reading.

**Parts:** `th#N` is your place in the chain from the event to you: `throgel` is *third-hand*. `ruo` counts back from the last place (`gruodol` *second from the end*). The last place in the chain is you.

**Meanings considered:**

1. *I can trace it back only this far*: counting starts at your end because the other end is unknown. `thruodol` is two places from the end, so the person who told you, and nobody before them. `thruogel` goes back one more, to *a friend of a friend*.
2. *From the second-to-last teller*: this turns the word into the name of a source. But a source has its own forms (`th_2`, or `thebam` with a `bl-` word), and `th#N` never picks out a person.
3. *One more hand to go after me*: the listener will pass it on. No other stance word speaks of what happens next.

**Best:** *I can trace it back two places, and no further*. Example: `zalazun thebam thruodol vudurul.` "I heard that Alazun left; I know who told me, but not where they got it." Today `zalazun thebam bleyel vudurul.` "According to someone, Alazun left" leaves the start of the chain open, and you say what you don't know in a sentence of its own. The idea would serve honest claims, since `throgel` makes you state a full count that you often don't have.

**Clashes:** No live meaning is contradicted. The danger is in the count. Many people would start with the person who told them, not with themselves, and so be one place off. `thruodol` and `throdol` also differ by one vowel, and both would be about hearsay.

**Rating:** weak, because the parts give only *second from the end*. The step to *as far back as I can trace it* has to be told, and so does where the count starts.

## Hands from the end, with no number

**Forms:** `zalazun vowurol thruol.` (entry `number.reserved.stanceFromEnd`)

**Today:** Rejected with the forms above, for the same reason.

**Parts:** `gruol` is a rank counted from the end, with no place given. On `/th/` the end of the chain is you.

**Meanings considered:**

1. *Somewhere back along the chain*: this adds nothing, since every report comes from somewhere back along the chain.
2. *Through many hands*, near the far end of a long chain: `gruol` does not say *near the end*, only that the count starts there. A rumor is already `thebar`.

**Best:** no good meaning.

**Clashes:** None to weigh. `throl`, without the `u`, is unassigned too. If the meaning proposed for `thruodol` were taken up, the blank `thruor` under a question would follow from it: *how far back can you trace it?*

**Rating:** none, because without a number the word says only which end you would have counted from.

## The first three

**Forms:** `zazozon dogozelx grazal graobal vayebel.` (entry `number.reserved.stackRao`). The row covers any role letter and any digits, so also `graogel`, `zraogel`, `hraogel`, `yraogel`, `xraogel`, and the written forms `g+#3` and `g#+3`.

**Today:** The parser makes no word of it. It was left open because *no reading composes*.

**Parts:** `ra` (`+`) is an amount: `danalx gragel` *three books*. `ro` (`#`) is a place counted from the start: `danal grogel` *the third book*. Two markers already share a word elsewhere: `ruo` (`#-`) is a place counted backward, and `roe` (`_#`) is a date. The vowel pair `ao` also has a meaning on joins: *in order, from the start* (`zazozon zalazun zahelan zaol` *Azozon, then Alazun, then Ahelan*).

**Meanings considered:**

1. *The first three*: an amount (`a`) of places from the start (`o`). It fits the join `ao` too. Against it: `ruo` works another way. There `o` is the kind of number and `u` only turns it round.
2. *Third from the start*: the mirror of `gruogel` *third from the end*, with plus for minus. This is what the pattern of `ruo` suggests, and it is a close rival. It would say only what `grogel` says, though, so a listener will look for something more in the extra vowel.
3. *From the third on*: like English *3+*, and like `zazozon zaol` *from Azozon on*. This is further off, since `ra` is not *and more* on any number word.

**Best:** *the first three*. Meaning 1 beats meaning 2, but not by much. Examples: `zeyelx graogel vavurol.` "The first three people arrive." `zazozon hraogel voguvom.` "Azozon fails the first three times." As a shout, `yraogel.` "Top three!" In front of a point, `xraogel` is *points one to three*. The entry's own sentence becomes "Azozon sees five cats, the first one of them", and `grazal graogel` *the first three of the five*. With 1 the word adds nothing to `grobal` *the first*. Today you give a range: `zeyelx grobal oel grogel vavurol.` "The first through the third arrive." That works on `/h/` as well. Before a sentence it does not: `xrobal oel xrogel` is rejected.

**Clashes:** These neighbours differ by one vowel: `gragel` *three*, `grogel` *third*, `gruogel` *third from the end*, `groegel` a date. In fast speech `graogel` could be heard as either of the first two. The parser accepts `danalx gragel grobal` (*three*, *first*), which no page teaches. A learner might try that for *the first three*, and nothing contradicts it. Two things would need a decision:

- **How it is written.** A stack writes its main marker first (`#-`, `_-`), so `+#` suits meaning 1 and `#+` suits meaning 2. The parser's row treats both as `rao`. Only `+#` should be kept.
- **The other end.** *The last three* has no partner word, because `ruo` is taken by *third from the end*. You would go on saying `gruogel oel gruobal`.

**Rating:** possible, because amount plus place gives a very common phrase, but a learner who has just met `gruogel` may well guess *third from the start*.

## The top ten percent

**Forms:** `g+#10%`, spoken `graobamoyol` (entry `number.reserved.stackRao`, whose shape allows any body after the marker)

**Today:** The parser makes no word of it. No note speaks of a percent here.

**Parts:** As above, with `yo` for a portion of the whole (`zeyelx g+10% vevuyol.` *10% of the people win*).

**Meanings considered:**

1. *The first 10 percent*, and in a ranking *the top 10 percent*: a share, taken from the start of the order.
2. *The tenth-percent place*, as a point on a scale (a percentile): `ro` alone would suggest a single place, but a plain rank takes no `%`.

**Best:** *the first (top) 10 percent*. Example: `zeyelx g+#10% vevuyol.` "The top 10 percent of the people win." There is no short way today: `g+10%` says how big the share is and not which end it comes from. It serves honest claims, since *10% of them* and *the top 10%* are very different facts.

**Clashes:** `g+10%` is any 10 percent. The rivals *third from the start* and *from the third on* fall away here, because a rank has no percent. The page says that only `ra` and `ru` numbers, and the bound `rua`, take `%`, so that rule would need `rao` added. What the things are ranked by is left to context, as with `grodol`.

**Rating:** possible. The parts give it more clearly than they give *the first three*, but it can't stand without that meaning, and it needs an addition to the `%` rule.

## In the first three, as an action

**Forms:** `vraogel`, `vraodol` (entry `number.reserved.stackRao`, whose shape allows `/v/`)

**Today:** The parser makes no word of it, for the same reason as the other `rao` forms.

**Parts:** On `/v/` a number is something done. `vradol` is *go up by two*, and `vrogel` is *take third place*. A number changes role by its first letter only, and keeps its marker and digits.

**Meanings considered:**

1. *Finish in the first three*: `graogel` carried over to `/v/`, as `vrogel` carries over `grogel`.
2. *Move up three places*: *go up by* from `ra` and *place* from `ro`. On a verb this is just as natural, since `ra` there is a change and not an amount.

**Best:** *finish in the first three*, to keep one meaning across the role letters. Example: `zazozon vraogel.` "Azozon finishes in the top three." Today you can name the exact place (`zazozon vrogel.` "Azozon comes in third").

**Clashes:** No live form has this meaning. But the two guesses describe different events. Someone who goes from tenth to seventh has moved up three places and is not in the top three.

**Rating:** weak, because the rule about role letters gives one meaning and the everyday sense of the verb gives another, so neither guess wins.

## The first few

**Forms:** `graol` (`g+#`), `graom`, and the blank `graor` (entry `number.reserved.stackRao`, whose shape allows a written stack with no digits)

**Today:** The parser makes no word of it.

**Parts:** A number with no digits gives its kind and no value: `gral` *more than one*, `gram` *a few*, `grol` *some rank*. With `-r` it is a blank: `yel danalx grar zazozon vayebel.` *How many books does Azozon see?*

**Meanings considered:**

1. *The first few*: an amount from the start, size unsaid. `graor` then asks *the first how many?*
2. *Some place near the start*: from `grol`. The word would then be about one thing and not several.

**Best:** *the first few*, and as a question *the first how many?* Example: `zazozon danalx graol vayebel.` "Azozon sees the first few books." A question: `yel danalx graor zazozon vayebel.` "How many books, counting from the first, does Azozon see?" There is no short way today.

**Clashes:** `gral` and `grol` each differ from it by one vowel. Strictly, *a few* belongs to the ending `-m`, so `graom` would be *the first few*, and `graol` *the first ones, more than one*. That is one more thing to learn.

**Rating:** weak, because the learner has to guess *the first three* before this can be guessed at all, and *some place* is still a fair reading.
