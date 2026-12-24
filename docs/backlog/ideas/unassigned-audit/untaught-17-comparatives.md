# Unassigned forms: Comparing and amounts

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. A **bar** is the stance word that stands where the second name would go in a comparison: `zogozel thubom zol gelazem.` *The cat is bigger than usual.*

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `dogozel gelazem thubom gol` | *an unusually big cat* (`thudatham gol`: *a too big cat*; `thudatham goel`: *a big enough cat*) | strong |
| `zoel hral hradol vowurol` | *walks twice as often as* (`zoel hadurom hradol`: *twice as hastily as*) | strong |
| `zazozon zalazun zoel zol gamahum` | *Azozon and Alazun are tied for the most challenging* | strong |
| `yol hodaxal zoel hadurom vowurol` | *walk as fast as you can* (`yom thudatham zoel hral vunuvel`: *please rest often enough*) | strong |
| `zazozon zalazun zol wual gonumul` | *Azozon is always the angrier of the two* (`war`: *sometimes angrier*; `wal`: *never angrier*) | strong |
| `thudatham zol gral.` | *Too much!* (`thudatham zoel gral.`: *That's enough.*) | possible |
| `zohahal zoel gelazem hradol` | *the house is twice as big* (as the one we are talking about) | possible |
| `yel zohahal thar zol guderem` | *the house is more expensive than what?*: asks for the bar | possible |

## A bar inside the description

**Forms:** `zazozon dogozel gelazem thubom gol vayebel.`, `zazozon dogozel gelazem thudatham gol vayebel.`, and the same with `goel`, `guol` and other bars (`thabem`, `hodaxal`) (entry untaught)

**Today:** The parser prints *[cat, big] | PATTERN | rank/more | see*. It ties `thubom` to the whole sentence and leaves `gol` hanging with nothing in its list. The solver then answers *yes* to *does Azozon see a big cat?* and passes over `gol`.

**Parts:** A bar stands right before a rank join (`zogozel thubom zol gelazem.`). `thubom` as a bar is *than usual*, and `thudatham` is *than is needed*. The vowels rank the same way on every letter: `o` *more*, `oe` *as much as*, `uo` *less*. The letter `g` puts the join among the describing words, as in `gerulol gamezem gul gelazem gal` *big, and neither red nor small*.

**Meanings considered:**

1. *Big, more than usual*: the quality, the bar, then the join on the quality's own letter. This is the taught sentence folded into the description.
2. *Azozon usually sees a big cat*: `thubom` heard as a stance on the sentence. That is what the words mean without `gol`. With `gol` there, this guess leaves a word with no job.

**Best:** *an unusually big cat*. Example: `zazozon dogozel gelazem thubom gol vayebel.` "Azozon sees an unusually big cat." With a need as the bar: `yel dohahal gelazem thudatham goel zawan vayebel.` "Do you see a big enough house?" Today you need two sentences: `zazozon dogozel vayebel. zogozer thubom zol gelazem.` "Azozon sees a cat. The cat is bigger than usual."

**Clashes:** `zazozon dogozel gelazem thubom vayebel.` keeps its meaning, *as a rule, Azozon sees a big cat*. The two differ by one word, and it comes late, so the listener has to wait for it. The taught `zogozel thubom zol gelazem.` asks for the same wait. `dogozel thubom gol gelazem` (the join before the quality) is rejected, so there is only one order. The page would have to say one thing: *big enough* claims the match and not that the cat is big, just as a tie does elsewhere.

**Rating:** strong, because every part does its taught job and no rival uses all the words. *Too big* and *big enough* inside a noun phrase are everyday needs, and the need stays named.

## Twice as often

**Forms:** `zazozon zalazun zoel hral hradol vowurol.`, `zazozon zalazun zoel hral hrudol vowurol.`, `zazozon zalazun zoel hadurom hradol vowurol.`, `zazozon thubom zoel hral hradol vowurol.` (entry untaught)

**Today:** The parser already puts the number inside the comparison: *[Azozon, Alazun, equal-rank, how-often, two] | walk*. The page allows the factor "right after the adjective" only, and all its examples have an adjective. The solver reports the comparison as unused and concludes nothing.

**Parts:** After a tie, a number on `/h/` right after the scale is *N times as* (`zazozon zalazun zoel gelazem hradol.` *Azozon is twice as big as Alazun*). `hral` after a rank join is the scale *how often*. A manner word such as `hadurom` can be the scale too (`zalazun hodaxal zoel hadurom vowurol.`). `hrudol` divides by two.

**Meanings considered:**

1. *Twice as often as*: the factor rule, carried from `gelazem` to the other scales.
2. *As often as Alazun, two times over*: `hradol` heard as an ordinary *twice* on the verb. With `hral` this is close to nonsense. With `hadurom` it can be said (*as hastily as Alazun, on two occasions*), but that already has its own order, with the number after the verb.

**Best:** *twice as often as*. Example: `zazozon zalazun zoel hral hradol vowurol.` "Azozon walks twice as often as Alazun." Half: `zazozon zalazun zoel hral hrudol vowurol.` "Azozon walks half as often as Alazun." Against a bar: `zazozon thubom zoel hral hradol vowurol.` "Azozon walks twice as often as usual." I found no taught way to say these today.

**Clashes:** `zazozon zalazun zoel hral vowurol hradol.`, with the number after the verb, stays *twice* on the act. After `zol` the number falls outside the comparison (`zazozon zalazun zol hral hradol vowurol.` prints `h-two` on its own), as the page says. The amount scale needs no new rule: `gral` is an adjective, so `zogozelx zodozelx zoel gral hradol vuzuvem.` *there are twice as many cats as dogs* follows from the page. It deserves an example there.

**Rating:** strong, because it is the taught factor on a taught scale. The page only needs "adjective" widened to "scale word".

## Tied for the top

**Forms:** `zazozon zalazun zoel zol gamahum.`, `zazozon zalazun zoem zol gamahum.`, `zazozon zalazun zoel zuol gamahum.`, `zazozon zalazun zoel zol hadurom vowurol.` (entry untaught)

**Today:** The parser prints *[[Azozon, Alazun, equal-rank], rank/more, challenge]*: a tie inside a ranking of one. The solver reports the scale as unused. It answers *unknown* even to *are they equally challenging?*

**Parts:** `zoel` closes names that match. `zol` after one item is *the most* (`zazozon zol gamahum.` *Azozon is the most challenging*). A list with its own join can be one item of a larger list (`zedudal zogudal zel zowulal zal` *tea or coffee, and water*).

**Meanings considered:**

1. *Tied for the most challenging*: the tied pair is the one item, and that item is on top.
2. *They matter equally, and as a pair they are the most challenging*: a bare tie does mean equal weight. But the only scale named is `gamahum`, so a listener will measure the tie on it.

**Best:** *tied for the most challenging*. Example: `zazozon zalazun zoel zol gamahum.` "Azozon and Alazun are tied for the most challenging." With a manner: `zazozon zalazun zoel zol hadurom vowurol.` "Azozon and Alazun walk the fastest, neck and neck." The open tie: `zazozon zalazun zoem zol gamahum.` "Azozon and Alazun are about level at the top." Today it takes two sentences, one for the tie and one for the top.

**Clashes:** `zazozon zalazun zoel gamahum.` is only *equally challenging* and says nothing about the top. `zazozon zalazun zol gamahum.` ranks Azozon over Alazun, so dropping `zoel` changes who wins. `zazozon zalazun zal zol gamahum.` parses too, and would put both on top without saying they match. With a third name, `zazozon zalazun zoel zahelan zol gamahum.` *Azozon and Alazun, level with each other, are more challenging than Ahelan* follows the same way.

**Rating:** strong, because it is the page's own nesting rule with two joins every learner has. It also helps with honest claims, since a shared first place no longer has to be told as one winner.

## A command with a bar and no name

**Forms:** `yol hodaxal zoel hadurom vowurol.`, `yom hodaxal zoel halozum vezuyol.`, `yom thudatham zoel hral vunuvel.`, `yol thagom zol hadurom vowurol.` (entry untaught)

**Today:** The parser puts the stance word on the whole command and leaves the tie with no names: *command | able | [equal-rank, haste] | walk*. The solver has no rule for the command. With the listener named, `yol zawan hodaxal zoel hadurom vowurol.`, the parser reads `hodaxal` as the bar.

**Parts:** A command leaves out *you* (`yol hadurom vowurol.` *Walk hastily*). `hodaxal` before a tie is *as … as possible* (`zalazun hodaxal zoel hadurom vowurol.` *Alazun walks as fast as possible*). `thudatham` before a tie is *enough*.

**Meanings considered:**

1. *Walk as fast as you can*: the taught comparison, with *you* left out as in any command.
2. *Be able to walk equally fast*: `hodaxal` on the whole command, and a tie of nobody. It is grammatical word by word, but nobody would mean it.

**Best:** *walk as fast as you can*. Example: `yom hodaxal zoel halozum vezuyol.` "Please talk as quietly as you can." With a need as the bar: `yom thudatham zoel hral vunuvel.` "Please rest often enough." Today you say `yol zawan hodaxal zoel hadurom vowurol.`, which follows from the pages.

**Clashes:** `yol hodaxal hadurom vowurol.`, without the tie, stays a command to be able to walk hastily. A channel can't be used this way: `yol thubom zol hral vunuvel.` is rejected (`directiveChannel`), because the parser takes `thubom` for a stance on the command. `yol zawan thubom zol hadurom vowurol.` *walk faster than usual* parses. If the short form gets this meaning, the channel bars should be let in too, or the page should say that they need `zawan`.

**Rating:** strong, because leaving out *you* is what commands do, and the other reading is not something people say.

## Always the angrier one

**Forms:** `zazozon zalazun zol wual gonumul.`, and the same with `war`, `wal`, `wer`, `zuol`, `wanurul wal`, one name (`zazozon zol wual gonumul.`) or another scale (`zol war hadurom vowurol`) (entry untaught)

**Today:** The parser prints *[Azozon, Alazun, rank/more, [always, angry]]*. The solver skips the restrictor and concludes the plain comparison. With `wal` that is wrong: from *never angrier* it answers *yes* to *is Azozon angrier?*

**Parts:** A restrictor on `/w/` limits the adjective after it (`zalazun wual guzemel.` *Alazun is always sleepy*). Between a rank join and its adjective, the `/w/` place "is about the comparison": `wohalal` there makes it *far more*. A dated `/w/` word already stands there with the whole comparison under it (`zazozon zalazun zol wenam b_#22,7 gamahum.` *As of 22 July, Azozon is more challenging than Alazun*).

**Meanings considered:**

1. *Always angrier than*: how often the ranking holds.
2. *More "always angry" than*: Azozon is the steadier case of constant anger. The rule for that place speaks against it, and so does common sense.

**Best:** *always angrier than*, *sometimes angrier than*, *never angrier than*. Example: `zazozon zalazun zol war gonumul.` "Azozon is sometimes angrier than Alazun." `zalazun zazozon zol wal gonumul.` "Alazun is never angrier than Azozon." Today you say `zazozon zalazun zol gonumul har.`, with the restrictor on `/h/` at the end.

**Clashes:** `zazozon zalazun zal wual gonumul.` is *both are always angry*, which ranks nobody. `zalazun zazozon zol gonumul zul.` *Alazun is no angrier than Azozon* is about now, and `wal` is about every time. After a tie the same word is rejected (`zoel wual`, `tieDegree`). That is a pity, since *always equally angry* sizes no gap, and D-83's reason is about sizing one.

**Rating:** strong, because the page's own rule for that place gives the meaning. It serves bias awareness: *sometimes angrier* is a fairer thing to say about a person than *angrier*.

## Too much!

**Forms:** `thudatham zol gral.`, `thudatham zoel gral.`, `thudatham zuol gral.`, `thudatham zol guderem.`, `thudatham zol wohalal gral.` (entry untaught)

**Today:** The parser puts the need on the whole sentence and leaves the ranking empty: *sake met | [rank/more, amount]*. The solver has no rule for it.

**Parts:** `zedudal thudatham zol gral vuzuvem.` is *there is too much tea*, and `zoel` there is *enough*. Here the tea is left out, because both people are looking at it.

**Meanings considered:**

1. *Too much!*, *That's enough.*, *Not enough.*: the taught comparison with the obvious thing unsaid, as when someone is pouring.
2. *For the need, there is no most*: `zol gamahum.` with no name is *there is no most challenging*, and a stance word at the front covers the sentence. This follows the rules word by word. It is a strange thing to say, but it is a real rival.

**Best:** *Too much!* Example: `thudatham zoel gral.` "That's enough." `thudatham zol wohalal gral.` "That's far too much!" `thudatham zol guderem.` "Too expensive!" Today you name the thing: `zedudal thudatham zol gral.` "Too much tea."

**Clashes:** With a channel in front, the second reading is one people could mean: `thubom zol gonumul.` *as a rule, nobody is the angriest*. So the short form should be kept to bars that name a need. `zoel gral thudatham.`, with the need at the end, is a stance on the claim, as on the page. `zol thudatham gral.` parses as something else and should not be offered.

**Rating:** possible. A learner will guess it at once from the situation, but the rule for an empty ranking gives another reading. It serves a purpose the project names: *enough* gets said against a need, not against a perfect amount nobody mentions.

## Just as big, twice as big

**Forms:** `zazozon zoel gamahum.`, `zohahal zoel gelazem hradol.`, `zohahal zoel gelazem hrudol.`, `zazozon zoel hadurom vowurol.`, `zedudal zoel gral hradol vuzuvem.` (entry untaught)

**Today:** The parser accepts a tie with one name and a scale. The page on amounts says the opposite: "With a shared scale, the tie needs two or more names." The solver reports the tie as unused and concludes nothing.

**Parts:** One name and `zoel` is *Azozon tied for*, or *equal to Azozon*: a tie whose other side is unsaid. The adjective names the scale. `hradol` makes the tie *twice as*.

**Meanings considered:**

1. *Just as challenging*, *twice as big*: the other side is whatever was just talked about.
2. *Tied for the most challenging*: with `zol`, one name means the top of the group, so one name with `zoel` could mean a shared top. This group's `zazozon zalazun zoel zol gamahum.` says that in full. The audit's report on numbers in free forms leans to this reading for the bare tie.

**Best:** *twice as big (as the one we mean)*. Example: `zohahal gelazem. zogobal zoel guderem hradol.` "The house is big. The coat is twice as expensive." Without the factor: `zalazun gamahum. zazozon zoel gamahum.` "Alazun is challenging. Azozon is just as challenging." Today you repeat the other name: `zogobal zohahal zoel guderem hradol.`

**Clashes:** With a factor there is no rival, since *tied for the biggest, twice* means nothing. Without one, the two guesses are about equal. A tie doesn't claim the quality, so *just as challenging* doesn't say that Azozon is challenging unless the sentence before it did. The page's rule on two or more names would have to go.

**Rating:** possible: clear with a factor, and open to two guesses without one. The unsaid side also has a cost, because the listener has to know which one you mean.

## Than what?

**Forms:** `yel zohahal thar zol guderem.`, `yel zedudal thar zol gral vuzuvem.`, `yel zazozon thar zoel gabobem.` (entry untaught)

**Today:** The parser puts `thar` in the bar's place and prints it as *why*. The solver has no answer for this blank yet.

**Parts:** `yel` with a join word on `-r` asks the listener to fill it in. On `th` it asks for a stance: `yel thar zazozon vowurol.` *On what grounds do you say that Azozon walks?* A stance word right before `zol` is the bar.

**Meanings considered:**

1. *More expensive than what? Than usual, than planned, than you need?*: the blank stands in the bar's place, so the answer is a bar.
2. *Why do you say it is the most expensive?*: `thar` heard as the usual question about grounds, and one name with `zol` as *the most*. A learner meets `thar` in this use first.

**Best:** *than what?*, asking which yardstick the speaker used. Example: `yel zohahal thar zol guderem.` "The house is more expensive than what?" The answer is a bar: `zohahal thagom zol guderem.` "It's more expensive than planned." Today I found no way to ask for the bar.

**Clashes:** `yel zohahal thar zol guderem.` and `yel zohahal zol guderem thar.` differ only in where `thar` stands. The second is *on what grounds do you call the house the most expensive?* The pages use the same difference for every bar: before the join it is the yardstick, and after the comparison it is a stance on the claim. To ask for a name instead (*more expensive than which one?*), `yel zohahal zar zol guderem.` parses, but the parser ties `zar` to the house alone. As a statement, `zazozon thar zol gelazem.` could be *bigger than some yardstick I'm not naming*, which is less useful.

**Rating:** possible, because the place rule gives it, but the everyday *why* pulls the other way. It serves bias awareness better than any other form here: *too expensive by whose measure?* is the question that brings a hidden yardstick out.

## Also tried

- **A tie with no names** (`zoel gamahum.`, `zoel gral.`): *it's a draw* on that scale is the first guess, from `zoel` alone. But the forms next to it, `zol gamahum` and `zuol gamahum`, deny that there is one (*no most*, *no least*), so *no two are equal* is close behind. A page sentence also asks for two names.
- **An order with no names** (`zaol gamahum.`): *in no particular order of challenge*, from `zaol` alone. It can be guessed, but it is seldom wanted. With one name (`zazozon zaol gamahum`) it is *from Azozon up*, which only works if the list goes on.
- **A superlative command with no name** (`yol zol hadurom vowurol.`, `yom zuol hral vabezum.`): *walk the fastest*, *walk faster* and *let nobody be the fastest* all compete. With the listener named, `yol zawan zol hadurom vowurol.` follows from the pages. `yol zalazun zol hadurom vowurol.` is a trap: it reads as *have Alazun walk the fastest*, not *walk faster than Alazun*.
- **`brul` as a scale** (`zazozon zalazun zol brul vavurol.`): a learner may try it for *earlier than*, which is `zuol bral`. The parser leaves `brul` out of the comparison, and the solver then reads a bare *Azozon ranks over Alazun*. A warning on the page would do more good than a second form. `brol` and `brel` are the same, with no guess at all.
- **Other digitless words on `/h/`** (`zol hrol`, `zol hrul`): rejected.
- **A difference after a bar or a one-name ranking** (`zogozelx thubom zol gral blragel vuzuvem.` *three more cats than usual*, `zedudal thudatham zol gral blragel vuzuvem.` *three too many*, for things you count): follows from the taught difference and the taught bar.
- **A difference with no unit after a plain adjective** (`zol gelazem blragel`): parses, but *bigger by three* of what? The pages ask for a unit there (`zol gadahom blozerom gradol`).
- **A difference after `hral` or `bral`** (`zol hral blragel`, `zol bral blugorum gragel`): rejected (`hostedJob`, `blNoHost`), so *three times more often* and *three hours later than* are not open here.
- **A size word on the amount, frequency and manner scales** (`zol wohalal gral`, `zol wohalal hral`, `zol wohalal hahunom`): follows from the taught rule. On `bral` it is rejected (`wNoHost`), so *much later than* can't be said this way.
- **A place on another scale** (`zol wrodol gral`, `zol wrodol hral`): rejected (`degreePlaceShape`). `zazozon zol wrodol hahunom vowurol.` *walks the second most intensely* parses and follows from the page on number roles.
- **Orders on the amount, frequency and time scales** (`zaol gral`, `zaol hral`, `zaol bral`): *from fewest to most*, and so on, follow from the taught sorted list.
- **Questions about size** (`yel zazozon zalazun zol wrar gamahum.` *how much more?*, `yel zogozelx zodozelx zol gral blrar vuzuvem.` *how many more?*, `yel zazozon zalazun zoel gelazem hrar.` *how many times as big?*): each is a taught blank in a taught place. In the last one the parser puts `hrar` outside the comparison, though `hradol` goes inside.
- **The `-r` scales** (`zol grar`, `zol hrar`, `zol brar`): parse, but the scale word would have to be both the scale and the blank.
- **Two clauses ranked, each with a scale** (`zazozon hral vowurol xol zalazun hral vezuvel.`): *walks more often than Alazun sleeps* is the hoped-for reading. But `xoel` in that place is *the more …, the more …* and not *as often as*, so the pattern points elsewhere.
- **Three clauses that rise together** (`… xoel … xoel …`): *the more, the more, the more* follows from the rule for two. The interpreter gives it no such reading.
- **A comparison to a likeness** (`zazozon zalazun zol gewem blagayul.` *more like the guard than Alazun is*): follows, since `gewem` is an adjective with its partner.
- **`wuhuram` and `waburom` after `zol`:** they are among the taught degree words, so the page covers them.
- **One name with `zor`** (`zazozon zor gamahum.`): `zazozon zor` is *preferably Azozon*, and a scale adds nothing to that.
- **`-n` on the rank join** (`zazozon zon gamahum.`): the parser reads the whole phrase as a name. The rule for names covers it.
- **Verbs ranked on how often** (`vowurol vezuvel vol hral`): rejected (`rankJoinNumberManner`). With a manner word (`vowurol vezuvel vol hadurom` *walks more hastily than sleeps*) it follows from the shared-word rule.
- **A bar before an adverb's own join** (`hadurom thubom hol`): rejected (`bareRestrictor`), because `hol` belongs to the restrictors.
- **Two qualities ranked** (`gelazem gamahum gol`): the report on joins has it.
