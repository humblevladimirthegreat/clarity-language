# Unassigned forms: How you know

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. A "source word" below is one of the seven words that say how you know something, such as `thebam` *I'm told* and `thugem` *I can see or hear it*.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `webam thahum blerulal` | *reportedly because of the rain*: only the reason is hearsay | strong |
| `webam hanurul`, `womam hanurul`, `webam el blohahal` | *at night, I'm told*, *maybe at night*, *at the house, I'm told*: only the when, how or where | strong |
| `womam gragel`, `webam grazal` | *maybe three*, *five, I'm told*: only the number | strong |
| `thugem blebal` | *I can hear it*: which of your senses told you | strong |
| `wevum thebam` | *as I remember being told* | strong |
| `thubom bluwen` | *judging by myself* (`thubom blazozon`: *judging by Azozon*) | possible |
| `yaol thebam`, `yuol thugem` | *yes, so I hear*, *no, I can see it isn't so* | possible |
| `yel thebam.` after someone's claim | *is that something you heard?* | possible |

## Reportedly because

**Forms:** `webam thahum blerulal`, `weyom thahum blarl …`, `womam thahum blerulal`, `webam thezem blerulal` (entry untaught)

**Today:** The parser prints *[[reported, because], rain]*, tied to the reason alone. The reader does the same. The solver can't use it, and answers *unknown* even to whether Ahelan left. The page on `/w/` teaches these words before an adjective only.

**Parts:** `thebam` is *I'm told*, and it covers the whole sentence. On `/w/` the same word covers only the word right after it: `zazozon dahobal webam gerulol vayebel.` *Azozon sees a hat that is said to be red.* A `/w/` word may stand before a `/th/` word. `thahum blerulal` is *because of the rain*.

**Meanings considered:**

1. *Ahelan left, reportedly because of the rain*: the leaving is your own claim, and only the reason is hearsay. This is the `/w/` rule applied to the next word.
2. *I'm told that Ahelan left because of the rain*: `thebam` already says this, and the change of letter tells the listener that something smaller is meant.

**Best:** *reportedly because of …* Example: `zahelan vudurul webam thahum blerulal.` "Ahelan left, reportedly because of the rain." With a clue instead: `zahelan vudurul weyom thahum blarl zalazun vabuvul.` "Ahelan left, apparently because Alazun threw a punch." Today only *maybe* can do this: `zahelan vudurul thomam thahum blerulal.` hedges the link and leaves both facts standing. A source word in that place covers everything.

**Clashes:** `thebam thahum blerulal` differs by one letter and makes the leaving hearsay too. That is the same contrast the page teaches for adjectives. `womam thahum` would say what `thomam thahum` already says, which does no harm. `wuhuram thahum` *entirely because* is about how much of the reason, and doesn't compete. One point to settle: is the rain itself also hearsay? The taught `thomam thahum` leaves the rain as your own claim, so this should too. A person's own motive still needs their name joined on (`thebamazozon`), since this form doesn't say whose view it is.

**Rating:** strong, because English *reportedly because* has the same shape and the parts allow nothing else. It serves honest claims well: people often know what happened and have only heard why.

## At night, I'm told

**Forms:** `webam hanurul`, `womam hanurul`, `wubom hanurul`, `webam hadurom`, `womam h_9`, `webam el blohahal`, `womam hewem blahelan`, `womam herugom` (entry untaught)

**Today:** The parser prints *[reported, night]* and *[[maybe, at], house]*, and the reader ties the word to that one detail. The solver has no rule for it. It answers *unknown* to whether anyone walked at all.

**Parts:** The `/w/` forms of the source words and of *maybe* are as in the section above. Degree words already stand on `/w/` before an adverb (`welazem hadurom` *very hastily*) and before a place word, so the position is a familiar one.

**Meanings considered:**

1. *The act is certain, and this detail is hearsay, a guess or a memory*: the `/w/` rule again, on the next word.
2. *At a reported sort of night*: grammatical in English but meaningless. No learner would land there.

**Best:** the detail alone rests on that source. Examples: `zalazun vowurol womam hanurul.` "Alazun walks, maybe at night." `zalazun vowurol webam el blohahal.` "Alazun walks, at the house, I'm told." You can also have one source for the act and another for the detail: `zalazun thugem wubom hanurul vowurol.` "I can see Alazun walking; at night, too, going by the pattern." Today the mark `?hanurul` makes only that word sound unsure, but it can't say *I was told* or *as I remember*.

**Clashes:** `zalazun vowurol thomam hanurul.` puts *maybe* over the whole claim, so the letter does real work. None of these spellings is an ordinary word on `/w/`. `yol varuyol womam hanurul.` *Write, maybe at night* also parses, although *maybe* is barred from commands. That rule is about the whole order, so the page would have to say whether a single detail is allowed.

**Rating:** strong, because the page's own rule carries over from adjectives to adverbs and places with nothing new to learn. It serves honest claims: you no longer have to doubt the whole event to doubt the hour.

## Maybe three

**Forms:** `womam gragel`, `webam grazal`, `wevur grazal`, `weyom gragel`, and `womam grugel` inside a time amount (entry untaught)

**Today:** The parser prints *[maybe, three]*. The reader ties it to the number. The solver has no rule, and drops the whole claim. Inside a time amount it does the opposite: from `zalazun vudurul thebam blugorum womam grugel.` it takes the claim and says nothing of the *maybe*.

**Parts:** A number on `/ɡ/` describes a noun as an adjective does (`dodozelx gragel` *three dogs*). The page puts source words and *maybe* before a `/ɡ/` adjective, but shows no number.

**Meanings considered:**

1. *The number is what I was told, remember or guess*: the noun and the act stay certain.
2. *About three*: English *maybe three* can mean this too. In Ageben it has its own ending (`gragem`), so this guess loses.

**Best:** only the number is in doubt, or comes from that source. Examples: `zahelan dogozelx womam gragel vayebel.` "Ahelan sees some cats, maybe three." `zahelan dogozelx webam grazal vayebel.` "Ahelan sees cats, five of them, I'm told." With a weak memory: `zahelan dogozelx wevur grazal vayebel.` "Ahelan sees cats, five if I remember rightly." Today `?grazal` gives the doubt but not the source.

**Clashes:** `grazam` is *about five*. It says the amount is rough, while `womam grazal` says it is exactly five or else wrong. The word must follow the noun: `zahelan womam gragel dogozelx vayebel.` ties the number to Ahelan, as any adjective there would. With an adjective too, `webam gelazem grazal` covers only *big*, by the taught rule.

**Rating:** strong, because a number already behaves as an adjective, so many learners would try this without noticing it isn't taught. A number is often the weakest part of a true story, so this serves honest claims.

## Which sense told you

**Forms:** `thugem blebal`, `thugem blayebel`, `thugem blonebel`, `thugem blahebal`, `thevum blebal`, `thabem blabel` (entry untaught)

**Today:** The parser prints *[live, ear]*. The solver keeps the claim and answers *yes* to it. The page names a screen or a recording as the thing after `thugem`, and says that `thugem` covers any sense, with no way shown to say which.

**Parts:** `thugem` is *it's in my senses now*, and `thevum` is *I remember sensing it*. A `bl-` noun right after says where the claim came to you from: `zahelan thugem blugewel vozuyel.` *Ahelan is singing, going by the camera.* `zebal` is *ear*, `zayebel` *eye*, `zonebel` *nose*, `zahebal` *hand*, `zabel` *heart*.

**Meanings considered:**

1. *By ear, by eye, by smell, by touch*: a camera and an ear are both what the scene came through, so the ear is your own.
2. *Going by an ear I'm looking at*: a doctor might mean this. For anyone else it is far-fetched.

**Best:** *I can hear it / see it / smell it / feel it*. Examples: `zahelan thugem blebal vozuyel.` "I can hear Ahelan singing." `zuzudal gohamul thugem blonebel.` "The soup is hot; I can smell it." `zahelan thevum blebal vozuyel.` "Ahelan sang; I remember hearing it." On a gut sense: `zahelan thabem blabel vudurul.` "My heart tells me that Ahelan left." Today `zuwen dahelan vebal.` *I hear Ahelan* makes the hearing the event, and doesn't say that Ahelan sings.

**Clashes:** `thebam` *I'm told* comes from the same root as *ear*. So `thugem blebal` *I hear it myself* and `thebam` *I hear tell of it* need to be shown side by side, though their first words keep them apart. After an adjective the source must come last: in `thugem blonebel gohamul` it is the nose that is hot. `thugem` takes one `bl-` word, so you can't name both the ear and the camera. The heart is the loosest of the set, since other cultures put a gut sense in the stomach (`thabem bladedum` parses as well).

**Rating:** strong for the four senses, because the taught *going by the camera* leads straight to *going by ear*. It serves honest claims: *I heard Ahelan* is less than *I saw Ahelan*, and `thugem` alone hides the difference.

## As I remember being told

**Forms:** `wevum thebam`, `wevur thebam blazozon`, `weyom thebam`, `womam thebam` (entry untaught)

**Today:** The parser prints *[memory, reported]*, and the reader puts the memory inside the report. The solver has no rule for it and drops the claim.

**Parts:** `thebam` is *I'm told*. `wevum` is *as I remember*, about the next word only (`dahobal wevum gerulol` *a hat that I remember as red*). A `/w/` word may stand before a `/th/` word.

**Meanings considered:**

1. *I was told, as I remember it*: the memory is of the telling, not of the event.
2. *I remember it, and I was told*: two sources side by side. That would need two `/th/` words, so the `/w/` letter rules it out.

**Best:** *as I remember being told*. Examples: `zahelan vudurul wevum thebam.` "Ahelan left; I remember being told so." `zahelan vudurul wevur thebam blazozon.` "Ahelan left. I vaguely remember Azozon telling me." The others follow: `weyom thebam` *it seems I was told*, `womam thebam` *I may have been told*. Today the ending of `thebar` can call the report weak, but not say that it is your memory of it that is weak.

**Clashes:** `thevum thebam`, with both words on `/th/`, also parses. It has two close guesses, *I remember being told* and *I remember it and was told it too*, and `thevum` places the event itself in your own memory. The `/w/` form avoids both troubles. `?thebam`, in the report on tone marks, is *I was told so, I think*, which is close to `womam thebam` and fits with it.

**Rating:** strong, because each word keeps its job and no rival survives. It serves bias awareness: people keep a claim and forget where it came from, and this names that weak point.

## Judging by myself

**Forms:** `thubom bluwen`, `thubom bluwenx`, `thubom blazozon`, `thubom blawan` (entry untaught)

**Today:** The parser prints *[pattern, speaker]*. The solver keeps the claim when it is about one person, and has no answer when it is about people in general, with or without `bluwen`. The pages use `thubom blalazun` only as a measure to compare with.

**Parts:** `thubom` is *going by similar cases*. A `bl-` noun after a source word names where the claim comes from. In a comparison the noun is the one whose usual way you mean: `zazozon thubom blalazun zol guzemel.` *Azozon is sleepier than Alazun usually is.*

**Meanings considered:**

1. *Judging by how I am*: the cases you go by are your own. This matches the comparison, where the noun is the person the pattern is about.
2. *In my experience*: the cases are ones that you have met. English speakers will think of this quickly.

**Best:** *judging by myself*. Examples: `zuam geyel guzemel hanurul thubom bluwen.` "People are sleepy at night, judging by myself." `zuam geyel guzemel hanurul thubom blazozon.` "People are sleepy at night, judging by Azozon." Today you can say it with a second sentence: `zuam geyel guzemel hanurul theyom blarl zuwen guzemel hanurul.` "People are sleepy at night, given that I am."

**Clashes:** `thubomazozon` is close and means that Azozon holds the view. The gap between *the pattern is Azozon* and *the pattern-finder is Azozon* is thin, so the two need to be shown together. Before `zol` or `zuol` the same pair is the thing compared with, as taught.

**Rating:** possible, because *in my experience* is a near rival when the noun is yourself. With another person's name the first guess wins easily. It is worth having for bias awareness: it makes you say that you are stretching one case, often your own, over everyone.

## Yes, so I hear

**Forms:** `yaol thebam`, `yuol thebam blalazun`, `yaol thugem`, `yuol thugem` (entry untaught)

**Today:** The parser accepts them after a question or a claim. The solver gets `yaol thebam` right. For `yuol thugem` it answers *both yes and no*, and reports that the reply clashes with itself. It takes `yuol` as *no* and then reads `thugem` as *(she is singing,) I can see it*.

**Parts:** `yaol` is *yes, that's so* and `yuol` is *no, that isn't so*. A source word alone can answer a question: `yel zalazun varuyol. thebam.` *Does Alazun write? So I hear.* A yes or no may open a longer reply (`yaol zazozon vowurol.`).

**Meanings considered:**

1. *Yes / no, and this is how I know*: the source backs the answer you just gave.
2. *No, it's hearsay instead*: a *no* with a word after it can put that word in place of what was asked. This guess is live when the question itself names a source: `yel zahelan thugem vozuyel. yuol thebam.` *Can you hear Ahelan singing? No, I was told.*

**Best:** the source backs the yes or the no. Examples: `yel zahelan vozuyel. yaol thebam blalazun.` "Is Ahelan singing?" "Yes, so Alazun tells me." `yel zahelan vozuyel. yuol thugem.` "Is Ahelan singing?" "No, I can see that." Today a *no* with a source takes a whole sentence: `yuol zahelan thugem vozuyel vul.`

**Clashes:** The short-reply rule says that the reply repeats the earlier sentence and adds its own words. Read strictly, `yuol thugem` is then *no* plus *she is singing, I can see it*, which is what trips the solver. The page would need one line: after `yuol`, a source word backs the *no*.

**Rating:** possible. `yaol` with a source is plain and clash-free. `yuol` with a source is just as natural after a bare question, but it has the second reading when the question names a source. It serves honest claims, since a bare *no* sounds surer than it often is.

## Is that something you heard?

**Forms:** `yel thebam.`, `yel thugem.`, `yel theyom.`, `yel thubom.`, `yel theyomazozon.`, each after someone's claim (entry untaught)

**Today:** The parser prints *question, reported*. The reader repeats the claim as a question with that source. The solver has no rule for the question. With no sentence before it, the form is refused.

**Parts:** A short reply takes over the sentence before it and brings its own act word: `zahelan vowurol. yel hanurul.` *Ahelan walks. At night?* In a question, a source word is about what the listener goes by: `yel zazozon thugem vowurol.` *Can you see Azozon walking?*

**Meanings considered:**

1. *Is that how you know?*: the claim has just been made, so the new part, the source, is what you ask about.
2. *Did she leave, as far as you've heard?*: the strict rule says that a question asks about the claim and never about the source. But the listener has just stated the claim, so asking it again would be odd.

**Best:** *is that something you heard / can see / worked out?* Example: `zahelan vudurul. yel thebam. thebam blazozon.` "Ahelan left." "Is that something you heard?" "Yes, from Azozon." With a name joined on: `yel theyomazozon.` "Is that what Azozon thinks?" Today `yel thar` asks *on what grounds?*, with no guess offered.

**Clashes:** The answer is the trouble. After `yel thebam.` a plain `yuol` would be *no, I didn't hear it* to most people, but by the rules it is *no, she didn't leave*. The page should tell people to answer with a source word (`thugem.` *I can see it*). `yel zahelan thebam vudurul.` as a whole sentence keeps its taught meaning.

**Rating:** possible. The question itself is easy to guess, but a yes or no to it can be taken two ways. It would give people a short, friendly way to ask for grounds, which serves honest claims.

## Also tried

- **Not from this source, or only from it:** `zahelan vudurul thugem thul.` *Ahelan left, but I didn't see it* and `thebam thal` *I'm told, and that's all I have* follow from the taught rule that `thul` and `thal` deny or close the grounds before them. No page shows one after a source word, and an example would help. As a reply, `yel zahelan vudurul. thebam thul.` pulls two ways, *not that I've heard* and *yes, but not from hearsay*.
- **Two sources with a closing word:** `thugem thebam thal` *I see it and was told*, `theyom thebam thel` *one or the other of these*. They follow from the same rule. The solver has no rule for them.
- **Two sources with nothing after them:** `theyom thebam`, `thebam thevum`, `thugem thebam`. *Both* and *the first is about the second* compete, and neither wins.
- **How much or how often, before a source word:** `wuhuram thebam` *entirely on hearsay* is guessable but repeats `thebam thal`. `waburom thebam` could be *partly on hearsay* or *sort of told*. `war thebam` and `wual thebam` are treated in `untaught-14-restrictors.md`.
- **Someone's view on an order:** `yol vowurol theyomazozon.` could be *I gather Azozon would have you walk*. But no one has given that order, so it isn't clear that it is one. D-77 leaves it open on purpose. `yol vowurol thebam blazozon.` *Walk; Azozon says so* is clear.
- **Another person as the source:** `thebam blawan` *according to you* and `thebam bleyen` *as people say* follow from the rule for sources. `thebam bluwen` (*according to me*) and `thevum bluwen` say nothing. `thevum blazozon` invites the mistake *as Azozon remembers*, which is `thevumazozon`.
- **Animals and things with a view:** `theyomodozel` *I gather a dog thinks* follows from the rule for kinds. `thebamanal` *I hear that a book thinks* is a mistake for `thebam blanal`.
- **A number of hands beside other words:** `thomam throdol` *maybe, passed on to me*, and `thebam thror` in a statement (*through some number of hands*) follow from the number rules. `throdol throgel` together contradict each other. With a view, `theyomazozon throdol` leaves open whose evidence is counted.
- **How long ago?** `yel zahelan thebam blugorum grur vudurul.` *How many hours ago did Ahelan leave, as you've heard?* follows from the number blanks. No page shows it, and it is an everyday question, so it deserves an example.
- **A degree and a source on one adjective:** `womam welazem gonumul` *maybe very angry* follows from the rule that a `/w/` word covers what comes next.
- **A source on a source's partner:** `thebam blazozon wevum gragel` parses and says nothing.
- **A joined-on name on `/w/`:** `webamazozon gerulol` *red, as I hear Azozon sees it* would be useful, but the parser takes it as an unknown word.
- **A source before a noun, a verb or a restrictor:** `webam zodozel`, `webam vudurul` and `womam hual` are refused.
- **A shout with a source:** `yavulul thebam.` *Fire, I'm told!* is refused, because the source counts as a reply with nothing before it.
- **A topic, a greeting or a check-back with a source:** `xazozon thebam.`, `azozon thebam.` and `yel yaol thugem.` are refused.
- **Two people's views in one sentence, two `bl-` words after one source, `th#1`, and `thevum` with `thugem`:** all refused.

## Trouble found

- **Solver:** after `yel zahelan vozuyel.`, the reply `yuol hanurul.` makes it answer *both yes and no* to `yel zahelan vozuyel.` and report a clash inside the reply. `yuol thebam.` and `yuol thugem.` do the same. `yuol.` alone is right.
- **Solver:** `zalazun vudurul thebam blugorum womam grugel.` gives *yes* with nothing listed as left out, although the *maybe* was not used.
