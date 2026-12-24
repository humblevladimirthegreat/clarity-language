# Unassigned forms: Digitless numbers, special values, generations

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel zalazun thevum blrur vudurul` | *how long ago did Alazun leave?* (`theyom blrar`: *how soon?*) | strong |
| `yel wrar halam blozulul …` | *how long after the storm?* (`yel wrar em blohahal`: *how near the house?*) | strong |
| `dogozelx wruwul grazal` | *almost five cats* (`wrawul grazal`: *barely five*) | strong |
| `wruwul thrawal` | *almost certain* | strong |
| `zegewam vral`, `yral` | *the pressure goes up*, *More!* (`vrul`, `yrul`: *goes down*, *Less!*) | strong |
| `thebam blrubawal` | *ages ago* (`thagom blrabawal`: *ages from now*) | strong |
| `wruwul al blohahal`, `wrawul halam blozulul` | *almost in the house*, *only just after the storm* | possible |
| `zual gruwul`, `zal grawul` | *almost everyone*, *hardly anyone* | possible |

## How long ago, how soon

**Forms:** `yel zalazun thevum blrur vudurul.`, `yel zalazun thebam blrur vudurul.`, `yel theyom blrar verulal.`, `yel zawan thagom blrar vudurul.`, with a unit `yel zalazun thevum blazurom grur vudurul.`, and outside a question `zalazun thevum blrur vudurul.` (entry *untaught*)

**Today:** The parser prints `blrur` in a question as *how far below zero*, tied to the word that says how you know. The solver has no answer for it, not even right after the sentence that gives the time. It has none for the taught `grar` *how many?* either. In a statement it reads `blrur` as some time earlier.

**Parts:** Right after a word such as `thevum` *I remember*, a `bl-` number says how far the event is from now: `blrul` *earlier*, `blral` *later*, `blruwul` *just now*, `thevum blazurom grubal` *yesterday*. A number with no digits and `-r` asks for the number: `grar` *how many?*, `drar`, `hrar`. The page on *how many?* says other role letters take the same blank, but shows none on `bl-`.

**Meanings considered:**

1. *How long ago?* with `ru`, and *how soon?* with `ra`: the blank stands exactly where the answer goes.
2. *How far below zero?*: the parser's own wording. It is the same thing said without the sense of time, so it is no real rival.

**Best:** *how long ago?* and *how soon?* Examples: `yel zalazun thevum blrur vudurul.` "How long ago did Alazun leave, as you remember it?" `yel theyom blrar verulal.` "How soon will it rain, by the signs?" `yel zawan thagom blrar vudurul.` "How soon do you plan to leave?" With a unit: `yel zalazun thevum blazurom grur vudurul.` "How many days ago did Alazun leave?" Today you can ask only `yel zalazun har vudurul.` *when?*, which also takes a date or an event as its answer.

**Clashes:** The sign rule already keeps the pair apart: `thevum blrar` and `thagom blrur` are refused, since a memory is not of the future and a plan is not of the past. In a statement `blrur` is *some time ago*, very close to `blrul` *earlier*. That does no harm. `yel har` asks for any kind of time. None found that would mislead.

**Rating:** strong, because each part does its taught job and the question matches its answer word for word. It also serves honest claims: the question asks how the other person knows, along with when.

## How long after, how near

**Forms:** `yel wrar halam blozulul zalazun vudurul.`, `yel wrar habam blanurul zalazun vudurul.`, `yel wrar em blohahal zudaval vuzuvem.`, `yel wrar hewem bladozal zazozon vowurol.`, `yel zohahal wrar gegalom blezahol.` (entry *untaught*)

**Today:** The parser prints *[[how many, after], storm]*, so it ties the question word to the time or place word. The solver has no answer for the blank.

**Parts:** `wrar` before a quality or a manner asks *how much of it*: `yel wrar gelazem zodozel.` *How big is the dog?* `/w/` words already grade a relation: `wuhuram hewem bladozal` *exactly like a duck*, `wadurom halam` *as soon as*. `halam` is *after*, `habam` *before*, `em` *near*.

**Meanings considered:**

1. *How long after? How near? How much like?*: the size of the relation, asked for. English builds the same questions with the same *how*.
2. *How many times after?*: from the parser's label *how many*. That question has its own word, `hrar`, so this loses.

**Best:** *how long after …?*, *how near …?* Examples: `yel wrar halam blozulul zalazun vudurul.` "How long after the storm did Alazun leave?" `yel wrar habam blanurul zalazun vudurul.` "How long before night did Alazun leave?" `yel wrar em blohahal zudaval vuzuvem.` "How near the house is the truck?" Today there is no taught way to ask for the gap itself.

**Clashes:** I checked `yel har` *when?*, `yel hrar` *how many times?* and `yel wrar hadurom` *how fast?* Each has its own shape. Two neighbours are less clear. `yel wrar thahum blerulal` would be *how much of it is because of the rain?*, which fits the graded reasons another report proposes. `yel wrar al blohahal` *how far in?* makes sense only for a place with some depth.

**Rating:** strong, because *how* + *after* gives *how long after* with no rival. One thing to settle is the answer: a degree word (`wamezem halam`) fits, but I found no taught place for a measured gap (*two hours after*).

## Almost five, barely five

**Forms:** `zazozon dogozelx wruwul grazal vayebel.`, `zazozon dogozelx wrawul grazal vayebel.`, `zazozon wruwul hrazal vozuyel.`, `zazozon bozerom wrawul gradol vowurol.`, `wruwul h_17 zazozon vudurul.`, and the soft `wruwum`, `wrawum` in the same places (entry *untaught*)

**Today:** The parser prints *[cat, [a hair under, five]]*. After *barely five* the solver answers *yes* to *five?*, which is right. After *almost five* it answers *unknown*, where it should say *no*, as it does after *almost angry*.

**Parts:** `wruwul` before a quality is *almost* (`wruwul gonumul` *almost angry*, so not angry). `wrawul` is *barely* (`wrawul gonumul`, so angry). A `/ɡ/` number stands in the same place as a quality (`zogozelx gragel` *three cats*). One `/w/` number is already taught right before a number: `wruabal grazal` *five, give or take one*.

**Meanings considered:**

1. *Almost five* and *barely five*: the taught words, with a number as the target.
2. *Five, minus a tiny bit*: a sum. For cats this is nonsense, and for metres it comes to the same thing.

**Best:** *almost five* and *barely five*. Examples: `zazozon dogozelx wruwul grazal vayebel.` "Azozon sees almost five cats." `zazozon wruwul hrazal vozuyel.` "Azozon sings almost five times." On a measure: `zazozon bozerom wrawul gradol vowurol.` "Azozon walks just over two meters." On the clock: `wruwul h_17 zazozon vudurul.` "Azozon leaves just before five in the afternoon." Today you say `grazam` *about five*, which doesn't say which side of five it is.

**Clashes:** `hruwul` *almost* is about the act: `zazozon hruwul vozuyel.` says no singing happened. `wruwul hrazal` says there was singing, just short of five times. `gruwul` differs by one letter, and `zogozelx gruwul gragel` parses with no useful sense. `wruabal grazal` sets a margin on both sides. With a small count the words are loose: *almost three cats* is two. `wruwul grodol` would be *almost second*, by the same rule.

**Rating:** strong, because it is the taught pair on one more kind of describing word. It serves honest claims, since a speaker who rounds up can say so.

## Almost certain

**Forms:** `zahelan wruwul thrawal vudurul.`, `wruwul thrawal verulal.`, the soft `wruwum thrawal`, and `zahelan wruwul thramowal vudurul.` (entry *untaught*)

**Today:** The parser prints *[a hair under, certain]*. The reader can't place the `/w/` word and marks it *unplaced*. The solver then loses the whole claim: asked whether Ahelan leaves, it answers *unknown*.

**Parts:** `thrawal` on `/th/` is *certain*, with no exceptions. `thramowal` is *no chance at all*. `wruwul` grades the word right after it and falls a hair short of it. It already does this before *always*: `wruwul hual` *almost always*, which is not always.

**Meanings considered:**

1. *Almost certain*: a hair short of certain. The speaker leaves a little doubt.
2. *Virtually*: the taught `thruwul`. That word says the claim itself is nearly exact (*Ahelan as good as leaves*), and says nothing of doubt. The two are easy to keep apart, because the new form has the word for *certain* in it.

**Best:** *almost certain*. Examples: `zahelan wruwul thrawal vudurul.` "I'm almost certain Ahelan is leaving." `wruwul thrawal verulal.` "It's almost certain to rain." And `zahelan wruwul thramowal vudurul.` "There's next to no chance that Ahelan leaves." Today you say `th+99`, which claims a figure that you may not have.

**Clashes:** `thruwul`, as above. `hruwul` *almost* on the act says it didn't happen. The page should say that *almost certain* still makes the claim, with a small doubt, so that a reader doesn't take it as *not certain, so no claim at all*. `wrawul thrawal` *barely certain* parses too, but certainty has no room above its edge, so it has no use.

**Rating:** strong, because it follows the taught *almost always* step by step. It serves honest claims directly: it gives people a short way not to say *certain* when they aren't.

## Up and down, more and less

**Forms:** `zegewam vral.`, `zegewam vrul.`, `zahelan degewam vrul.`, `yom degewam vrul.`, `yral.`, `yrul.`, `yral yom vahuyal.`, and the soft `vram`, `yram` (entry *untaught*)

**Today:** The parser prints `vral` as *more than one* and `vrul` as *some negative amount*, on the act. It prints the shouts the same way. The solver takes `vral` as a plain act. After `zegewam vragel.` *the pressure rises by three* it can't tell that the pressure rises at all.

**Parts:** A number on `/v/` changes an amount: `vradol` *add two*, `vrudol` *take two off*, `vrawul` *nudge up*. On `/y/` it is a shout: `yragel` *Three more!*, `yrugel` *Three fewer!* Any marker may drop its digits and leave the amount unsaid (`gral`, `blrul`). The page gives the blank `vrar` with no digits, but no plain `vral`.

**Meanings considered:**

1. *Goes up*, *goes down*, *More!*, *Less!*: the taught act or shout with the figure left out.
2. *Goes up by more than one*, *More than one!*: from `gral` *more than one*. For pressure or noise there is nothing to count, and the page already reads `gral` as *some* there (`zedudal gral` *some tea*). For a score this guess is possible, but it says nearly the same thing.

**Best:** *goes up / raises*, *goes down / lowers*, *More!*, *Less!* Examples: `zegewam vral.` "The pressure is going up." `yom degewam vrul.` "Please lower the pressure." `yral.` "More!" `yral yom vahuyal.` "More! Hug me, please." Today `vabuhol` and `voduhol` say *go up* and *fall*, and a shout needs a figure.

**Clashes:** `vrawal` is *goes up without bound* and `vrawul` is *nudges up*, so plain `vral` fills the gap between them. `gral` keeps *more than one* on a noun. `yral` and `yrul` differ by one vowel and are opposites, which matters for a shout, but `yragel` and `yrugel` already carry that risk. `yom` and `yol` make a request or a command, and `yral` alone does neither: it only calls out what you want.

**Rating:** strong, because it is the taught word minus its figure. `yral` and `yrul` serve authentic choice: one short word to ask for more, or for less, while something is going on.

## Ages ago

**Forms:** `zalazun thebam blrubawal vudurul.`, `zazozon thevum blrubawal vowurol.`, `zuwen thagom blrabawal vudurul.`, the soft `blrubawam`, and with a unit `zalazun thebam blazurom grubawal vudurul.` (entry *untaught*)

**Today:** The parser prints *[I'm told, minus one gazillion]*. The solver reads it as some time earlier, which is a fair start.

**Parts:** One digit with an empty `wa` is a comic huge amount: `grabawal` *one gazillion*, `grubawal` *minus one gazillion*, `hrabawal` *a gazillion times*. Right after a word such as `thebam`, a `bl-` number counts from now, minus for the past. The tiny amounts already do this with no unit: `blruwul` *just now*, `blrawul` *about to*.

**Meanings considered:**

1. *Ages ago*, *ages from now*: a comically long time, back or ahead.
2. *A gazillion of some unit ago*: the same guess, with the listener asking *a gazillion what?* `blruwul` shows that no unit is needed.

**Best:** *ages ago* and *ages from now*. Examples: `zalazun thebam blrubawal vudurul.` "They say Alazun left ages ago." `zuwen thagom blrabawal vudurul.` "I plan to leave ages from now." With a unit: `zalazun thebam blazurom grubawal vudurul.` "They say Alazun left a gazillion days ago." Today `blrul` says only *earlier*.

**Clashes:** `blruwal` differs by the missing digit and is *infinitely long ago* (see *Also tried*). `blruwul` is the opposite, *just now*. A joke amount in a sentence about evidence could mislead, but the digit with the empty `wa` marks it as a joke everywhere else too. None found beyond these.

**Rating:** strong, because the taught *just now* and the taught *gazillion* meet with nothing left over. It lets a speaker exaggerate openly, so nobody takes the time as a real figure.

## Almost in, only just after

**Forms:** `zodozel wruwul al blohahal vuzuvem.`, `zodozel wrawul al blohahal vuzuvem.`, `zudaval wrawul em blohahal vuzuvem.`, `wrawul halam blozulul zalazun vudurul.`, `wrawul habam blozulul …`, `wruwul halam blozulul …`, `wruwul harum blanurul …` (entry *untaught*)

**Today:** The parser prints *[[a hair under, in], house]*. After *barely in* the solver says *yes, in the house*, which is right. After *almost in* it answers *unknown*. After *almost angry* and *almost hastily* it answers *no*, so the place words fall behind.

**Parts:** `wruwul` is *almost* and `wrawul` *barely* before a quality, a manner or a restrictor. `/w/` words already grade place, time and likeness words (`wadurom halam` *as soon as*, `wuhuram hewem` *exactly like*). `al` is *in*, `halam` *after*, `habam` *before*.

**Meanings considered:**

1. *Almost in*, *barely in*, *only just after*, *only just before*: the relation is missed or met by a hair.
2. For `wruwul halam`, *shortly before*: what isn't quite after must be before. It is true, but nobody would say it that way. A listener might also take it as *shortly after*, which is the opposite.

**Best:** *almost in* and *barely in* for places, and only `wrawul` for times. Examples: `zodozel wruwul al blohahal vuzuvem.` "The dog is almost in the house." `wrawul halam blozulul zalazun vudurul.` "Alazun left only just after the storm." `wruwul harum blanurul` is *almost until night*, and is clear, because an *until* can fall short. Today you can say *almost* only of the whole act, with `hruwul`.

**Clashes:** `wadurom halam blozulul` is already *right after the storm*, with no delay. `wrawul halam` says the leaving barely cleared the end of the storm, so the two nearly meet. `zazozon hruwul vehohel al blohahal.` says Azozon didn't sit at all, while `wruwul al` says Azozon sat, but not quite in the house. The page would need to warn against `wruwul halam` and `wruwul habam`.

**Rating:** possible, because the place words are clear, but `wruwul` before *after* or *before* can be heard backwards, and `wadurom halam` already covers most of the time use.

## Almost everyone, hardly anyone

**Forms:** `zual gruwul vezuvel.`, `zal grawul vezuvel.`, `zuwen al blohahal vayebel dal grawul.`, the soft `zual gruwum`, and with a kind `zual geyel gruwul vezuvel.` (entry *untaught*)

**Today:** The parser prints *[everything, a hair under]* and *[none, a hair over]*. The solver has no rule for the first and leaves the second unused. It concludes nothing from either.

**Parts:** `zual` alone is *everyone* and `zal` alone is *no one*. `gruwul` is an amount just short of the mark and `grawul` an amount a hair over zero. The page reads `wruwul hual` as *almost always* and `wrawul har` as *hardly ever* in the same way. The `/w/` words themselves can't be used here: `wruwul zual` is refused, because a `/w/` word doesn't stand before a noun.

**Meanings considered:**

1. *Almost everyone*, *hardly anyone*: the amount corrects the word before it by a hair.
2. *Every one of a group that is just short*: the taught rule says that the `/ɡ/` word after `zual` names whom it covers, as in `zual gogozel` *every cat*. Taken strictly, *a hair short* names the group, not the shortfall. It makes little sense, but it is what the rule gives.

**Best:** *almost everyone* and *hardly anyone*. Examples: `zual gruwul vezuvel.` "Almost everyone is asleep." `zuwen al blohahal vayebel dal grawul.` "I see hardly anyone in the house." Today you can say `zuam geyel` *people in general*, or give the band *more than half* (`zogozelx g+100% uel g+50%`). Neither says *all but a few*.

**Clashes:** With the kind added it breaks. `zual geyel gruwul` follows the rule that a second `/ɡ/` word describes every member, so it says *each person is a hair short*. So *almost every cat* can't be said this way. After a noun or a list, `zual` means *everything but these*, and `zeyelx zual gruwul` would be read from there. `zual gradol`, which another report proposes for *both*, puts a number in the same place, and there the number does size the group.

**Rating:** possible, because a learner would guess it at once, but the rule for the word after `zual` pulls the other way and it fails with a named kind. It is worth solving, because *everyone* for *almost everyone* is one of the commonest overclaims.

## Also tried

- **An infinite time from now:** `theyom blrawal`, `thebam blruwal`. Two guesses pull apart, *never* and *forever*. The solver takes the first as *it will rain*. *Never* already has `hal`, so I found no good meaning.
- **`wrawul` or `wruwul` before a word for how you know:** `wrawul thevum` *I barely remember* is clear, but the ending already grades this (`thevur` *a hazy memory*). `wrawul thebam` and `wruwul thubom` have no clear sense. The reader can't place the `/w/` word in any of them.
- **`yel wrar` before *always*, *never* or *sometimes*:** `yel wrar hual` parses. The nearest question, *how often?*, belongs to `hrar`.
- **`yel wrar thomam`, `yel wrar thrawal`:** *how likely?* and *how sure?* The taught `yel thrar` asks this already.
- **A rank after a word for how you know:** `thevum blrowal` *the last time I saw*, `blrowul`, `blrol`, `blror`, and a kin number there are all refused, with a stated reason.
- **Other special values on `/w/`:** `wrawal`, `wrabawal`, `wramowal`, `wral`, `wrowal` before a quality are refused, and another report has them. No `/w/` word goes after `zoel`, so *almost as big as* is refused too.
- **`zol wrawul gelazem`** *barely the biggest*: other reports already use it as a form that follows.
- **The start and end place with time words:** `haon blrowul` *from the start*, `harum blrowal` *until the end*, `habam blrowal` *before the end*. They follow from the taught words. With a noun it is clearer: `haon blubuval growul`.
- **Kin numbers with a question or an open word:** `yel zalazun growubal blar.` *whose parent is Alazun?*, `yel zar growubal blazozon.`, `yel zeyelx grar growabal blazozon …` *how many of Azozon's children?*, `yel zohoyol gror growabal blazozon …` *which child in birth order?*, `zal growubal blazozon`, `growamol bler`. All follow from the taught parts.
- **A kin number with nobody named:** `zalazun growubal.` *Alazun is a parent*. It follows from `zrowubal` *a parent*, where whose is left unsaid.
- **A kin number inside another:** `zalazun growamol blrowuban.` *Mom's or Dad's sibling* follows. `growubal blrowubal bluwen` is refused, because a noun takes no `bl-` word.
- **Kin numbers with a command or a degree word:** `yol growamom blazozon.` *be like a sibling to Azozon*, `welazem growamom` *very much like a sibling*. They follow from the rules for describing words.
- **A generation on `/v/`, `/h/` and `/x/` with no digit in front:** `vrowubal` *take a place one level up*, `hrowubal`, `xrowabal`. The page says a generation with no digit is the whole level on these letters. `vrowubal` could also be guessed as *become a parent*, so the page could use an example.
- **Kin numbers on `/th/` and `/w/`:** `throwubal` *passed down from a parent* and `wrowubal` are refused.
- **Other digitless words:** `hrul`, `hrol`, `vrol`, `vrel`, `xrol`, `yrol`, `thrar`. They follow from the table of markers. `hrul` is the least clear: *into some parts*, or *every so often*. Neither guess wins.
- **Digitless blanks with `ru`:** `yel vrur` *down by how much?* follows from the *how many?* rule. `yel hrur` has the same two guesses as `hrul`.
- **Commands with a digitless number or a special value:** `yol vowurol hral` *walk more than once*, `yol vowurol hrowal` *walk for the last time*. They follow. `yom varal drar` *please pay some amount* doesn't say who picks the amount.
- **Not possible in the parser:** a digitless question on `/y/` (`yel yrar`), and a list label as a question alone (`yel xrar`).
