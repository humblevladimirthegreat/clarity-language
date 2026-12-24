# Unassigned forms: Numeric prefixes, part 2 (margins, dates, and sizes under ten)

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zroebathebaxorebem` (`_#1,1` + kind) | *a 1 January promise*: the kind that belongs to that day of the year | strong |
| `zroexorebem` (`_#` + kind) | *a dated promise*: it has a date, which is not named | strong |
| `zrawamoxadowem` (`+e0` + kind) | *a voice of a few*: the kind in single figures, one to nine | strong |
| `zroebaxezuyol` (`_#1` + kind) | *a first-of-the-month talk* | possible |
| `zroedodotherethedomodovoxagom` (`_#22,7,2026` + kind) | *the 22 July 2026 plan*: the one fixed by that date | possible |
| `zrawubaxonom` (`+e-1` + kind) | *part of a story*: less than a whole one, how much left open | possible |
| `gruazayoxunugem` (`+-5%` + kind) | *a fact, give or take five percent* | possible |
| `zruabaxezuyol` (`+-1` + kind) | *a dialogue, give or take one part* | possible |
| `zruadoyuxuruyol` (`+-2%*` + kind) | *research with a margin of two points* | possible |
| `zruabawaxudowom` (`+-1e` + kind) | *a forecast, give or take a gazillion* (a joke) | possible |
| `zruaxudowom` (`+-` + kind) | *a forecast with some margin* | weak |
| `zruawaxudowom`, `zruawuxudowom`, `zruawagexegayal` | *give or take anything*, *give or take a hair*, *give or take thousands* | weak |
| `zrawumoxolamal` (`+e-0` + kind) | the same as `+e0`: *in single figures* | weak |
| `zroewaxorebem` (a date with an exponent) | no good meaning | none |

**What the group shows.**

- **Dates are the best find.** A label before a kind already makes the code part of the kind (`drebadoxurahal` *room-12*). A date is a label with a calendar order, so the same step gives *a 1 January promise*. Entry 2 says only that it "has no job yet", and I found no recorded reason against a job.
- **The reason in entry 3 does not hold.** It says "a kind has no band below tens". But the page teaches `drabaxadowem` *a single voice*, and the parser accepts `dramoyezaxonom` *half a story* by the same rule that gives *a story in two and a half parts*. So a kind can have a size under ten, and even under one. Only the *band* is missing.
- **Margins are the hardest.** A free plus-or-minus number always bounds another number (`wruabal grazal` *five, give or take one*). Before a kind there is no other number, so the kind itself has to be the thing that is give or take. That works, but what the margin counts depends on the kind.

**The earlier idea.** `docs/backlog/ideas/numeric-prefix-bodies.md` gives none of these forms a meaning. It is about glosses and a few rejections of number words. I agree with its first point, that a gloss of `+-1e` must keep the gazillion, and the idea *give or take a gazillion* below would need it. Its example `gruabawal` is out of date: a margin on `/ɡ/` is now refused (D-99).

**The seam.** Each of these forms can also take `mx` in place of `x`. It means *approximately*, as in `dragemxezuyol` *a roughly three-part dialogue*, and needs no meaning of its own. It is useful on a date (*a dance around 22 July*), and adds little to a margin.

## A kind that belongs to a day of the year

**Forms:** `zroebathebaxorebem`, `zroedozathebadoxewal`, `zroedodotheremxudurol`: a day and a month before a kind (entry `numeric.body.calendarMarker`)

**Today:** The parser gives no word. The entry says that a calendar-ordinal body "has no job yet". The number itself is live after a noun: `dorebem groebathebal` is *a promise dated 1 January*.

**Parts:**

- `roe` with a day and a month is a date (`h_#22,7` *on 22 July*).
- A number before `x` says what kind of thing it is, not how many.
- A label before `x` makes the code part of the kind (`drebadoxurahal` *room-12*, beside `durahal g_12` *the room numbered 12*).
- `orebe` on `-m` is *promise*, and `ewa` on `-l` is *present*.

**Meanings considered:**

1. *a 1 January promise*, the kind of promise that goes with that day, any year: it follows from the label rule word for word. No year is named, so the day comes round again, as in English *a 25 December present*.
2. *the promise made on 1 January*, one single event: this is what the free date after the noun says. The two would differ exactly as *room-12* and *the room numbered 12* do.

**Best:** *the kind that belongs to that day of the year*.

- `zalazun droebathebaxorebem varuyol.` "Alazun writes a 1 January promise", which is a New Year's resolution.
- `zazozon droedozathebadoxewal balazun vewal.` "Azozon gives Alazun a 25 December present."

Today you can say `zalazun dorebem g_#1,1 varuyol.`, a promise that carries the date. There is no way to make the day part of the kind. The form gives the language a plain way to name yearly customs, such as a day of thanks.

**Clashes:** None in meaning. The neighbours by sound are:

- `drebathebaxorebem` (`_1,1`), *promise 1-1*, a code. Only `e` against `oe` tells them apart, as with *at 9:00* (`h_9`) and *on the 9th* (`h_#9`), which are taught as a pair.
- `drobathebaxorebem` (`#1,1`), a rank inside a rank.

The word does not say whether the thing is made on that day, is for that day, or is about it. The free date leaves the same thing open.

**Rating:** strong, because *room-12* gives the whole pattern and English says it the same way.

## A dated thing

**Forms:** `zroexorebem`, `zroexezuyol`: the date marker with no digits (untaught; the parser refuses it, and the pattern of entry `numeric.body.calendarMarker` asks for digits, so no entry covers it)

**Today:** The parser gives no word and names no reserved shape. The free number is live: `zazozon dorebem groel varuyol.` parses, with a date that is not filled in.

**Parts:**

- `roe` is the date marker.
- A marker with no digits leaves the value unnamed. Before a kind, `zrexubewal` is *a coded sample*, a thing that bears a code, with the code unnamed.

**Meanings considered:**

1. *a dated promise*, a thing that bears a date, with the date unnamed: the exact twin of *a coded sample*.
2. *a calendar kind*, a thing that has to do with calendars: looser, and `zrexubewal` is not *a sample about codes*.

**Best:** *a dated X*. Example: `zazozon droexorebem varuyol.` "Azozon writes a promise with a date on it." Today you say `zazozon dorebem groel varuyol.`, which no page explains. The form serves honest commitment, since a promise with a date can be checked.

**Clashes:**

- `droxorebem` (`#` with no digits) parses as a promise of some rank. No page I read teaches it.
- `drexorebem` is *a coded promise*.
- `drowaxonom` (`#e`) is *a story in its final form*.

Each is one or two sounds away, and none is close in meaning.

**Rating:** strong, because the label twin `_xROOT` teaches the step already and only the marker changes.

## A kind in single figures

**Forms:** `zrawamoxolamal`, `zrawamoxadowem`, `zrawamoxegayal` (entry `numeric.reserved.onesBand`)

**Today:** The parser gives no word. The entry and the page both say that "a kind has no ones band". The page states this and gives no reason for it.

**Parts:**

- `rawamo` is the body of the free number `grawamol`, *ones*, some amount from one to nine.
- The same body with a larger digit is live before a kind: `drawabaxadowem` *a voice of tens*, `drawagexadowem` *a voice of thousands*.
- `adowe` is *voice* and `egaya` is *group*.

**Meanings considered:**

1. *a voice of a few*, the kind in single figures: this is the next step down in a row the page already teaches (*thousands*, *hundreds*, *tens*).
2. *a single voice*, since ten to the power zero is one: this needs arithmetic, and the free `grawamol` is not *one*. `drabaxadowem` already says *a single voice*.

**Best:** *the kind at a size of one to nine*. Examples:

- `zazozon drawamoxadowem vebal.` "Azozon hears a voice of a few", a handful of people speaking as one.
- `zazozon drawamoxegayal vayebel.` "Azozon sees a group in single figures", a small group.

Today you must give a number (`dragexegayal` *a group of three*) or an approximate one with `mx`. There is no way to say *under ten* and stop. That is the honest choice when you did not count. On a root with nothing to count, such as `olama` *love*, the word is as odd as *a love of thousands* is, and no worse.

**Clashes:** None in meaning. By sound there are two:

- `dramowaxadowem` (`+0e`), *a voice wiped out*, has the same two syllables in the other order (`mowa` for `wamo`). A slip would turn *a few* into *none at all*.
- `dramoxadowem` (`+0`), *an emptied voice*, is one syllable shorter.

The free numbers `gramowal` and `grawamol` already carry the same risk, and the page on numeric prefixes sets them side by side.

**Rating:** strong, because the page's own list of sizes leads straight to it, and the stated reason against it is not true of the live words.

## A first-of-the-month kind

**Forms:** `zroebaxezuyol`, `zroebaxaral`: a day with no month (entry `numeric.body.calendarMarker`)

**Today:** The parser gives no word, for the same reason as above. This is the spelling the entry lists.

**Parts:** `roe` with one digit group is a day of the month (`h_#12` *on the 12th*), and context gives the month. `x` makes it part of the kind. `ara` on `-l` is *money*.

**Meanings considered:**

1. *a first-of-the-month talk*, the kind that comes on the 1st of any month: a kind has no context to take a month from, so the month stays open.
2. *the talk of the 1st*, this month: a learner who remembers that "context gives the month" could think so. But that is one dated event, and the free date after the noun says it (`dezuyol g_#1`).

**Best:** *a first-of-the-month X*. Example: `zazozon droebaxaral balazun varal.` "Azozon pays Alazun the first-of-the-month money", such as rent or wages. Today `zazozon daral g_#1 balazun varal.` gives the money a date, and does not say that it comes every month.

**Clashes:**

- `drobaxaral` (`#1`) is *first-class money*, and `drobaxezuyol` *a first-class talk*. The word for *1st* in English pulls a learner toward this one, and the two differ by one vowel.
- `drebaxezuyol` (`_1`) is *talk #1*.

**Rating:** possible, because the parts give it, but *this month* and *first-class* are both near guesses.

## The one fixed by its full date

**Forms:** `zroedodotherethedomodovoxagom`: a day, a month and a year before a kind (entry `numeric.body.calendarMarker`)

**Today:** The parser gives no word. The free date with a year is live after a noun.

**Parts:** `roe` with three fields is a full date (`h_#22,7,2026`). `x` makes it part of the kind. `ago` on `-m` is *plan*.

**Meanings considered:**

1. *the 22 July 2026 plan*, the version known by that date: a code before `x` names an item in a series (*sample #1*), and here the date is the name.
2. *a plan for that day*: just as near for a plan or a forecast. The parts do not choose between *made on* and *made for*.

**Best:** *the one known by that date*. Example: `zazozon droedodotherethedomodovoxagom vayebel.` "Azozon sees the 22 July 2026 plan." Today you say `zazozon dagom g_#22,7,2026 vayebel.`, and the difference is small. It helps an honest claim, since you say which version of a changing thing you mean.

**Clashes:** None found. I checked the code `drebadoxagom` (*plan 12*) and the free date after the noun. The word is long, eleven syllables before the root.

**Rating:** possible, because the date is clear but *made on* and *made for* compete, and a kind with only one day in it is hardly a kind.

## Part of a thing, how much left open

**Forms:** `zrawubaxolamal`, `zrawubaxonom`, and with other digits `zrawudoxolamal`, `zrawuvoxadowem` (entry `numeric.reserved.onesBand`)

**Today:** The parser gives no word. The reason given is that a kind has no band below tens.

**Parts:**

- `rawu` with a digit is a size below one. By the band rule, the free `grawubal` runs from a tenth up to one, and `grawudol` from a hundredth up to a tenth. No page I read shows either word, but the parser accepts both.
- A band before a kind gives its size with no count (*a voice of thousands*).
- The parser accepts an exact size under one before a kind: `dramoyezaxonom` *half a story*. The page teaches the step above it, `zradoyezaxonom` *a story in two and a half parts*.
- `axono` is *story*.

**Meanings considered:**

1. *part of a story*, more than a trace and less than the whole: this stands to *half a story* as *a voice of thousands* stands to *a 3,000-part voice*. It is the size without the count.
2. *true only in part*, on a root such as `unuge` *fact*: the percent body does this with a number (`gradomoyoxunugem` *a fact by a fifth*). On a fact the two guesses come to the same thing.
3. *a tiny story*, whole but small, as *micro-* is in English: a rival for `e-3` and `e-6`, which a learner may know as *milli-* and *micro-*. It is not close for `e-1`, since a tenth is not tiny.

**Best:** *a fraction of X, how much left open*. With `e-1` it is *part of*, and with `e-2` and below it is *a sliver of*. Examples:

- `zuwen thevum drawubaxonom vebal.` "I remember hearing part of a story."
- `zemunam grawubaxunugem.` "The message is partly a fact."

Today you must commit to an amount (`dramoyezaxonom` *half a story*). This is a real gain for bias awareness. *I heard only part of it* is one of the most useful things to be able to admit, and you seldom know the exact share.

**Clashes:** There are three close neighbours:

- `zruwubaxadowem` (`-e-1`) is *a quasi-single voice*. There the digit counts parts, and here it would be a power of ten. A learner who knows only the *quasi-* pair could read the digit wrongly.
- `drawuxonom` (`+e-`) is *the grain of a story*, its smallest unit. It is one syllable shorter.
- `drabawuxonom` (`+1e-`) is *a gazillionth of a story*, with the same syllables in another order. It is also a small amount, so a slip does little harm.

**Rating:** possible, because *half a story* leads to it, but the taught table of free bands stops at ones, and *quasi-single* reads its digit another way.

## A kind, give or take some percent

**Forms:** `gruazayoxunugem`, `zruazayoxudowom` (entry `numeric.body.plusMinusMarker`)

**Today:** The parser gives no word. The entry says that a plus-or-minus body "has no job yet".

**Parts:**

- `rua` with digits is a margin, *give or take N*. With `yo` it is a percent of the thing it stands before (`wruazayol` before a count of 100 is ±5).
- `yo` before a kind gives a portion of the kind (`grazamoyoxunugem` *a half-truth*).
- `unuge` on `-m` is *fact*, and `udowo` on `-m` is *forecast*.

**Meanings considered:**

1. *a fact, give or take five percent*: the free margin grades the word right after it, and here the root comes right after it.
2. *a forecast whose figure may be five percent off*: the same words, but the margin falls on the figure in the forecast and not on how much of a forecast it is. English reads *a ±5% forecast* this way.

On a fact the two meet. On a forecast, a price or a temperature the second wins, because those kinds have a figure of their own.

**Best:** *X, give or take N percent*. Examples:

- `zemunam gruazayoxunugem.` "The message is a fact, give or take five percent."
- `zazozon druazayoxudowom vezuyol.` "Azozon tells a forecast that is good to within five percent."

Today `zemunam granazayoxunugem.` says *the message is 95 percent a fact*, which claims an exact share. For the forecast, you must name a figure and put `wruazayol` before it. The form serves honest claims very directly: the doubt is part of the word, and cannot be dropped when someone repeats it.

**Clashes:** `grazayoxunugem` (`+5%`) is *a fact by five percent only*, so hardly a fact at all. One vowel, `ra` against `rua`, turns *almost all true* into *almost all false*. The minus twin `gruzayoxunugem` is open too (row `numeric.reserved.minusSize`), and it would stand just as close.

**Rating:** possible, because the English guess is right at once, but the neighbour with nearly the opposite meaning is a real cost.

## A kind, give or take N

**Forms:** `zruabaxezuyol`, `zruabaxegayal`, `zruadoxudowom` (entry `numeric.body.plusMinusMarker`)

**Today:** The parser gives no word. This is the spelling the entry lists.

**Parts:**

- `rua` with digits is a margin (`dogozelx wruabal grazal` *five cats, give or take one*).
- Plain digits before a kind count its parts (`dragexezuyol` *a three-part dialogue*).
- `ezuyo` is *dialogue* and `egaya` is *group*.

**Meanings considered:**

1. *a dialogue, give or take one part*, one more or one fewer than it should have: this joins the two rules. It is natural for a kind with a known size, such as a group you know. It is less so for a dialogue, which has no usual number of parts.
2. *a forecast with a margin of two*: on a kind that states an amount, the margin counts in the units of that amount, as a free margin does.
3. *a group whose size goes up and down by one*: possible, but a margin says what you do not know, not what changes.

**Best:** *X, give or take N*, where N counts parts, or the kind's own units if it states an amount. Examples:

- `zalazun druabaxegayal vayebel.` "Alazun sees the group, give or take one."
- `zazozon druadoxudowom vezuyol.` "Azozon tells a forecast, give or take two."

Today you need a figure first: `zalazun degayal wruabal grazal vayebel.`, with *five, give or take one*. There is no way to say *the group, give or take one* when the usual size goes without saying.

**Clashes:**

- `drubaxegayal` (`-1`) is the minus twin: a group that lacks the one-part structure.
- `drudoxabewom` (`-2`) is *one-sided commitment*, where `druadoxabewom` would be *commitment, give or take two*.
- `drabaxegayal` (`+1`) is *a single group*.

All are one vowel away, and all are live. The meanings are far enough apart that the sentence usually shows which was meant.

**Rating:** possible, because *give or take one* is clear, but the listener must work out from the root what the one counts.

## A kind with a margin in points

**Forms:** `zruadoyuxuruyol`, `zruadoyuxezuyol` (entry `numeric.body.plusMinusMarker`)

**Today:** The parser gives no word. A plain percentage-point body before a kind (`zrageyuxezuyol`) is a separate open entry, `numeric.body.percentPoints`.

**Parts:** `rua` is the margin and `yu` is percentage points (`wruadoyul g+40%` *40 percent, give or take two points*). `uruyo` on `-l` is *research*, and *survey* is one of its listed English words.

**Meanings considered:**

1. *a survey with a margin of two points*: this is how English talks about polls.
2. *a dialogue that is two points off being a dialogue*: this makes no sense, and nobody would say it.

**Best:** *X whose figures hold to within N points*. Example: `zazozon druadoyuxuruyol vayebel.` "Azozon sees research with a margin of two points." Today you can put the margin only on a figure in percent, as in `zogozelx wruadoyul g+40% vehohel.` The form serves honest claims, since you can state the margin when you mention the survey and not only when you quote a number.

**Clashes:** One rule stands in the way. A free margin in points needs a figure in percent or points right after it. Before a kind there is only the root, so the rule would need an exception for kinds that report percents. No spelling near it is live.

**Rating:** possible, because it is exactly right for a survey or a poll and means nothing on most other roots.

## Give or take a gazillion

**Forms:** `zruabawaxudowom` (entry `numeric.body.plusMinusMarker`)

**Today:** The parser gives no word. The free number is refused too: `wruabawal grazal` is no margin, and `gruabawal` is turned away because `/ɡ/` takes none.

**Parts:** `rua` is the margin. `bawa` is *one gazillion*, the joke number, and before a kind it exaggerates (`drabawaxazulam` *a gazillion-mess*).

**Meanings considered:**

1. *a forecast, give or take a gazillion*: a joke about a claim that says nothing. English has the same joke.
2. *a forecast a gazillion times over, up or down*: nobody would mean this.

**Best:** *X, give or take a gazillion*. Example: `zazozon druabawaxudowom vezuyol.` "Azozon tells a forecast, give or take a gazillion." There is no way today. It is a friendly way to laugh at false precision, your own included.

**Clashes:** `drubawaxudowom` (`-1e`) is *a minus-gazillion forecast*, a comic shortfall. It is one vowel away, and it is a joke too, so a slip costs little. The page says that joke bodies read as their free numbers do, and this one has no free number to lean on.

**Rating:** possible, because the joke lands at once, but it would be the only joke number that lives before a kind and nowhere else.

## A kind with some margin

**Forms:** `zruaxudowom`, `zruaxezuyol`, `gruaxunugem`: the margin marker with no digits (untaught; the parser refuses it, and the pattern of entry `numeric.body.plusMinusMarker` asks for digits)

**Today:** The parser gives no word and names no reserved shape. The free margin with no digits (`wrual`) is refused as well.

**Parts:** `rua` is the margin. A marker with no digits leaves the value unnamed (`zrexubewal` *a coded sample*).

**Meanings considered:**

1. *a forecast with some margin*, how much not said, and on a fact *more or less a fact*: this follows the pattern of *a coded sample*.
2. *a thing that goes both ways*: `+` alone before a kind is *multi-* (`zraxehaham`) and `-` alone is *de-* (`vruxonom`). Together they could be *done and undone*. This guess comes from the same table, so it is as near as the first.

**Best:** *X, give or take*. Example: `zazozon druaxudowom vezuyol.` "Azozon tells a forecast with some margin." Today you can use the approximate seam only with a number, as in `dragemxezuyol`.

**Clashes:** `druwaxudowom` (`-e`) is *a void of forecast*, and `gruwaxeguyom` is *void of hope*. Said aloud, `rua` and `ruwa` are nearly the same, since the tongue makes a light `w` between `u` and `a`. *More or less a fact* and *void of fact* must not sound alike.

**Rating:** weak, because two guesses compete and the word sounds like its near opposite.

## Give or take anything, a hair, or thousands

**Forms:** `zruawaxudowom` (`+-e`), `zruawuxudowom` (`+-e-`), `zruawagexegayal` (`+-e3`) (entry `numeric.body.plusMinusMarker`)

**Today:** The parser gives no word. The free forms `wruawal` and `wruawul` are refused before a number, and so is a margin with a power of ten.

**Parts:** `rua` is the margin. `wa` alone is the far end, without limit (`grawal`). `wu` alone is the near end, a hair (`grawul`). `wa` with a digit is a size band (`grawagel` *thousands*).

**Meanings considered:**

1. *a forecast, give or take anything*, *a forecast exact to a hair*, *a group, give or take thousands*: each joins the margin to a live value.
2. *essence* and *grain* with a margin, since `rawa` and `rawu` mean those before a kind: this leads nowhere.

**Best:** the first set. Example: `zazozon druawuxudowom vezuyol.` "Azozon tells a forecast that is right to a hair." There is no way today to say this inside the noun.

**Clashes:** Each sits beside a word with `ru` in place of `rua`, and in two cases the neighbour is live:

- `druwuxudowom` is *a quasi-forecast*, against *a forecast right to a hair*.
- `druwaxudowom` is *a void of forecast*, against *a forecast, give or take anything*.
- `druwagexegayal` is open (row `numeric.reserved.minusSize`).

The first pair is nearly opposite in how much trust it asks for.

**Rating:** weak, because the parts can be added up, but no free margin works this way and the live neighbours sound almost the same.

## The other spelling of single figures

**Forms:** `zrawumoxolamal` (entry `numeric.reserved.onesBand`)

**Today:** The parser gives no word. The free `grawumol` parses, and I found no page that says what it means.

**Parts:** `rawu` with a digit is a power of ten below one, and `mo` is zero. Ten to the power minus zero is ten to the power zero, which is the ones band.

**Meanings considered:**

1. *in single figures*, the same as `zrawamoxolamal`: this is what the arithmetic gives.
2. *just under one, nearly a whole X*: `wu` points downward, so a learner may feel this. But *part of an X* (`e-1`) already covers every size from a tenth up to one, so there is no room between the two.
3. *a small X that will not go to zero*: `-0` before a kind has that sense (`drumoxaram`). But there the minus is on the number, and here it is on the power.

**Best:** *in single figures*, as a second spelling. Example: `zazozon drawumoxadowem vebal.` "Azozon hears a voice of a few." You would say `zazozon drawamoxadowem vebal.` for the same thing, if that form is given its meaning.

**Clashes:** `dramowuxadowem` (`+0e-`) is *a voice sterile down to its grain*, with the syllables in another order. `drumowuxadowem` (`-0e-`) is a micro-residue. Neither has the same meaning.

**Rating:** weak, because the meaning is sound arithmetic, but nobody would think of *minus zero* when they want to say *a few*.

## A date with an exponent

**Forms:** `zroewaxorebem`, `zroewaxezuyol` (`_#e`), `zroedodotherewagexorebem` (`_#22,7` with an exponent) (entry `numeric.body.calendarMarker`)

**Today:** The parser gives no word. The free forms are refused too (rows `number.reserved.dateSpecial` and `number.reserved.dateExponent`), because a date has no far end and no amount to scale.

**Parts:** `roe` is a date. `wa` and `wu` are the far and the near end of an amount or a rank, or a power of ten when digits follow.

**Meanings considered:**

1. *a last-day promise*, the kind that belongs to the end of the calendar: a calendar has no last day, and `drowaxonom` (`#e`) already gives the final form of a kind.
2. *a promise of the thousandth 22 July*: no part says that an exponent counts years.

**Best:** no good meaning. I tested the reason given for the free forms, and it holds: a date names a day and does not measure anything.

**Clashes:** `drowaxorebem` (`#e`) is *a promise in its final form*. Any meaning for `droewaxorebem` would stand one vowel away from it.

**Rating:** none, because an exponent has nothing in a date to work on.
