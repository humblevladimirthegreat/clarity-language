# Unassigned forms: Hooks

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence. A "place phrase" is a hook with its `bl-` word, such as `al blohahal` *in a house*.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `el blohahal ol el blezahol` | *at the house, or rather at the station* (`el`: *instead*; `ul`: *except*; `al`: *including*) | strong |
| `zuvayal ul zragel vezuvel` | *all but three of the family sleep* | strong |
| `zuvayal ul zal vowurol` | *the whole family walks, with no one left out* | strong |
| `zodozel gamezem uor gelazem` | *a dog of some size between small and big*; `vowurol uor veruvol`: *something between a walk and a run* | strong |
| `theyom ol thomam` | *the signs say, or rather, it may be, that …* (`el`: *not by this, but by that*) | strong |
| `zodebem al bluwen` | *there is a sadness in me* | strong |
| `hual ul al bledavol` | *always, except on the train* (`wemem al al bledavol`: *even on the train*) | possible |
| `zalazun ar gul` | *Alazun isn't in there* | possible |

## Correcting a whole place phrase

**Forms:** `el blohahal ol el blezahol`, `el blohahal el el blezahol`, `el blual ul al bledavol`, `al blohahal ul ael bledohel`, `el blohahal al al bledavol`, `em blohahal ol al blohahal`, `ol blalazun el ol blahelan` (entry *untaught*)

**Today:** The parser prints *[at, house], rather, [at, station]*. The pages teach the four hooks between two phrases of one role letter. They don't say that a place phrase, which starts with a hook and not with a letter, can be one of the two. The solver ignores the middle hook. After `zazozon vezuvel el blohahal el el blezahol.` it says that Azozon sleeps at the house and at the station.

**Parts:** Between two phrases, `ol` is *or rather* (`zazozon gadamul ol guzemel.` *Azozon is tired, or rather, sleepy*), `el` is *instead*, `ul` is *except* and `al` is *including*. `el blezahol` is *at the station*.

**Meanings considered:**

1. *The first place phrase, corrected, replaced, cut down or added to by the second*: the hook does its usual job, with a place phrase on each side.
2. *At the house, for something at the station*: the middle `ol` read as *for*. That needs a `bl-` word right after it, and here another hook comes first, so this guess fails.

**Best:** the first. Examples:

- `zazozon vezuvel el blohahal ol el blezahol.` "Azozon sleeps at the house, or rather, at the station."
- `zazozon vezuvel em blohahal ol al blohahal.` "Azozon sleeps near the house, or rather, in it."
- `zazozon varuyol el blual ul al bledavol.` "Azozon writes everywhere except on the train."
- `zazozon vuguyol ol blalazun el ol blahelan.` "Azozon cooks for Ahelan instead of Alazun."

Today you say a second sentence: `zazozon vezuvel el blohahal. el zazozon vezuvel el blezahol.` For *everywhere but* you can say `el blohahal blual`.

**Clashes:** The second hook can't be dropped. `el blohahal ol blezahol` is *at the house for the station*, and `el blohahal el blezahol` is *at the house that is at the station*. In fast speech `ol el` is close to `oel` *toward*, `ul al` to `ual` *out of*, and `al el` to `ael` *on*. The `l` in the middle keeps them apart, but a listener must catch it.

**Rating:** strong, because it is the taught pattern with the only kind of phrase the pages leave out. It serves honest claims: you can fix a place without starting over.

## All but three

**Forms:** `zuvayal ul zragel vezuvel.`, `zual ul zragel vezuvel.`, `zuvayal um zragel vezuvel.`, `zuvayal ul zragem vezuvel.`, `zuvayal al zragel vezuvel.` (entry *untaught*)

**Today:** The parser prints *family, except, three, sleep*. The pages show only named people after `ul`. The solver concludes that the family sleeps and drops the *three*. Asked about Azozon, it says *unknown*, which is right.

**Parts:** `ul` takes someone out of a group (`zuvayal ul zazozon` *the family except Azozon*). `zragel` as a subject is *three*, "three of something the context supplies" (`zragel vezuvel.` *Three are sleeping*). Here the context is the group just named.

**Meanings considered:**

1. *All but three of them*: three members are taken out, and you don't say who.
2. *Except the number three*: only sensible among numbers, as in `zragel oel zrazal`. After a family, nobody would think of it.

**Best:** *all but three of them*. Examples: `zuvayal ul zragel vezuvel.` "All but three of the family are asleep." `zual ul zragel vezuvel.` "Everyone but three is asleep." With `zragem` it is *all but about three*. With `um` it is *all but three, and maybe more*. `zuvayal al zragel` is *the family, three of them included*, which is grammatical but says little. Today you can name the ones left out, or count the ones who sleep (`zuvayar gragel vezuvel.`), but you can't count the exceptions.

**Clashes:** `zuvayal zragel zual vezuvel.` has the same words in the list pattern and means *everyone but the family and three others*. `zuvayal ul zrogel` takes out *the third one*. `zuvayal ul gragel` is rejected, because the letters differ.

**Rating:** strong, because English builds it the same way and no other guess fits. It also serves honest claims: a general claim can carry the exact number of its exceptions.

## With no one left out

**Forms:** `zuvayal ul zal vowurol.`, `zual geyel ul zal vowurol.`, `zazozon gadamul ul gal.` (entry *untaught*)

**Today:** The parser prints *family, except, none, walk*. The solver concludes that the family walks.

**Parts:** `ul` is *except*. A join word on `-al` standing alone is *none* (`zodozel vezuvel el blal.` *The dog sleeps nowhere*), so `zal` is *no one*.

**Meanings considered:**

1. *The family walks, with no exception*: nobody is taken out, and you say so.
2. *The family doesn't walk*: this treats `zal` as denying the whole sentence. The hook ties `zal` to the exception, so it loses.

**Best:** *with no one left out*. Example: `zuvayal ul zal vowurol.` "The whole family walks, every one of them." It answers someone who asks *who isn't walking?* Today `zuvayal wal ul zazozon vowurol.` *never excepting Azozon* rules out one named exception, and `zual geyel` is *every person, no exceptions*. Neither closes the list for a group you name.

On an adjective, `gadamul ul gal` (*tired except nothing*) has no use, because there is nothing to take a quality out of.

**Clashes:** `zuvayal zual vowurol.` is nearly the opposite: *everyone but the family walks*. The two sound a little alike, so the hook must be clear. `zuvayal ul zual` (*the family except everyone*) contradicts itself.

**Rating:** strong, because *except no one* can only mean this. One caution for bias awareness: it is a very firm claim. That is also its use, since the speaker has to say outright that they checked.

## Something in between

**Forms:** `zodozel gamezem uor gelazem.`, `zazozon gadamul oer guzemel.`, `zazozon vowurol uor veruvol.`, `zodozel gamezem uol gelazem.`, `zodozel gamezem uel gelazem.` (entry *untaught*)

**Today:** The parser prints *[dog, small], some strictly between, big*. The page on ranges says that the two ends can share any role on one ordered line, but it shows only people, days and numbers. The solver goes wrong: after `zodozel gamezem uor gelazem.` it says that the dog **is big**. After `zazozon vowurol uor veruvol.` it says that Azozon walks.

**Parts:** `uor` between two ends is *one value strictly between them, not named* (`zragel uor zrazal` *some value between 3 and 5*). `oer` is the same with the ends left in. `gamezem` is *small* and `gelazem` is *big*. Sizes lie on a line, and so do speeds.

**Meanings considered:**

1. *One value between the two*: a dog of middling size, or a pace between walking and running. This is what `-r` on a range hook does with numbers.
2. *Both, and everything between*: this is `oel` or `uol`, which name a whole set. It suits a group (`zodozelx gamezem oel gelazem vezuvel.` *dogs of every size, from small to big, sleep*), but a single dog can't be every size.

**Best:** the first. Examples: `zodozel gamezem uor gelazem.` "The dog is somewhere between small and big." `zazozon gadamul oer guzemel.` "Azozon is somewhere from tired to sleepy." `zazozon vowurol uor veruvol.` "Azozon goes at something between a walk and a run." Today *medium* is `zodozel thubom zoel gelazem.` *as big as usual*, which compares the dog with what is normal and not with two ends.

For one thing, `uol` and `uel` are best left alone, since they name a set. If they are allowed, they should not mean the same as `uor`.

**Clashes:** The two words must lie on one line that both people see. *Angry* through *sad* is no line, so `gonumul oer godebem` would only make a listener guess. `gamezem ol gelazem` is *small, or rather big*. `gamezem gelazem gel` is *either small or big*.

**Rating:** strong, for pairs that plainly share a line. It is a good tool against all-or-nothing thinking: it names the two extremes and puts the truth between them.

## Correcting how you know, or how sure you are

**Forms:** `theyom ol thomam …`, `thevemem ol thegowom …`, `theyom el thebam …`, `thebam ol thevum …`, `thogem ol thalom …` (entry *untaught*)

**Today:** The parser prints *clues, rather, may*. The pages show the hooks between subjects, objects, adjectives and verbs, never between stance words. The reader lists the two stance words as one covering the other, with the hook left over. The solver then concludes nothing, not even about the plain claim.

**Parts:** `ol` keeps the same point but words it better. `el` puts B where you expected A. `theyom` is *going by the signs*, `thomam` is *it may be*, and `thebam` is *I was told*.

**Meanings considered:**

1. *The second stance word corrects the first, and the claim stands under the second*: just what `ol` and `el` do elsewhere.
2. *The first covers the second* (*the signs say that it may be*): this is what two stance words in a row mean, with no hook. The hook rules it out.

**Best:** the first. Examples:

- `theyom ol thomam zazozon vezuvel.` "Azozon must be asleep, or rather, he may be."
- `theyom el thebam zazozon vezuvel.` "I don't gather it, I was told it: Azozon is asleep."
- `thevemem ol thegowom zazozon vowurol.` "I doubt, or rather, I trust, that Azozon walks."

Today you repeat the claim: `theyom zazozon vezuvel. ol thebam zazozon vezuvel.`

**Clashes:** `theyom thebam …`, with no hook, is one word covering the other. `theyom thebam thal …` gives both sources at once. One point to settle: a source word carries on into the next sentences, and after a correction the second one should be the one that carries. With `al` and `ul` the idea fails. *I was told, including I remember* adds nothing to `thal`, and *except I remember* has no clear sense.

**Rating:** strong, because the word before the claim is the part people most often need to correct. It serves honest claims directly: you can lower your certainty out loud in the middle of a sentence.

## A feeling or a quality in a person

**Forms:** `zodebem al bluwen.`, `zegemam al blalazun.`, `zuwen dodebem al bluwen vayebel.`, `zodebem vavobol uel bluwen.`, `zodebem vavobol ual bluwen.` (entry *untaught*)

**Today:** The parser prints *sadness, [in, speaker]*. The pages use people as landmarks for *near me*, *right where I am*, *toward me* and *from me*. No page puts anything **in** a person. The solver repeats the sentence as a fact. It does not conclude *I am sad* from it, nor *Alazun is kind* from the second form. That caution is right.

**Parts:** `al` is *in* (`zodozel al blohahal.` *A dog is in a house*). `bluwen` is the speaker (`em bluwen` *near me*). `zodebem` is *sadness*. A place phrase with no verb says where a thing is.

**Meanings considered:**

1. *There is a sadness in me*: a person holds a feeling the way a house holds a dog.
2. *Something is inside my body*: right for a tooth or a meal, but not for a sadness. The noun decides, as in English.

**Best:** *there is a … in me*, or *in Alazun*. Examples: `zodebem al bluwen.` "There's a sadness in me." `zegemam al blalazun.` "There's kindness in Alazun." `zuwen dodebem al bluwen vayebel.` "I see a sadness in me." With a path hook: `zodebem vavobol uel bluwen.` "A sadness goes through me." `zodebem vavobol ual bluwen.` "A sadness goes out of me." Today you say `zuwen godebem.` *I am sad*, or `zalazun gegemam.` *Alazun is kind*.

**Clashes:** `zuwen al blodebem.` is the taught pattern the other way round: *I am in sadness*, where the state holds the person. `zodebem em bluwen.` is *this sadness*, or one that is near me. If someone else does the seeing, the place phrase belongs to the act, so *Azozon sees kindness in Alazun* is less exact than the short sentence. `uel blahelan` after a verb of telling could also be guessed as *by way of Ahelan*, the go-between. That is a different use, and `aom` *by* fits it better.

**Rating:** strong, because each word keeps its meaning and English says it the same way. It serves the project's aims well. The feeling is something you have for now and not what you are, and the kindness you notice in someone can be thanked.

## Always, except in one place

**Forms:** `zazozon vezuvel hual ul al bledavol.`, `zazozon vezuvel hal ul al bledavol.`, `zazozon vowurol ul al blohahal.`, `zazozon vezuvel wemem al al bledavol.`, `zazozon vezuvel al al bledavol.` (entry *untaught*)

**Today:** The parser prints *always, except, [in, train]*, and for the third form *walk, except, [in, house]*. The page says that a hook of this kind needs a partner phrase before it, and here there is none of the same kind. The solver gets it backward: it concludes that Azozon sleeps **on the train**, because it skips `ul`.

**Parts:** `hual` is *always* and `hal` is *never*. `ul` is *except*, and `wemem al` is *even* (`zalazun wemem al zazozon vowurol.` *Alazun walks, and even Azozon does*). `al bledavol` is *in the train*.

**Meanings considered:**

1. *Except there*: the sentence holds everywhere else. With `hual` or `hal` before it, the claim is already general, so there is something to take the train out of.
2. *From inside the house*: `ul` read as *from*, with the place phrase as its landmark. English says *from in the house*, so after a verb of moving this guess is close. It breaks the rule that *from* needs a `bl-` word right after it.

**Best:** the first. Examples: `zazozon vezuvel hual ul al bledavol.` "Azozon always sleeps, except on the train." `zazozon vezuvel hal ul al bledavol.` "Azozon never sleeps, except on the train." `zazozon vezuvel wemem al al bledavol.` "Azozon sleeps even on the train." Today `zazozon vezuvel el blohahal blual.` gives *everywhere but at the house*, but there is no way to set a place against *always* or *never*.

**Clashes:** Speech is the real trouble. `vowurol ul al blohahal` *walks, except in the house* is one `l` away from `vowurol ual blohahal` *walks out of a house*. `vezuvel hual al bledavol`, without `ul`, is *always sleeps on the train*, the opposite. `wemem al bledavol`, with one `al`, already means *on the train, to my surprise*, which is close to *even*, so little is lost if the two are mixed up.

**Rating:** possible. After `hual` or `hal` it is easy to guess. Straight after a verb, *from inside* competes, and I would leave that form out. It serves honest claims, since *never, except …* is often the true version of *never*.

## Not in there

**Forms:** `zalazun ar gul.`, `zalazun er gul.`, `zalazun aer gul.` (entry *untaught*), after a sentence that named the place

**Today:** The parser prints *Alazun, in there, none*. The solver sets `ar` aside and concludes nothing. The nearby `zazozon al blohahal. zalazun ar.` is read as *Alazun is in there too*, which is right, though the page shows a hook on `-r` only after a verb or a describing word. The page on place phrases denies a place with `blul`, but `ar blul` is rejected, because a hook on `-r` takes no noun after it.

**Parts:** `ar` is *in there* (`zalazun guzemel ar.` *Alazun is sleepy in there*). `gul` denies the describing word before it (`zazozon guzemel gul.` *Azozon isn't sleepy*). The page says that a place phrase with no verb takes the place of a `/ɡ/` word.

**Meanings considered:**

1. *Alazun isn't in there*: `ar` stands where a `/ɡ/` word would, so `gul` denies it.
2. *In there, Alazun has no such quality*: `gul` as a word of its own, with `ar` only saying where. This is how the reader takes it now. It is an odd thing to say, but it follows the letters.

**Best:** *isn't in there*. Example: `zazozon al blohahal. zalazun ar gul.` "Azozon is in the house. Alazun isn't." `zazozon ael blehohel. zalazun aer gul.` "Azozon is on the chair. Alazun isn't on it." Today you repeat the place: `zalazun al blohahal blul.`

**Clashes:** A learner who knows `al blohahal blul` will first try `ar blul`, and that is rejected. `zazozon al blohahal gul.` is also accepted today, and would be a rival of `blul` if this were taught. `zalazun wal ar.` parses too and means *never in there*, which is stronger. `ar gul.` alone at the start of a sentence begins with *going back to that*.

**Rating:** possible, because the sentence is needed and the result is easy to guess, but the choice of `gul` over `blul` has to be told.

## Also tried

**These follow from taught rules, so they need no new meaning.** Some could use an example, and the solver has no answer yet for the questions.

- **Who is left out, who instead:** `yel zuvayal ul zar vowurol.` *Who in the family doesn't walk?* `yel zazozon el zar vowurol.` *Who walks instead of Azozon?* `yel zar ul zazozon vowurol.` *Who walks, apart from Azozon?* The blank and the hook each do their taught job.
- **Unnamed exceptions:** `zuvayal ul zar vowurol.` *all but one*. `ul zer` (*any one of them left out*), `ul zur` (*except someone else*) and `ul zor` (*except whoever ranks first*) parse too, but say little.
- **Nothing instead:** `zazozon dagol el dal vumewel.` *Azozon finds nothing, where you'd expect the map.* The solver says he finds the map.
- **Time words around a hook:** `hual ul hanurul` *always except at night*, `hal ul hanurul` *never except at night*, `hanurul ol homurol` *at night, or rather in the morning*. The solver reads the first as walking at night.
- **Corrected counts:** `zodozel gragel ol grazal` *three dogs, or rather five*; `el` for *five and not three*. `al` and `ul` between two counts give nothing.
- **A degree or time word on a hook that points back:** `wal er` *never there*, `wemem er` *there, of all places*. The rule for `/w/` before a hook covers it.
- **Ranges of times:** `hanurul oel homurol` *from night through morning*.

**These belong to another group or gave nothing.**

- **A command with a place and no verb:** `yol al blohahal.`, `yul al blohahal.` parse. The report `untaught-06-speech-acts.md` covers them. A path hook works the same way: `yol ual blohahal.` *Out of the house!*
- **A relation word before a place phrase:** `vezuvel hewem el blohahal` could be *sleeps as if at home* or *sleeps the same way, at the house*. Neither guess wins. `hewem er` and `halam er` have the same trouble.
- **Two hooks that point back:** `er er` and `er ar` say one thing twice. `ur oer` (*from there, toward there*) works by rule only if two places were named.
- **`vowurol aol veruvol`:** *goes from a walk to a run by stages* can be guessed, but `vowurol veruvol vaol` *walks, then runs* is so close that few would hear the difference.
- **A corrected closing word:** in `zodozel zogozel zam ol zal`, `zal` after `ol` is *none* and not *and*, so it doesn't correct the list.
- **An unnamed end of a range:** `zar oel zahelan` (*from someone through Ahelan*) gives no line to follow, and the parser crashes on it (see below).
- **Clock numbers and ranks as landmarks:** `el bl_9`, `em bl_9`, `el blrogel` parse. The taught `h_9` already says *at nine*, and its `-m` ending says *around nine*, so a learner gains nothing.
- **Rejected already:** `-x` on a hook (`elx`, `erx`), hooks between `/y/` words (`yal ol yul`), between `/x/` words (`xazozon al xalazun`), between degree words (`wemem ol welazem`), and between a count and a number (`grazal ul zragel`).

## Trouble found

- **The parser's gloss crashes** on `zar oel zahelan vowurol.`, `zazozon oel zar vowurol.`, `zazozon oel zual vowurol.` and `zazozon vowurol oel al blohahal.`, with *GlossLabelError: no hook gloss label for "oel"*. It stops the whole batch.
- **The solver has the taught *instead* backward.** After `zazozon el zalazun vowurol.` (*Alazun walks instead of Azozon*) it says *yes* to `zazozon vowurol.` and *unknown* to `zalazun vowurol.` `zazozon veruvol el vowurol.` goes wrong the same way.
