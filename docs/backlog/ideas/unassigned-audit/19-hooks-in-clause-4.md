# Unassigned forms: Hooks in the clause, part 4 of 4

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `uom thevemem` | *contrary to my doubts* | strong |
| `uom thegowom` | *against my trust* | strong |
| `duxern`, `zoxarn`, `duoxarn` + `bl-` word | *a question from B*, *a statement for B*, *a statement against B* | strong |
| `zaxuan blazabanan guwozul` | *the wolf of Japan, as a kind* | strong |
| `zoxuan`, `zuoxuan` + `bl-` word | *those for B*, *those against B*, as one body (*the opposition*) | possible |
| `uom thewemum` (`uom thevemum`, `uom thanomum`, `uom thozemum`) | *contrary to my fears* | possible |
| `uom thonumum`, `uom thodebem` | *despite my anger*, *despite my sadness* | possible |
| `zoxarl`, `duxarl` (`-rm`) + `bl-` word | *that …, for B*, *that …, from B* | possible |
| `el blX oer blY` | *at some place from X through Y* | weak |
| `uom tholezem` | *unluckily* | weak |
| `zexan`, `zexen`, `zexun`, `zexon` + `bl-` word | a set phrase or title, bounded by B | weak |
| `zonxual`, `zenxual` + `bl-` word | *everyone in the thing called "For-B"* | weak |
| `huxuan`, `huxarl` and other `/h/` forms | no good meaning | none |
| `al blX oel blY` | no good meaning beyond today's *in X toward Y* | none |
| `al { blX oel blY }` | no good meaning | none |

**What the group shows.**

- **Entry 1** (attitudes after `uom`) treats all attitudes as one case. They are three. Some feelings look ahead and expect something (doubt, trust, worry), so an event can go against them, as it can against hope. Others only pull at you (anger, sadness). Luck is a verdict on what has already happened.
- **Entry 2** (hooked joins) says a named set *has no job yet*. That was true of the row, but both pieces already have jobs elsewhere: `zuan` names a whole kind, and `dern` names a question. The hook adds *in*, *from*, *for* or *against* to each.
- **Entry 3** (a range of landmarks) says *no English job asks for more*. That is not true: *in every town from X through Y* is ordinary English. The entry still has to stay as it is, because the spelling already means something else.

The parser rejects every proposed form of entries 1 and 2. I checked the rest of each sentence with the nearest live form in the same place.

## Contrary to my doubts

**Forms:** `uom thevemem` (entry `reserved.zoneKindAttitude`; the entry does not list this word, but the same rule rejects it)

**Today:** The parser rejects it with `zoneKind`. The entry was left open because no natural reading had been settled for any attitude but hope. Doubt was not looked at by name.

**Parts:** `uom` before a stance word is *contrary to*: `zazozon vowurol uom theguyom.` is *Azozon walks, against my hopes*. `thevemem` is *I doubt it*: `thevemem zazozon vowurol xam zalazun veruvol.` is *I doubt Azozon walks, and Alazun runs*.

**Meanings considered:**
1. *contrary to my doubts*: I doubted that it would happen, and it happened. Doubt is a view about whether something is so, which is exactly what the rule for `uom` asks for: a stance with content the event can go against. Nothing speaks against it.
2. *without a doubt*: from *against doubt*. It loses, because `uom` never cancels the stance after it. `uom theguyom` is not *I don't hope so*.

**Best:** *contrary to my doubts*. Example: `zalazun vudurul uom thevemem.` "Alazun leaves, contrary to my doubts." Today the nearest way is `zalazun vudurul uom blevemem.` *contrary to doubt*, which does not say whose doubt. `uom thabem` *against my gut* is close, but it names a hunch.

This form serves honest claims and bias awareness: it lets you say in one phrase that you were wrong to doubt someone.

**Clashes:** `thevemem zalazun vudurul.` (*I doubt Alazun leaves*) has no `uom`, and it puts the leaving in doubt. A listener who misses `uom` would hear that. Hope carries the same risk today (*against my hopes* would be heard as *hopefully*), so it is not a new one. `uom thevemum` (fear) is one vowel away; under the worry section below it would mean nearly the same, so a slip does little harm. `themem` (*it turns out*) says only that you are surprised, not that you had doubted.

**Rating:** strong, because it is the taught hope pattern with one root changed, and doubt has the kind of content the rule asks for.

## Against my trust

**Forms:** `uom thegowom` (entry `reserved.zoneKindAttitude`; not listed there, rejected by the same rule)

**Today:** The parser rejects it with `zoneKind`. The plain word already works as an attitude: `zazozon thegowom vudurul.` reads as *trust* on the clause.

**Parts:** `uom` as above. `egowom` is *trust*, relying on someone. On `/th/` with `-m`, a feeling's root is the speaker's own attitude, now.

**Meanings considered:**
1. *against my trust*: I relied on this not happening, and it happened. It follows from *against my hopes*. Trust is firmer than hope, and it also points at an outcome.
2. *I don't trust it*: it loses for the same reason as *without a doubt*. `uom` does not cancel the stance.

**Best:** *against my trust*. Example: `zazozon bahelan vezuyol uom thegowom.` "Azozon tells Ahelan, against my trust." Today you say `uom blegowom` *contrary to trust*, which does not say whose, or, if there was a promise, a second sentence after `thezem blarl` *although*.

This form serves consent. It says that trust was broken without claiming that a promise was ever made, which may not be true.

**Clashes:** A broken promise is `thezem blarl` + the promise, and `uom hwuzal` is closed under D-49, because a listener who misses `uom` would hear a promise. Here a listener who misses `uom` would hear *I trust it*, a remark about you and not a false claim that someone agreed. So the reason for D-49 does not carry over. `uom hwubum` (*against someone's will*) is about their refusal, not your trust.

**Rating:** strong, because English builds the same phrase and the only rival contradicts how `uom` works. One caution: the pages teach attitudes with *feeling* roots, and trust is on the edge of that group.

## Contrary to my fears

**Forms:** `uom thewemum` (entry `reserved.zoneKindAttitude`); the same kind with other roots: `uom thevemum` (fear), `uom thanomum` (apprehension), `uom thozemum` (suspicion)

**Today:** The parser rejects all four with `zoneKind`. The entry itself names *against my fears* as something a later decision may admit.

**Parts:** `thewemum` is *worryingly* (`zazozon thewemum vowurol.` *Worryingly, Azozon is walking*). `uom` before a stance is *contrary to*. The abstract sense of `anomum` is *expected harm* and that of `ozemum` is *expecting something is wrong*, so these words look ahead, as hope does.

**Meanings considered:**
1. *contrary to my fears*: I worried it would go otherwise, and it did not. For `zazozon vudurul uom thewemum.` I had worried that Azozon would not leave. This is the exact mirror of `uom theguyom`: hope lost, fear not borne out.
2. *despite my worry*: the event worries me, and it goes ahead all the same. `uom` before a noun is *despite* (`uom blerulal` *despite the rain*). For an act of your own this guess is natural: *I speak, in spite of my worry*.

The two guesses disagree about what I was worried about. In the first I worried that it would *not* happen. In the second I worried *about its happening*, which is what plain `thewemum` says.

**Best:** *contrary to my fears*, because every stance taught after `uom` works that way. Example: `zalazun vudurul uom thewemum.` "Alazun leaves, contrary to my fears." There is no one-phrase way today; the parser accepts `uom blewemum`, *despite the worry*, which is the second meaning. That gives a clean split to teach: the noun for *despite*, the stance for *contrary to*.

**Clashes:** Plain `thewemum` is the opposite news (*worryingly*), so a missed `uom` turns relief into worry. Hope has the same weakness. `zazozon vowurol thewemum thul.` (*walks, and not worryingly*) denies the worry now; the new form says there was a worry and it proved wrong.

**Rating:** possible, because the hope pattern leads to it, but *despite my worry* is a close second when the act is your own. If only one of the four is admitted, *apprehension* (`uom thanomum`) is the clearest, since its meaning is already *expected harm*.

## Despite my anger, despite my sadness

**Forms:** `uom thonumum`, `uom thodebem` (entry `reserved.zoneKindAttitude`), and the other plain labels' roots, such as delight and disappointment (`uom thugomam`, `uom thudemum`)

**Today:** The parser rejects them with `zoneKind`. The reason given is that no natural reading has been settled.

**Parts:** `zazozon thonumum vowurol.` is *Azozon is walking, and I'm angry about it*. `thodebem` is the same with sadness. `uom` is *contrary to*, and before a noun *despite*. The feelings pages teach that a feeling has an urge, a pull you may or may not follow.

**Meanings considered:**
1. *despite my anger*: the feeling pulls one way, and the event goes the other. It is clearest for your own acts.
2. *against what my anger wanted*, as with hope: anger names no outcome, so a listener would have to guess what it wanted.
3. *and it doesn't anger me*: it loses, because `uom` does not cancel the stance. `thonumum thul` already says it.

**Best:** *despite my anger*. Examples: `zuwen bawan vebal uom thonumum.` "I listen to you, despite my anger." `zuwen vezuyol uom thodebem.` "I speak, despite my sadness." Today you say `zuwen bawan vebal uom blonumum.`, which leaves open whose anger it is, or `thezem blarl zuwen gonumul`, a second sentence.

This form serves authentic choice. It owns the feeling and says in the same breath that the feeling did not decide the act.

**Clashes:** The rule on the page says the stance after `uom` must have content the event can contradict. Anger has a pull but no content, so the rule would need a second line: *a feeling with no outcome in it is what the act goes against*. With someone else's act the form is dim: `zazozon vowurol uom thonumum.` could be *although it makes me angry*. That is still a case of *despite my anger*, so it misleads little. The right place matters today: in `zuwen vebal bawan uom blonumum.` the anger attaches to the listener.

**Rating:** possible, because English says it every day and the parts allow it, but it stretches the rule for `uom` and is weak for other people's acts.

## Against luck

**Forms:** `uom tholezem` (entry `reserved.zoneKindAttitude`)

**Today:** The parser rejects it with `zoneKind`, and the contrary-to page says outright that *luckily* cannot follow `uom`.

**Parts:** `tholezem` is *luckily*: it went well, and by chance. `uom` is *contrary to*.

**Meanings considered:**
1. *unluckily*: the event went against luck.
2. *against the odds*: chance was against it, and it happened anyway. This is nearly the opposite in tone, since it is good news.
3. *not by luck*: it was skill or work. This would serve gratitude, since it gives credit to the person.

**Best:** *unluckily*. Example: `zalazun vumewel uom tholezem.` "Unluckily, Alazun finds it." Today you say `thudathum` *unfortunately*. For the third meaning the language already has `zalazun vumewel tholezem thul.` *Alazun finds it, and not by luck*, a stance with its own *not*.

**Clashes:** The three guesses pull apart. The first is bad news, the second is good news, and the third is praise. Luck is also a verdict on an event that has already gone well, so there was no earlier view for the event to go against. The reason given for leaving the entry open is right for this word.

**Rating:** weak, because the meaning can be given but a learner has no way to choose among the three.

## A statement or question from B, for B, against B

**Forms:** `zoxarn`, `duxarn`, `duxern`, `doxorn`, `duoxarn`, `duxaorn` and the like + a `bl-` word (entry `reserved.hookedJoin.nEnding`; the entry lists `zoxarl`, and its row covers `-rn` too)

**Today:** No word. The row says a named bounded set has no job yet. It lumps these forms in with sets, but a word in `-rn` is not a set. It is a noun: *a statement*, *a question*.

**Parts:** `dern` is *a question*, `darn` *a statement*, `dorn` *a command*, `durn` *a prohibition*, `daorn` *a confirmation*, and the next sentence gives the content (`zazozon vayebel darn zahelan vehohel.` *Azozon sees the statement that Ahelan sits*). The hook before `x` ties the noun to a landmark: `duxar blalazun` is *something from Alazun*, `zuoxual blonam` *everyone against the policy*.

**Meanings considered:**
1. *a question from B*, *a statement for B*, *a statement against B*: each part does what it does elsewhere.
2. The hook tells about the main event (*I hear, from Alazun, a question*): it loses. The whole point of a hooked join is that the hook belongs to the word it is in and not to the clause.

**Best:** *a question from B* and its family. Examples: `zuwen vebal duxern blalazun zazozon vudurul.` "I hear a question from Alazun: is Azozon leaving?" `zahelan varuyol duoxarn blonam zazozon vowurol.` "Ahelan writes a statement against the policy, that Azozon walks."

The free hook cannot do this job today. `zahelan varuyol darn uol blonam zazozon vowurol.` is not a sentence. You can say `dern gaham blalazun` for *from*, and `darn guoxonam` for *against*, but the second makes a kind of statement, and its landmark cannot take words of its own or be pointed back to.

This form serves honest claims, because it keeps who said a thing next to the thing said. `duxorn` and `duxurn` do the same for a command or a ban.

**Clashes:** `duxern` is one sound from `duxer` (*anything from*) and from `duxerl` in the next section, as `dern` is from `der` and `derl`. After the letter `x` a hook prefix has a root, and `arn` is not a root, so the two shapes stay apart. The content sentence starts right after the `bl-` word. If it opens with a `/ɡ/` word, a listener could take that word as describing the landmark. `darn gaham blalazun` has the same limit today.

**Rating:** strong, because it is two taught pieces put together, no rival fits how a hooked join works, and it fills a real gap.

## That …, from B

**Forms:** `zoxarl`, `duxarl`, `zoxarm` and the like + a `bl-` word (entry `reserved.hookedJoin.nEnding`)

**Today:** No word. The entry gives it no reason of its own.

**Parts:** `darl` is *that …*, a place-holder for the next sentence; `-rm` gives only the gist. The hook before `x` is as in the section above.

**Meanings considered:**
1. *that …, from B* or *that …, for B*: what is said comes from B, or is meant for B.
2. The *for whom* of English *it is hard for me that …*. A learner who meets `gamahum zoxarl bluwen …` may well take it this way. But the hook `ol` means *meant for*, not *in the view of*, so this guess is a false friend.

**Best:** *that …, from B*. Example: `zuwen vebal duxarl blalazun zazozon vudurul.` "I hear from Alazun that Azozon is leaving." Today you say `zuwen vebal ul blalazun darl zazozon vudurul.`, and the two mean the same in practice.

**Clashes:** A place-holder names nothing of its own, so *at*, *on* or *near* before it make no sense (`zexarl blohahal`: *that, at the house, …*). Only *from*, *for*, *against* and *using* work. The two-vowel stand-ins (`daorl`) have no meaning without a hook, so they have none here.

**Rating:** possible, because *from* reads right at once, but most hooks make no sense with it, and *for* invites the wrong guess.

## The wolf of Japan: a kind within bounds

**Forms:** `zaxuan`, `zexuan`, `zuxuan` + a `bl-` word + a kind on `/ɡ/` (entry `reserved.hookedJoin.nEnding`, the shape of `zoxuan`)

**Today:** No word. The hooked-joins page says the join takes every ending *except* `-n`, and gives no reason. The row says it *has no job yet*.

**Parts:** `zuan guwozul` is *the wolf as a kind*, one thing and not each wolf (`zuan guwozul guyazum.` *the wolf is rare*). `zaxual blazabanan guwozul` is *every wolf in Japan*. So `-ual` to `-uan` is the same step inside the hooked join as outside it.

**Meanings considered:**
1. *the wolf of Japan, as a kind*: the hook bounds what the join is about, and here the join is about the kind.
2. A title made of these words: possible for any phrase in `-n`, but with a kind word after it, `zuan` is already taught as the kind itself.

**Best:** *the kind, as found in B*. Example: `zaxuan blazabanan guwozul gedozem.` "The wolf of Japan is extinct." Today the nearest is `zuan guwozul gedozem al blazabanan.` *The wolf is extinct in Japan*, which is about all wolves and one place. The new form is about one population. `zuan guwozul gazabanam gedozem.` does not help: it says *The wolf is Japanese and extinct*.

This form serves bias awareness. *Rare*, *extinct* or *invented* is said of a group in one place without saying it of each member, or of the kind everywhere.

**Clashes:** `zaxual` and `zaxuam` + kind mean each member, with or without exceptions, so the ending keeps the three apart, as it does for `zual`, `zuam` and `zuan`. None found.

**Rating:** strong, because a learner who knows `zuan guwozul` and `zaxual blazabanan` can build it unaided.

## The opposition: a set as one body

**Forms:** `zoxuan`, `zuoxuan`, `zexuan` + a `bl-` word, with no kind after it (entry `reserved.hookedJoin.nEnding`, listed as `zoxuan blohahal vezuvel.`)

**Today:** No word, for the same reason as above.

**Parts:** `zuan` with no kind is *everyone* or *everything* as a fixed phrase, and the parser reads it as a name. `-n` on a grammar word is *one fixed individual, taken as one unit*. `zuoxual blonam` is *everyone against the policy*.

**Meanings considered:**
1. *those against the policy, as one body*, what English calls *the opposition*. In the same way, `zoxuan blonam` is *the supporters* and `zexuan blohahal` is *the household*.
2. A title, *"Everyone Against the Policy"*, as a book or a club may be called. This is how `-n` works on a list (`dogudal dedudal dan` *Coffee-and-Tea*).

The two are close, and often the same thing: a group's name stands for the group. But a book title does not speak or sleep.

**Best:** *the ones in that relation to B, as one body*. Example: `zuoxuan blonam vezuyol.` "The opposition to the policy speaks." Today you say `zuoxual blonam vezuyolx.` *everyone against the policy speaks together*, which claims that all of them take part.

This form serves honest claims. A spokesperson can speak for the opposition without your putting words in the mouth of each opponent.

**Clashes:** `zuoxual` and `zuoxuam` are about each member. `zuvayal` and other group nouns (*family*) remain the usual word where one exists. The entry's own example gives *the ones for the house* (`zoxuan blohahal`), which is hard to picture; *for* and *against* a policy show the form better.

**Rating:** possible, because *one body* and *a title* are both fair guesses, though the sentence usually settles it.

## Other joins in `-n` inside a hooked join

**Forms:** `zexan`, `zexen`, `zexun`, `zexon` and the remaining join vowels + a `bl-` word (entry `reserved.hookedJoin.nEnding`)

**Today:** No word.

**Parts:** After items, `zan` names the bundle: `zobodel zubudal zan` is *bread and butter* as a set phrase. With no items, `zan` is *null*, `zun` is *No* as a fixed phrase, and `zon` is *no favorite*.

**Meanings considered:**
1. With items: *Azozon-and-Alazun, the household*, for `zazozon zalazun zexan blohahal`. The list is complete within the bound (from `zexal`) and is a set phrase (from `-n`).
2. With no items: *null, at the house*, *"No" at the house*. A fixed phrase has no members, so there is nothing for the hook to bound.

**Best:** *a familiar set phrase whose members are all of B*. Example: `zazozon zalazun zexan blohahal vezuyol.` "Azozon-and-Alazun, the whole household, speaks." Today you say `zazozon zalazun zexal blohahal` for the complete list and `zazozon zalazun zan` for the set phrase.

**Clashes:** None found. The neighbours `zexal`, `zexam` and `zexar` keep their meanings.

**Rating:** weak, because a set phrase is known by heart and does not need a bound, and with no items nothing is left to mean.

## `n` on the hook inside the word

**Forms:** `zonxual`, `zenxual` and the like + a `bl-` word (entry `reserved.hookedJoin.nEnding`)

**Today:** No word. The row says a named hook inside a word has no job yet. The hook prefix `guenxavuvul` was left open for the same reason.

**Parts:** On a free hook, `-n` makes a title of the words the hook holds together (`dedudal en dogudal` *Coffee-Instead-of-Tea*; `vozuyel aon bledudal` a titled act). Before `x`, no letter is the exact relation, `m` a looser one, and `r` points back.

**Meanings considered:**
1. *everyone in the thing called "For-the-House"*: the hook and its landmark are the title, and the join counts the members. The parts lead there, but *in* has to be added by the listener.
2. *everyone at the place called House*: this needs `-n` on the landmark, not on the hook, and `zexual blohahan` already says it.
3. *everyone officially at the house*, posted there: `-n` never means *official* on a hook.

**Best:** *everyone in the thing called "For-B"*. Example: `zonxual blohahal vezuvel.` "Everyone in For-the-House sleeps" (a charity, say). Today you give the group a name and use `zaxual` *everyone in* with it.

**Clashes:** It breaks a sound rule. Inside a word, only `m` or `r` may close a syllable before the `x` of a hooked join (D-56 and the table on the phonotactics page). An `n` there would be a third, and it sounds close to the `m` of `zomxual` (*everyone B is used by*).

**Rating:** weak, because the listener has to supply *in*, and the word breaks the rule for easy syllables.

## Named and stand-in forms on `/h/`

**Forms:** `huxan`, `huxuan`, `hexan`, and `huxarl`, `huxarm`, `huxarn` (entry `reserved.hookedJoin.nEnding`, whose row also covers `/h/`)

**Today:** No word.

**Parts:** On `/h/` a hooked join bounds *always*, *never* or *sometimes* by a time: `zawan vebal huxual blozulul.` is *you have always listened since the thunderstorm*. But an `/h/` join in `-n` is a different word: `han` is *with*, `huan` is *without*, and each takes a `bl-` word of its own.

**Meanings considered:**
1. *since B, without …*: this needs two `bl-` words, one for *since* and one for *without*, and there is only one place.
2. *the named time since B* (*the Always-Since-the-Storm*): `-n` on `/h/` joins never names a time.
3. *that …, since B* for `huxarl`: a stand-in fills a person's or thing's place, and `/h/` holds none, so there is no `harl` to build on.

**Best:** no good meaning.

**Clashes:** `huan blozulul` is *without a thunderstorm*, so `huxuan blozulul` would sound like *from … without the thunderstorm*.

**Rating:** none, because the `/h/` words these would be built from are either *with* and *without* or do not exist.

## In X through Y

**Forms:** `al blX oel blY`, such as `al blohahal oel blezahol` (entry 3, *open list, no row*), and the same with `uel`, `ual`, `uol` and `aol`

**Today:** It parses, and means *in the house toward the station*. A hook and its `bl-` word right after a landmark tell more about that landmark. `design-decisions.md` keeps that rule for every hook, so that the learner never has to wait for the vowel to know the reading. The parser once read a range here, and that was given up.

**Parts:** `oel` between two words of one role is *through*: `zazozon oel zahelan` is *everyone from Azozon through Ahelan*. `oel` before a `bl-` word is *toward*: `zazozon vowurol oel blohahal`.

**Meanings considered:**
1. *in everything from X through Y*: the range reading. The two `bl-` words are in one role, so the parts allow it, and the need is real (*it rains in every town from X through Y*).
2. *in X toward Y*: today's reading. It also follows from the parts, and it is the taught one.

**Best:** no good meaning beyond today's. For a stretch you say `verulal ul blohahal oel blezahol.` *It rains from the house to the station.* For numbered things `verulal al blurahal g_3 oel g_5.` is *It rains in rooms 3 through 5.* What is still missing is *in each one along the way* for things with no numbers.

**Clashes:** The new meaning would sit on the same words as the live one, so every such sentence would have two readings. The other hooks clash too: after a landmark, `uel` is *through*, `ual` *out of*, `uol` *against* and `aol` *using*. The spelling `al blohahal oen blezahol` is also taken; the parser reads it as a title.

**Rating:** none, because the spelling already has a meaning, although the entry's reason *no English job asks for more* is not true and should be changed to *the spelling is taken*.

## In X through Y, in braces

**Forms:** `al { blohahal oel blezahol }` (entry 3, which mentions it as a way that cannot help)

**Today:** The parser rejects it. The two `bl-` words are cut off from the hook `al` outside the braces, and a group in braces needs an `/h/` word or a join inside it.

**Parts:** Braces keep a word such as *possibly* or a join to what they hold: `zazozon { hogugem dodozel } vayebel.` is *Azozon sees what is possibly a dog*.

**Meanings considered:**
1. *in everything from X through Y*: the braces make the two landmarks one group, and `oel` joins them inside it.
2. *in X toward Y*, the same as without braces: `oel blY` already belongs to `blX`, so grouping them changes nothing.

**Best:** no good meaning.

**Clashes:** The second guess wins, because braces never change what a word means, only how far it reaches. The first would also break two stated rules: a hook is never the word that braces are for, and a word and its `bl-` word must be on the same side of an edge.

**Rating:** none, because the braces give no sign that `oel` has changed from *toward* to *through*. The entry's reason holds.

## At some place from X through Y

**Forms:** `el blX oer blY`, `al blX oer blY`, `al blX uor blY` (*untaught* for a range; the parser rejects them under the row `hookResumeNoun`, whose listed spellings hold no range between landmarks)

**Today:** Rejected, because a hook in `-r` points back and takes no noun on its right. I include it because it is the nearest free spelling to what entry 3 wanted.

**Parts:** Between two words of one role, `oer` is *one of those from A through B, not saying which*: `zahelan dazozon oer dalazun vayebel.` is *Ahelan sees someone from Azozon through Alazun*. Here the two words are both `bl-`.

**Meanings considered:**
1. *at some place from X through Y*: the range reading, carried over to landmarks. Unlike `oel`, `oer` has no other meaning before a `bl-` word.
2. *in X, toward it, Y*: from the point-back `oer` *toward it*. It gives no sentence, since the `bl-` word is left over.

**Best:** *at some place from X through Y*. Example: `zazozon vehohel el blohahal oer blezahol.` "Azozon is sitting somewhere between the house and the station, or at one of them." There is no short way today. It lets you say honestly that you know the stretch but not the spot.

**Clashes:** It would be the one exception to the stated rule that a hook after a landmark is never a range. A learner who meets *one of the places from X through Y* will then expect `oel` there to be *all the places*, and that is *toward*. Without the second landmark, `zazozon vehohel el blohahal oer.` already means *toward it*, so the listener hears the change only at the last word.

**Rating:** weak, because the parts give it, but it breaks a rule that was made on purpose and leads the learner into the trap in entry 3.
