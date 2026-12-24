# Unassigned forms: Joins of nouns

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no grammar page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zual gradol` | *both* (`zual gragel`: *all three*) | strong |
| `zazozon zalazun zahelan zarx gradol` | *two of the three* (`zarx grar` in a question: *how many of them?*) | strong |
| `zazozon zalazun zahelan zarx zal` | *only some of them* (`zar zal`: *just one of them*) | strong |
| `zazozon zalazun zar zwal` | *one of the two; call that one A* | strong |
| `zodozel gar` | *some kind of dog* (`ger`: *any kind of*; `gur`: *some other kind of*) | strong |
| `zuzudal gohamul gogomul gaol.` | *the soup is hot, then cold* | strong |
| `zer gradol`, `zar gradol`, `zul gradol` | *either one*, *one of the two*, *neither* | possible |
| `zazozon guzemel gonumul gol.` | *Azozon is more sleepy than angry* (`goel`: *as sleepy as angry*) | possible |

## Both, all three

**Forms:** `zual gradol vezuvel.`, `zahelan dual gragel vayebel.`, `zuam gradol`, `zual gragel zul vezuvel.` (entry *untaught*)

**Today:** The parser prints *[everything, two]*. The reader takes the number as the kind that *every* covers, as it takes `gogozel` in `zual gogozel`. The solver says it has no rule for it and concludes nothing. A finished story in the backlog says outright that no page teaches a count after a join with no items.

**Parts:** `zual` alone is *everyone* or *everything*. The `/ɡ/` word right after it names the range it covers (`zual gogozel` *every cat*, `zual gwedanam blayan` *everyone we know*). `gradol` is *two* and `gragel` is *three*.

**Meanings considered:**

1. *Both*, *all three*: everyone in the range, and the range is two. It makes no difference whether *two* sizes the range or counts the people, since *everyone* takes in the whole range.
2. *Every pair*, *every two*: the number taken as a kind, *each twosome*. English *every two* leans this way, but it needs a sorting into pairs that nobody has mentioned.

**Best:** *both* / *all three*. Example: `zazozon zalazun zal vehohel. zual gradol guzemel.` "Azozon and Alazun sit. Both are sleepy." A second: `zogozelx gragel vehohel. zual gragel guzemel.` "Three cats sit. All three are sleepy." Denied: `zual gragel zul vezuvel.` "Not all three sleep." Today you list the names again, or point back with `zwuzer` *they*, which doesn't say how many.

**Clashes:** I checked four neighbours.

- `zual grodol` has the rank, one vowel away. By the same rule it is *everyone who is second*.
- `zual gogozel gradol vowurol.` already parses, but the reader takes *two* as a claim about each cat. So *both cats* can't be said by adding the kind. The page would need to say that the number stands alone after `zual`.
- `zazozon zual gradol` has an item in front. By the rule for leftovers, it would be *two others, all but Azozon*.
- `zualx`, which another report proposes for *all of them*, is a different word and is rejected today.

**Rating:** strong, because both ways of adding up the parts give the same people. It serves honest claims too: the speaker says how many *all* is, so the listener can check it.

## Two of these

**Forms:** `zazozon zalazun zahelan zarx gradol vowurol.`, `zahelan dedudal dogudal dowulal darx gradol vayebel.`, `zarx gradol vowurol.`, `zazozon zalazun zahelan zerx gradol`, and the question `yel zazozon zalazun zahelan zarx grar vowurol.` (entry *untaught*)

**Today:** The parser prints *[Azozon, Alazun, Ahelan, some of them, two]*. The reader treats the number as a quality of each item on the list, and the solver then leaves it unused. A note in `design-decisions.md` already glosses the form with no list, `zarx gragel`, as *some three people*. The report `13-joins-2.md` points to `zarx gradol` after a list as the way to say *two of these*. No page has either.

**Parts:** `zarx` after a list is *some of them*, a group you aren't naming (`zazozon zalazun zahelan zarx vowurol.`). A `/ɡ/` number counts a group (`zogozelx gradol` *two cats*). `grar` in a question is *how many?*

**Meanings considered:**

1. *Two of the three*: `zarx` stands for a group from the list, and the number counts that group.
2. *Some of these, who are two each*: this is the shared-word rule taken strictly, where a word after the join describes every item. It makes no sense for a single person, so a listener drops it at once.

**Best:** *two of these*. Example: `zazozon zalazun zahelan zarx gradol vowurol.` "Two of Azozon, Alazun and Ahelan walk." As a question and answer: `yel zazozon zalazun zahelan zarx grar vozuyel. zarx gradol.` "How many of the three sing?" "Two of them." With free choice: `yom vowurol zazozon zalazun zahelan zerx gradol.` "Would any two of you three please walk?" Today *three of them* is taught only for a noun you can point back to (`zogozerx gragel` *three of the cats*). For a list of names there is no way.

**Clashes:**

- `zal gradol` after a list describes each item, by the shared-word rule. With names it gives nothing useful.
- `zar gradol`, without the `x`, can't count its own group, because `zar` is one person. After a list of three it has no good reading, and the parser could refuse it there.
- `zarx grodol` is a rank, *some who are second*.

The page needs one line: after `zarx` and `zerx`, a number counts the unnamed group and not the list.

**Rating:** strong, because only one reading makes sense. It serves honest claims: you say that two of three did it without having to say which, or to pretend that you don't know the number.

## Only some of them

**Forms:** `zazozon zalazun zahelan zarx zal vowurol.`, `zogozerx zarx zal guzemel.`, `zahelan dedudal dogudal dar dal vududal.` (entry *untaught*)

**Today:** The parser prints *[[Azozon, Alazun, Ahelan, some of them], and]*: the unnamed group is closed first and is then the one item of a second list. The solver doesn't conclude that anybody was left out. It answers *unknown* to *do all three walk?*

**Parts:** `zarx` is *some of them*. `zal` after one item is *just X* (`zazozon zal` *just Azozon*). A list that its own join has closed counts as one item, as in `vowurol veruvol val vul` *not both walk and run*.

**Meanings considered:**

1. *Only some of them*, so not all: *just* applied to *some of them*. Each word does its taught job.
2. *Just some, never mind who*: English *just* can also play something down. The pages do gloss `zal` as *merely* too, but the two guesses agree on who walks.

**Best:** *only some of them*. Example: `zazozon zalazun zahelan zarx zal vowurol.` "Only some of Azozon, Alazun and Ahelan walk." With one: `zahelan dedudal dogudal dar dal vududal.` "Ahelan drinks just one of the tea and the coffee." With a noun you point back to: `zogozerx zarx zal guzemel.` "Only some of the cats are sleepy." Today `zarx` alone leaves open whether the rest walk too, and `zual gogozel zul` *not every cat* leaves open whether any does.

**Clashes:**

- `zazozon zalazun zel` is *exactly one of the two*. In a statement it says nearly the same as `zar zal`. In an offer, `zel` gives the listener a menu, and `zar zal` doesn't.
- `zarx zal` with nothing before it is rejected (`leftFence`), and so is `zarx gogozel zal`. So the form always needs a list or a noun first. A learner will try it alone, so the page should say so.
- `zarx zul` is the near miss, *not some of them*. See *Also tried*.

**Rating:** strong, because it is *just* plus *some of them*. It serves honest claims and bias awareness: *some* often gets heard as *all*, and this form blocks that.

## One of them, call that one A

**Forms:** `zazozon zalazun zar zwal vudurul.`, `zazozon zalazun zahelan zarx zwal`, `zar zwal vozuyel.`, `zer zwal`, `zor zwal`, `zeyel zar zwal` (entry *untaught*)

**Today:** The parser prints *[[Azozon, Alazun, someone], tag A]*, and `zwar` in the next sentence finds it. The solver notes the tag. It also concludes that Azozon and Alazun both leave, which is wrong, but it does that without the tag too (see *Trouble found*).

**Parts:** `zar` after a list is one member that you aren't naming. `zwal` right after a phrase names what the phrase stands for (`zodozel zwal` *a dog, A*), and `zwar` recalls it.

**Meanings considered:**

1. *One of the two; call that one A*: the tag names the one that `zar` stands for.
2. *The two of them; call the pair A*: the pages say that after an ordinary list a tag names the whole group (`zodozel zogozel zam zwal`). A learner who has just read that line could carry it over. But a list with `zar` stands for one member and not for the group, so the first guess wins.

**Best:** *one of them, A*. Example: `zazozon zalazun zar zwal vudurul. zwar gonumul.` "One of Azozon and Alazun is leaving. That one is angry." With nobody listed: `zar zwal vozuyel. zwar guzemel.` "Someone is singing. They are sleepy." With several: `zazozon zalazun zahelan zarx zwal vowurol. zwar vehohel.` "Some of the three walk. That group then sits." Today `zeyel zwal` covers *a person, A*, but nothing covers *one of these two, A*.

**Clashes:** Without the tag, `zazozon zalazun zar vowurol. zwuzer vehohel.` is in doubt, since a pointer to a list means the whole group. After a bare `zar vowurol.` the parser refuses `zwuzer` altogether. So the tag fills a real gap. `zwal` alone is *suppose A*, somebody imagined, while `zar zwal` says there is such a person. `zur zwal` *someone else, A* should work in the same way, but the parser treats it as *no one, A* and forgets the tag at the period.

**Rating:** strong, because a tag names the phrase before it and `zar` stands for one person. It lets you go on talking about *one of them* without accusing either.

## Some kind of, any kind of, some other kind of

**Forms:** `zazozon dodozel gar vayebel.`, `yom vewal duvodal ger buwen.`, `zalazun dodozel gur vayebel.`, `zahelan gur.` (entry *untaught*)

**Today:** The parser prints `g-something`, `g-anything` and `g-something-else`. The pages teach these three only as questions (`yel gar zodozel.` *What is the dog like?*, `yel gur zodozel.` *What else is it like?*). In a statement the reader hangs the word on the sentence and not on the dog, so the solver treats `dodozel gur` differently from `dodozel gelazem`.

**Parts:** A `/ɡ/` word after a noun says what kind it is (`zodozel gelazem` *a big dog*). A join on `-r` is one that you aren't naming: `zar` *something*, `zer` *anything*, `zur` *something else*. The question `yel gar` asks for exactly the word that `gar` leaves out here.

**Meanings considered:**

1. *Some kind of dog*, *any kind of fruit*, *some other kind of dog*: a quality that you leave unnamed, that you leave to the listener, or that is not the one just mentioned.
2. For `gur`, *a dog that is something else besides*: the same dog with a further quality, from *What else is the dog like?* This guess fits a sentence about a known dog (`zodozer gur.` *the dog is something else too*). For a dog mentioned for the first time, the first guess is nearer.

**Best:** *some kind of*, *any kind of*, *some other kind of*. Examples: `zazozon dodozel gar vayebel.` "Azozon sees some kind of dog." `yom vewal duvodal ger buwen.` "Please give me fruit, any kind." `zazozon dodozel gelazem vayebel. zalazun dodozel gur vayebel.` "Azozon sees a big dog. Alazun sees some other kind of dog." Today you can leave the member open, but not the kind.

**Clashes:** One letter keeps these apart from the member words. `dodozel dar` is *some dog*, I don't say which, and `dodozel gar` is *a dog of some kind*. `duvodal der` is *any one fruit*, and `duvodal ger` is *fruit of any kind*. English *any fruit* covers both, so learners will mix them up. `dodozel dur` is *something other than a dog*, and `dodozel gur` is *another sort of dog*, a difference worth having. `gwar` is a role letter with a tag and has its own report.

**Rating:** strong, because the word fills the very blank that the taught question opens. `gur` is a little less sure than the other two. `ger` serves authentic choice: it leaves the kind to the giver.

## First hot, then cold

**Forms:** `zuzudal gohamul gogomul gaol.`, `zazozon gonumul guzemel gaom.` (entry *untaught*)

**Today:** The parser prints *[soup, [hot, cold, in order]]*. The pages say only that the join vowels work on `/ɡ/` as well, and none shows an ordered list of qualities. The solver concludes nothing, not even that the soup is cold. It says the same about the taught verb form.

**Parts:** `ao` closes a list that goes in order, *A, then B* (`zazozon zalazun zahelan zaol`). On verbs it gives steps in time: `zazozon vowurol veruvol vaol.` *Azozon walks, then runs*. `gohamul` is *hot* and `gogomul` is *cold*.

**Meanings considered:**

1. *Hot, then cold*: one thing with two qualities in turn, a change. It copies the verb form exactly.
2. *Anywhere from hot to cold*: numbers in a route give a range (*from 3 to 5*). For a kind (*soups run from hot to cold*) this could compete. For one bowl of soup it doesn't.
3. *Hot first, cold second in importance*: that is the rank vowel `o`, not `ao`, and the pages warn against mixing them.

**Best:** *hot, then cold*. Example: `zuzudal gohamul gogomul gaol.` "The soup is hot, then cold." With an open ending: `zazozon gonumul guzemel gaom.` "Azozon is angry, then sleepy, or roughly so." Today you need two sentences: `zazozon gonumul. xan zazozor guzemel.` "Azozon is angry. And then Azozon is sleepy."

**Clashes:** `gal` in the same place says both hold at once. `gan` in the same place is a word of its own, *including*. `zazozon zalazun zahelan zaol gamahum.` sorts people from low to high on one quality, but there the join is on the names. The one-sentence route `zazozon guzemel xan zazozor gonumul.` is rejected today, so the short form is worth more than it looks.

**Rating:** strong, because it does for qualities what `vaol` does for acts. It serves the project's care about labels: *angry, then sleepy* doesn't pin *angry* on a person for good.

## Either one, one of the two, neither

**Forms:** `yom vududal der gradol.`, `zar gradol vozuyel.`, `zul gradol vozuyel.`, `zal gradol vozuyel.` (entry *untaught*)

**Today:** The parser prints *[anything, two]*, *[something, two]* and *[no, two]*. The reader takes the number as the range after `zul`. The solver has no rule for `zul gradol`, and it finds no clash when Azozon does what *neither* rules out.

**Parts:** With no items before the join, the word after it names the range the join covers. `zul gogozel` is *no cat*, and `zarx gwedanam blayan` is *some people we know*. `zer` is *any one of the options*, `zar` is *one that I'm not naming*, and `gradol` is *two*.

**Meanings considered:**

1. *Either of the two*, *one of the two*, *neither of the two*: the number is the size of the range. `zar` and `zer` stand for one person each, so *two* can't be counting them.
2. *Any two*, *some two*, *no two*: the number counts the ones picked. `zarx gradol` reads this way (see *Two of these*), and English *any two* and *no two* push the learner toward it.

**Best:** *either one* / *one of the two* / *neither*. Examples: `zahelan dedudal dogudal dal vayebel. yom vududal der gradol.` "Ahelan sees tea and coffee. Please drink either one." `zazozon zalazun zal vehohel. zar gradol vozuyel.` "Azozon and Alazun sit. One of the two is singing." `zazozon zalazun zal vehohel. zul gradol vozuyel.` "Azozon and Alazun sit. Neither is singing." Today you repeat the names with `zer`, `zar` or `zul`.

**Clashes:** The `x` alone decides what the number counts: `zar gradol` is *one of two* and `zarx gradol` is *two of them*. That rule is neat, but it is easy to miss in speech. `zul gradol` could be heard as *no pair*, or as *not two (but three)*. `zal gradol` would say the same as `zul gradol`, as `zal` and `zul` do before a kind. Two is the useful number. Past two or three, *one of the seven* is clear, but *any one of seven* starts to sound like *any seven*.

**Rating:** possible, because the parts do lead to it, but *any two* and *no two* are close rivals. If `zual gradol` *both* is taught first, the set gets much easier to guess.

## More sleepy than angry

**Forms:** `zazozon guzemel gonumul gol.`, `zazozon guzemel gonumul gom.`, `zazozon guzemel gonumul goel.`, and the reverse `guol` (entry *untaught*)

**Today:** The parser prints *[Azozon, [sleepy, angry, rank/more]]*. The solver concludes nothing about either quality. The comparison pages rank people on one quality. I found none that ranks two qualities of one person.

**Parts:** `o` closes a list in order of rank, the first item on top (`zedudal zogudal zol` *tea before coffee*). `oe` is a tie (`zoel`). `/ɡ/` words say what a thing is like.

**Meanings considered:**

1. *More sleepy than angry*: both qualities come up, and the first describes Azozon better.
2. *Sleepy matters more than angry*: the plain sense of the rank join is priority. This fits an order in a shop (*big before red, if you can't get both*), where the speaker is choosing.
3. *Would rather be sleepy than angry*: on verbs, `vol` is taught as *would rather walk than run*. A learner who has met that sentence may carry the wish over.

**Best:** *more sleepy than angry* in a plain statement about somebody. Example: `zazozon guzemel gonumul gol.` "Azozon is more sleepy than angry." The open form: `zazozon guzemel gonumul gom.` "Azozon is mainly sleepy, then angry." The tie: `zazozon guzemel gonumul goel.` "Azozon is as sleepy as angry." I found no way to say this today.

**Clashes:** `zazozon zalazun zol guzemel.` *Azozon is sleepier than Alazun* uses the same words in another order, but there the names are ranked. `gal` says both qualities hold and ranks nothing. Does `gol` claim that Azozon is angry at all? English *more X than Y* leaves it open, and the page would have to say.

**Rating:** possible, because the English comparison is natural, but the verb form next door teaches *would rather*. It serves honest claims about people: it weighs two labels instead of picking one.

## Also tried

- **A `bl-` word right after a join** (`zual blazozon`, `zar blazozon`, `zazozon zalazun zal blahelan`, `hewem blar blodozel`): rejected with every join I tried (`blNoHost`). *Every day* works only because `/h/` can take a partner.
- **A hook and its noun after a lone join** (`zual om blahelan` *everything of Ahelan's*, `zar om blahelan`): follows from the taught shared-word rule.
- **Not only** (`zazozon zal zul vowurol.`): the report on verb and stance joins has it. The solver's wrong answer is below.
- **Denying an unnamed member** (`zazozon zalazun zar zul`, `zer zul`, `zarx zul`): parses, but *none of them* and *one of them doesn't* are equally good guesses. *None* has `zul` straight after the names.
- **Two lone joins in a row** (`zar zul`, `zal zul`, `zual zal`, `zar zar`): rejected (`leftFence`). Only `zual zul` *not everything* gets through, and it is taught.
- **One item closed twice in other ways** (`zazozon zul zul`, `zazozon zual zul`, `zazozon zol zul`, `zazozon zal zem`): each parses and means what the nesting rule says. None is something people say.
- **The other endings with a kind after a lone join** (`zan godozel`, `zun godozel`, `zen godozel`, `zon godozel`): the parser reads them as titles. Only `zuan` + kind is taught, and *null dog* or *the usual no-dog* gives nothing.
- **Fixed sayings with a kind** (`zael guvodal.` *all set for fruit*, `zel guvodal.` *no fruit to choose from*, `zaol gogozel` *the cats, in any order*): the first two can be guessed, weakly. In the third, the word after `zaol` is a scale on the pages (*sorted from low to high*), so it pulls two ways.
- **A rank after a lone join** (`zual grobal` *everyone in first place*, `zul grodol` *nobody second*): follows from the rule for kinds.
- **A quality after `zar`, `zor` or `zur`** (`zodozel zogozel zor garolem` *whichever is heavier*): taught for `zor`, and the rest follow.
- **A lone join as the doer of a command** (`yom vezuyol zer.` *would any one of you talk?*, `yom vezuyol zur.` *somebody else, please talk*, `yol vowurol zual.` *everyone, walk*): these follow from the taught words, and the report on speech moves says the same. They deserve an example on a page.
- **Counts and unnamed members of *you all*** (`zawanx zar`, `zawanx gradol`): the reports on plurality and on pronouns have them.
- **`xar`, `xur`, `xual`, `xal` in questions, commands and sequences** (`yel xar.` *what happened?*, `zazozon vowurol xan xar.` *and then something happens*, `xan xal` *and then nothing happens*, `yol xal.` *let nothing happen*): the first is taught, and the others follow from the rule that such a word stands for a clause.
- **Anything beside a lone `x` join** (`hanurul xar.`, `xar el blohahal.`, `thevemem xar.`, `thahum blarl xar.`): rejected. *Something happened at the house* can't be said this way.
- **`xol.`, `xoel.`, `xaol.`, `xael.` as whole sentences:** parse, and the pages give the readings for any lone join.
- **`-x` on joins other than `-r`** (`zualx gradol`, `garx`): rejected (`joinPlural`). The reports on joins have `zualx`.
- **`wubam` before `zar`:** rejected (`joinDetail`). The report on restrictors has it.

## Trouble found

- **Solver:** from `zazozon zalazun zar vowurol.` (*one of the two walks*) it concludes that Azozon walks and that Alazun walks. Adding `zazozon vowurol vul.` gives a clash, and there should be none. The same happens with `zarx`, with objects (`zazozon dodozel dogozel dar vayebel.`) and with verbs (`zazozon vowurol veruvol var.`). With `zer` it rightly answers *unknown*.
- **Solver:** from `zazozon zal zul vowurol.` (*not just Azozon walks*) it concludes that Azozon doesn't walk, and it finds a clash with `zazozon vowurol.`
- **Parser:** `zur zwal vowurol. zwar vehohel.` is rejected as a tag that has run out (`tagBoundExpired`). The message itself names only `zual`, `zuam` and `zul`, and `zar zwal` and `zor zwal` are fine in the same place.
- **Parser:** `zar vowurol. zwuzer vezuvel.` is rejected as if nobody had been the doer (`pointerUnbound`). `zeyel zar vowurol. zwuzer vezuvel.` is fine. I found no page that says a pointer can't reach a lone join.
- **Parser:** two sentences with no verb can't be joined. `zazozon guzemel xam zalazun gonumul.` is rejected (`shortReplyNoSentence`), and the message says to make each half a subject and a predicate, which each already is. With a verb in either half it parses.
- **Reader:** `dodozel gar` puts the word on the sentence, where `dodozel gelazem` puts it on the dog.
