# Unassigned forms: Same-role words, as-of, join-relations

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. A *same-role word* is `abam` *before*, `alam` *after*, `erom` *while* or `ewem` *like*, set between two phrases of one role. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zazozon wadurom alam zahelan vowurol` | *right behind Ahelan* (`wuhuram ewem`: *just like*; `wal abam`: *never ahead of*) | strong |
| `zal abam zahelan vowurol` | *no one walks ahead of Ahelan* (`zahelan abam zual`: *ahead of everyone else*) | strong |
| `vozuyel erom vur` | *sings while doing something else* (`erom val`: *and does nothing else meanwhile*; `abam vual`: *before anything else*) | strong |
| `hanurul ewem homurol` | *at night, just as in the morning* (`hadurom abam halozum`: *in haste at first, then quietly*) | strong |
| `thewemum erom theguyom` | *I'm worried and hopeful at the same time* | strong |
| `thenam blar thewemum` | *at one point I was worried* | strong |
| `vezuyol hon blomurol` | *talks in the morning by preference* (`huan`: *not at night*; `haon`: *starting in the morning*) | possible |
| `theguyom alam thewemum` | *I'm hopeful now, after being worried* | possible |

## How closely, or how often, two things are related

**Forms:** `zazozon wadurom alam zahelan vowurol.`, `zazozon wuhuram ewem zahelan vozuyel.`, `zazozon vowurol wuhuram erom vozuyel.`, `zazozon wual abam zahelan vowurol.`, `zazozon wal abam zahelan vowurol.` (entry untaught)

**Today:** The parser ties the first word to the second: *[haste, after]*, *[completely, like]*, *[never, before]*. With `wadurom` and `wuhuram` the solver concludes that both people do the act. With `wal` it has no rule and concludes nothing.

**Parts:** A `/w/` word adds detail to the word right after it. The full relation words already take one: `wadurom halam` is *as soon as* (the gap is as short as it can be), and `wuhuram hewem blalazun` is *exactly like Alazun*. `wal` is *never* and `wual` *always*, as in `zazozon wal guzemel.` *Azozon is never sleepy*. The same-role words are those relation words without their first letter.

**Meanings considered:**

1. *The detail goes on the relation*: *right behind*, *just like*, *singing the whole while*, *always ahead of*, *never ahead of*. Each part does what it does with the full relation word.
2. *The detail goes on the act* (*Azozon walks hastily, behind Ahelan*): that would be `hadurom`. A `/w/` word covers only the next word, so this guess is weaker.

**Best:** *right behind*, *just like*, *the whole while*, *always* or *never ahead of*. Examples: `zazozon wadurom alam zahelan vowurol.` "Azozon walks right behind Ahelan." `zazozon wuhuram ewem zahelan vozuyel.` "Azozon sings, just like Ahelan." Today `wuhuram hewem blahelan` says *exactly like Ahelan*, but only compares the singing with Ahelan's; it doesn't say that Ahelan sings too.

**Clashes:** With `wal`, both people still walk, and only the order is denied. That differs from `zazozon abam zahelan vowurol hal.`, where the walking itself never happens. A number doesn't fit here: `wradol abam` (*two ahead*) is rejected. No other clash found among `hadurom`, `wuhuram hewem` and `wadurom halam`.

**Rating:** strong, because *as soon as* and *exactly like* already show the pattern with the same words.

## No one ahead, or everyone behind

**Forms:** `zal abam zahelan vowurol.`, `zal alam zazozon vudurul.`, `zahelan abam zual vowurol.`, `zahelan alam zual vudurul.`, `zahelan abam zur vudurul.` (entry untaught)

**Today:** The parser prints *none, before, Ahelan* and *Ahelan, before, everything*. The solver leaves the relation unused after `zal`, and has no rule for `zual` here. It doesn't conclude that Ahelan walks from either.

**Parts:** `zal` alone is *no one*, `zual` *everyone* and `zur` *someone else*. The word between says how the first relates to the second, and the second does the act too (`zazozon abam zahelan vowurol.` *Azozon walks ahead of Ahelan*, and Ahelan walks).

**Meanings considered:**

1. *No one walks ahead of Ahelan*: Ahelan walks, and is at the front or level with it. `zahelan abam zual` puts Ahelan ahead of all the others.
2. *No one walks at all*: this drops the relation, so the word between would have no job.

**Best:** *no one is ahead of*, *no one is behind*, *ahead of everyone else*, *after everyone else*. Examples: `zal alam zazozon vudurul.` "No one leaves after Azozon." `zahelan abam zual vowurol.` "Ahelan walks ahead of everyone." The nearest way today is `zal habam blahelan vowurol.` *no one walks before Ahelan*, which leaves open whether Ahelan walks.

**Clashes:** One point needs a rule: *everyone* has to leave out the person named first, as it does in English, since no one is ahead of themselves. The word `ewem` doesn't join in. `zal ewem zahelan vozuyel.` pulls two ways: *no one sings as Ahelan does*, or *no one sings, and nor does Ahelan*. `zahelan ewem zal vozuyel.` contradicts itself, because the second member must sing too; *like no one* is already `hewem blal`.

**Rating:** strong for `abam` and `alam`, because only one guess gives every word a job.

## Doing something else, or nothing else, at the same time

**Forms:** `zawan vozuyel erom vur.`, `zazozon vehohel erom val.`, `zazozon vunuvel abam vual.`, `yel zawan vowurol erom vur.` (entry untaught)

**Today:** The parser prints *sing, while, something else*, *sit, while, none* and *rest, before, everything*. The solver keeps the first act and says nothing about the second.

**Parts:** Between two verbs, the word relates two acts of one doer (`zazozon vowurol erom vozuyel.` *walks while singing*). On a verb, `vur` is *something else*, `val` *nothing* and `vual` *everything*, as `zur`, `zal` and `zual` are for people.

**Meanings considered:**

1. *Sings while doing something else*; *sits and does nothing else meanwhile*; *rests before doing anything else*. Each word keeps its meaning.
2. For `val`, *sits at no time* (*while nothing*): the first verb is claimed, so this contradicts the sentence.

**Best:** the first reading of each. Examples: `yom vehohel erom val.` "Please just sit, and do nothing else meanwhile." `zazozon vunuvel abam vual.` "Azozon rests before anything else." `yel erom vur zawan vowurol.` "What else do you do while walking?" The nearest way today to say the first is a *nothing but* list of one act, which doesn't say *at that time*.

**Clashes:** `vual` has to mean every *other* act, the same small rule as in the section above. `val` right after a verb (`vehohel val`) closes a list of one, but the word `erom` between them keeps the two apart, and the parser reads it so. `abam val` (*before nothing*) gives no clear meaning and is best left out. In a question, `vur` becomes the blank *what else?*, as `zur` does (*who else?*), so *Do you walk while doing something else?* can't be asked this way.

**Rating:** strong, because a learner reads it word by word. It serves purposeful attention: doing one thing at a time becomes easy to ask for.

## One time or manner set beside another

**Forms:** `zalazun hanurul ewem homurol vuguyol.`, `zazozon vowurol hadurom abam halozum.`, `zazozon vowurol halozum alam hadurom.` (entry untaught)

**Today:** The page speaks of two subjects, two objects or two verbs only. The parser takes two adverbs as well and prints *night, like, morning*. The solver already gives the natural answer: the act happens at both times, or in both manners.

**Parts:** `hanurul` is *at night*, `homurol` *in the morning*, `hadurom` *in haste* and `halozum` *quietly*. In a same-role pair, both members hold, the second is the background, and the word says how the first relates to it.

**Meanings considered:**

1. *At night, just as in the morning*; *in haste at first, then quietly*. It follows the rule for two verbs exactly.
2. *At a night that resembles a morning*: this would be a relation between the times themselves, and no same-role word works that way.

**Best:** the first reading. Examples: `zalazun hanurul ewem homurol vuguyol.` "Alazun cooks at night, just as in the morning." `zazozon vowurol hadurom abam halozum.` "Azozon walks in haste at first, then quietly." Today a list with `haol` gives times in order, and for *just as* there is only a plain list of both times.

**Clashes:** `hanurul al homurol` (one letter shorter) is *including*. `hanurul habam homurol` reads as three separate adverbs, with a loose *before*. `hanurul abam homurol` is odd in sense: it can only mean *first at night, then in the morning*. A restrictor as one side (`hal ewem hanurul`) gives nothing useful. None of these reads as the proposed form.

**Rating:** strong, because it is the taught pattern in one more role, and the solver already agrees.

## Two feelings at once

**Forms:** `zuwen vudurul thewemum erom theguyom.`, `theguyom erom thewemum zazozon vowurol.` (entry untaught)

**Today:** The parser prints *concern, while, hope*. The solver concludes nothing, not even the leaving, but it does the same with two such feeling words side by side.

**Parts:** `thewemum` is *worryingly* and `theguyom` *hopefully*, both the speaker's own feelings about the claim. `erom` is *at the same time as*, between two phrases of one role.

**Meanings considered:**

1. *I'm worried and hopeful at the same time*: both feelings are about the one claim.
2. *I'm worried whenever I'm hopeful*, as a habit: `erom` says the two happen together here, not every time, so this is weaker.

**Best:** *I'm worried and hopeful at the same time*. Example: `zuwen vudurul thewemum erom theguyom.` "I'm leaving, and I'm worried and hopeful about it at once." Today you can put the two words side by side, or close them as a list with `thal`. Neither one says out loud that the feelings are there together.

**Clashes:** With two stance words side by side, the first can cover the second: `thewemum thevemem` is *the doubt worries me*. `erom` between them keeps them level, which is a gain. With *maybe* and *want* (`thomam ewem thalom`) the pattern gives nothing, so it is best kept to feelings.

**Rating:** strong, because no other guess is close. It serves honest claims about one's own mind: mixed feelings are common, and this names both without ranking them.

## At one point

**Forms:** `zuwen thenam blar thewemum vudurul.`, `zuwen thenam blar thalom vudurul.`, `zalazun haram henam blar vudurul.`, `zazozon dohahal genam blar vayebel.`, `zuwen thenam blur thagom vudurul.` (entry untaught)

**Today:** The parser prints *as of, something*. The page lists a date, an event, a sentence or a time already said as the moment, and leaves out an unnamed one. The solver answers as if the third sentence were about the present, and says that Alazun is still gone. It does the same with a taught date in place of `blar`, so that fault isn't about this form.

**Parts:** `thenam` says which *now* a stance belongs to, and claims that moment as real (`zalazun thenam bl_#22,7 thomam vudurul.` *On 22 July I thought Alazun might leave*). `blar` is *something* left unnamed, as in `han blar` *with something*. `blur` is *something else*.

**Meanings considered:**

1. *At one point I was worried*: there was a real moment, and I'm not saying which.
2. *As of some thing*: the word after `thenam` has to be a moment, so a learner turns *something* into *some moment* at once.

**Best:** *at one point*, or *at some moment I'm not naming*. Examples: `zuwen thenam blar thalom vudurul.` "At one point I wanted to leave." `zalazun haram henam blar vudurul.` "At one point Alazun had left and was still gone." `zazozon dohahal genam blar vayebel.` "Azozon sees the house as it was at one time." `thenam blur` is *at another point*. Today `thenam blrul` says *back then*, which points at a past the listener is meant to know. On `henam` and `genam` there is no such word at all, since `blrul` is rejected there.

**Clashes:** With `yel` in front, `blar` is the blank: `yel thenam blar zawan thagom vudurul.` asks *At what point were you planning to leave?* That is the usual split between a statement and a question. A later `thenar` would point back to the unnamed moment, which works. `hunom blar` (a moment you don't claim) is much weaker, because it neither names the moment nor claims it.

**Rating:** strong, because each word keeps its meaning. It serves honest claims: you can own that you once thought or wanted something, without making up a date.

## Preferring, avoiding or starting with a time

**Forms:** `yom vezuyol hon blomurol.`, `yom vezuyol huon blanurul.`, `zazozon vuruyel huan blanurul.`, `yom vezuyol huen blanurul.`, `zazozon vuruyel haon blomurol.` (entry untaught)

**Today:** The parser prints *[prioritizing, morning]* and so on. The page gives these words a person or a thing only (*with Alazun*, *without meat*), never a time. The solver concludes only that the act happens. A date or clock time in the same place is rejected (`huan bl_#22,7`).

**Parts:** `hon` is *prioritizing*, `huon` *putting last*, `huan` *without*, `huen` *anything but* and `haon` *starting with*. `blomurol` is *morning* and `blanurul` *night*. The same vowels already do this work after a time: `homurol hol` is *preferably in the morning*, and `hanurul hual` *always except at night*.

**Meanings considered:**

1. *In the morning by preference*; *at night only if need be*; *not at night*; *any time but night*; *starting in the morning*.
2. *Making the morning matter most*, as a thing cared about: `zazozon hon blabezul vuruyel.` is *repairs, putting the bug first*, so this guess has a live model.
3. For `huan`, *without a night passing*. For `haon`, *from the morning onward* or *in the morning first, and then at other times*.

**Best:** *by preference at*, *not at*, *starting at* that time. Examples: `yom vezuyol hon blomurol.` "Please talk in the morning, if you can choose." `yom vezuyol hon blomurol huon blanurul.` "Please talk in the morning by preference, and at night only as a last resort." Today you say `yom vezuyol homurol hol.` for the first.

**Clashes:** `huan` differs a little from `hanurul hual`, which makes no claim about the nights: *without* sounds as if the nights are ruled out. `han blomurol` (*with the morning*) and `hoen blomurol` give nothing. `hen blomurol` would be *only in the morning*, but its taught sense *exclusively for* makes people expect someone who benefits.

**Rating:** possible: `hon` and `huon` are easy to guess, while `huan` and `haon` each have a rival that is nearly as good.

## One feeling after another

**Forms:** `theguyom alam thewemum zazozon vudurul.`, `theguyom alal thewemum zazozon vudurul.`, `thewemum abam theguyom zazozon vudurul.` (entry untaught)

**Today:** The parser prints *hope, after, concern*. The solver concludes nothing, as with any two of these feeling words.

**Parts:** The two feeling words are as above. `alam` is *after*, with the second phrase as the background (`zazozon vowurol alam vazuvol.` *walks after swimming*).

**Meanings considered:**

1. *I'm hopeful now, after being worried*: the feeling on the left is the present one, and the other came before it.
2. *My hope ranks behind my worry*: `alam` also means *behind* in a line, so *more worried than hopeful* is a fair second guess. A ranking already has its own list word (`thol`).

**Best:** *hopeful now, after being worried*. Example: `theguyom alam thewemum zazozon vudurul.` "Azozon is leaving. I was worried about it, and now I'm hopeful." Today this takes two sentences: `zazozon vudurul theguyom. zuwen thenam blrul thewemum.`

**Clashes:** A bare feeling word is the speaker's feeling *now*. Here the second one is in the past, so the rule needs an exception for the background member. `abam` is worse: `thewemum abam theguyom` puts the worry first, and a listener can't tell whether the hope is here yet or still to come. Only `alam` is worth having.

**Rating:** possible, because the guess is natural but bends the rule that a bare feeling is the present one. It serves self-awareness: it says that a feeling has changed, and what it changed from.

## Also tried

- **A same-role word with a `bl-` word after it** (`abam blahelan`, `al blohahal abam bluzahal`): rejected. The full words `habam` and `hewem` do this.
- **Other endings on a same-role word** (`aban`, `abar`, `ewer`, `ewemx`): rejected. `aban` has an entry of its own.
- **A same-role word between two adjectives** (`guzemel ewem gonumul`), **two called names** (`yazozon abam yahelan`) **or two holders:** rejected.
- **The same phrase on both sides** (`zazozon ewem zazozon`, `vowurol abam vowurol`): parses, but no one can be ahead of themselves or like themselves in the taught sense.
- **A same-role word next to a joined list, or in a command, a request or a yes/no question:** follows from the taught rules. One gap: in `yom zawan ewem zazozon vowurol.` *Please walk, as Azozon does*, no page says whether Azozon's walking is claimed or asked for. The natural guess is claimed.
- **A same-role word between *maybe*, *want*, *plan* or *I hear*:** parses, but `ewem` gives nothing, and the others are clearer as two sentences.
- **`/w/` before a join-relation** (`zugedal wuhuram guan bluwedal` *completely without peanuts*, `zugedal wal gan bluwedal` *never with peanuts*): parses, and follows from the taught rule that a `/w/` word adds detail to the word right after it. An example on the page would help.
- **Join-relations with `blal`, `bler`, `blur`, `blual`, or with `blar` as a question's blank:** follows from the taught rules.
- **Join-relations with a feeling or a quality:** `huan blevemul` *without fear* follows from the taught rule. `han blegemal` *with care* is guessable, but the page keeps `han` for company and parts, and `huyulom` is already *carefully*.
- **A join-relation with a whole sentence** (`huan blarl …` *without Azozon leaving*): rejected.
- **Join-relations on `/w/`, `/y/`, `/th/`, or with `-x` or `-ln`:** rejected.
- **Two join-relations in a row:** two separate details, as expected.
- **Other endings on an as-of word** (`henal`, `henan`, `henamx`), **or no moment after it:** rejected.
- **`henam bler`, `hunom bler`** (*whichever moment you take as now*): parses. *True at any time* is a fair guess, but `hual` says it plainly, and `henam` claims one real moment, which *any* undoes.
- **`henam blal`** (*as of no moment*): parses, with no clear meaning. The solver still concludes that the act happens.
- **`henam` with a list of moments** (`bludurul blanurul bal`): parses, but a sentence has only one *now*.
- **`henam` with a place, a person or yourself** (`henam blohahal`, `henam blalazun`, `henam bluwen`): the page already says that a person leaves the moment open. A place does the same.
- **`henam` with a place in a row** (`henam blruobal` *as of the last time*): readable, but it leaves open which row of events is counted.
- **An as-of pair in a command** (`yom hunom blozulul vowurol.`): two guesses, *walk if the thunderstorm comes* and *act as if the thunderstorm were here*. Neither wins.
- **A restrictor or `wuhuram` before an as-of pair:** the pair keeps its own job after `hual`, as taught. `wuhuram henam` adds nothing.
