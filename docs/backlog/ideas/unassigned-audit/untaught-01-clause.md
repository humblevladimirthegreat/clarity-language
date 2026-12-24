# Unassigned forms: Plain sentences

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The reader" is the tool that lays out what a sentence claims. "The solver" is the tool that works out what follows from it.

Most of these forms come from one place. The six degree words (`wamezem` *slightly*, `wadowem` *fairly*, `welazem` *very*, `wohalal` *extremely*, `wuhuram` *completely*, `waburom` *sort of*) are taught before a quality, a manner and a restrictor. The parser also takes them before other words, and the pages stop short of saying what that means.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `wuhuram thahum blerulal` | *entirely because of the rain* (`welazem`: *largely*; `waburom`: *partly*) | strong |
| `wamezem halam blozulul` | *a little after the storm* (`welazem halam`: *long after*; `wuhuram herom blanurul`: *all through the night*) | strong |
| `welazem wamezem gonumul` | *very slightly angry* (`welazem welazem gonumul`: *very, very angry*) | strong |
| `wuzulel gogomul` | *ice-cold* | strong |
| `thaburom zazozon vuguyol.` | *in a way, Azozon cooks* | possible |
| `wamezem haburom vunuvem` | *rest just a little* | possible |
| `waburom hual`, `waburom hal` | *pretty much always*, *pretty much never* | possible |
| `gonumul blalazun`, `gayebel blogozel` | *angry at Alazun*, *seeing a cat* | possible |

## How much of the reason

**Forms:** `wuhuram thahum blerulal`, `welazem thahum blerulal`, `waburom thahum blerulal`, `wamezem thahum blerulal`, `wuhuram thovam blalazun` (entry *untaught*)

**Today:** The parser prints *[[completely, because], rain]*, so it ties the degree word to *because*. The reader can't place the degree word and marks it *unplaced*. The solver then loses the whole claim: after `zahelan vudurul wuhuram thahum blerulal.` it answers *unknown* to *Did Ahelan leave?*, though it says *yes* when the degree word is gone.

**Parts:** `/w/` is detail on the word right after it, and the page on role letters says that word may be on `/th/`. The page on longer chains puts a `/w/` word before a relation word to grade the relation (`zagayul welazem gorel blazozon`). `thahum` is *because* (`zazozon vudurul thahum blarl zalazun vezuyol.`). `wuhuram` says that something holds in full, and `waburom` that it holds in part.

**Meanings considered:**

1. *How much of the reason this is*: *entirely*, *largely*, *partly*, *slightly because of the rain*. The degree word grades the link, as `wuhuram hewem` grades a likeness (*exactly like*). English uses the same pattern.
2. *How sure I am of the reason*: *it's definitely because of the rain*. This is weaker, because no taught degree word speaks about sureness. The word for that is a stance number such as `thrawal`.

**Best:** *how much of the reason this is*. Examples: `zahelan vudurul wuhuram thahum blerulal.` "Ahelan left entirely because of the rain." `zahelan vudurul welazem thahum blerulal.` "Ahelan left largely because of the rain." `zahelan varuyol wuhuram thovam blalazun.` "Ahelan writes purely for Alazun." Today `thahur` says *partly because*, and `thol` in a list of reasons says *mainly because*. I found no taught way to say *entirely because* or *only slightly because*.

**Clashes:** `waburom thahum` and `thahur` both say *partly because*, which is fine: `thahur` counts the reason as one share among others, and `waburom` grades it. `wuhuram thahul` would be *entirely their fault*, a heavy claim, but the ending already makes the fault claim. None found among the other neighbours checked (`thahum` alone, `wuhuram hewem`, `wadurom halam`).

**Rating:** strong, because each word keeps its job and English builds it the same way. It serves bias awareness: people tend to give one cause the whole credit, and this makes the speaker say how much.

## How far after, and how much of the time

**Forms:** `wamezem halam blozulul`, `welazem halam blarl …`, `wamezem habam blanurul`, `wuhuram herom blanurul`, `waburom herom blanurul` (entry *untaught*)

**Today:** The parser prints *[[slightly, after], storm]*. The reader keeps the degree word as a detail of *after*, and the solver still concludes that the act happened. So the tools are ready, and only the meaning is missing.

**Parts:** `wadurom halam` is taught as *as soon as*: the haste word before *after* makes the gap as short as it can be. So a `/w/` word before `halam` is already about the gap. `herom` is *during* and has no gap, only a stretch of time. `wamezem` is *slightly*, `welazem` is *very*, and `wuhuram` is *completely*.

**Meanings considered:**

1. *How big the gap is, or how much of the stretch is covered*: *a little after the storm*, *long after Alazun spoke*, *a little before the night*, *all through the night*, *for part of the night*. *After* and *before* have only a gap to grade, and *during* has only a stretch.
2. *Right after* for `welazem halam`, from *very*. A learner could think of it for a moment, but `wadurom halam` already has that job, and *very* makes a gap bigger.

**Best:** the size of the gap, or the share of the stretch. Examples: `zahelan vudurul wamezem halam blozulul.` "Ahelan left a little after the storm." `zahelan vudurul welazem halam blarl zalazun vezuyol.` "Ahelan left long after Alazun spoke." `zahelan vezuvel wuhuram herom blanurul.` "Ahelan sleeps all through the night." Today the page on *after* and *during* has `wadurom halam` for the shortest gap and nothing for the longer ones.

**Clashes:** `wadurom halam` stays *as soon as*, and `wamezem halam` is one step longer. `wuhuram halam blozulul` is a little unclear (*once the storm was fully over*?), so I would leave it out. The group on same-role words reached the same idea for `alam` (`wadurom alam`, *right behind*), so the two fit together. None found otherwise.

**Rating:** strong, because *as soon as* already teaches the pattern and the guess is the English one.

## Two degree words in a row

**Forms:** `welazem wamezem gonumul`, `wamezem welazem gonumul`, `welazem welazem gonumul`, `waburom wuhuram gugowul`, `waburom welazem gonumul`, `welazem wamezem hadurom`, and the reply `welazem wamezem.` (entry *untaught*)

**Today:** The parser prints *[very, slightly, angry]*. The reader ties both degree words to *angry* side by side, not one to the other. So the solver answers *yes* to *Is Ahelan very angry?* after `zahelan welazem wamezem gonumul.`, which is plainly wrong. It also answers *yes* to *Is Ahelan completely quiet?* after `zahelan waburom wuhuram gugowul.`

**Parts:** The page on degree words says that a degree word grades *the word right after it*. That word can already be on `/w/`: `wamezem wal guzemel` grades the restrictor, and `wuhuram wewem bladozal gelazem` grades the likeness word (*exactly as big as a duck*). Saying a word twice to insist is taught for act words (`yul yul vozuyul.`).

**Meanings considered:**

1. *The first grades the second*: `welazem wamezem gonumul` is *very slightly angry*, a smaller amount than *slightly*. `waburom wuhuram gugowul` is *more or less completely quiet*. The same word twice raises it: *very, very angry*.
2. *Both grade the quality*, as the reader has it: *angry, both very and slightly*. This says two things that can't both be true, so nobody would mean it.

**Best:** *the first grades the second*. Examples: `zahelan welazem wamezem gonumul.` "Ahelan is ever so slightly angry." `zahelan welazem welazem gonumul.` "Ahelan is very, very angry." `zahelan waburom wuhuram gugowul.` "Ahelan is more or less completely quiet." As a reply: `yel zahelan gonumul. welazem wamezem.` "Is Ahelan angry?" "Very slightly." Today you pick one of the six words, or a number.

**Clashes:** The order matters: `wamezem welazem gonumul` would be *slightly very angry*, which is odd in English and here, so few people would say it. `welazem gonumul gelazem` (a quality between) is still *very angry* and then *big*. Occasions before a restrictor also stand in a row on `/w/` (`werulal wanurul wael`), but there they are a list closed by the restrictor, so the two don't mix. None found otherwise.

**Rating:** strong, because the taught rule read word by word gives it, and the rival makes no sense.

## A thing as the measure

**Forms:** `wuzulel gogomul`, `wohahal gelazem`, `welazel gelazem`, `wamezel gamezem`, `wuvebol hegemam` (entry *untaught*)

**Today:** The parser prints *[ice, cold]* and *[house, big]*. The reader takes the thing as a plain degree word, and the solver concludes that the water is cold.

**Parts:** `uzulel` is *ice*, `gogomul` is *cold*. `/w/` says how strongly the next quality holds. One of the six degree words is exactly this: `wohalal` *extremely* is *ocean* on `/w/`, taught with the cue *an ocean of it*. On `/w/` a name gives a named standard, as English *King-size* does. And a thing on `/ɡ/` can already say what something is like: `zobal gegewal.` *My chest is tight* has the word for *clamp*.

**Meanings considered:**

1. *As cold as ice, ice-cold*: the thing is the picture of how strongly the quality holds. The quality still holds, as after every degree word.
2. *Cold for ice*: cold by the standard of its kind. In *an ice-cold drink* nobody means this, and Ageben sets that kind of bar with `thubom` and a `bl-` word.

**Best:** *cold the way ice is*. Examples: `zowulal wuzulel gogomul.` "The water is ice-cold." `zahelan wuvebol hegemam vezuyol.` "Ahelan speaks as gently as a feather." `zodozel wohahal gelazem vowurol.` "A dog the size of a house walks." (It is big, and a house is the picture.) Today you say `zowulal wewem bluzulel gogomul.` "The water is about as cold as ice", which only matches the two and doesn't claim that the water is cold. So the new form adds something: the claim stays.

**Clashes:** Two degree words are one letter away from an animal. `wamezel gamezem` is *mouse-small*, but `wamezem gamezem` is *slightly small*, almost the opposite. `welazel gelazem` is *elephant-big*, and `welazem gelazem` is *very big*, which does no harm. Ice, a house or a feather has no such neighbour among the degree words. `wohalal` stays *extremely* and never *ocean-*. The idea fits thing roots only: with a quality (`wonumul guzemel`) the taught *-ly* reading holds, *angrily sleepy*. If the thing isn't known for the quality (`wohahal gogomul`, *house-cold*), the listener is left guessing, as in English.

**Rating:** strong, because *ice-cold* is the first guess, and a taught degree word is already built this way. The mouse word is the one to avoid.

## Sort of, about the whole claim

**Forms:** `thaburom zazozon vuguyol.`, `thaburom zahelan gagayul.`, `yel zazozon vuguyol. thaburom.`, and beside it `thuhuram`, `thelazem`, `thamezem` (entry *untaught*)

**Today:** The parser prints *degree*, a stance word. The reader files it with the attitudes, next to `theguyom` *hopefully*. So the solver takes the claim as plain fact and answers *yes* to *Does Azozon cook?*

**Parts:** The root has the same job on two other letters: `waburom gonumul` is *sort of angry*, and `zazozon haburom vuguyol.` is *Azozon kind of cooks*. `/th/` is about the speaker's whole claim. The word for *almost* already goes through all three letters: `wruwul` before a quality, `hruwul` on the act, `thruwul` *virtually* on the claim.

**Meanings considered:**

1. *In a way, so to speak*: the claim fits only in part. The step from `hruwul` to `thruwul` shows the way.
2. *I'm only half sure*: a stance word often says how sure you are, so this is a real rival. But the root is about how well something fits, not about sureness, and `thomam` *maybe* has that job.
3. *A feeling about it*, as with *hopefully*: the page says any **feeling** root makes an attitude on `/th/`, and *degree* is no feeling.

**Best:** *in a way*. Examples: `thaburom zazozon vuguyol.` "In a way, Azozon cooks." (He orders the food and lays the table.) `thaburom zahelan gagayul.` "Ahelan is a guard, so to speak." Compare `zazozon haburom vuguyol.`, where the cooking itself is half done. Today the nearest is the special number `thruwum` *more or less*, taught much later.

**Clashes:** `thubom` *as a rule* and `thebam` *I'm told* are close in sound. `thruwum` *more or less* says that the claim is close to exact, and `thaburom` says that the word fits only in part, so they overlap a little. Of the other degree roots, `thuhuram` could be *I stand behind this fully*, but *it is certain* competes. `thelazem` and `thamezem` (*big*, *small*) give nothing I would trust.

**Rating:** possible, because the three-letter pattern is clear but *half sure* is a fair second guess. It serves honest claims: the speaker admits that the word is a loose fit.

## How much of an act

**Forms:** `wamezem haburom`, `wadowem haburom`, `welazem haburom`, `wuhuram haburom`, and the reply `wamezem haburom.` (entry *untaught*)

**Today:** The parser prints *[slightly, kind of]* on the verb. The reader keeps the degree word on `haburom`. The solver still concludes that the act happened, and that it *kind of* happened.

**Parts:** `haburom` says the act happened to some degree, not fully (`zazozon haburom vowurol.`). A degree word grades the adverb after it (`welazem hadurom` *very hastily*). A degree word can't stand before a verb, so `haburom` is the only place on the verb where one could go.

**Meanings considered:**

1. *To a small degree, to a fair degree*: the degree word says how much of the act there is. English does the same: *to some degree*, *to a small degree*.
2. *Very much only sort of*: the degree word makes the hedge stronger. For `wamezem` and `wadowem` the two guesses end up close together. For `welazem` they point in opposite directions: *to a great degree* or *hardly at all*.

**Best:** *just a little* for `wamezem haburom`, and *to a fair degree* for `wadowem haburom`. Examples: `yom wamezem haburom vunuvem zawan.` "Please rest, even just a little." `yel zahelan vuguyol. wamezem haburom.` "Does Ahelan cook?" "A little." Today `hrawul` is *barely*, and `haburom` alone leaves the amount open.

**Clashes:** `wuhuram haburom` would be *completely, but not fully*, because the page says `haburom` means *not fully*. It should have no meaning, and *perfectly* is `huhuram`. `welazem haburom` has the two opposite guesses above, so I would leave it out too. `wamezem haburom` could mean a short time or a weak try, as English *rest a little* could.

**Rating:** possible, because the low end is natural and useful, but the high end pulls two ways or contradicts the word.

## Pretty much always

**Forms:** `waburom hual`, `waburom hal`, `waburom wual gonumul`, `waburom wal gonumul` (entry *untaught*)

**Today:** The parser prints *[sort of, always]*. The solver takes it as full *always* and full *never*: after `zahelan vozuyel waburom hal.` it says that Ahelan never sings.

**Parts:** A degree word may stand right before a restrictor (`zazozon vowurol welazem hual.`). `waburom` says that what follows fits only in part. `hual` is *always* and `hal` is *never*.

**Meanings considered:**

1. *Pretty much always, pretty much never*: *always* fits in part, so there may be exceptions. This is what the word `waburom` says.
2. *Always, sort of* with no exceptions: the page says that the restrictor's claim stands after a degree word. That is right for `welazem`, `wamezem` and `wuhuram`. For `waburom` it leaves nothing for the word to do.

**Best:** *pretty much always*, *pretty much never*. Examples: `zahelan vozuyel waburom hual.` "Ahelan pretty much always sings." `zahelan waburom wal gonumul.` "Ahelan is pretty much never angry." Today you say `wruwul hual` *almost always* and `wruwul hal` *almost never*, taught on a much later page.

**Clashes:** The meaning bends a stated rule. The page on degree words would need one more sentence: *sort of* loosens the restrictor, and the others leave its claim standing. `huam` *usually* is close in meaning but not in form. `wruwul hual` says *not always*, and `waburom hual` only leaves room for exceptions.

**Rating:** possible, because every learner will hear it this way, but the page now says otherwise. It serves bias awareness: *always* and *never* are often said too easily, and this gives a beginner an honest way to soften them.

## Who a quality or an act is aimed at

**Forms:** `gonumul blalazun`, `gevemul blodozel`, `guyulom blodozel`, `hegemam blodozel`, `gayebel blogozel`, `gwuzayebel blogozel`, and the question `yel zahelan gonumul blar.` (entry *untaught*)

**Today:** The parser prints *[angry, Alazun]* as one unit, for any quality at all. The reader calls it *angry of Alazun*, and the solver keeps *angry* and does nothing with Alazun. The first page rules out this very pattern for *haste*: in its answer key, `hadurom blazozon` is wrong because *haste* names no relation. No page says which qualities do name one.

**Parts:** A word may take a `bl-` partner when it names a relation of its own and isn't a noun (`gewem blazozon` *like Azozon*). *Angry* names none by itself, but the reach vowel `the` makes it name one: a word such as `gulayethem blalazun` is *a stranger to Alazun*. An event root on `/ɡ/` is an act under way (`gayebel` *seeing*), and an act of seeing has something seen.

**Meanings considered:**

1. *Aimed at*: *angry at Alazun*, *afraid of the dog*, *careful with the dog*, *seeing a cat*. The partner is the second party that the word calls for.
2. *Caused by*: *angry because of Alazun*. For anger and fear the two often go together, but *because* has its own word, `thahum`.
3. *On behalf of*: *angry for Alazun*. English allows it, but `ganem` has that job.

**Best:** *aimed at*, and only for words that call for a second party: feelings toward someone, ways of treating someone, and acts with an object. Examples: `zahelan gonumul blalazun.` "Ahelan is angry at Alazun." `yol guyulom blodozel.` "Be careful with the dog!" `yel zahelan gonumul blar.` "Who is Ahelan angry at?" `zazozon dodozel gayebel blogozel vayebel.` "Azozon sees the dog that is seeing a cat." Today the nearest is `zahelan gonumuthel blalazun.`, *angry in dealings with Alazun*, which is about the relationship and not about this one anger.

**Clashes:** The recipient is one letter away, and this is the old worry in D-51: `hegemam vezuyol balazun` is *kindly tells Alazun*, and `hegemam blalazun vezuyol` would be *speaks, kind to Alazun*. The `l` now keeps the two apart. The bigger cost is the list of words. *Haste*, *big* and *sleepy* must stay out, or the answer key on the first page is wrong, so a learner has to judge which words call for a partner.

**Rating:** possible, because *angry at* is an easy guess, but the hosting rule would have to name the words that qualify. Until then the parser should perhaps refuse `hadurom blazozon`, which the page already calls wrong.

## Also tried

- **A `bl-` word after a plain manner, a size or `haburom`:** `hadurom blalazun`, `gelazem blalazun`, `gladurom blalazun zodozel`, and `haburom blazurom` all parse. Nothing in *haste*, *big* or *kind of* calls for a partner. *Big for Alazun* is a guess, but so is *big like Alazun*. No good meaning.
- **A degree word before a sureness word or an opinion:** `welazem thevemem` *I very much doubt* and `welazem theyom` follow from the rule that `/w/` may grade a `/th/` word. The reader still marks the degree word *unplaced*, as it does before *because*.
- **A degree word before a number:** `waburom gragel` *three or so* and `wuhuram gragel` *a full three* belong with the numbers, where the ending `-m` already makes an amount rough.
- **`haburom` before a restrictor:** `haburom hal` is *only ever halfway*, and `haburom hual` is *every way but halfway*. Both follow from the rule that an adverb before `hal` is its occasion. The other order, `hual haburom`, is *always kind of*.
- **`haburom` in a command or a don't:** `yol vowurol haburom.` and `yul haburom vowurol.` (*don't half-walk*) follow from `yul hadurom varal.` *Don't pay hastily.*
- **`haburom` with no verb:** `zazozon haburom guzemel.` can only mean `zazozon waburom guzemel.`, and the page sends you to the `/w/` word for a quality.
- **The degree roots on the verb's letter:** `helazem vozuyel` and `hamezem vunuvem` could each say how hard, how long or how often. The parser's own note on `/w/` before a verb gives the same reason. `huhuram` is taught as *perfectly*.
- **The degree root as a quality or a shout:** `zanal gaburom.` could be *a partial book* or *a so-so book*, and neither wins. `yaburom.` says nothing clear.
- **The same quality or manner twice:** `gonumul gonumul` reads as *the angry one is angry*, and `hadurom hadurom` adds nothing that `welazem` doesn't say. `haburom haburom` is no better.
- **The other endings on the six degree words:** `-r` (`welazer`) is taught as *that much*, `-n` as a named scale, and `-l` is the thing itself, treated above. On a quality or a manner, `-n` is a named style or standard, also taught.
- **`-m` where the root's abstract sense is no quality:** `wuzulem gogomul` prints as *kelvin cold* and means nothing.
- **An object on a verb that takes none:** `zazozon dodozel vowurol.` *walks the dog* appears inside one taught example. `zazozon dalazun vezuvel.` *puts Alazun to sleep* goes against the recipe that uses `thewom` for *make someone do it*, so I gave it no meaning.
- **A recipient after such a verb:** `zazozon vowurol balazun.` is covered by the taught question *Who does Ahelan walk for?* with the answer `bazozon.`
- **No doer:** `vowurol.` and `yel vowurol.` say that walking goes on and leave out who, as taught. `verulal.` *It rains* is taught.
- **A command with no verb:** `yom dogudal.`, `yom danal balazun.` and `yol hadurom.` belong to the reports on speech acts and on role letters.
- **`gl-` words:** before a pronoun, a role word, a joined list, a recipient or a question, they do what the page says. Before a `bl-` noun, a blank such as `zar`, a topic word or nothing, they are refused.
- **A degree word before a join, a denial or a blank** (`welazem gul`, `welazem gar`): refused.
- **Two subjects, two objects, two recipients or two verbs with no join:** refused.
