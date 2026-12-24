# Unassigned forms: Sakes, ought and bars

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. A "bar" is the measure a comparison ranks against, such as `thubom` in *sleepier than usual*. A "sake word" says what something does for a person, such as `thobatham` *good for my health*.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `yel zedudal thar zol gohamul` | *hotter than what?* (by which measure) | strong |
| `welazem thawetham`, `zuwen vazuvol welazem thobatham` | *thank you very much*, *that is very good for my health* | strong |
| `zazozon thagom thubom thal zol bral vavurol` | *later than both planned and usual* | strong |
| `zahelan vozuyel wodetham halozum` | *sings pleasantly quietly* | strong |
| `zuwen vowurol thobatham thul` | *it does nothing for my health* (which is not *it harms it*) | possible |
| `yel zahelan vozuyel thodethom blar` | *for whose enjoyment does Ahelan sing?* | possible |
| `thobathum blodebul`, `thudatham blubuval zoel` | *bad for the teeth*, *enough for the party* | possible |
| `zohahal wobathom gabobem` | *strong for safety's sake* (the quality has a purpose) | possible |

## Hotter than what?

**Forms:** `yel zedudal thar zol gohamul.`, `yel zahelan thar zuol gozuyel.`, `yel zazozon dodelx thar dol gral vozedal.`; without the question, `zedudal thar zol gohamul.` and `zedudal thur zol gohamul.` (entry untaught)

**Today:** The parser puts `thar` inside the comparison, where a bar goes, and prints *why* in a question and *something* in a statement. The reader does not treat it as a bar. It takes `zedudal thar zol gohamul` as *the tea is the hottest*, on grounds the speaker doesn't name. The solver can't answer the question even when it has been told `zedudal thubom zol gohamul.` (*hotter than usual*).

**Parts:** A stance word right before `zol` is the bar (`zazozon thubom zol guzemel.` *sleepier than usual*). A join word on `-r` is an unnamed one, and under `yel` it is a blank to fill (`yel zar vezuvel.` *Who sleeps?*). `th` makes it a blank for a stance word (`yel thar zazozon vowurol.` *On what grounds do you say Azozon walks?*).

**Meanings considered:**

1. *Hotter than what measure?*: the blank stands where the bar stands, so it asks for the bar. The other `-r` blanks work this way: the place says what is asked for.
2. *On what grounds do you say it is the hottest?*: this is what `thar` asks everywhere else. But then the word goes at the front or after the comparison, and it isn't inside it.

**Best:** *than what?* Example: `yel zedudal thar zol gohamul. thubom.` "Hotter than what? Than usual." `yel zahelan thar zuol gozuyel.` "Ahelan sings less well than what?" In a statement, `zedudal thar zol gohamul.` is "The tea is hotter than some measure I'm not naming", and `thur` is some *other* measure. Today there is no short way to ask for the measure.

**Clashes:** `yel thar zedudal zol gohamul.` and `yel zedudal zol gohamul thar.` ask for the grounds of *the hottest*. `yel zedudal zar zol gohamul.` puts the blank in a noun's place, so it asks about another thing and not a measure. The taught rule for a word before or after the comparison already keeps these apart, as it does for `thubom`. The reader would have to follow the parser here.

**Rating:** strong, because the place and the word each do their usual job. It serves bias awareness directly: the purpose page says that *worse* and *not good enough* often hide the standard, and this asks for it.

## Thank you very much

**Forms:** `welazem thawetham.`, `wohalal thuwathal.`, `wamezem thawethum blawan.`, `zuwen vazuvol welazem thobatham.`, `zuwen vowurol wuhuram thobathom.`, `zuwen vowurol waburom thobathom.`, `zuwen vowurol welazem thobathem.` (entry untaught)

**Today:** The parser ties the degree word to the sake word, and the reader records it as a degree. The pages teach degree words before a feeling word (`wohalal thawethumoem.`), which is a sake word with a longer tail, but not before a plain one. The solver accepts the sentence and ignores the degree: from `wamezem thobatham` (*slightly good*) it concludes `welazem thobatham` (*very good*).

**Parts:** `welazem` is *very*, `wohalal` *extremely*, `wamezem` *slightly*, `wuhuram` *completely*, `waburom` *sort of* (`zodozel wohalal gonumul vowurol.`). A lone met sake word is thanks (`thawetham.`), and a lone unmet one with `blawan` is an apology.

**Meanings considered:**

1. *How much it serves or costs the sake*: the degree word grades the word after it, as it always does.
2. *How sure I am*: a guess only for someone who thinks of `/th/` as the place for certainty. Nothing in a sake word is about certainty.

**Best:** *how much*. Examples: `zawan vebodal buwen. welazem thawetham.` "You help me. Thank you very much." `zuwen vazuvol welazem thobatham.` "I swim, and it's very good for my health." `zuwen vowurol waburom thobathom.` "I walk partly for my health." `wamezem thawethum blawan.` "Sorry about that" (a small harm). Today thanks can say how long the help lasts, but not how much it helped.

**Clashes:** *I'm deeply sorry* is taught as `thawethul blawan`, a harm that lasts. *Very* and *lasting* are different things, as the page on feelings already says of its own words, so `welazem thawethum blawan` is a big harm that can still be mended. With the ought word, `welazem thobathem` could be *it would help a lot* or *you really must*. The first follows from the rule, and the page keeps pressure on the listener for the `/y/` word. None else found.

**Rating:** strong, because it is the taught rule one step further, and *thank you very much* is a phrase people reach for. It serves gratitude, and `waburom thobathom` serves honest claims about one's motives.

## Later than both planned and usual

**Forms:** `zazozon thagom thubom thal zol bral vavurol.`, `zazozon thagom thubom thel zol bral vavurol.`, `zedudal thobatham thodetham thal zoel gohamul.`, `zazozon dodelx thagom thubom thal dol gral vozedal.` (entry untaught)

**Today:** The parser takes the closed list as one bar. The reader does not: it reads *Azozon arrives last*, with the plan and the pattern as the only grounds. That is the meaning of another sentence, `zazozon zol bral vavurol thagom thubom thal.` The solver has no answer about either bar.

**Parts:** Each stance word before `zol` is a bar when it stands alone. `thal` closes a list of stance words (*these, and no others*), and `thel` is *one of these, not both* (`zazozon vowurol thahum blerulal thohem blalazun thel.`). A closed list counts as one item inside a comparison, as in `zuam gwuzadamul thubom zol hral vabezum.`

**Meanings considered:**

1. *Past every measure on the list*: *later than planned, and later than usual*. With `zoel`, it reaches each need: *hot enough for my health and my pleasure*.
2. *Later than the two together*: a sum of two measures makes no sense for a plan and a habit, so nobody would guess it.

**Best:** *than both*. Examples: `zazozon thagom thubom thal zol bral vavurol.` "Azozon arrives later than both planned and usual." `zedudal thobatham thodetham thal zoel gohamul.` "The tea is hot enough for my health and for my enjoyment." With `thel`: "later than planned or later than usual, but not both". Today it takes two comparisons.

**Clashes:** The page says there is *no second bar*, and `thagom thubom zol` with no `thal` is refused. A list closed by `thal` is one bar, so the rule holds, but the page should say so. `thagom thul zol` (*than not planned*) names no level and should stay without a meaning. After the comparison, the same list keeps its taught meaning, the grounds.

**Rating:** strong, because lists are closed this way everywhere. Say each measure's name in it and nothing is hidden.

## Pleasantly quietly

**Forms:** `zahelan vozuyel wodetham halozum.`, `zazozon vowurol wobathum hadurom.`, `zazozon wobathum hadurom vowurol.` (entry untaught)

**Today:** The parser ties the `/w/` sake word to the adverb, and the reader has it right. The pages teach a `/w/` sake word before an adjective only. The solver has no rule for it and drops the whole sentence: it can't even say that Azozon walks. After `welazem hadurom` (*very hastily*) it can.

**Parts:** A `/w/` sake word is about the one quality after it (`zedudal wodetham gohamul.` *pleasantly hot*). A `/w/` word goes before an adverb as it does before an adjective (`welazem hadurom` *very hastily*).

**Meanings considered:**

1. *The manner does me good or harm*: *in a pleasantly quiet way*, *unhealthily fast*. It is the *pleasantly hot* rule with an adverb.
2. *The act does me good*: this is what `thodetham` on the clause says, so the guess is weak.

**Best:** *pleasantly quietly*. Examples: `zahelan vozuyel wodetham halozum.` "Ahelan sings pleasantly quietly." (The quiet is what I enjoy.) `zazozon vowurol wobathum hadurom.` "Azozon walks so fast that it's hard on my body." Today `zahelan vozuyel halozum thodetham.` says that I enjoy the singing, and leaves open whether the quiet is why.

**Clashes:** `thodetham halozum` is two separate remarks on the act, one letter away. The two sentences can both be true, so a slip does little harm. As with every sake word, the health or pleasure is the speaker's, not the walker's. No `bl-` word can follow a `/w/` word, so someone else's pleasure can't be named here.

**Rating:** strong, because both halves of the rule are taught and only the pair is missing. It keeps a judgment on the exact thing you like or dislike, not on the person.

## It does nothing for my health

**Forms:** `zuwen vozedal dagedal thobatham thul.`, `zuwen vowurol thobathom thul.`, `zuwen vowurol thobathem thul.`; on a noun, `zanal guwatham gul.` (entry untaught)

**Today:** The parser closes the sake word with *not*, and the reader ties the *not* to the sake word alone. The solver has no rule for it and concludes nothing, not even that the walk happens. After `thahum blerulal thul` it does conclude that.

**Parts:** `thul` after a stance word denies that word and leaves the claim standing (`zazozon vowurol thahum blerulal thul.` *walks, but not because of the rain*). `gul` does the same after an adjective (`gabedel gul` *not flat*). `tha` is *serves the sake* and `thu` is *detracts from it*.

**Meanings considered:**

1. *It doesn't serve the sake*, and that is all: no benefit, and no harm claimed. This is the plain sum of the parts.
2. *It is bad for me*: English *not good for me* often means this, so an English speaker may slide there. Ageben has `thobathum` for it.

**Best:** *it does nothing for that sake*. Examples: `zuwen vozedal dagedal thobatham thul.` "I eat candy, and it does nothing for my health." `zuwen vowurol thobathom thul.` "I walk, but not for my health." `zanal guwatham gul.` "My book doesn't help my competence." With the ought word, `zuwen vowurol thobathem thul.` would be "my health doesn't call for a walk", with no advice against it. Today the pages teach *good for* and *bad for*, and none shows the ground between.

**Clashes:** `zuwen vowurol vul thobatham.` is *I don't walk, and that is good for my health*: there the *not* is on the act. The ought word is the risky one. English *shouldn't* covers both *no need to* and *ought not to*, and the taught *ought not to* is `vul` after the verb. The page would have to show the two side by side.

**Rating:** possible, because the parts give one meaning but English pulls toward *bad for me* and *shouldn't*. It serves honest claims: *no help* and *harm* are often mixed up.

## For whose sake?

**Forms:** `yel zahelan vozuyel thodethom blar.`, `yel zazozon vowurol thobatham blar.`, `yel zanal wuwatham goyom blar.` (entry untaught)

**Today:** The parser prints `blar` as *who* right after the sake word. The reader puts a blank in the place for whose sake it is, and still sets the sake word outside the question. The solver finds no answer, even when it has been told `zazozon vowurol thobatham blalazun.`

**Parts:** A `bl-` word right after a sake word says whose sake it is (`zazozon vezuyol thawethom blalazun.` *for Alazun's sake*). Under `yel`, `blar` is the blank for such a word (`yel zazozon vowurol thahum blar.` *Why does Azozon walk?*).

**Meanings considered:**

1. *For whose sake?*: the blank asks for the one word that would stand there.
2. *Does Ahelan sing? It is for someone's enjoyment*: this follows the page's rule that a sake word is your own remark, so a question never asks about it. But then `blar` would be *someone* under `yel`, where it is a blank everywhere else.

**Best:** *for whose sake?* Examples: `yel zahelan vozuyel thodethom blar.` "For whose enjoyment does Ahelan sing?" `yel zanal wuwatham goyom blar.` "Whose competence does the book help?" Today `yel zahelan vozuyel ol blar.` asks who the singing is for, without naming the need.

**Clashes:** The rule that *a question asks only about the act* needs an exception: a sake word with a blank in it is what the question is about. With a name in its place, `yel zahelan vozuyel thodethom blawan.` stays a remark (*Is Ahelan singing? It's for your enjoyment*). One word would change what is asked. A command or a statement is not touched, since `blar` there is *someone*. The answer is the speaker's view of whose need is served, not a report of the singer's motive.

**Rating:** possible. Everyone would guess it, and the only cost is the exception. It serves authentic choice, since *for whose sake am I doing this?* is a question worth being able to ask.

## Bad for the teeth, enough for the party

**Forms:** `thobathum blodebul`, `thobatham blabel`, `zerulal wudatham goyom bledalol.`, `thudatham blubuval zoel gral` (entry untaught)

**Today:** The parser takes any noun after a sake word, and the reader files it as the party whose sake it is. The pages show people there and speak of *that person*. The solver keeps the harm to a tooth apart from harm to the speaker, which is right for this meaning.

**Parts:** A `bl-` word after a sake word or a sake bar says whose need it is (`zedudal thobatham blalazun zol gohamul.` *too hot for Alazun's health*). `oba` is the bodily need, and `uda` any need.

**Meanings considered:**

1. *Good or bad for that thing*: a tooth, a tree or a party stands where a person stands, and its need is what it takes to be in good shape or to go well.
2. *Good or bad for me, by way of that thing*: candy harms my health through my teeth. For a body part this comes to nearly the same.
3. *At that time*: *enough at the party*. The page says this place never tells when, so it is out.

**Best:** *good or bad for it*. Examples: `zuwen vozedal dagedal thobathum blodebul.` "I eat candy, and that's bad for the teeth." `zerulal wudatham goyom bledalol.` "The rain is good for the tree." `zedudal thudatham blubuval zoel gral vuzuvem.` "There is enough tea for the party." Today these need a longer sentence, or leave the thing out.

**Clashes:** A sake is defined as *something good for a person, a psychological payoff*, and a tree has none. The bodily sake and the unnamed one stretch to things easily. The others don't: *the tree's sense of purpose* is a figure of speech. So the page would limit it to `oba` and `uda`, or say that the rest treat a thing as a person. The report on comparison bars proposes `thovam blubuval zoel` for *enough for the party*, a form refused today. Both could stand.

**Rating:** possible, because the guess is sure for body parts, plants and events, but it loosens what a sake is.

## Strong for safety's sake

**Forms:** `zohahal wobathom gabobem.`, `zedudal wodethom gohamul.`, `zedudal wodethom gohamul blalazun.` (entry untaught)

**Today:** The parser and the reader tie the motive word to the adjective. The pages teach `tho` on `/w/` only before `goyom` (`zevelal wawethom goyom blahelan.`), and list only *serves* and *detracts from* before other adjectives. The solver has no rule for it and concludes nothing, not even that the tea is hot. It has none for *pleasantly hot* either.

**Parts:** `tho` is *done for this sake*, and on a noun it is what the noun is for (`zewal gawethom.` *my gift is for relatedness*). On `/w/`, a sake word is about the one quality after it (`zedudal wodetham gohamul.` *pleasantly hot*).

**Meanings considered:**

1. *It has that quality for this sake*: *hot, to be enjoyed*, *built strong, for safety*. Somebody made or keeps it so on purpose.
2. *It has that quality because of the sake*: the cause, without anyone's purpose. `tho` is always a purpose, so this is weaker.

**Best:** *the quality has this purpose*. Examples: `zohahal wobathom gabobem.` "The house is strong, for my safety." `zedudal wodethom gohamul blalazun.` "The tea is hot, for Alazun to enjoy." Compare `zohahal wobatham gabobem.`, *the house is strong, which keeps me safe*, whoever meant it or not.

**Clashes:** `wobatham` is one vowel away, and says that it works, not that it was meant. `zohahal gobathom gabobem gal.` says that my house is for safety and is strong, and it makes the house mine. The report on values and sakes proposes the matching ought form, `wodethem gohamul` (*ought to be hot*), which is refused today. The form does not say whose purpose it is: the `bl-` word names who benefits.

**Rating:** possible, because the meaning follows from the parts, but a quality has no doer, so a learner must supply who made it so. The difference between *meant to* and *does* is worth having.

## Also tried

- **Good enough:** `zanal thudatham zoel gudatham.` (*the book does as much good as is needed*) follows from the taught *hot enough* with a sake word as the scale, as in `zol gurothal` *more important*. No page shows it. It deserves an example, since the purpose page has a section called *Good enough*.
- **Should I?:** `yel zuwen vowurol thobathem.` looks like *Should I walk, for my health?*, but the taught rule makes it *Am I walking? I ought to*. Unlike `blar`, nothing in the sentence marks the ought as the thing asked, so the two would sound the same.
- **Advice on a command:** `yol vowurol thobathem blawan.` (*Walk, it would do you good*) and `thobather` (*give it a try*) follow from the page's line that the `/y/` word and the ought word are separate choices.
- **Two sake words before one adjective:** `zedudal wodetham wobathum gohamul.` pulls two ways, *hot in a way that is pleasant and unhealthy* and *pleasantly unhealthy*. Two sake words on the clause (`thodetham thobathum`) already say the first.
- **A sake word on a person or a stand-in:** `zawan gawethal.` and `zar gobatham vuzuvem.` invite *you are good for me* and *something healthy*, but the taught rule adds *mine* to both. `zawan wawethal goyom.` says it without that.
- **Lists of motives:** `thobathom thawethom thol` (*for health more than for friendship*), `thel`, `thal` and `thual` follow from the taught joins on grounds.
- **Order with other stance words:** `thomam thobathum`, `thebam thobatham`, `helam thobatham` and `hual thobathom` follow the rule that the earlier word covers the later. `vul thobathom` (*I don't walk, for my health*) follows from the taught `vul` with a feeling word.
- **A restrictor on `/w/` before a sake word:** `wual thobatham` and `war thobathum` (*always good*, *sometimes bad*) are the idea of `war thevemem` in the report on restrictors.
- **A degree word before a bar:** `wamezem thubom zol guzemel` could be *slightly sleepier than usual* or *than is slightly usual*, and neither wins. *Slightly sleepier* has its own taught place, before the scale word.
- **A restrictor before a bar:** `wual thubom zol`, `hual thubom zol` and `thubom hual zol` parse, and no meaning comes out of them.
- **Other joins as a bar:** `thal zol`, `thul zol` and `thual zol` name no measure. `ther zol` (*than any measure*) and `thor zol` (*than the measure that counts most*) could follow *than what?* if it is taken up.
- **A `/w/` sake word before a time, a number, a restrictor or a hook:** `wudatham hanurul`, `wudatham gragel`, `wudatham hual` and `wodetham al blohahal` parse. *At night, which suits me* is thinkable, but it is as easily the whole act that suits me.
- **A day after a sake word:** `thudatham blazurom zoel gral` looks like *enough for the day*, but the page says this place never tells time, so it would need its own rule.
- **A short reply with a bar:** `thudatham zoel gral.` after `zedudal vuzuvem.` (*There's enough*) follows from the rule for short replies. `thudatham zoel.` alone is refused.
- **`goyom` alone or in another place:** `zewal goyom blalazun.` names no sake, so the `bl-` word has nothing to belong to. `hoyom` and `thoyom` are only *emphasis*.
- **Refused:** `-n`, `-x` and `-r` + letter endings on a sake word, `uom` before one, a bar before a verb join or a restrictor (`thagom vol`, `thudatham hoel`), and a degree word right before `zol`.
