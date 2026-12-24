# Unassigned forms: Numbers, free forms, part 4 of 5

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser refuses every form here with the same message (`specialValueMarker`). The example sentences were checked by putting a live number of the same kind in the same place (`h_#30` for `h_#e`, `vruogewal` for `vruobawal`). Those sentences all parse. The solver, the tool that works out what follows from a sentence, was not used.

Four parts come back all the way through:

- `ruo`, written `#-`, counts places back from the end: `gruodol` is *second to last*.
- `roe`, written `_#`, marks a calendar date: `h_#22,7` is *on 22 July*.
- `wa`, written `e`, with no digits after it points to the far end: `growal` is *last place*.
- `wu`, written `e-`, with no digits after it points to the near end: `growul` is *the start place*.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `groewal`, `g_#e` | *of the last day*, *of the end date* (`h_#e`: *on the last day*) | strong |
| `groewul` | *of the first day*, *of the start date* (`h_#e-`: *on the first day*) | strong |
| `zazozon thebam bl_#e vowurol` | *I hear that Azozon walks on the last day* | strong |
| `y_#e` | *Last day!* | strong |
| `gruobawal` | *umpteenth from the end* | strong |
| `xruowal`, `x#-e` | *And so, right back to the first one:* | possible |
| `gruowal`, `g#-e` | *the very first, all the way back* | possible |
| `gruowul` | *the very last, where a count back begins* | possible |
| `g~#-e-` | *somewhere among the last few* | possible |
| `g_#1e` | *on the umpteenth of never*, a joke-late date | possible |
| `g~_#e-` | *of the first days*, *around the start date* | possible |
| `g_#0e` | *with its date called off* | possible |
| `x_#e` | *Last day:*, as a heading | possible |
| `g_#3e-` | *from the year dot*, a joke-early date | weak |
| `h_#22,7e` | *on some 22 July that will never come* | weak |
| `yruowul` | *Here comes the last one!* | weak |
| `vruomowal` | *drop off the bottom of the ranking* | weak |
| `gruowamol`, `g#-e3` | *youngest sibling*, *youngest great-grandchild* | weak |
| `g_#e3` | no good meaning | none |

## The last day

**Forms:** `zazozon groewal vayebel.`, `zazozon g_#e vayebel.` (entry `number.reserved.dateSpecial`; two spellings of one word)

**Today:** Refused. The reason given is that a date names a day by its digits, so it has no far or near end. That is true of one date, but it is just as true of one rank: *third* has no far end either. `growal` means *last place* because it points into the whole series of ranks. A run of dates (a festival, a course, a month) has a last day in the same way.

**Parts:** `roe` marks a date (`zubuval g_#22,7` *the party of 22 July*). `wa` with no digits is the far end (`growal` *last place*). The `#` in the written form is the rank sign, so `g_#e` looks like *a date, last place*.

**Meanings considered:**

1. *The last day, the end date*: the far end of the run of dates being talked about. Which run it is comes from context, as with `growal`, and as `h_#12` *on the 12th* already takes its month from context.
2. *The end of time*, or *never*: from `grawal` *infinity*. But that is the amount `ra`. The rank `ro` gives a real last place, and a date is written with the rank sign.
3. *The latest date so far*: from English *latest*. Nothing in the parts says *so far*.

**Best:** *of the last day*; on `/h/`, *on the last day*. Examples: `h_#e zazozon vozuyel herom blubuval.` "On the last day of the festival, Azozon sings." `yom varuyol huvahum bl_#e.` "Please write by the end date." `zubuval g_#e vuzuvem.` "There is a party on the last day." Today you say `herom blazurom growal`, *during the last day*.

**Clashes:** `growal` is *last place* and has no `e`. `grewal` is the letter code W (`durahal grewal` *room W*), one vowel away. In writing, `g_e` is the code E and `g#e` is *last place*, each one sign away. `h_#` (`hroel`) is a date with no digits, *on some date*. `hrowal` is *for the last time*, which is about the act and not the day. All stay distinct. One limit: *the last day of July* can't be built as `h_#e,7`, since the parser wants digits in the first field. You name the month in a `herom` phrase.

**Rating:** strong, because *date* plus *last place* gives *last date* with no step left out. A plain word for an end date also serves honest claims: you can hold someone to it.

## The first day

**Forms:** `zazozon groewul vayebel.` (entry `number.reserved.dateSpecial`; also written `g_#e-`)

**Today:** Refused, for the same reason as the last day.

**Parts:** `roe` marks a date. `wu` with no digits is the near end (`growul` *the start place*, `hrowul` *for the first time*).

**Meanings considered:**

1. *The first day, the start date*: the near end of the run of dates.
2. *Today, the nearest date*: *near* taken as near to now. But `growul` is near the start of the series, never near the speaker, so this guess is weaker.
3. *The 1st of the month*: that is already `h_#1`, and a festival may well start on the 22nd.

**Best:** *of the first day*; on `/h/`, *on the first day*. Examples: `h_#e- zazozon vozuyel herom blubuval.` "On the first day of the festival, Azozon sings." `zazozon ul bl_#e- oel bl_#e varuyol.` "Azozon writes from the first day to the last." Today you say `herom blazurom growul`.

**Clashes:** `h_#1` is *on the 1st*. It names a calendar day, while the new form names a place in the run, just as `grobal` and `growul` differ. `growul` is *the start place*. `gruwul` is *just short*. `grewul`, with `re`, is not a word. None found that would mislead.

**Rating:** strong, because it mirrors the last day exactly, and a learner who has one has both.

## Hearsay about the last day

**Forms:** `zazozon thebam bl_#e vowurol.` (entry `number.reserved.dateSpecial`)

**Today:** Refused because `bl_#e` is refused. The sentence around it is sound: `zazozon thebam bl_#22,7 vowurol.` parses and is taught.

**Parts:** `thebam` says you were told. A date in the `bl-` word after it tells when the event happens (`thebam bl_#22,7`, *I'm told … on 22 July*). `_#e` is the last day, as above.

**Meanings considered:**

1. *I hear that Azozon walks on the last day*: the taught rule with the new date put in.
2. *The latest I hear is that Azozon walks*: the date taken as the time of the telling. The page on dated channels rules this out: the date belongs to the event, not to the moment you learned of it.

**Best:** *I hear that Azozon walks on the last day.* Another example: `zazozon thebam bl_#e vudurul.` "They say Azozon leaves on the last day." The same word fits wherever a `bl-` date fits: `harum bl_#e` *until the last day*, `huvahum bl_#e` *by the last day*, `henam bl_#e` *as of the last day*. Today you can only add a separate phrase, `herom blazurom growal`.

**Clashes:** `thebam blazurom` with a signed number is an offset from now (*two days ago*). A date has no sign, so the two can't be confused. `bl_e` would be a code, *according to item E*, one written sign away. None found otherwise.

**Rating:** strong, because once `_#e` is *the last day* the taught rule gives the rest. It keeps the source of the claim in view, which serves honest claims.

## A shout about the last day

**Forms:** `y_#e.` (entry `number.reserved.dateSpecial`; spoken `yroewal`)

**Today:** Refused with the other dates. `y_#22,7.` already parses, though no page shows it.

**Parts:** A number on `/y/` is shouted for what it is (`yrobal` *First!*, `yruodol` *Penultimate!*). `_#e` is the last day.

**Meanings considered:**

1. *Last day!*: the date, shouted. Everyone says this at the end of a school year or a job.
2. *Finally!*: borrowed from `yrowal`. But that word has no date in it, so the added `e` tells the listener this one is about the day.

**Best:** *Last day!* Example: `y_#e. zuwen thagom vunuvel.` "Last day! I plan to rest." The matching `y_#e-` would be *First day!* Today there is no short way: `yrowal` is only *Finally!*

**Clashes:** `yrowal` *Finally!* is one vowel away, and the two fit the same moment, so a mishearing does little harm. `yrewal` would be the letter W called out. None found otherwise.

**Rating:** strong, because it is the plain date meaning said out loud.

## The umpteenth from the end

**Forms:** `zazozon gruobawal vayebel.` (entry `number.reserved.fromEndSpecial`; also written `g#-1e`)

**Today:** Refused, but only for the digit `1`. The parser already accepts the same word with any other digit: `gruogewal` (`g#-3e`) and `g#-12e` both parse. No page teaches them. The open idea file `numeric-prefix-bodies.md` noticed this and leaned, with low confidence, towards refusing them all. The stated reason, that counting from the end *flips the landmark*, doesn't touch this form: a joke number is not a landmark.

**Parts:** A digit before an empty `wa` makes a joke number (`grobawal` *the umpteenth*, `grabawal` *a gazillion*). `ruo` counts back from the end (`gruodol` *second to last*).

**Meanings considered:**

1. *Umpteenth from the end*: put *umpteenth* where *second* stands in *second from the end*.
2. *Umpteenth, near the end*: the page calls `grobawal` a *late* place, so a learner might keep *late*. But a big number counted from the end is far from the end, and *umpteenth from the end* says so in English too.

**Best:** *umpteenth from the end*. Examples: `zazozon vruobawal.` "Azozon came in umpteenth from last." `zazozon hruobawal vowurol.` "Azozon walks, with about a gazillion walks still to go." Today `grobawul` *the gazillionth-first* is nearest, but it counts from the start.

**Clashes:** `gruobabal` is *11th from the end*. `grubawal` is *minus one gazillion*, one vowel away. `grobawal` is *the umpteenth*, also one vowel away, but that is the same small gap as between `grodol` and `gruodol`. None of them means anything close enough to mislead.

**Rating:** strong, because both halves keep their taught meaning and the English phrase is built the same way. Allowing it would also close the odd gap at the digit `1`.

## Right back to the first point

**Forms:** `xruowal zazozon vayebel.`, `x#-e zazozon vayebel.` (entry `number.reserved.discourseFromEnd`; two spellings of one word)

**Today:** Refused. The reason is that the two ends of a list already have words, `xrowal` *Finally:* and `xrowul` *Starting with:*. That says the form isn't needed, not that it has no meaning.

**Parts:** `x#-1` opens a list told backwards (*Starting with the last one:*), and `x#-2` is the next point back. `wa` is the far end, so the word marks where that backward list runs out.

**Meanings considered:**

1. *And so, right back to the first one:* the far end of a list told from the last point back. In a countdown this is the final thing you say and the first thing on the list.
2. *Finally:* copied from `xrowal`. In a countdown this is half right, since the word does close the telling. Outside one it misses that the point is the first of the list.

**Best:** *And so, right back to the first one:* Example: `xruobal zazozon vowurol. xruodol zalazun vezuvel. xruowal zahelan varuyol.` "Starting with the last one: Azozon walks. Before that: Alazun sleeps. And right back at the first: Ahelan writes." Today you have to end with `xrobal` *firstly*, or with `xrowal`, which doesn't say you have reached the first point.

**Clashes:** `xrowal` *Finally:* is one vowel away and also closes a list. `xruwul` is *just before that:*, a single step back. `xrowul` *Starting with:* names the same point when a list is told forwards. No sentence becomes readable in two ways.

**Rating:** possible, because *Finally:* is a close rival, though in a countdown both guesses land on the same sentence. It serves bias awareness and gratitude: you can trace a chain of causes or helpers back to where it began.

## All the way back to the first

**Forms:** `zazozon gruowal vayebel.`, `zazozon g#-e vayebel.` (entry `number.reserved.fromEndSpecial`; two spellings of one word)

**Today:** Refused, because counting from the end *flips which landmark the form points at*. The flip is real, but the parts do say which way it goes.

**Parts:** `ruo` counts back from the end. `wa` is, in the page's words, the far end *of what the marker measures*. The far end of a count back from the last one is the first one. The written signs agree: `g#e-` is the start, and moving the minus to give `g#-e` still points to the start.

**Meanings considered:**

1. *The very first, all the way back*: the last place you reach when you count from the end.
2. *The very last*: from `growal` *last place*, with *from the end* heard as extra weight. This is the opposite meaning, and a learner who has memorized `wa` as *last* will make this guess.

**Best:** *the very first, all the way back*. Example: `zalazun dobonol gruowal vayebel.` "Alazun looks at the very first page, having leafed all the way back." On `/h/`: `zazozon hruowal vozuyel.` "Azozon sings, the earliest time of all." Today `growul` names the same place with no sense of looking back.

**Clashes:** `growal` is *last place*, one vowel away and the opposite end. `gruwal` is *minus infinity*. `grobal` and `gruobal` (*first* and *last*) are already just as close to each other, so the language accepts that risk. The rule against two names for one end isn't a real bar: `gruobal` and `growal` already share the last place.

**Rating:** possible, because the rule gives one clear answer, but the wrong guess is common and means the exact opposite.

## The very last, where a count back begins

**Forms:** `zazozon gruowul vayebel.` (entry `number.reserved.fromEndSpecial`; also written `g#-e-`)

**Today:** Refused, for the same reason as `gruowal`.

**Parts:** `ruo` counts back from the end. `wu` is the near end, the place where a series starts (`growul` *the start place*). A count from the end starts at the last one.

**Meanings considered:**

1. *The very last*: the start place of a backward count. The two minus signs in `g#-e-` cancel out, which leaves `g#e`, *last place*.
2. *The very first*: from `growul` *the start place*, without working out the turn.

**Best:** *the very last, where you start counting back*. Example: `zalazun dobonol gruowul vayebel.` "Alazun looks at the very last page, to work back from there." Today you say `gruobal` *first from the end* or `growal` *last place*. The new word adds only the sense of standing at the end and facing back.

**Clashes:** `growul` *the start place* is one vowel away and the opposite end. `gruwul` is *just short*, also one vowel away. `gruobal` has the same referent.

**Rating:** possible, because the parts settle it, but the opposite guess is close. It should be allowed only together with `gruowal`, since each explains the other.

## Among the last few

**Forms:** `zazozon g~#-e- vayebel.` (entry `number.reserved.fromEndSpecial`; spoken `gruowum`)

**Today:** Refused with `gruowul`.

**Parts:** `-m` on an end point makes it soft (`growum` *near the start place*, `growam` *near last place*). `ruo` counts back from the end. `wu` is where that count begins, the last place.

**Meanings considered:**

1. *Somewhere among the last few*: near the place where a backward count begins.
2. *Somewhere among the first few*: from `growum`, without working out the turn.

**Best:** *somewhere among the last few*. Example: `zalazun dobonol gruowum vayebel.` "Alazun looks at a page somewhere near the end." Today you say `growam` *near last place*, or `g~#-2` *about second from the end* if you will name a figure.

**Clashes:** `growum` *near the start* is one vowel away and the opposite. `gruowum` goes well with `gruodom` *about second from the end*, which also stays near the end. `gruwum` is *nearly*.

**Rating:** possible, for the same reason as `gruowul`. The soft ending helps a little, because *from the end* and *about* together suggest *near the end* on their own.

## The umpteenth of never

**Forms:** `zazozon g_#1e vayebel.` (entry `number.reserved.dateSpecial`; spoken `groebawal`)

**Today:** Refused, because a date has *no amount to exaggerate*. That is right about amounts. But ranks have no amount either, and `grobawal` *the umpteenth* is a taught joke on a rank.

**Parts:** `roe` marks a date. A digit before an empty `wa` makes a joke number, and on a rank it is a comically late place (`grobawal` *the umpteenth*).

**Meanings considered:**

1. *On the umpteenth of never*: a comically late date, so late that nobody expects it.
2. *On the umpteenth, I forget which*: in English *the umpteenth of May* can mean a date you don't remember. The taught joke is about lateness, so this comes second.
3. *On the 1st, of all days*: the digit `1` in a date is a day (`h_#1` *on the 1st*). The empty `wa` after it should warn the listener off this.

**Best:** *on the umpteenth of never*. Example: `zazozon varal h_#1e.` "Azozon will pay on the umpteenth of never." Today there is no single word. You can say `herom blazurom grobawal`, *on the umpteenth day*, or flatly `hal` *never*.

**Clashes:** `h_#1` is *on the 1st*: dropping `wa` turns the joke into a real promise. `hrobawal` is *for the gazillionth time*, one vowel away, and is about how often. One thing to settle: `hal` denies the act, while this form only jokes about its date, so the solver should not read it as *never*.

**Rating:** possible, because the joke rule leads straight to it, but *I forget which date* and *the 1st* both pull a little. It serves honest claims: it says openly that no real date is on offer.

## Around the start date

**Forms:** `zazozon g~_#e- vayebel.` (entry `number.reserved.dateSpecial`; spoken `groewum`)

**Today:** Refused with the other dates.

**Parts:** `-m` on a date makes it fuzzy (`g~_#22` *around the 22nd*). `-m` on the start place makes it *near first place* (`growum`). `_#e-` is the first day.

**Meanings considered:**

1. *In the first days*: near the first place in the run of dates, which can only mean at or after the start.
2. *Around the start date*: fuzzy as on any date, so perhaps a day or two before.

**Best:** *of the first days, around the start date*. Example: `h~_#e- zazozon vozuyel herom blubuval.` "In the first days of the festival, Azozon sings." Today you would say `herom blazurom growum`, *during a day near the start*. The matching `h~_#e` would be *towards the last days*.

**Clashes:** `hrowum` is *near the first time*, one vowel away, and is about the act. `h~_#1` is *around the 1st* of the month. None found that would mislead.

**Rating:** possible, because the two guesses overlap but differ on whether a day before the start counts. Adding *during the festival* settles it.

## A date called off

**Forms:** `zazozon g_#0e vayebel.` (entry `number.reserved.dateSpecial`; spoken `groemowal`)

**Today:** Refused with the other dates. `h_#0`, *the zeroth*, does parse, but names no real day.

**Parts:** A `0` before an empty `wa` wipes out what the marker names: `gromowal` is a rank wiped out (*disqualified*), and `xromowal` is *Struck:*. Here the marker names a date, so the date is wiped out.

**Meanings considered:**

1. *With its date called off*: the date is struck from the calendar, as a point is struck from a list.
2. *With no date, undated*: the page also calls a wiped rank *unplaceable in the series*, so a thing with a wiped date can't be placed in time. This is the result of the first meaning, so the two mostly agree.
3. *Never*: too strong. Only the date is wiped, not the event.

**Best:** *with its date called off*. Example: `zubuval g_#0e vuzuvem.` "There is a party whose date has been called off." As a shout, `y_#0e.` would be *The date is off!* Today you need a second sentence for this.

**Clashes:** `gromowal` is *disqualified*, one vowel away: `zubuval gromowal` is a party struck from a ranking. `h_#0` is *on the zeroth*. On `/h/` the form is awkward, since *Azozon walks on a cancelled date* leaves open whether the walk happens. It works best on a noun or as a shout.

**Rating:** possible, because *struck* and *undated* compete, though they lead to nearly the same picture. It serves honest claims: the plan stands, and the speaker says outright that there is no date for it.

## Last day, as a heading

**Forms:** `x_#e zazozon vayebel.` (entry `number.reserved.dateSpecial`; spoken `xroewal`)

**Today:** Refused with the other dates. `x_#22,7 zazozon vowurol.` parses, but no page teaches a date as a heading.

**Parts:** `x_` with a code opens a sentence under a label (`x_12`, *Item 12:*). A date is written the same way with `#` added, so `x_#22,7` would head a diary entry, *22 July:*. `_#e` is the last day.

**Meanings considered:**

1. *Last day:* the heading of the last entry in a diary, a log or a travel plan.
2. *Finally:* copied from `xrowal`. The last entry is also the last point, so the two often fit the same place.

**Best:** *Last day:* Example: `x_#e zazozon vowurol.` "Last day: Azozon walks." Today you would use `xrowal` *Finally:*, which says the list is ending but not that a day is meant.

**Clashes:** `xrowal` *Finally:* is one vowel away, and a mishearing does little harm. `x_e` is *Item E:*, one written sign away. `h_#e` in front of a sentence is *on the last day*, which dates the event, while a heading only labels the entry.

**Rating:** possible, because the date part is clear but the use of any date as a heading is itself untaught, and *Finally:* is near.

## Since the year dot

**Forms:** `zazozon g_#3e- vayebel.` (entry `number.reserved.dateSpecial`; spoken `groegewul`)

**Today:** Refused with the other dates.

**Parts:** A digit before an empty `wu` on a rank is a comically early place (`grobawul` *the gazillionth-first*). `roe` marks a date. The digit counts the joke units, so `3` is three of them.

**Meanings considered:**

1. *From the year dot*: a comically early date, so ages ago.
2. *At the crack of dawn on the 3rd*: the digit in a date is a day, and *early* can be early in the day.
3. *Far too soon*: early can also be early for the purpose.

**Best:** *from the year dot*, three times over. Example: `zubuval g_#3e- vuzuvem.` "There is a party from three times as long ago as the year dot." With the digit `1` (`g_#1e-`) it is simply *from the year dot*. Today you can use a fuzzy date, or a large count of years before now.

**Clashes:** `g_#3` is *of the 3rd*. `grogewul` is *the three-gazillionth-first*, one vowel away. No live meaning is contradicted.

**Rating:** weak, because *early* doesn't say early compared with what, and the digit `3` pulls towards the 3rd of the month.

## A 22 July that never comes

**Forms:** `zazozon vayebel h_#22,7e.` (entry `number.reserved.dateSpecial`; spoken `hroedodotherewal`)

**Today:** Refused: a date takes no empty `wa`, with digits before it or without. A rank with two fields does take the same ending in the parser (`g#2,3e`), but no page says what it means there.

**Parts:** `h_#22,7` is *on 22 July*. An empty `wa` after digits makes a joke number, late or huge. The ending sits on the month, the last field given, while the year is left unsaid.

**Meanings considered:**

1. *On some 22 July that will never come*: the day and month hold, and the joke falls on the missing year.
2. *Late on 22 July, by the end of the day*: `wa` is the far end, and a date covers a whole day. A person setting a deadline could well guess this. But after digits an empty `wa` is a joke number, never an end point.
3. *Every 22 July, over and over*: from *a gazillion times*. That needs the amount marker `ra`.

**Best:** *on some 22 July that will never come*. Example: `zazozon varal h_#22,7e.` "Azozon will pay on 22 July, some year or never." Today you need a second sentence to make the joke.

**Clashes:** `h_#22,7` is a real date, and the only difference is `wa` before the last letter. That is a costly slip: a listener who misses it hears a firm promise. The second guess, *by the end of 22 July*, is also a firm promise, and so means the opposite.

**Rating:** weak, because the joke has to jump to a year nobody said, and the closest rival is a serious deadline.

## Here comes the last one

**Forms:** `yruowul.` (entry `number.reserved.fromEndSpecial`)

**Today:** Refused with `gruowul`.

**Parts:** On `/y/` the end points are cheers: `yrowal` *Finally!* and `yrowul` *(finally, we're) starting!* `ruo` counts back from the end, so `wu` is the last place, where a backward count begins.

**Meanings considered:**

1. *Here comes the last one!*: a cheer on reaching the last place, in line with `gruowul`.
2. *The countdown starts!*: the starting cheer `yrowul` plus *from the end*.
3. *Starting!*: from `yrowul` alone, with the turn missed.

**Best:** *Here comes the last one!* Example: `yruowul. zazozon vowurol.` "Here comes the last one! Azozon walks." Today you say `yruobal.` *Last!*, or `yrowal.` *Finally!*

**Clashes:** `yrowul` *starting!* is one vowel away and nearly the opposite. `yruwul` is *So close!*, also one vowel away. A shout has no sentence around it to sort out which was meant.

**Rating:** weak, because the last place and the start of a countdown are both fair guesses, and a lone shout gives no help in choosing.

## Drop off the bottom of the ranking

**Forms:** `vruomowal.` (entry `number.reserved.fromEndSpecial`; also written `v#-0e`)

**Today:** Refused with the other end points. `vruomol`, *come in zeroth from the end*, does parse.

**Parts:** `vromowal` is *disqualify*, or with no object *be disqualified*: the rank is wiped out. `ruo` counts from the end. Zero from the end is the place just past the last one.

**Meanings considered:**

1. *Be disqualified*: the same as `vromowal`. A place that is gone is gone from whichever end you count, so *from the end* adds nothing.
2. *Drop off the bottom of the ranking*: past the last place, with no place left. It differs from `vromowal` in that nobody ruled you out.
3. *Do away with last place*, so that nobody is ranked last: a kind idea, but the word wipes the rank of whoever takes it, not the place itself.

**Best:** *drop off the bottom of the ranking*. Example: `zazozon vruomowal.` "Azozon has dropped off the bottom of the list." Today you say `zazozon vromowal.`, which sounds like a ruling against Azozon.

**Clashes:** `vromowal` *be disqualified* is one vowel away and is the first guess of most learners. `vrumowal` is *leave a residue that won't wipe out*, also one vowel away.

**Rating:** weak, because the guess that comes first makes the extra vowel empty, and the better meaning has to be told.

## The youngest of a generation

**Forms:** `zazozon gruowamol vayebel.`, `zazozon g#-e3 vayebel.` (entry `number.reserved.fromEndSpecial`; the second is spoken `gruowagel`)

**Today:** Refused by the special-value rule, though these two have digits after `wa` and so are not special values. They are generation numbers. The same number with a digit in front, `g#-1e0`, is refused by another row (`number.reserved.kinFromEnd`), because a relative can be the closest but there is no farthest one to count back from.

**Parts:** On a rank, `wa` with digits is a generation: `growamol` (`e0`) is *sibling*, `growabal` (`e1`) *child*, and `growagel` (`e3`) *great-grandchild*. `ruo` counts from the end, and `gruobal` before a kin number is *the youngest* (`zohoyol gruobal growabal blazozon` *Azozon's youngest child*).

**Meanings considered:**

1. *Youngest sibling*, *youngest great-grandchild*: `gruobal growamol` pressed into one word.
2. *Farthest cousin*: the kin rule says the number measures closeness, so counting from the end should give the most distant relative of that generation. No such person is fixed.
3. On `/x/`, *the points of this level, last one first:* `xrowamol` is the points of the current level taken as a whole. A whole has no direction, so this is only a guess.

**Best:** *youngest sibling* and *youngest great-grandchild*. Example: `zalazun gruowamol blazozon vowurol.` "Alazun, Azozon's youngest sibling, walks." Today you say `gruobal growamol`, in two words.

**Clashes:** It bends the kin rule. A kin number with no closeness digit counts as `1`, so `g#-e0` ought to equal `g#-1e0`, and birth order has its own word in front. `gruomowal` (the wiped rank) and `gruowamol` differ only in the order of two syllables. `growamol` *sibling* is one vowel away, but there a mishearing loses only *youngest*.

**Rating:** weak, because *youngest* is an easy guess in a family sentence, but the number would then mean birth order here and closeness everywhere else.

## A date with a bare power

**Forms:** `zazozon g_#e3 vayebel.` (entry `number.reserved.dateSpecial`; spoken `groewagel`)

**Today:** Refused. The neighbouring row `number.reserved.dateExponent` refuses a date with digits and a power (`h_#22,7e3`), because no page says which field a power would scale.

**Parts:** `wa` with digits is a size on an amount (`grawagel` *thousands*) and a generation on a rank (`growagel` *great-grandchild*). `roe` marks a date, which has neither a size nor generations.

**Meanings considered:**

1. *A date thousands of days off*, or *thousands of years*: from *thousands*. The word gives no unit and no direction, so each listener picks their own.
2. *The same date three generations on*: from the rank. Nothing says whose generations are counted.
3. *Of the year 3000*: the digit read as a year. A year is its own field, written `2026`.

**Best:** no good meaning.

**Clashes:** Not reached, since no candidate stands. The neighbours are `growagel` *great-grandchild* and `grawagel` *thousands*, each one vowel away, and they pull in two directions.

**Rating:** none, because a power needs something to scale or a line of generations to step along, and a date has neither. The reason in the row for its neighbour holds here too.
