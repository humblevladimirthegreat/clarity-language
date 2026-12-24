# Unassigned forms: Measures, percent, time, ranges, numeric prefixes

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `veruvol bunobam grazal hrubal blugorum` | *runs five miles an hour* | strong |
| `zahelan gadahom blozerom gradol` | *Ahelan is two meters tall* (`guburom blovuvam gradomol`: *twenty years old*) | strong |
| `h_#1 blamalom` | *on the first of the month* (`h_#1 blamalom grogel`: *on the first of March*) | strong |
| `x_#22,7` before a sentence | *22 July:*, as the heading of a diary entry or a log | strong |
| `hradol hrugel` | *two times out of three* | strong |
| `hual h_9` | *every day at nine* (`hual h_#1`: *on the first of every month*) | possible |
| `hrazamoyol` | *half the time* | possible |
| `zazozon danal v_#22,7` | *Azozon dates the book 22 July* | possible |

A clock time, a rank or a count with a time after it (`h_9 blolerom grobal`, `hrogel blazurom`, `hragel blazurom`) also came up here. The report on numbers in each role has them, so *Also tried* only adds a remark.

## Speed: a distance per hour

**Forms:** `zahelan veruvol bunobam grazal hrubal blugorum.`, `zahelan bunobam grazal hrubal blumurom veruvol.`, `yel bunobam grar hrubal blugorum zahelan veruvol.`, `zahelan bunobam grazal hrugel blugorum veruvol.` (entry *untaught*)

**Today:** The parser prints *[mile, five], [divided by one, hour]*. No page puts a measure before the divider. The pages show it only after a number of times (`hragel hrubal blugorum`) and after a number of things (`dogozelx gragel hrubal bleyel`). The solver drops the hour and concludes `zahelan veruvol bunobam grazal.` *Ahelan runs five miles.* That is wrong: at five miles an hour, she may run only one mile.

**Parts:** `bunobam grazal` is *five miles* (`zazozon bozerom gradol vowurol.` *Azozon walks two meters*). `hrubal` is *divided by one*, and with a `bl-` word it is *per* (`zazozon vowurol hragel hrubal blugorum.` *three times an hour*).

**Meanings considered:**

1. *Five miles per hour*: the taught *per* phrase, with a distance where the number of times stood. This is what English *per* does too.
2. *Five miles in total, once an hour* (a lap of five miles each hour): possible in theory. But the taught form with a number of cats already gives the amount to each member, and this follows it.

**Best:** *five miles an hour*. Example: `zahelan veruvol bunobam grazal hrubal blugorum.` "Ahelan runs five miles an hour." As a question: `yel bunobam grar hrubal blugorum zahelan veruvol.` "How many miles an hour does Ahelan run?" As a request: `yom hrubal blugorum bunobam gradol vowurol.` "Please walk two miles an hour." There is no taught way today to say how fast someone goes, except with words like `huvugom` *quickly*.

**Clashes:** `bunobam grazal` alone is the whole distance, and `hragel hrubal blugorum` counts times. With `hrugel` for `hrubal` the parts give *five miles every three hours*, which fits the planned `hrudol blazurom` *every two days*. The same phrase works for pay: `zazozon duberelx grazal hrubal blugorum balazun varal.` *Azozon pays Alazun five pounds an hour.* None found.

**Rating:** strong, because it is a taught phrase with a new amount in it, and the need is an everyday one.

## How tall, how old, how heavy

**Forms:** `zahelan gadahom blozerom gradol.`, `zahelan guburom blovuvam gradomol.`, `zodozel garolem bluberem grazal.`, `yel zahelan gadahom blozerom grar.`, `zazozon dodozel garolem blawobam gradomol vayebel.` (entry *untaught*)

**Today:** The parser prints *height [meter, two]*, with the measure tied to the adjective. The pages teach this only in a ranking: `zahelan zazozon zol gadahom blozerom gradol.` *two meters taller than Azozon*. The solver concludes `zahelan gadahom.` *Ahelan is tall.*

**Parts:** `gadahom` is *tall*, as a describing word. A `bl-` measure right after it says how much of that quality is in play. `zol` is what makes it a gap between two people, so without `zol` no second person is there to measure from.

**Meanings considered:**

1. *Two meters tall*: the height itself. It follows from taking the comparison away.
2. *Two meters too tall*, or *two meters taller* than someone we were talking about: the sense the learner met first. But nothing in the sentence compares.

**Best:** *is two meters tall*. Examples: `zahelan guburom blovuvam gradomol.` "Ahelan is twenty years old." `zazozon dodozel garolem blawobam gradomol vayebel.` "Azozon sees a twenty-pound dog." `yel zohahal gadahom blozerom grar.` "How many meters high is the house?" The nearest taught form is `zodozel gozerom gradol` *a two-meter dog*, which the page calls rare and which doesn't say whether that is height or length.

**Clashes:** With `zol` the same words are a gap, and `zol` is always heard. With a tie (`zahelan zazozon zoel gadahom blozerom gradol.`) it would be *equally tall, at two meters*. With a feeling or a state the measure would be how long and not how much: `zahelan guzemel blugorum gragel.` tempts to *sleepy for three hours*. So the meaning should be kept to qualities that the unit measures.

One rule must be added. A dog can be two inches tall and not be tall. So the measured form should not lead to *is tall*, *is old* or *is heavy*. The solver concludes it today.

**Rating:** strong, because each part keeps its job, and the taught ranking shows the word order. It also serves honest claims, since it gives the figure in place of a judgment such as *tall* or *old*.

## A date inside a named month

**Forms:** `zazozon varal h_#1 blamalom.`, `yom varal h_#1 blamalom grogel.`, `zazozon varal h_#22,7 blovuvam g_1962.`, `zahelan vozuyel h_#1 blovuvam.` (entry *untaught*)

**Today:** `h_#1` is spoken `hroebal`. The parser prints *[date 1, month]*, with the month tied to the date. The solver keeps the date and concludes `zazozon varal h_#1.` *Azozon pays on the 1st*, which is right. It doesn't connect `h_#1 blamalom grogel` with `h_#1,3`.

**Parts:** `h_#9` is *on the 9th*, and the page says that context gives the month. `blamalom` names the month, and `amalom` with a rank is a month by its number (`zamalom grogel` *March*). A `bl-` word right after an `/h/` word completes it.

**Meanings considered:**

1. *On the first of the month*, *on the first of March*: the month completes the date.
2. *On the first, for a month*: a length of time. A length needs an amount after the unit, and there is none here.

**Best:** *on the first of the month*. Example: `zazozon varal h_#1 blamalom.` "Azozon pays on the first of the month." With the month named: `yom varal h_#1 blamalom grogel.` "Please pay on the first of March." With `blovuvam` it is a day of the year: `h_#1 blovuvam`, *on the first day of the year*. Today you say `h_#1,3`, where you must know that the second number is the month.

**Clashes:** `h_#1` alone stays *on the 1st*. `h_1 blamalom`, with a clock time, would be *at one o'clock in the month*, and nobody would say it. In speech the two differ by one vowel (`hrebal`, `hroebal`), as they do today. One loose end: `h_#22,7 blamalom` names the month twice.

**Rating:** strong, because *the first* of a month is the only thing the parts can add up to.

## A date as a heading

**Forms:** `x_#22,7 zuwen vunuvel.`, `x_#22,7 verulal.`, `x_#22,7,2026 zuwen vowurol hragel.` (entry *untaught*)

**Today:** `x_#22,7` is spoken `xroedodotherel`. The parser prints it as a label in front of the sentence, and the reader takes it as a word that links sentences. The solver concludes that the speaker rests, and nothing about when. The fourth report on free number forms (`04-numbers-free-forms-4.md`) noticed that this parses, and proposed `x_#e` *Last day:*, but gave this form no section.

**Parts:** `x_` with a code opens a sentence under a label (`x_12`, *Item 12:*). `_#` makes the digits a date (`h_#22,7` *on 22 July*).

**Meanings considered:**

1. *22 July:*, a heading for what follows. It is `x_12` with a date for the label.
2. *On 22 July*, saying when it happens. But that is `h_#22,7`, and `/x/` stands outside the sentence.

**Best:** *22 July:* as a heading. Example: `x_#22,7 zuwen vunuvel.` "22 July: I'm resting." In a log: `x_#22,7,2026 zuwen vowurol hragel.` "22 July 2026: I walk three times." With `-r` it points back, as `x_12` does: *as in the entry for 22 July*. Today a diary has no taught form for its headings.

**Clashes:** `h_#22,7` dates the event. The heading dates the entry, so the entry can tell of something older. A page should say this, since most entries are about the same day. A clock time can't join in: `x_15,30` already reads as item 15,30, because clock times and codes share `_`. None found besides.

**Rating:** strong, because a dated label is what the parts say, and diaries look like this everywhere. It serves gratitude and reflection, since a daily journal is where people do both.

## So many times out of so many

**Forms:** `zahelan vevuyol hradol hrugel.`, `zahelan hradol hrugel vevuyol.`, `zahelan vevuyol hrabal hrudomol.`, `yel hrar hrugel zahelan vevuyol.` (entry *untaught*)

**Today:** The parser prints *two, divided by three* as two separate adverbs. The solver takes them one by one and concludes `zahelan vevuyol hradol.` *Ahelan wins twice*, and also `zahelan vevuyol hrugel.` *wins every third time*. Both are wrong for *two out of three*.

**Parts:** On a noun, a count and then a fraction is a number of parts: `zogozelx gradol grugel vehohel.` *Two thirds of the cats sit.* On `/h/`, `hradol` is *twice*, and `hrugel` is *every third time*, or *a third as often*.

**Meanings considered:**

1. *Two times out of three*: the noun pattern, moved to times. Working it out gives the same: two times a third as often.
2. *Twice, every third time*: two wins on each third occasion. A listener has to separate the words to get there, and the noun pattern is against it.

**Best:** *two times out of three*. Example: `zahelan vevuyol hradol hrugel.` "Ahelan wins two times out of three." With one: `zahelan vevuyol hrabal hrudomol.` "Ahelan wins one time in twenty." As a question: `yel hrar hrugel zahelan vevuyol.` "How many times out of three does Ahelan win?" About yourself: `zuwen hradol hrugel vagamul.` "I cry two times out of three." Today there is only `hrugel` for *one in three*.

**Clashes:** The planned `hradol hrugel blazurom` *twice every three days* is the same phrase with a time added, so the two support each other. The other order, `hrugel hradol`, is not this meaning and should stay without one. `hradol hrubal` with no unit would be *two times out of one*, which is nonsense. `th+67` says how likely one event is, and this says how often it has gone that way.

**Rating:** strong, because the pattern is taught on nouns and the sums agree. It serves bias awareness and honest claims: a track record takes the place of *always* and *never*.

## Every day at nine

**Forms:** `zahelan vowurol hual h_9.`, `yol vowurol hual h_9.`, `zahelan varal hual h_#1.`, `zahelan vozuyel hual h_#22,7.`, `zahelan vowurol huam h_9.`, `zahelan vowurol hal h_9.` (entry *untaught*)

**Today:** The parser prints *always* and *9:00* as two words. The solver concludes that Ahelan walks at nine. But it also reads *always* as *at every moment*, so `zahelan vowurol hual h_9. zahelan vowurol vul.` (*… Ahelan isn't walking*) comes out as a clash, and it should not.

**Parts:** Bare `hual` is *always* (`zahelan vozuyel hual.`). `h_9` is *at 9:00*. The time comes round again: a clock time each day, a day number each month, a day and month each year.

**Meanings considered:**

1. *Every day at nine*: at every nine o'clock there is, she walks. The digits themselves show how often the time comes round.
2. *Always at nine*: whenever she walks, it is at nine, but she may skip days. English *she always walks at nine* has both senses, so this guess is close.

**Best:** *every day at nine*, *on the first of every month*, *every year on 22 July*. Examples: `yol vowurol hual h_9.` "Walk every day at nine." `zahelan varal hual h_#1.` "Ahelan pays on the first of every month." `zahelan vozuyel hual h_#22,7.` "Ahelan sings every 22 July." With `huam` it is *as a rule*, and with `hal` it is *never at nine*. The second guess has a taught form: `zahelan vowurol h_9 hal.` *walks only at nine*.

**Clashes:** The order matters a great deal. `h_9 hual`, with the time first, is taught as *always except at nine*. The two differ only in the order of the words, and they mean nearly the opposite. The longer `hual blazurom h_9`, from the planned *every day*, avoids most of that risk. A date with a year (`hual h_#22,7,2026`) comes only once, so it gives nothing.

**Rating:** possible, because of the near rival and the risky neighbour. The short form would be handy for reminders and habits.

## Half the time

**Forms:** `zahelan vezuvel hrazamoyol.`, `verulal hradozayol.`, `zahelan vezuvel hrazamoyom.`, `zahelan vezuvel hrazamoyol blazurom.`, `zuderem vabuhom hradomoyol.` (entry *untaught*)

**Today:** The parser prints *50%* as an adverb. The solver treats it as a detail that changes nothing. It concludes `zahelan vezuvel.`, and it finds a clash between *It rains 25% of the time* and *It isn't raining*.

**Parts:** `yo` makes a number a share of a whole (`zogozelx g+50%` *half of the cats*). A number on `/h/` says how often (`hragel` *three times*). A share of how often is a share of the time.

**Meanings considered:**

1. *Half the time*, *on half of the occasions*: share plus how often.
2. *By 50%*, with a verb of change: `zuderem vabuhom hradomoyol.` pulls strongly to *the cost rises by 20 percent*. A number on `/h/` is also a factor, and the page gives a relative change as a factor (`h+1.5`).
3. *Halfway*, *half done*: `zazozon dowodel vozedal hrazamoyol.` could be *eats half the watermelon*. The share belongs on the noun there (`dowodel g+50%`), so this one is weaker.

**Best:** *half the time*. Examples: `verulal hradozayol.` "It rains a quarter of the time." `zahelan vezuvel hrazamoyom.` "Ahelan is asleep about half the time." Today `hrudol` *every second time* comes close, but it reaches only one part in some number, and *70% of the time* has no taught form.

**Clashes:** With verbs such as *rise*, *grow* and *fall*, the second guess wins. Either the page gives both, as it does for `hragel` (*three times* and *times three*), or it sends the change to `h+1.2`. Followed by a time, it splits again: `hrazamoyol blazurom` is *half the day* or *half of the days*, and neither wins. `th+50` is a likelihood and not a rate.

**Rating:** possible, because it is clear with most verbs but not with verbs of change. It serves honest claims: *70% of the time* is what people often mean when they say *always*.

## To date something

**Forms:** `zazozon danal v_#22,7.`, `yol dobewom v_#22,7.`, `zuwen dobewom v_#22,7,2026.`, `zazozon danal v~_#22,7.` (entry *untaught*)

**Today:** `v_#22,7` is spoken `vroedodotherel`. The parser prints a date as the verb. The solver takes it as an act and draws nothing from it, not even that the book now has that date.

**Parts:** A code on `/v/` is entered or dialed (`v_12`), and the object, if there is one, is the device it goes into. `_#` makes the digits a date. A date on a noun is its date (`danal g_#22,7`).

**Meanings considered:**

1. *Dates it 22 July*, puts that date on it: *enter the digits*, with a date for the digits and a book for the device.
2. *Enters 22 July* into a form or a calendar: the closest to the taught `v_12`. It is the same act, seen from the digits.
3. *Happens on 22 July*, *sets it for 22 July*: tempting for a party. But `h_#22,7` says when, and `/v/` with a code is something you do.

**Best:** *puts the date 22 July on it*. Examples: `yol dobewom v_#22,7.` "Date the draft 22 July." `zuwen dobewom v_#22,7,2026.` "I date the draft 22 July 2026." With `-m`: `zazozon danal v~_#22,7.` "Azozon dates the book to around 22 July," as a historian does.

**Clashes:** `v_12` is *dials 12*, and in speech only `e` against `oe` tells them apart. `vrogel` is *takes third place*. The third guess is the real cost, since *we date the party 22 July* and *we set the party for 22 July* are close in English. With `v~_#`, *writes a rough date on it* and *judges it to be from about then* are both open.

**Rating:** possible, because the act of writing the date follows from the parts, but *schedules it* stays close.

## Also tried

- **A clock time, a rank or a count with a time after it** (`h_9 blolerom grobal`, `hrogel blazurom`, `hragel blazurom`): in the report on numbers in each role. One remark from this side: the plan for `hual blazurom` *every day* and `hrudol blazurom` *every other day* makes the first word count days. In that row a learner would take `hrogel blazurom` as *on the third day* and `hragel blazurom` as *on three days*. The other report proposes *for the third time that day* and *three times that day*. The choice should be made together with that story.
- **Date and clock side by side** (`h_#22,7 h_9`): *at nine on 22 July* follows from the two taught words. A page example would help, since it is so common. `h_9 bl_#22,7` is rejected (`hostedJob`).
- **A range of times** (`h_9 oel h_17`, `h_9 ual h_17`, `h_9 oer h_17`, `yel h_9 oer h_17`): *from 9 to 17*, *outside 9 to 17*, *at some time from 9 to 17*, *at what time from 9 to 17?* all follow from the rules for ranges, which name times. No page shows one on `/h/`. The solver gets them wrong (see below).
- **A range of how often** (`hragel oel hrazal`, `hrazal oel hrawal`): *three to five times*, *five times or more*. They follow from the same rules.
- **Taking turns in a count** (`zodozelx gragel aol grazal`, `aor`): *three, then four, then five dogs*. It follows from `aol`.
- **A range open at one end by silence** (`h_9 oel`, `grazal oel`, `oel h_17`): rejected (`hookBeforeJoin`, `hookSameRole`, `hookDiscourseStack`). A clock time up to infinity (`h_9 oel hrawal`) is rejected too (`rangeEndpointKind`).
- **A measure before the adjective** (`zazozon wozerom gradol gadahom.`): looks like *two meters tall*, but the parser ties `gradol` to Azozon, and the reader takes it as a count of him. The measure after the adjective does the job.
- **A unit on `/h/`** (`zazozon vowurol hugorum gragel.`, `holerom grobal`, `hamalom grogel`): looks like *for three hours*, *on Monday*, *in March*. But the number ties to the noun before it (*Azozon is third*), and with no noun before it the sentence is rejected (`predicateBeforeNoun`). The unit alone, `hazurom`, could be *by day*, *daily* or *all day*, and no guess wins.
- **A unit on `/v/` or `/th/`** (`vozerom hradol`, `thugorum gragel`): nothing follows. `/v/` with an amount is rejected (`predicateAfterVerb`).
- **A unit as a shout** (`yumurom grazal.`): *Five minutes!* follows from nouns as shouts.
- **A date as a shout** (`y_#22,7.`): *22 July!* follows from `y_3`, which reads the digits out.
- **A unit in the plural or with no number** (`bugorumx`, `bugorum gral`, `bugorum gual`): *for hours* follows from the plural. A join word after a lone unit (`gal`, `gar`, `gol`, `goel`) parses but joins nothing.
- **Hours and minutes together:** `bugorum gragel bumurom grazal bal` *three hours and five minutes* follows from *and*. Without `bal` it is rejected (`joinlessRun`).
- **A share, a rank or a label on a unit** (`bugorum g+50%`, `bugorum grogel`, `bugorum g_3`): *half an hour*, *the third hour*, *hour 3* follow from the rules.
- **A price per unit on the noun** (`zuderem grubal blugorum`): *the hourly cost* is tempting. But `blazurom grubal` is *yesterday*, so `grubal` is *minus one* on `/g/`. After a measure amount it is rejected (`slotlessHost`).
- **More than one unit after the divider** (`hrubal blugorum gradol`): rejected (`hostedJob`). The planned form is `hrudol blugorum`.
- **Initials in other places** (`y@_nl`, `x@_nl`, `th@_nl`, `g@_nl`, `z@_nlx`): *N.L.!*, *under N.L.*, *according to N.L.*, *the one titled N.L.*, *N.L. and company* follow from what a name or a code does there. `v@_nl` and `h@_nl` parse, and nothing follows. Initials beside the full name (`zazozon z@_nl`) are rejected (`joinlessRun`).
- **A numeric prefix on a time or a unit** (`gragexazurom`): looks like *three-day*. The rule for prefixes makes it *a day in three parts*. The page should warn about it, but a second meaning would clash.
- **A numeric prefix on a name or a pronoun** (`zrodoxazozon`, `zruwuxazozon`, `zrobaxuwen`): *a second Azozon*, *a would-be Azozon* are tempting, but `-n` makes the whole word somebody's name. With `uwen` no guess wins.
- **A numeric prefix on a stance or relation word** (`thruwuxugem`, `thradoxevemem`, `hradoxalam blazurom`): the page allows any role letter, so the first two are a quasi-kind and a two-part kind of that root. For `alam` *after*, nothing follows from *two parts*.
- **Two prefixes in one word** (`dragexradoxezuyol`): rejected.
- **A plural on a clock time or a date** (`h_90x`, `h_#22x`): rejected (`pluralOnPos`).

## Trouble found

- **Solver, ranges on `/h/`:** `zahelan vudurul h_9 oer h_17.` gives `zahelan vudurul h_9.` and `zahelan vudurul h_17.` It means *at some time from 9 to 17*. `zahelan vowurol h_9 ual h_17.` gives `zahelan vowurol h_9.`, though `ual` leaves nine out. `zahelan vowurol hragel oer hrazal.` gives both *three times* and *five times*.
- **Solver, speed:** `zahelan veruvol bunobam grazal hrubal blugorum.` gives `zahelan veruvol bunobam grazal.`
- **Solver, always at a time:** `zahelan vowurol hual h_9. zahelan vowurol vul.` clashes. This is the bug the story `every-day-and-per-day.md` describes for `hual blazurom`, but that story does not list a clock time.
- **Solver, a measured quality:** `zodozel gadahom blebuvum gradol.` (*two inches tall*) gives `zodozel gadahom.` *The dog is tall.* It also finds no clash between `zahelan gadahom blozerom gradol.` and `zahelan gadahom blozerom gragel.`
