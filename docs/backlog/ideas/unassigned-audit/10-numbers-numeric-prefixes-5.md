# Unassigned forms: Numbers, numeric prefixes, part 5 of 5

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

A numeric prefix is a number built onto the front of a root with `x`: `drobaxobewom` is *a first draft*. The page's rule is that any free number may stand there. The word then names the kind, at that value, and a minus number says the kind **lacks** that structure. Every form below is rejected today when it stands before a root.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `druobawaxobewom` | *an umpteenth-to-last draft* (the end is nowhere in sight) | strong |
| `grubamoyoxunugem` | *a fact with a tenth missing* | strong |
| `drobayezaxobewom` | *a one-and-a-halfth draft*, in between the first and the second | strong |
| `druwagexabowam` | *a gathering that isn't thousands strong* | possible |
| `drozamoyoxobewom` | *a halfway draft* (`drobamoyoxuhunam`: *a top-ten-percent team*) | possible |
| `druobamoyoxuhunam` | *a bottom-ten-percent team* (of drafts: one in the last tenth of the run) | possible |
| `druobayezaxobewom` | *a draft in between the second-to-last and the last* | possible |
| `druowaxonom` | *the story as far back as it goes* | possible |
| `druowuxobewom` | *the very endpoint draft, where counting back begins* | weak |
| `druobawuxobewom` | *a draft a gazillionth away from being the last* | weak |
| `druwamoxabowam` | *a gathering not in single figures* | weak |
| `gruomowaxobewom` | no good meaning | none |

I looked in the design decisions and the rejected ideas. No decision there turns down any of these forms.

## Umpteenth from the end

**Forms:** `zruobawaxobewom`, `zruobadowaxazulam` (entry `numeric.reserved.rankFromEndSpecial`)

**Today:** Rejected. The reason given is that a free special value on `#-` has no reading. For this kind that reason is out of date: the parser accepts the free forms `gruogewal` (`#-3e`) and `gruobadowal` (`#-12e`), and rejects only `gruobawal` (`#-1e`).

**Parts:** `ruo` counts a place back from the end (`druodoxobewom`, *a second-to-last draft*). A digit with a bare `wa` after it is a joke number (`drobawaxobewom`, *an umpteenth draft*). `obewom` is *draft*.

**Meanings considered:**

1. *An umpteenth-to-last draft*: put *umpteenth* where *second* stands in *second-to-last*. A big number counted back from the end is far from the end, so the joke is how much is still to come.
2. *Yet another "final" draft* (the file named *final_final_v12*): a good joke, and English *my umpteenth last draft* says it. But no other `ruo` word counts how many last ones there were. It loses to the taught pattern.

**Best:** *umpteenth-to-last*, a comic place far from the end. Example: `zalazun druobawaxobewom varuyol.` "Alazun writes an umpteenth-to-last draft." In other words, she is nowhere near done. More digits only make the joke bigger, as in `zrabadowaxazulam` *a twelve-gazillion mess*: `zruobadowaxazulam` is *a twelve-gazillionth-to-last mess*. There is no way to say this before a root today. `drobawaxobewom` jokes about how many drafts came before, not how many are left.

**Clashes:** One vowel away are `drobawaxobewom` (*umpteenth*) and `drubawaxobewom` (*minus-gazillion*). `drobawuxobewom` (*umpteenth-first*) is also a comic early place, but it is measured from the start. No ordinary word is spelled this way. The page on counting from the end says `#-` takes no exponent without digits, *because the two ends are already* `#e` *and* `#e-`. A joke number is not an end: the page on hyperbole says the place *is still finite*. So the reason does not reach this form, but the sentence would have to change, and free `gruobawal` should open with it.

The earlier idea `numeric-prefix-bodies.md` leans, with low confidence, toward rejecting `#-3e` to match `#-1e`. I would go the other way and allow both.

**Rating:** strong, because *second-to-last* and *umpteenth* are both taught and the new word simply joins them.

## A share that is missing

**Forms:** `zrubayoxezuyol` (entry `numeric.reserved.minusSize`)

**Today:** No word. It was left open because the minus could mean *lacks* or could mean *a negative portion*, and the two were thought to compete.

**Parts:** `ru` before a root says the kind lacks something (`drudoxabewom`, *one-sided commitment*: it lacks its two sides). `yo` makes the number a portion of the kind (`grazamoyoxunugem`, *a half-truth*). `unugem` is *fact*.

**Meanings considered:**

1. *The kind with N percent missing*: `ru` *lacks*, and the thing lacked is *ten percent of the kind*. In everyday talk *minus ten percent* also means *ten percent less*, so both roads lead to the same place.
2. *The opposite of the kind, to that degree* (*a half-lie*): this takes the minus as a direction. Nothing else before a root works that way, apart from the joke deficit `zrubawaxazulam`.
3. *Not a ten-percent one, but some other portion*: this follows the pattern of `drubadoxezuyol`, *a dialogue without a twelve-part structure*. It is possible on paper, but nobody has a reason to say it.

**Best:** *the kind, short by N percent*. Examples: `zemunam grubamoyoxunugem.` "The message is a fact with a tenth missing." `zahelan drubamoyoxabewom vayebel.` "Ahelan sees a commitment with ten percent held back." Today you say `zemunam granamoyoxunugem.` *The message is 90 percent a fact.* The amount is the same, but that sentence looks at what is there and the new one looks at what was left out.

**Clashes:** Without `yo`, `grubamoxunugem` (`-10`) is a fact *without a ten-part structure*. With `ra`, `grabamoyoxunugem` is only *a tenth of a fact*, so the one vowel matters a lot. After a noun, a minus number divides (`zogozelx grudol`, *half of the cats*), but the page already says that this stops before a root. `-0%` (*nothing missing*) and more than 100% have no sensible use. No ordinary word is spelled this way.

**Rating:** strong, because the two meanings that were thought to compete turn out to be one. It serves honest claims and bias awareness: it names what was left out of a true-sounding message.

## In between two ranks

**Forms:** `zrobayebaxezuyol` (entry `numeric.reserved.rankDecimalPercent`), and the free `g#1.1`, `g#1.5`

**Today:** No word before a root. The free number is accepted (`zalazun dobewom g#1.5 varuyol.` parses), but no page says what it means. It was left open because no page teaches it.

**Parts:** `ro` is a place counted from the start (`drobaxobewom`, *a first draft*; `drodoxobewom`, *a second draft*). `ye` is the decimal point (`dradoyezaxonom`, *a story in two and a half parts*).

**Meanings considered:**

1. *The place part of the way from one rank to the next*: 1.5 is halfway from first to second. English has this in *the 1.5 generation* and in *floor seven and a half*.
2. *Version 1.1* or *section 1.1*: the English habit. Ageben gives this to the label with separate fields (`z_2,1`, *version 2.1*), and a place inside a place takes a comma (`g#2,3`, *seat 2 in row 3*).

**Best:** *in between those two ranks*. Example: `zalazun drobayezaxobewom varuyol.` "Alazun writes a one-and-a-halfth draft." It is more than the first and not yet the second. `#1.1` is just after the first, and `#0.5` is something before the first proper one. The free number follows: `zalazun dobewom g#1.5 varuyol.` is *Alazun writes the draft that goes in between the first and the second*. Today you can only call it a first draft or a second one.

**Clashes:** `drabayezaxobewom` (`+1.5`) is a draft *in one and a half parts*, and `drebayezaxobewom` (`_1.5`) is a draft *with the code 1.5*. The version guess does little harm, since a draft called 1.1 also sits between 1 and 2. None found otherwise.

**Rating:** strong, because a number between one and two on a scale of ranks can only be a place between them. It lets people admit an in-between stage instead of rounding it up.

## Not at that size

**Forms:** `zruwagexolamal` (entry `numeric.reserved.minusSize`)

**Today:** No word. It was left open because *lacks* and *a negative size* compete.

**Parts:** `ra` + `wa` + a digit is a size with no count (`drawagexadowem`, *a voice of thousands*). `ru` before a root is *lacks*. The nearest live form is `zruwageyagexobeval` (`-3e3`), the puzzle *without a 3,000-piece structure*. `abowam` is *gathering*.

**Meanings considered:**

1. *Not thousands strong*: `ru` does here what it does in `-3e3`, with the size in place of the exact count.
2. *Minus thousands of the kind*, a shortfall: free `gruwagel` is *negative thousands*, and `zrubawaxazulam` is *a minus-gazillion mess*. It makes some sense with *debt*, and none with *love* or *gathering*.
3. *Without any three-part structure at all*: `ruwa` alone is *void of* (`zruwaxevemul`), and in the sister form `zruwudoxewum` the digit after `ruwu` counts parts (*as-if a pair*). A learner who has just met that form could guess this.
4. *One-in-thousands*, a rare one: after a noun, a minus number divides. The page says it doesn't before a root.

**Best:** *the kind, but not on that scale*. Example: `zazozon druwagexabowam vayebel.` "Azozon sees a gathering that isn't thousands strong." Today you say the opposite with `drawagexabowam` (*a gathering of thousands*) and have to deny the whole sentence to correct it.

**Clashes:** Drop the digit and `druwaxabowam` is *void of gathering*. Add `ya` and a digit and it is an exact count. Swap `wa` for `wu` and the digit counts parts. None of these contradicts it, but the family is crowded. The word also doesn't say whether the real size is smaller or larger. People will hear *smaller*.

**Rating:** possible, because the rule and the closest live word both point to it, but guesses 2 and 3 each have a live form behind them. It is good for toning down an inflated claim about size.

## Not in single figures

**Forms:** `zruwamoxolamal` (entry `numeric.reserved.minusSize`)

**Today:** No word, for the same reason as the form above. Its plus twin (`zrawamoxolamal`, `+e0`) isn't a word before a root either: the page says a kind *has no ones band*.

**Parts:** `wa` + `mo` is the size *ones*, from 1 to 9 (free `grawamol`). `ru` is *lacks*.

**Meanings considered:**

1. *Not in single figures*, so ten or more: this is the form above with the smallest size.
2. *A kind with nothing in it*, or something about zero: `mo` is the digit zero, and most learners will hear it that way first. `drumoxabowam` and `drumowaxabowam` are both about zero.

**Best:** *more than a handful*, and only if `+e0` first gets the meaning *a handful of the kind*. Example: `zazozon druwamoxabowam vayebel.` "Azozon sees a gathering that isn't in single figures." Today you can say `drawabaxabowam` (*a gathering of tens*).

**Clashes:** `drumowaxabowam`, with the same syllables in another order, is what remains of a gathering that cannot be wiped out. The free pair `grawamol` and `gramowal` is already taught as a near miss, so this would add a second one.

**Rating:** weak, because it denies a size that the page says no kind has, and the zero in it pulls the ear elsewhere.

## A place given as a percent

**Forms:** `zrobayoxezuyol` (entry `numeric.reserved.rankDecimalPercent`)

**Today:** No word before a root. The free number is rejected too (`g#1%`), under the rule that only `ra` and `ru` numbers take a percent. The page on amounts mentions *top / bottom N%* rank bands but gives no form for them.

**Parts:** `ro` is a place counted from the first. `yo` is a percent of a whole. For a rank, the whole is the run from first to last. `uhunam` is *teamwork* or *team*.

**Meanings considered:**

1. *The place N percent of the way from the first to the last*: 50% is halfway, and a small figure is near the top. So `#10%` is *top ten percent*.
2. *The Nth percentile*, as on a test: there the 90th is near the top, so the numbers run the other way. Ageben ranks start from the first, which decides it, but a reader used to test scores will slip.
3. *Partly a first one*: `yo` before a root is usually *this much of the kind* (`grazamoyoxunugem`, *a half-truth*). The `ro` speaks against it.

**Best:** *N percent of the way down the ranking*. Examples: `zalazun drozamoyoxobewom varuyol.` "Alazun writes a halfway draft." `zazozon drobamoyoxuhunam vayebel.` "Azozon sees a top-ten-percent team." There is no way to say either in one word today.

**Clashes:** `drazamoyoxobewom` (`+50%`) is *half a draft*, something that is only partly a draft. `drozamoxobewom` (`#50`) is *a fiftieth draft*. One question to settle: is `#10%` the exact place, or everything down to it? *Top ten percent* wants the second, and *halfway* wants the first. The rule that a rank takes no percent would have to change, for the free number as well.

**Rating:** possible, because the halfway meaning is easy, but the percentile habit points the other way for teams and scores. It helps with bias awareness: *halfway down the ranking* is a fairer claim than *good* or *bad*.

## A percent counted from the end

**Forms:** `zruobayoxezuyol` (entry `numeric.reserved.rankDecimalPercent`)

**Today:** No word before a root. The free `gruobayol` is rejected under the same percent rule.

**Parts:** `ruo` counts back from the last (`druobaxobewom`, *a last draft*), and `yo` is a percent of the whole run.

**Meanings considered:**

1. *N percent of the way back from the last*: near the end of a run, or near the bottom of a ranking.
2. *The last ten percent of the thing itself*, such as the end of one dialogue. English says *the last ten percent of the work* all the time. But a rank before a root places the whole kind in a run. It never cuts a piece off one thing.

**Best:** *in the last N percent*, or *bottom N percent* for a ranking. Examples: `zalazun druobamoyoxobewom varuyol.` "Alazun writes a draft from the last tenth of the run." `zazozon druobamoyoxuhunam vayebel.` "Azozon sees a bottom-ten-percent team." There is no way today.

**Clashes:** `druobamoxobewom` (`#-10`) is *a tenth-to-last draft*. The form depends on the one above and should open or stay shut with it. The question of place or band is the same.

**Rating:** possible, because it follows the form above exactly, but guess 2 is what English speakers most often want to say.

## In between two ranks, from the end

**Forms:** `zruobayebaxezuyol` (entry `numeric.reserved.rankDecimalPercent`), and the free `g#-1.1`, `g#-1.5`

**Today:** No word before a root. The free number is accepted (`gruobayebal`), and no page gives its meaning.

**Parts:** `ruo` counts back from the last, and `ye` is the decimal point, as in `dradoyezaxonom` (*a story in two and a half parts*).

**Meanings considered:**

1. *In between the last and the second-to-last*: the same idea as `#1.5`, counted back.
2. *Just after the last one*, an extra added at the end: some will hear *a bit past the last*. But the count runs backward, so a larger number is always further from the end.

**Best:** *in between the second-to-last and the last*. Example: `zalazun druobayezaxobewom varuyol.` "Alazun writes a draft in between the second-to-last and the last." There is no taught way today.

**Clashes:** `drobayezaxobewom` has the same number from the start, and `drubayezaxobewom` (`-1.5`) is a draft *without a one-and-a-half-part structure*. None is close in meaning.

**Rating:** possible, because it can be worked out for certain, but the listener has to count backward and split a step at once. It should open together with `#1.5`.

## The far end, counted from the end

**Forms:** `zruowaxobewom` (entry `numeric.reserved.rankFromEndSpecial`)

**Today:** Rejected, and so is the free `gruowal`. The note on the free form says that counting from the end *flips which landmark the form points at*, so nobody could guess it.

**Parts:** `ruo` counts back from the end. A bare `wa` is the far end of the count (`growal`, *last place*; `drowaxonom`, *a story in its final form*). `onom` is *tale*.

**Meanings considered:**

1. *As far back as it goes*: start at the end, go to the far end, and you are at the beginning.
2. *The very last, the last of the last*: the ear adds *from the end* to *last place* and hears the end twice.
3. *Age-old*: a story you can count back through forever. This is the first meaning with a little poetry added.

**Best:** *the kind as far back as it can be traced*. Example: `zahelan druowaxonom vebal.` "Ahelan hears the story as far back as it goes." Today you say `drowuxonom` (*a story in its first form*). The new word would add only the point of view: you stand at the present end and look back.

**Clashes:** `drowaxonom` (*final form*) differs by one vowel and means the opposite end. That is a real risk in speech. The page also says outright that `#-` has no landmark of its own, so that sentence would have to go. No ordinary word is spelled this way.

**Rating:** possible, because the first meaning follows strictly from the parts, but the second guess is close behind and lands on the opposite end. The note is half right: the meaning can be worked out, but not safely guessed.

## The near end, counted from the end

**Forms:** `zruowuxobewom` (named by the same row, `numeric.reserved.rankFromEndSpecial`, though not among the entry's spellings)

**Today:** Rejected, as above.

**Parts:** A bare `wu` is the near end of the count (`growul`, *the start place*; `drowuxonom`, *a story in its first form*). `ruo` counts back from the end.

**Meanings considered:**

1. *The end itself, where counting back begins*: this is strict, but it is the same place as `#e`.
2. *The first form*: `wu` with a rank has always meant the start, so many will hear that.

**Best:** *the very endpoint of the kind*. Example: `zalazun druowuxobewom varuyol.` "Alazun writes the endpoint draft." Today you say `drowaxobewom` (*a draft in its final form*).

**Clashes:** `drowuxobewom` (*first form*) is one vowel away and means the opposite end.

**Rating:** weak, because the syllable that marks the start would have to name the end, and nothing is gained over `#e`.

## A hair from the end, as a joke

**Forms:** `zruobawuxobewom` (named by the same row, though not among the entry's spellings)

**Today:** Rejected, as above, though the parser accepts the free form with a larger digit (`g#-3e-`).

**Parts:** A digit with a bare `wu` is a joke-sized small number. On a rank it is a comic early place (`drobawuxobewom`, *an umpteenth-first draft*). `ruo` counts back from the end.

**Meanings considered:**

1. *A gazillionth away from being the last*: the mirror of *umpteenth-first*, right up against the end.
2. *Comically early*: `wu` on a rank is taught as *early*, and some will keep that.
3. *Umpteenth-to-last*: said quickly in English, *umpteenth-last* is the other joke, the one `druobawaxobewom` should have.

**Best:** *all but the last, and really the last this time*. Example: `zalazun druobawuxobewom varuyol.` "Alazun writes a draft that is a gazillionth away from the last." There is no single word today.

**Clashes:** It differs by one vowel from the strong form `druobawaxobewom`, which jokes about the opposite: far from done against almost done.

**Rating:** weak, because the pattern gives it a meaning, but a listener has to work out which way *early* points and may land on the opposite.

## A wiped rank, counted from the end

**Forms:** `gruomowaxobewom`, `gruomowuxobewom` (named by the same row, though not among the entry's spellings)

**Today:** Rejected, as above.

**Parts:** `mo` + `wa` after a rank wipes the rank out (`gromowaxobewom`, *a disqualified draft*). `ruo` counts back from the end.

**Meanings considered:**

1. *Disqualified, counting from the end*: a draft with no place has none from either side, so `ruo` adds nothing.
2. *Struck from the bottom of the list*: this needs a place, and the form has just removed it.

**Best:** no good meaning. Say `gromowaxobewom` (*disqualified*).

**Clashes:** `grumowaxobewom` (*what remains of a draft that cannot be wiped out*) is one vowel away.

**Rating:** none, because a rank that has been wiped out can't be counted from anywhere.
