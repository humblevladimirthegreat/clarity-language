# Unassigned forms: Numbers in each role

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `h_9 blomurol` | *at 9 in the morning* (`h_9 blolerom grobal`: *at 9 on Monday*) | strong |
| `hrogel blazurom` | *for the third time that day* | strong |
| `zahelan grobal bluvayal` | *Ahelan is first in the family* (`grodol bluzahal`: *second in the school*) | strong |
| `welazem thral` | *very likely* (`welazem thrul`: *very unlikely*; `welazem gral`: *a great many*) | strong |
| `wruwul gradomol` | *almost twenty* (`wrawul`: *barely twenty*; `wuhuram`: *a full twenty*) | strong |
| `yral` | *More!* (`yram`: *A bit more!*; `yrul`: *Less!*) | strong |
| `zeyelx grobal gragel` | *the first three people* (`gruobal gradol`: *the last two*) | possible |
| `hragel blazurom` | *three times that day* | possible |

## Nine in the morning

**Forms:** `h_9 blomurol`, `h_3 blanurul`, `h_9 blolerom grobal`, `yel hrer blomurol …` (entry untaught)

**Today:** The parser prints *[at 9:00, morning]* and ties the two together. The solver concludes *at 9:00* and says it doesn't know whether it was in the morning, so the second word is lost. The time section teaches a clock time alone, on the 24-hour clock.

**Parts:** `h_9` is *at 9:00* (`h_9 zazozon vowurol.` *At 9:00 Azozon walks*). A `bl-` word completes the word right before it (`herom blamalom grogel` *in March*). `omuro` is *morning*, `anuru` is *night*, and `zolerom grobal` is *Monday*.

**Meanings considered:**

1. *At nine in the morning*, *at nine on Monday*: the `bl-` word names the stretch of time that the clock time belongs to. That is what English *in the morning* does after an hour.
2. *Nine hours into the morning*, or *nine hours from the morning*: this treats `h_9` as an amount. But the marker `re` is a label, never an amount, so the guess is weak.

**Best:** the first. Examples: `h_9 blomurol zahelan vavurol.` "At nine in the morning Ahelan arrives." `yom vavurol zawan h_9 blolerom grobal.` "Please arrive at nine on Monday." As a question: `yel hrer blomurol zahelan vavurol.` "What time in the morning does Ahelan arrive?" Today you say the two times side by side: `h_9 homurol`, or `h_9 herom blolerom grobal`. The new form is one unit, and shorter with a weekday.

**Clashes:** `hrenal` (`h_9`) and `hroenal` (`h_#9`, *on the 9th*) differ by one vowel, as they do today. One point to settle is the 24-hour clock. `h_9 blanurul` looks like *9 at night*, but the page makes `h_9` 9:00. The safe rule is that the digits keep the 24-hour reading and the `bl-` word only repeats or narrows it. Then `h_21 blanurul` is *9 at night*, and `h_9 blanurul` contradicts itself. `h_3 blanurul` *at three in the night* is fine either way.

**Rating:** strong, because hour plus part of the day is how people already say it, and each part keeps its meaning.

## For the third time that day

**Forms:** `hrogel blazurom`, `hrobal blomurol`, `hruobal blazurom`, `yel … hror blazurom` (entry untaught)

**Today:** The parser prints *[3rd, day]*, tied together. The solver drops the day. From `zahelan vozuyel hrobal blomurol.` it concludes `zahelan vozuyel hrobal.` *Ahelan sings for the first time*, which is wrong under the natural meaning.

**Parts:** `hrogel` is *for the third time*, counted from the start (`zalazun vowurol hrogel.`). A `bl-` word completes the word before it. `azuro` gives *day* (`blazurom`), and `blomurol` is *morning*.

**Meanings considered:**

1. *For the third time that day*: the `bl-` word says where the counting starts and stops. A place in an order needs a series, and the day supplies it.
2. *For the third time, and it was by day*: here the day only says when. That is what a separate time word does (`hrogel herom blazurom`), so a word tied to the number should do more.
3. *On the third day*: the words in the wrong order. A day with a rank is `blazurom grogel`.

**Best:** the first. Examples: `zahelan voguvom hrogel blazurom.` "Ahelan fails for the third time that day." `zahelan vozuyel hrobal blomurol.` "Ahelan sings for the first time that morning." As a question: `yel zahelan vozuyel hror blazurom.` "Which time that day is this, that Ahelan sings?" Today there is no short way. `hrogel herom blazurom` leaves open whether earlier days count too.

**Clashes:** `blazurom grogel` *the third day* has the same two roots in the other order, so word order carries the difference. `hrubal blazurom` *once a day* is planned, and it has another marker vowel and another digit. None else found.

**Rating:** strong, because a rank asks *third of what?* and the next word answers it. It also serves honest claims: *the first time* and *the first time today* are often confused, and the solver confuses them now.

## First in the family

**Forms:** `zahelan grobal bluvayal.`, `zahelan grodol bluzahal.`, `zahelan gruobal bluvayal.`, `yel zahelan gror bluzahal.` (entry untaught)

**Today:** The parser prints *[1st, family]*, tied together. The solver drops the family. From `zahelan grodol bluzahal.` it concludes `zahelan grodol.` *Ahelan is second*, with no limit. It fills the question *who is first in the family?* correctly.

**Parts:** `grobal` is *first*. Right after a kin number, a `bl-` word already says whose the place is: `zohoyol grodol growabal blazozon` *Azozon's second child*. `uvaya` is *family* and `uzaha` is *school*.

**Meanings considered:**

1. *First in the family*: the group is the series that the rank counts through.
2. *The family's first one*: nearly the same thing, said of a thing the family has. The noun in front tells you which.
3. After a person's name (`zahelan grodol blazozon`), *second to Azozon* or *Azozon's second*. These two really compete, and neither wins.

**Best:** the first, with a group after the rank. Examples: `zahelan grobal bluvayal vozumul.` "Ahelan, the first in the family, screams." `zahelan grodol bluzahal.` "Ahelan is second in the school." `yel zahelan gror bluzahal.` "Which place does Ahelan have in the school?" Today you add a word for *member of*: `zahelan grobal gobom bluvayal`.

**Clashes:** `growubal bluvayal` is a kin number (*a parent of the family*), two sounds longer. With a person after the rank, I would leave the form open. A measure amount and a factor take no `bl-` word (decision D-45), but neither is a rank. `zogozelx gragel bluvayal` has a count in place of the rank. It could be *three of the family's cats* or *three cats per family*, so it stays open too.

**Rating:** strong with a group, because the kin table already teaches a rank with a `bl-` word and this only drops the kin number.

## Very likely

**Forms:** `welazem thral`, `wamezem thral`, `welazem thrul`; the same degree words before other numbers with no digits: `welazem gral`, `welazem hral` (entry untaught)

**Today:** The parser prints *[very, likely]*, tied together. The reader then can't place *very* and leaves it out, and the solver concludes nothing from the sentence, not even plain `thral`. For `gral` the reader keeps *very*, and the solver concludes plain `gral`.

**Parts:** `welazem` is *very*, right before the word it grades (`welazem hadurom` *very hastily*). `thral` is *likely* and `thrul` is *unlikely*, with no figure. `gral` is *more than one* and `hral` is *several times*.

**Meanings considered:**

1. *Very likely*, *slightly likely*, *very unlikely*: the degree word does its one job.
2. *I am very sure that it is likely*: the degree would grade the speaker and not the chance. Few would tell this from the first.
3. For `welazem gral`, *a great many*. `gral` is a yes-or-no matter (*more than one*), so *very* has little to grade, but listeners will still hear *a lot*.

**Best:** *very likely*. Examples: `zalazun vudurul welazem thral.` "Alazun very likely left." `verulal thubom blral welazem thral.` "It will very likely rain." `zogozelx welazem gral vuzuvem.` "There are a great many cats." Today you must give a figure (`th+90`) even when you don't have one.

**Clashes:** `wruabal` and the other `/w/` numbers stand before digits, not here. For *many*, the page asks you to name what you measure against (`thubom zol gral` *more than usual*). `welazem gral` names nothing, but `welazem gelazem` *very big* doesn't either. I checked `thubom … thral` and found no second reading.

**Rating:** strong for `thral` and `thrul`, since both words are known and the English is the same. `welazem gral` and `welazem hral` alone would be *possible*. It serves honest claims: you can grade a chance without making up a number.

## Almost twenty, a full twenty

**Forms:** `danalx wruwul gradomol`, `wrawul gradomol`, `wuhuram gradomol`, and before an `/h/` number: `wruwul hragel` (entry untaught)

**Today:** The parser ties the first word to the number. The solver already treats `/h/` well: from `zahelan wruwul hragel vowurol.` it denies *three times* and keeps *walks*. On `/ɡ/` it concludes *some cats* from *almost three cats*, and says it doesn't know about *three*.

**Parts:** `wruwul` is *almost* and `wrawul` is *barely*, before an adjective (`zodozel wruwul gonumul vowurol.` *An almost angry dog walks*) and before a restrictor (`wruwul hual` *almost always*). `wuhuram` is *completely*. A number on `/ɡ/` stands where an adjective stands.

**Meanings considered:**

1. *Almost twenty*, just short of it; *barely twenty*, just reaching it; *a full twenty*, with none missing.
2. *Twenty, almost all of them whole*: this needs things that come in parts, so it is rare.

**Best:** the first. Examples: `zazozon danalx wruwul gradomol varuyol.` "Azozon writes almost twenty books." `zazozon danalx wuhuram gradomol varuyol.` "Azozon writes a full twenty books." `zahelan wruwul hragel vowurol.` "Ahelan walks almost three times." Today there is `gradomom` *about twenty*, which doesn't say on which side.

**Clashes:** `wruabal gradomol` is *twenty, give or take one*, and it differs in the middle of the word. `hruwul` is *almost* on the act: `zazozon hruwul vehohel.` *Azozon almost sits*. So *almost walks three times* and *walks almost three times* come out as different sentences, which is right. `wuhuram gragel` is close to plain `gragel`, which already says *exactly three*. It adds only the stress.

**Rating:** strong, because *almost* before an adjective and before *always* is taught, and a number is the next place a learner would put it.

## More!

**Forms:** `yral.`, `yram.`, `yrul.`, and the same before a call or a sentence: `yral yazozon.`, `yral yom vozuyel.` (entry untaught)

**Today:** The parser prints *more than one*, *more than one, about* and *some negative amount*. The solver has no rule for a shout and leaves it out.

**Parts:** `yragel` is *Three more!* and `yrugel` is *Three fewer!*. A number may drop its digits, and then it gives the kind and no value (`gral`, `thral`). `-m` makes it soft (`gram` *a few*).

**Meanings considered:**

1. *More!* and *Less!*: take the *three* out of *Three more!* and *more* is left.
2. *More than one!* or *Several!*: this follows from `gral`, and it is what the parser prints. But nobody shouts it, and on `/y/` the marker `ra` already means *add*.

**Best:** the first. Examples: `yral yom vozuyel.` "More! Please sing." `yral yazozon.` "More, Azozon!" `yram.` "A bit more!" (to someone pouring tea). `yrul. yom vezuyol halozum.` "Less! Please talk quietly." Today you must name an amount (`yragel`) or cheer for no end at all (`yrawal`).

**Clashes:** `yrawal` is *To infinity!*, one syllable longer. `yrawul` *Just made it!* and `yruwul` *So close!* are longer too. `yral` is close in sound to `yal`, the word that opens a statement, and only the `r` tells them apart. `yrol` *some place!* and `yrel` *some code!* give nothing to shout.

**Rating:** strong, because it is the taught shout with the figure left out. It also gives a listener an easy way to say *keep going* or *that's too much*.

## The first three

**Forms:** `zeyelx grobal gragel`, `danalx gruobal gradol`, and the other order `gradol grobal` (entry untaught)

**Today:** The parser prints *[people, 1st, three]*. The reader takes the two numbers as two separate facts about the group. The solver concludes both *two cats* and *first cats* from `zogozelx grobal gradol vezuvel.`, which is harmless.

**Parts:** `grobal` is *first*, `gruobal` is *last* (first from the end), and `gragel` is *three*. Before a kin number, a rank already limits what comes next: `grobal growamol` is *the eldest of the siblings*.

**Meanings considered:**

1. *The first three*: three of them, taken from the start.
2. *Three that are each first*, such as three winners of three races: this is what two separate facts would give. It is rare, but it is the literal reading.
3. *The first group of three*: this one competes when people come in threes.

**Best:** the first. Examples: `zeyelx grobal gragel vavurol.` "The first three people arrive." `zazozon danalx gruobal gradol vayebel.` "Azozon sees the last two books." Today you give a range: `zeyelx grobal oel grogel vavurol.` "The first through the third arrive." *The last two* needs a range from the end.

**Clashes:** The order needs a rule. `gradol grobal` could be left for meaning 2 (*two firsts*), since the count then comes before the rank. This audit's report on number forms, part 2, proposes one word for the same thing, `graogel`. That word is rejected today, while the two-word form already parses. `gradol grugel` is *two thirds*, a count and then a fraction, and it has another marker.

**Rating:** possible, because every learner will say it and be understood, but the reading *each of them first* is just as well built.

## Three times that day

**Forms:** `hragel blazurom`, `hradol blomurol`, `hragel bluburol`, `yel hrar blazurom …` (entry untaught)

**Today:** The parser ties the two together. The solver drops the day and concludes plain `hragel`. It doesn't conclude the rate `hragel hrubal blazurom`, which is right.

**Parts:** `hragel` is *three times*. The `bl-` word is the stretch, as in the section on *the third time that day*. `hrubal` is the divider (*for each*): `hragel hrubal blugorum` is *three times an hour*.

**Meanings considered:**

1. *Three times that day*, one day and one count.
2. *Three times a day*, as a rate. English says exactly this, with nothing for *per*, so many learners will mean it. But Ageben has a word for *per*, and leaving it out should leave its meaning out.

**Best:** the first. Examples: `zahelan vozuyel hradol blazurom.` "Ahelan sings twice that day." `yel hrar blazurom zahelan vowurol.` "How many times that day does Ahelan walk?" Today you say `hragel herom blazurom`, which means nearly the same.

**Clashes:** `hragel hrubal blazurom` *three times a day* is longer by one word. The planned story on *every day* and *per day* teaches that form. It should say what the short one means, or that it is wrong, because learners will leave `hrubal` out.

**Rating:** possible, because the parts give the first meaning, but the English habit pulls hard toward the second.

## Also tried

- **An act with no digits:** `zazozon dodoram vral.` *Azozon adds some to the score*, `zuvayal vral.` *The family grows*, `vrul` *shrinks*. This follows from the taught verbs and the rule for numbers with no digits. The gloss (*more than one*) is misleading.
- **`vrol`, `vrel`, `hrol`, `hrel`, `yrol`, `yrel`:** *takes some place*, *enters some code*, and so on. They follow from the rule and say almost nothing.
- **`hrul`:** *divided into some number of parts* (`zahelan dobodel hrul vozewul.` *Ahelan cuts the bread up*). It follows from `hrugel`.
- **`hrubal` alone:** `zahelan zalazun zal degodel grabal hrubal vayebel.` can only be *one cake each*. It is the taught form with `bleyel` left out. The solver then no longer concludes what each person sees.
- **Two or three:** `danalx gradol gragel gar` follows from the taught list with `gar`. `hradol hragel har` should be *two or three times* in the same way.
- **Two counts in a row:** `gradol gragel` on a noun, or `hradol hragel`. It could be *two threes*, *six*, or a correction. No guess wins.
- **A rank and a count on `/h/`:** `hragel hrodol` *three times, for the second time*. It follows from the order rule, and few would say it.
- **A number after a time word on `/h/`:** `zazozon vowurol hanurul grogel.` is not *on the third night*. The number is read as a fact about Azozon (*Azozon is third*). Say `herom blanurul grogel`.
- **A rank on a pronoun:** `zuwen grobal vowurol.` *I, the first, walk*. It follows from the rule for names, and *I walk first* is only suggested.
- **A person with a count:** `zahelan gragel.` tempts an English speaker to *Ahelan is three years old*. The parts say *Ahelan numbers three*.
- **A place with someone after it:** `zahelan vrodol bazozon.` could be *comes second to Azozon* or *second, for Azozon's sake*. Neither wins, and a plain `/b/` is the one who receives.
- **A likelihood in a request:** `yom vowurol th+70.` It is not clear whether the chance is about the walk or the request.
- **Two likelihoods or sources:** `th+70 th+90`, `th_3 th+70`, `th_3 th_4 thal` follow from the rule that the earlier covers the later, and from lists.
- **Shouts in a row and with a call:** `yregel yredol yrebal.` *3! 2! 1!* and `yalazun yrobal.` *Alazun! First!* follow from the taught shouts.
- **A number on its own under an act word:** `yel ragel.` *Three?*, `yul ragel.` They follow from the rules for short replies.
- **A `bl-` word after a number on `/z/`, `/d/`, `/v/`, `/y/` or `/x/`:** always rejected. After `/th/` the page rules it out.
- **`-n` on `/v/` and `/h/` numbers:** `vrogen`, `hragen` parse as titles, and no use came to mind.
- **A restrictor before a number:** `wual hragel` *always three times* follows from the taught place of `/w/` restrictors.

## Trouble found

- **Solver:** `zahelan vozuyel hrobal blomurol.` gives `zahelan vozuyel hrobal.` The time after a number is dropped, so *the first time that morning* becomes *the first time*.
- **Solver:** `zahelan grodol bluzahal.` gives `zahelan grodol.` The group is dropped in the same way.
- **Reader:** `zalazun vowurol welazem thral.` leaves `welazem` unplaced, and plain `thral` no longer follows.
- **Solver:** `zahelan vowurol hradol hragel har.` has no rule, so not even `zahelan vowurol.` follows.
- **Gloss:** `yral` and `vral` print *more than one*, though on these letters `ra` means *add*.
