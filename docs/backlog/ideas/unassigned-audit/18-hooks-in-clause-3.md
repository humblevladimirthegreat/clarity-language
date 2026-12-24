# Unassigned forms: Hooks in the clause, part 3 of 4

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser refuses every form here. Two rules come up again and again:

- **`-r` on a hook.** The page on point-back hooks gives one rule: with a set to pick from, `-r` is one member you don't name. With nothing to pick from, it points back to the place already named (`zalazun vehohel er.` *Alazun sits there*).
- **`uom` before a stance.** The event happens, and it goes against what the stance word says. For a plan, a report or a hope, that is a plan, report or hope for something else (`zazozon vowurol uom thagom.` *Azozon walks, contrary to my plan*). For a ban, it is the ban on this very act (`uom hwuvul` *against the rules*).

"The solver" is the tool that works out what follows from a sentence. "Untaught" marks a form that is close to an entry but not listed in it.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zalazun aer vehohel` | *Alazun sits on it* | strong |
| `zazozon aer gamezem` | *Azozon is small on it* | strong |
| `zazozon er danal vayebel` | *Azozon sees a book there* (untaught) | strong |
| `uom helam` | *unlike before* | strong |
| `uom howam` | *despite trying not to* | strong |
| `uom thobathem` | *against my advice for the sake of health* | strong |
| `uom th_3`, `uom throgel` | *contrary to source 3*, *contrary to what I heard third-hand* | strong |
| `zegewol ar blohahal` | *the key is somewhere in the house* | possible |
| `zodozel aer blohahal zal` | *… and a dog somewhere on the house* | possible |
| `yel zegewol ar blohahal` | *whereabouts in the house is the key?* (untaught) | possible |
| `zazozon gelazem aer gamezem` | *big Azozon is small on it* | possible |
| `uom theyum` | *contrary to what I pictured* | possible |
| `uom hwudem` | *though it was Alazun's call to make* | possible |
| `uom thobatham` | *against what is good for my health* | possible |
| `uom thovam blarl …` | *which works against my aim that …* | possible |
| `uom thebem blerulal` | *though it was only to happen if it rains* | possible |
| `uom hodaxul` | *though it had seemed impossible for them* | possible |
| `uom thrul`, `uom thral` | *against the odds* | possible |
| `uom thelom` | *sooner than expected* (untaught) | possible |
| `ur blohahal zalazun vezuvel` | *from somewhere in the house, …*, at the front | weak |
| `aor blabewol` | *using a pen in some way* (untaught) | weak |
| `uom hwuvem` | *though it was meant to be left up to them* | weak |
| `uom haram` | *but it didn't last* | weak |
| `uom thobathom` | *which defeats the point, my health* | weak |
| `uom thobathum` | *in spite of the harm to my health* | weak |
| `uom thahum blerulal` | *though the rain was a reason not to* | weak |
| `uom thewom blalazun` | *against Alazun's pressure* | weak |
| `uom th+10` | *against odds of 10%* | weak |
| `uom huvum` | *though that had stopped* (untaught) | weak |
| `dogozelx gragel aer grazal` | no good meaning | none |
| `zazozon dodozel zalazun aer vayebel` | no good meaning | none |
| `zuvayal er zazozon` | no good meaning (untaught) | none |
| `uom themem` | no good meaning | none |
| `uom thomam` | no good meaning | none |
| `uom thohem`, `uom thezem`, `uom thenam` | no good meaning | none |
| `uom hodaxam` | no good meaning | none |

## "On it" before the verb

**Forms:** `zazozon aer grazal vayebel.` (entry `stackedPointBackBeforeVerb`). Also refused by the same row: `zazozon aer vayebel.`, `zazozon dogozelx grazal aer vayebel.`

**Today:** Refused. The stated reason is that a point-back hook comes only after the verb. That is out of date. Every other point-back hook is read before the verb: `zazozon er grazal vayebel.` prints *there*, and `aor`, `uer`, `oer`, `uar` and `uor` in the same place print *with it*, *through there*, *toward there*, *out of there* and *against it*. `aer` is the only one of the ten left out.

**Parts:** `ae` is *on* (`zazozon vehohel ael blehohel.` *Azozon sits on a chair*). `-r` with no noun after it points back (`zalazun vehohel aer.` *Alazun sits on it*). A place phrase may stand before the verb (`zazozon al blohahal danal vayebel.`).

**Meanings considered:**

1. *On it*: the same word with the same meaning, moved before the verb as its nine sisters can be.
2. *Somewhere on …*: this needs a place after the hook to be on. `grazal` is a count, not a place, so the guess fails here.
3. *On some five*: this treats `grazal` as the place. A hook's place is always a `bl-` word, so this guess breaks a rule the learner knows.

**Best:** *on it*. Example: `zazozon vehohel ael blehohel. zalazun aer vehohel.` "Azozon sits on a chair. Alazun sits on it too." With a count: `zazozon dogozelx grazal aer vayebel.` "Azozon sees five cats on it." Today you say `zalazun vehohel aer.` and `zazozon dogozelx grazal vayebel aer.`

The listed spelling is a poor example. Its `grazal` *five* has no noun to count, so the reader ties it to Azozon, with `er` in place of `aer` too. The trouble there is `grazal`, not the hook.

**Clashes:** `oer`, `uer`, `uor`, `uar` and `aor` mean *some value between* when words of one role stand on both sides. `ael` has no meaning there, so `aer` has nothing to be confused with. `zazozon er grazal vayebel.` is *there*, one letter away and close in sense. `zazozon ul aer grazal vayebel.` already reads `aer` as *on it* before the verb. None found.

**Rating:** strong, because the rule is already the learner's and `aer` is a lone exception to it. The user's decision that every such hook points back (`point-back-hooks-all.md`) describes `uer` as working before the verb too.

## "On it" in a sentence with no verb

**Forms:** `zazozon aer gamezem.` (entry `stackedPointBackBeforeVerb`)

**Today:** Refused for the same reason. The same sentence is read with the other hooks: `zazozon er gamezem.` *there*, `zazozon oer gamezem.` *toward there*, `zazozon uor gamezem.` *against it*.

**Parts:** `aer` *on it*, as above. With no verb, the adjective makes the claim (`zazozon gamezem aer.` is read today as *Azozon is small on it*).

**Meanings considered:**

1. *Azozon is small on it*: the live sentence with two words swapped.
2. *Azozon is somewhat small*: a loose guess from *some*. Nothing in `ae` *on* supports it.

**Best:** *is small on it*. Example: `zodozel vezuvel ael blebahel. zogozel aer gamezem.` "A dog sleeps on a bed. A cat looks small on it." Today you say `zogozel gamezem aer.`

**Clashes:** `zazozon er gamezem.` and `zazozon ar gamezem.` are *there* and *in there*. None found.

**Rating:** strong, because it is the same missing cell as the form above.

## Point back before an object or a listener

**Forms:** `zazozon er danal vayebel.`, `zazozon aor danal varuyol.`, `zazozon vayebel er danal.`, `zazozon vezuyol er balazun.` (untaught; the parser refuses them by the row `hookResumeNoun`)

**Today:** Refused because a noun follows the hook. The row was written for a hook that takes the noun as its place. Here the noun has its own job (`d` or `b`) and is not the hook's.

**Parts:** `er` is *there*. A `d` word is the object and a plain `b` word is the one told, wherever they stand. A hook's place is always a `bl-` word, so `danal` can't belong to `er`.

**Meanings considered:**

1. *Azozon sees a book there*: each word keeps its job. The full form is live: `zazozon al blohahal danal vayebel.`
2. *Azozon sees some book or other*: this takes `er` as a word on the noun. Nothing else in the language marks a noun that way, and `dar` *something* does that work.

**Best:** *there*, as after the verb. Example: `zazozon vehohel el blohahal. zalazun er danal vayebel.` "Azozon sits at the house. Alazun sees a book there." Today you say `zalazun danal er vayebel.` or `zalazun danal vayebel er.`

**Clashes:** the hook must differ in role from both neighbours. With two words of one role it falls under *Between two phrases of one role* below. At the front of a sentence `er` is *anyway*, which this leaves alone.

**Rating:** strong, because the live sentences differ only in word order and no other reading fits the parts.

## Unlike before (`uom helam`)

**Forms:** `uom helam` (entry `reserved.zoneKind`, named there as FORMER)

**Today:** Refused, on the ground that an event has nothing in it to go against. That looks untrue. `helam` already serves as something to compare with: `zazozon helam zol guzemel.` is *Azozon is sleepier than they used to be*. The entry sends *unlike before* to the habit word `thubom`, but `uom thubom` is *contrary to habit*, and that habit still stands.

**Parts:** `uom` is *contrary to*. `helam` is the way things used to be (`zazozon hual vozuyel helam.` *Azozon always used to sing*).

**Meanings considered:**

1. *Unlike before*: contrary to how it used to be. The entry's own note reaches for this same English.
2. *Still, not just in the past*: contrary to its being over. This needs a second step, and `hawum` *still* is the plain word for it.

**Best:** *unlike before*. Example: `zazozon hual vozuyel uom helam.` "Azozon always sings now, unlike before." Today you say `zazozon vozuyel thezem blarl zazozon vozuyel hal helam.` *Azozon sings, although Azozon never used to*.

**Clashes:** without `uom`, `zazozon vozuyel helam.` is *Azozon used to sing*, nearly the opposite. A listener who misses `uom` gets it wrong, as with `uom thagom` today. `uom thubom` is *contrary to habit*, which stays separate: that habit goes on, this one is past.

**Rating:** strong, because the first guess is the natural one and fills a real gap beside *contrary to habit*. It also lets you credit someone's change instead of holding them to their past.

## Despite trying not to (`uom howam`)

**Forms:** `uom howam`, `uom howal`, `uom howar` (entry `reserved.zoneKind`, named there as ATTEMPT)

**Today:** Refused as having nothing to go against. But an attempt has an aim, and an event can go against it, as with a plan or a decision, which are both allowed.

**Parts:** `uom` is *contrary to*. `howam` is a real try (`zazozon howam varuyol.` *Azozon tries to write*). The ending says how committed the try is: `howal` keeps at it, `howar` is a trial run. After `uom`, a plan or a want is for the event not to happen (`zuwen vagamul uom thalom.` *I cry, against my wishes*), so a try is too.

**Meanings considered:**

1. *Despite trying not to*: the pattern of `uom thagom` and `uom thalom`, with a try in the plan's place.
2. *Without trying*, *effortlessly*: possible in English, but `uom` is *against*, never *without*.

**Best:** *despite trying not to*. Example: `zuwen vagamul uom howam.` "I cry, though I try not to." With the firmer ending: `zuwen valamal uom howal.` "I laugh, however hard I try not to." Today you say `zuwen vagamul thezem blarl zuwen howam vagamul vul.`

**Clashes:** `zuwen vagamul howam.` is *I try to cry*, so a missed `uom` turns the sense around, as with plans. One point to settle: the try is the doer's, while a plan after `uom` is the speaker's. That follows from `howam` itself, which always tells of the doer's try.

**Rating:** strong, because it copies the plan and want pattern exactly. It is also kind: it separates what someone did from what they were trying for.

## Against advice for a sake (`uom thobathem`)

**Forms:** `uom` before a sake word with `the`: `uom thobathem`, `uom thobathel`, `uom thobather`, with any sake root and any `bl-` person (entry `reserved.zoneKind`, named there among *sake words*)

**Today:** Refused with all other sake words. The reason does not fit this one. The decision on `uom` says a norm is something an event can go against, and an *ought* is a norm.

**Parts:** `the` in a sake word is advice, *ought to* (`zazozon vowurol thobathem blwuzor.` *for their health, Azozon ought to walk*). The ending says how welcome the advice is: `-l` invited, `-m` unasked, `-r` a thing to try. `uom` before a requirement is *against what is required* (`uom hwuvom`).

**Meanings considered:**

1. *Against my advice for that sake*: just like a requirement, only softer.
2. *Harms that sake*: close in effect, but that is what `thobathum` says. Going against advice does not claim harm.

**Best:** *against my advice for …*. Example: `zahelan veruvol uom thobathem blwuzor.` "Ahelan is running, though for their health I'd advise against it." Today you say it in two clauses: `zahelan veruvol thezem blarl thobathem blahelan zahelan veruvol vul.`

**Clashes:** `zahelan veruvol thobathem blwuzor.` is *Ahelan ought to run, for their health*, the opposite advice, so `uom` must be heard. `uom hwuvum` is *though I forbid it*, which is much stronger. None that make a sentence readable in two ways.

**Rating:** strong, because it follows the live requirement pattern word for word. It serves honest claims: you can say your advice wasn't followed without saying harm was done.

## Contrary to a numbered source (`uom th_3`)

**Forms:** `uom th_3`, `uom th_`, `uom throgel` (entry `reserved.zoneKind`, named there as *stance numbers*)

**Today:** Refused along with every number on `th`. But two of the three kinds of number there are ways of knowing, and every other way of knowing is allowed after `uom`.

**Parts:** `th_3` is *according to source 3* and `throgel` is *third-hand* (`zazozon vowurol th_3.`, `zazozon vowurol throgel.`). `uom` before a report is *contrary to what I was told* (`uom thebam`), and a named source is allowed (`uom thebam blalazun`).

**Meanings considered:**

1. *Contrary to source 3*, *contrary to what I heard third-hand*: the live pattern, with a number for the source.
2. *Against 3*: a bare number. The `th` letter rules this out, since the word is already *per source 3*.

**Best:** *contrary to source 3*. Example: `zazozon vowurol uom th_3.` "Azozon walks, contrary to source 3." And `zazozon vowurol uom throgel.` "Azozon walks, contrary to what I heard third-hand." Today you say `zazozon vowurol thezem blarl th_3 zazozon vowurol vul.`

**Clashes:** `uom thragel` (a plain 3, not a label) would be *3 percent likely*, one vowel away. It is a separate kind, below. None found otherwise.

**Rating:** strong, because these numbers are ways of knowing and take the meaning every way of knowing has after `uom`. It serves honest claims: you can disagree with a footnote openly.

## Somewhere in the house (`ar blohahal`)

**Forms:** `zazozon vowurol ar blohahal.`, `zazozon ur blazozon vowurol.` (entry `hookResumeNoun`). The same with `er`, `aer`, `oer`, `uer`, `uar`.

**Today:** Refused: a hook with `-r` points back, so a noun after it is said to have no use. But the page's own rule gives `-r` two jobs, and the noun supplies the first: something to pick from.

**Parts:** `a` in a hook is *in*, `ae` *on*, `u` *from*. The `bl-` word is the place. `-r` with something to pick from is one member you don't name: `har` *sometimes*, `zar` *someone*, and closest of all `zragel oer zrazal` *some value from 3 to 5*.

**Meanings considered:**

1. *Somewhere in the house*: one spot inside it, not named. It follows the rule and the range hook.
2. *In that same house*, or *in there, the house*: a learner who has just met `ar` *in there* will think of this. Against it, `blohahal` ends in `-l`, which brings in a new house. *That same house* already has its own form, `al blohahar`.

**Best:** *somewhere in / on / from …*. Examples: `zegewol ar blohahal.` "The key is somewhere in the house." `zegewol aer bledohel.` "The key is somewhere on the table." `zalazun vowurol ur blohahal.` "Alazun walks from somewhere in the house." Today you say `zegewol el blar al blohahal.` *the key is at something in the house*.

**Clashes:** `zegewol al blohahal.` is *in the house* and doesn't say you are unsure of the spot. `em bledohel` is *near a table* and `am blohahal` is *amid the house*; both loosen the place, while this one keeps you inside it. `zalazun guzemel ar.` with no noun stays *in there*. With a person the picture is odd: `ur blazozon` would be *from somewhere around Azozon*, so the listed spelling is a poor example of a good idea.

**Rating:** possible, because *in that same house* is a real rival, though the noun's own ending decides against it. It serves honest claims: you say what you know and mark what you don't.

## Somewhere on a place, said of one noun

**Forms:** `zazozon zodozel aer blohahal zal vowurol.`, `zanal aer bluwen thagom zol garolem.` (entry `hookResumeNoun`)

**Today:** Refused as above. With `-l` both are read, and the place belongs to the noun: `zazozon zodozel ael blohahal zal vowurol.` *Azozon and a dog on a house walk*, and `zanal ael bluwen thagom zol garolem.` *the book on me is heavier than I planned*.

**Parts:** the same as above. In a list, or before a comparison, the hook and its place describe the noun on their left.

**Meanings considered:**

1. *A dog somewhere on the house*, *the book somewhere on me*: the meaning above, tied to one noun.
2. *A dog on it, and the house …*: a point-back followed by a new item. A `bl-` word can't be an item of a `z` list, so this fails.

**Best:** *somewhere on …*, said of that noun. Example: `zanal aer bluwen thagom zol garolem.` "The book I have on me somewhere is heavier than I planned." Today you say `ael` and leave the spot unsaid.

**Clashes:** `ael` in the same places is plain *on*. None found beyond the rival named in the section above.

**Rating:** possible, for the same reason: it stands or falls with `ar blohahal`.

## Whereabouts in the house?

**Forms:** `yel zegewol ar blohahal.`, `yel ar blohahal zazozon vowurol.` (untaught; refused by the row `hookResumeNoun`)

**Today:** Refused as above.

**Parts:** in a question, `-r` that stands for an unnamed member asks which one: `yel zar vezuvel.` *Who sleeps?*, and `yel dogozelx gragel oer grazal zazozon vayebel.` *How many cats, from 3 to 5, does Azozon see?*

**Meanings considered:**

1. *Whereabouts in the house is the key?*: the blank is the spot, just as it is the number with `oer`.
2. *Is the key somewhere in the house?*: a yes/no question. `yel zazozon vowurol ar.` *Is Azozon walking in there?* is yes/no today, which helps this guess.

**Best:** *whereabouts in …?* Example: `yel zegewol ar blohahal.` "Whereabouts in the house is the key?" Today you say `yel zegewol el blar al blohahal.`

**Clashes:** `yel zegewol al blohahal.` *Is the key in the house?* is one letter away, and both make sense in the same moment. The yes/no question can always use `al`.

**Rating:** possible, because it depends on the meaning of `ar blohahal`, and the yes/no guess is fairly close.

## "On it" between two adjectives

**Forms:** `zazozon gelazem aer gamezem.` (entry `stackedPointBackBeforeVerb`)

**Today:** Refused. With `er` it is read: `zazozon gelazem er gamezem.` prints *big Azozon, there, small*. With `oer` or `uer` it is a range: *some value from big to small*.

**Parts:** the first adjective describes Azozon and the second makes the claim. `aer` is *on it*.

**Meanings considered:**

1. *Big Azozon is small on it*: the reading `er` has in the same place.
2. *Somewhere between big and small*: the reading of the range hooks there. `ae` *on* is not a range hook, so the parts don't give it, but five of its sisters do.

**Best:** *is small on it*. Example: `zodozel vezuvel ael blebahel. zogozel gelazem aer gamezem.` "A dog sleeps on a bed. The big cat looks small on it." Today you can say it with `er` *there* in place of `aer`.

**Clashes:** `zazozon gelazem oer gamezem.` is a size from big to small, one letter away.

**Rating:** possible, because the point-back is regular but the range guess is close by in sound and place.

## Contrary to what I pictured (`uom theyum`)

**Forms:** `uom theyum`, `uom theyul`, `uom theyur` (entry `reserved.zoneKind`, named there as NOTIONAL)

**Today:** Refused, with the advice to use the gut word `uom thabem` *against my gut*. The reason is that an imagined scene claims nothing. But the scene still has content, and the language already measures against it: `zazozon theyum zol guzemel.` is *sleepier than imagined*.

**Parts:** `theyum` pictures a scene (`zazozon theyum vowurol.` *imagine Azozon walking*). `theyul` rehearses it to get ready, and `theyur` tries out a *what if*.

**Meanings considered:**

1. *Contrary to what I pictured*: the pattern of every other word after `uom`. With `theyul`, *not the way I rehearsed it*. A gut feeling is a belief, and a picture is not, so this is not the same as `uom thabem`.
2. *For real, not make-believe*: contrary to *as if*. After a made-up scene, this guess and the first one meet.

**Best:** *contrary to what I pictured*. Example: `zalazun valamal uom theyum.` "Alazun laughs, which is not how I pictured it." With the rehearsing ending: `zalazun valamal uom theyul.` "Alazun laughs, unlike in the scene I rehearsed." Today you say `zazozon vowurol thezem blarl zazozon theyum vezuvel.` *Azozon walks, although I imagine Azozon asleep*.

**Clashes:** a sentence with `theyum` opens a scene that later sentences stay inside. After one, `zalazun valamal uom theyum.` could be a turn in the story or the way out of it. A rule would have to say that it steps out. No clash when no scene is open.

**Rating:** possible, because the guess is easy, but a running scene leaves it open. It serves bias awareness: it puts what you feared or rehearsed beside what happened.

## Over someone's own call (`uom hwudem`)

**Forms:** `uom hwudem`, `uom hwubem`, with their `-l` and `-r` endings (entry `reserved.zoneKind`, named there as *their call*)

**Today:** Refused: *their call* is said to set nothing. That holds when the one who decides is the one who acts. It fails here. If it was Alazun's call and Azozon simply went ahead, the act did go against that.

**Parts:** `hwudem` says it is up to the one the act is done to (`zazozon dalazun vayebel hwudem.` *whether Azozon looks at Alazun is Alazun's call*). `uom hwudum` is *against Alazun's will*, after a no.

**Meanings considered:**

1. *Though it was Alazun's call to make*: nobody said no, but nobody asked.
2. *It was not up to Alazun*: a denial that they had a say. `uom` leaves the say standing for bans and refusals, so this is the weaker guess.

**Best:** *though it was Alazun's call*. Example: `zazozon dalazun vayebel uom hwudem.` "Azozon looks at Alazun, though that was Alazun's call to make." Today you say `zazozon dalazun vayebel thezem blarl zazozon dalazun vayebel hwudem.`

**Clashes:** decision D-49 keeps a yes from following `uom`, because a listener who misses `uom` would hear consent. Here a missed `uom` leaves *it is Alazun's call*. That isn't a yes, but it hides that Alazun wasn't asked. The decision doesn't name this answer, but its worry applies in part.

**Rating:** possible, because the guess is fair and names something real (acting without asking), but D-49's worry has to be weighed first. It serves authentic choice.

## Against what serves a sake (`uom thobatham`)

**Forms:** `uom` before a sake word with `tha`: `uom thobatham`, `uom thudatham blalazun` (entry `reserved.zoneKind`, named there among *sake words*)

**Today:** Refused. The entry sends *against Alazun's interest* to `thudathum blalazun`, and the page repeats it. The language already uses this word as a level to measure against: *what the sake needs*.

**Parts:** `thobatham` is *it serves my health* (`zuwen vowurol thobatham.`). `uom` is *contrary to*.

**Meanings considered:**

1. *Against what is good for my health*: the straight sum of the parts.
2. *Although it is good for my health*: this keeps the good and sets the act against it. It hardly makes sense as a thing to say.

**Best:** *against what is good for …*. Example: `zazozon vowurol uom thudatham blalazun.` "Azozon walks, against Alazun's interest." Today you say `zazozon vowurol thudathum blalazun.` *which does Alazun harm*. The new one is a little milder: it goes against the good without claiming damage.

**Clashes:** if `uom` is missed, *it goes against my health* turns into *it's good for my health*. The live `thudathum` can't flip like that. The page states *not a sake word* after `uom`, so that line would have to change.

**Rating:** possible, because the guess is easy but a safer word says nearly the same.

## Against an aim (`uom thovam blarl`)

**Forms:** `uom thovam blarl …` and `uom thoval blarl …` (entry `reserved.zoneKind`, named there among *clause hinges*)

**Today:** Refused with all the joining words such as *if* and *because*. The reason doesn't fit this one. *So that* holds an aim in someone's mind, and an aim is an intention, which the decision on `uom` lists as something an event can go against.

**Parts:** `thovam blarl` is *so that …*, the speaker's aim (`zazozon vozuyel thovam blarl zalazun vezuvel.` *Azozon sings so that Alazun sleeps*). `uom thagom` is *contrary to my plan*.

**Meanings considered:**

1. *Which works against my aim that …*: an aim in the plan's place.
2. *Not in order that …*: a denial of the aim. English *not so that* helps this guess, but `uom` is not a *not*.
3. *So that … doesn't*: an aim that it fail. This needs `vul` in the second clause.

**Best:** *which works against my aim that …*. Example: `zazozon vozuyel uom thovam blarl zalazun vezuvel.` "Azozon is singing, which works against my aim that Alazun sleep." Today you can say `zazozon vozuyel thezem blarl zalazun thalom vezuvel.` *Azozon sings, although I want Alazun to sleep*.

**Clashes:** without `uom` the singing is there to bring the sleep, the opposite. The page says only the three grounds words may take `blarl` after `uom`, so that line would have to change.

**Rating:** possible, because the first guess is natural but *not in order that* is a fair second one.

## Against an only-if (`uom thebem`)

**Forms:** `uom thebem blerulal`, `uom thewum blerulal` (entry `reserved.zoneKind`, named there among *clause hinges*)

**Today:** Refused with the other joining words. *Only if* does set a limit, and an event can break it.

**Parts:** `thebem` is *only if* (`zazozon vowurol thebem blerulal.` *Azozon walks only if it rains*). `thewum` is *if and only if*. `uom` is *contrary to*.

**Meanings considered:**

1. *Though it was only to happen if it rains*: the walk breaks the condition. So it isn't raining.
2. *Not only if it rains*: the condition itself was wrong. This is a claim about the rule and not about this walk.

**Best:** *though it was only to happen if …*. Example: `zazozon vowurol uom thebem blerulal.` "Azozon is walking, though that was only to happen if it rained." Today you say `zazozon vowurol thezem blarl zazozon vowurol thebem blerulal.`

**Clashes:** `zazozon vowurol uom blerulal.` is *despite the rain*, so one extra word turns a rainy walk into a dry one. That is a hard pair for the ear.

**Rating:** possible, because the parts give it, but the second guess is close and *despite the rain* stands right beside it.

## Against what seemed impossible (`uom hodaxul`)

**Forms:** `uom hodaxul`, `uom hodaxem`, `uom hodaxol` (entry `reserved.zoneKind`, named there as *ability*)

**Today:** Refused as having nothing to go against. The solver disagrees for `xu`: it reports a clash between *can never walk* and *walks*. The word also serves as a limit to measure against (`zubobal hodaxul zol gral.` *the job is more than could ever be done*).

**Parts:** `hodaxul` is *can never*, `hodaxem` *can't yet*, `hodaxol` *can't just now*. `uom hwuvul` *against the rules* shows a *no* after `uom`.

**Meanings considered:**

1. *Though it had seemed impossible for them*: they did what they weren't thought able to do.
2. *Beyond what they can manage*, overdoing it: likely with `hodaxol`. *Azozon is running, though they aren't up to it right now.*

**Best:** *though it had seemed impossible* for `hodaxul`, and *though they aren't up to it yet / just now* for the other two. Example: `zazozon veruvol uom hodaxul.` "Azozon is running, though it had seemed they never could." Today you say `zazozon veruvol thezem blarl zazozon hodaxol.` *although Azozon can't just now*.

**Clashes:** a ban still stands after it is broken, but *can never* turns out false once the thing is done. So the word would have to mean what people thought, not what was so. No other word turns that way after `uom`.

**Rating:** possible, because the praise (*against all expectation of what you could do*) is easy to guess, but the endings pull toward two different feelings.

## Against the odds (`uom thrul`, `uom thral`)

**Forms:** `uom thrul`, `uom thral` (entry `reserved.zoneKind`, named there as *stance numbers*)

**Today:** Refused with every number on `th`.

**Parts:** `thrul` is *unlikely* and `thral` is *likely* (`zazozon vowurol thrul.` *it's unlikely that Azozon walks*). After `uom`, a ban is on this act, and a plan is for something else.

**Meanings considered:**

1. *Against the odds*: with `thrul`, though this was unlikely. With `thral`, though something else was likely. Both roads end in the same place.
2. *Contrary to its being unlikely, so it is likely*: ruled out, since the event after `uom` is claimed to happen.

**Best:** *against the odds*. Example: `zazozon vowurol uom thrul.` "Azozon is walking, against the odds." Today you say `zuwen vowurol thezem blarl zuwen vowurol thrul.` *I walk, although it was unlikely*.

**Clashes:** two opposite words would mean the same after `uom`. It would be cleaner to give the meaning to `thrul` only. `themem` *it turns out* is close, but tells of your surprise and not of the odds.

**Rating:** possible, because `thrul` alone is easy to guess, but having `thral` beside it makes a learner stop and wonder.

## Sooner than expected (`uom thelom`)

**Forms:** `uom thelom`, `uom thelol`, `uom thelor` (untaught; refused by the row `reserved.zoneKind`, which doesn't name them)

**Today:** Refused. No page gives a reason for this word.

**Parts:** `thelom` is *not yet*: the change is expected and hasn't come (`zalazun vudurul thelom.` *Alazun hasn't left yet*). `uom` is *contrary to*.

**Meanings considered:**

1. *Sooner than expected*: contrary to *not yet*, it has already come.
2. *After all*, when you had given up on it: likely with `thelor` *may never come*.

**Best:** *sooner than expected*. Example: `zahelan vudurul uom thelom.` "Ahelan is leaving already, though I thought: not yet." Today you say `zahelan vudurul thezem blarl zahelan thelom vudurul.`, which sounds like a contradiction.

**Clashes:** `zahelan vudurul havem.` is *Ahelan has already left*, with no word on what you expected. `uom thagom` *contrary to my plan* can cover *off schedule*.

**Rating:** possible, because *not yet* tells how things stand and not what you thought, so the learner has to supply the *I thought*.

## Somewhere in a place, at the front

**Forms:** `ur blazozon zalazun vezuvel.`, `xahom ur blazozon zalazun vezuvel.`, `zazozon vowurol xam ur blazozon zalazun vezuvel.` (entry `hookResumeNoun`)

**Today:** Refused. With `ul` all three are read as *from …*, before the clause.

**Parts:** the same as `ar blohahal` above. But at the front of a sentence, and right after a joining word, these four hooks with `-r` are taught as ties to earlier talk: `er` *anyway*, `or` *as I said*, `ar` *going back to that*, `ur` *never mind that*.

**Meanings considered:**

1. *From somewhere around Azozon, …*: the meaning above, moved to the front.
2. *Never mind Azozon: Alazun is asleep*: the front meaning of `ur`, with Azozon as what to drop. In the same way, `ar blohahal` would be *going back to the house*.

**Best:** *from somewhere in …*, as after the verb. Example: `ur blohahal zalazun vowurol.` "From somewhere in the house, Alazun walks." Today you say `ul blohahal zalazun vowurol.` and leave the spot unsaid.

**Clashes:** `zazozon vowurol. ur zalazun vezuvel.` is *Never mind that: Alazun is asleep*. Only the `bl-` that follows tells the two apart. The page's rule does settle it (a `bl-` word makes the hook a place word), but a listener hears *never mind* first.

**Rating:** weak, because the taught front meaning of `ur`, `ar`, `er` and `or` is a stronger guess than the place meaning.

## Hooks that don't name a place

**Forms:** `or blalazun`, `aor blabewol`, `uor blagayul` (untaught; refused by the row `hookResumeNoun`)

**Today:** Refused as above. No listed spelling uses these three, but the row covers them.

**Parts:** `o` is *for*, `ao` *using*, `uo` *against* (`zazozon danal aol blabewol varuyol.` *Azozon writes a book with a pen*). `-r` is one member not named.

**Meanings considered:**

1. *Using a pen in some way*: the way is left unsaid. This stretches *one spot in it* to *one way of it*.
2. *With some part of the pen*: closer to the place meaning, but rarely worth saying.
3. *With that same pen*: the point-back rival.

**Best:** *using … in some way*, if anything. Example: `zazozon danal aor blabewol varuyol.` "Azozon writes a book, somehow using a pen." Today there is no short way.

**Clashes:** `aor` between two words of one role is *some time in taking turns*, and without a noun it is *with it*.

**Rating:** weak, because a pen, a person and an opponent have no spots to choose from, so the learner has three guesses and no winner.

## Though it was left up to them (`uom hwuvem`)

**Forms:** `zazozon vowurol uom hwuvem.` (entry `reserved.zoneKind`). The same with `hwuvel`, `hwuver` and `hwuzem`.

**Today:** Refused: *their call* sets nothing to go against.

**Parts:** `hwuvem` is *it's up to you* (`zazozon vowurol hwuvem.`), and `hwuzem` is one's own free choice. `uom` is *contrary to*.

**Meanings considered:**

1. *Though it was meant to be left up to them*: so somebody pushed.
2. *They had no choice*: a denial that it was open. `uom hwuzem` *against their own free choice* tempts the learner this way.

**Best:** *though it was meant to be left up to them*. Example: `zazozon vowurol uom hwuvem.` "Azozon is walking, though that was meant to be up to them." Today you say it with `thezem blarl`.

**Clashes:** `uom hwuzum` *against their own no* is one vowel away from `uom hwuzem`. If `uom` is missed, `hwuzem` says *of their own free choice*, so pressure would be heard as freedom. That is the very flip D-49 guards against.

**Rating:** weak, because the reason given is mostly true here: walking is one of the things that were open to them, so the walk alone goes against nothing.

## But it didn't last (`uom haram`)

**Forms:** `uom haram` (entry `reserved.zoneKind`, named there as RESIDUE)

**Today:** Refused, and the page on `haram` says it doesn't follow `uom`.

**Parts:** `haram` says the outcome still holds (`zalazun haram vudurul.` *Alazun has left and is still gone*). `uom` is *contrary to*.

**Meanings considered:**

1. *But it didn't last*: it happened, and contrary to *still in effect*, the outcome is gone.
2. *Against what still stands*: an earlier outcome, such as a debt or an agreement. But the sentence doesn't say which.

**Best:** *but it didn't last*. Example: `zalazun vudurul uom haram.` "Alazun left, but is not still gone." Today you can say `zalazun huvum haram vudurul.`, with *no longer* before *still in effect*.

**Clashes:** everywhere else, what follows `uom` is something the event itself goes against. A leaving doesn't go against its own outcome. So this would be `uom` in a new sense, close to a plain *not*.

**Rating:** weak, because the first guess bends what `uom` means and the second is missing a piece.

## Defeating the point (`uom thobathom`)

**Forms:** `uom` before a sake word with `tho`: `uom thobathom`, `uom thudathom blalazun` (entry `reserved.zoneKind`, named there among *sake words*)

**Today:** Refused with the other sake words.

**Parts:** `tho` in a sake word is why the act is happening (`zuwen vowurol thobathom.` *I walk for my health*). `uom` is *contrary to*.

**Meanings considered:**

1. *Which defeats the point, my health*: the act runs against its own motive.
2. *Not for my health*: some other reason is behind it. This is just as close.

**Best:** *which defeats the point*. Example: `zuwen vowurol uom thobathom.` "I'm walking for my health, and it works against that." Today you say the harm outright: `zuwen vowurol thobathum.`

**Clashes:** the two guesses differ on whether health was the reason at all. Nothing in the sentence picks one.

**Rating:** weak, because the two guesses are equally close.

## In spite of the harm (`uom thobathum`)

**Forms:** `uom` before a sake word with `thu`: `uom thobathum`, `uom thudathum blalazun` (entry `reserved.zoneKind`, named there among *sake words*)

**Today:** Refused. The plain word already says the act goes against the sake.

**Parts:** `thu` in a sake word is harm to that sake (`zuwen vezuvel thobathum.` *I sleep, and it's bad for my health*). `uom` is *contrary to*.

**Meanings considered:**

1. *In spite of the harm to my health*: like `uom hwuvul`, where the *no* is about this very act.
2. *Against what harms my health*: so it protects me. Two negatives make a good.

**Best:** *in spite of the harm*. Example: `zuwen vowurol uom thobathum.` "I walk, in spite of what it does to my health." Today you say `zuwen vowurol thobathum.`

**Clashes:** the second guess is the exact opposite of the first, and both are natural.

**Rating:** weak, because one listener would hear harm and another protection.

## Against a reason (`uom thahum`)

**Forms:** `uom thahum blerulal`, also with `thahul` and `thahur` (entry `reserved.zoneKind`, named there among *clause hinges*)

**Today:** Refused with the other joining words.

**Parts:** `thahum` is *because of* (`zazozon vowurol thahum blerulal.` *Azozon walks because of the rain*). `uom` is *contrary to*.

**Meanings considered:**

1. *Though the rain was a reason not to*: the plan pattern, a reason for something else.
2. *Not because of the rain*: a denial of the reason. It is at least as natural, and useful too.

**Best:** *though the rain was a reason not to*. Example: `zazozon vowurol uom thahum blerulal.` "Azozon walks, though the rain spoke against it." Today you say `zazozon vowurol uom blerulal.` or `zazozon vowurol thezem blerulal.` *despite the rain*.

**Clashes:** the first guess says what `uom blerulal` says with a word less. A learner would then expect the longer form to mean something else, which favours the second guess.

**Rating:** weak, because the two guesses are far apart and the better-formed one loses.

## Against someone's pressure (`uom thewom`)

**Forms:** `uom thewom blalazun` (entry `reserved.zoneKind`, named there as CAUSE)

**Today:** Refused as having nothing to go against.

**Parts:** `thewom` with a `bl-` person is *makes them do it* (`zazozon vowurol thewom blalazun.` *Alazun makes Azozon walk*). `uom` is *contrary to*.

**Meanings considered:**

1. *Against Alazun's pressure*: Alazun was driving them to something else, and they walked.
2. *Without being made to by Alazun*: of their own accord.

**Best:** *against Alazun's pressure*. Example: `zazozon vowurol uom thewom blalazun.` "Azozon walks, against Alazun's pressure." Today you can say `zazozon vowurol uom hwuvum blalazun.` *though Alazun forbade it*.

**Clashes:** `thewom` says the making works, not that someone pushed. If Alazun had made Azozon do otherwise, Azozon would not be walking. With no `bl-` word, `uom thewom` has nothing in it at all.

**Rating:** weak, because *makes* has to be softened to *presses*, and the second guess is as good.

## Against a figure (`uom th+10`)

**Forms:** `uom th+10`, `uom th+90`, `uom thragel` (entry `reserved.zoneKind`, named there as *stance numbers*)

**Today:** Refused with every number on `th`.

**Parts:** `th+10` is *10% likely* (`zazozon vowurol th+10.`). `uom` is *contrary to*.

**Meanings considered:**

1. *Though it was only 10% likely*: the figure is for this event.
2. *Though the other outcome was 10% likely*: the figure is for the opposite, as with a plan or a report after `uom`.

**Best:** *though it was only 10% likely*. Example: `zazozon vowurol uom th+10.` "Azozon is walking, though that was only 10% likely." Today you say `zazozon vowurol thezem blarl zazozon vowurol th+10.`

**Clashes:** with `th+90` a listener must choose. Either the walk was 90% likely, and then nothing is against anything, or the other outcome was. The words don't say.

**Rating:** weak, because a figure has to be a figure for one thing, and the form doesn't show which. `uom thrul` above says the useful part without a number.

## Though it had stopped (`uom huvum`)

**Forms:** `uom huvum`, `uom hawum`, `uom havem` (untaught; refused by the row `hookSameRole`, since these are not stance words)

**Today:** Refused as a hook with nothing on its left to pair with.

**Parts:** `huvum` is *no longer*, `hawum` *still*, `havem` *already*. `uom` is *contrary to*.

**Meanings considered:**

1. For `huvum`, *though that had stopped*, *again after all*: contrary to *no longer*.
2. For `huvum`, *still*: the bare opposite, which `hawum` already is.
3. For `hawum` and `havem`, nothing clear. *Contrary to still* could be *no longer* or *for a change*.

**Best:** *though that had stopped*, for `huvum` only. Example: `zazozon vozuyel uom huvum.` "Azozon is singing, though that had stopped." Today you say `zazozon vozuyel thezem blarl zazozon huvum vozuyel.`, which sounds like a contradiction.

**Clashes:** `huvum` is one letter from the ban `hwuvum`, and `uom hwuvum` is live: *though I forbid it*. That is a bad pair to mix up.

**Rating:** weak, because only one of the three gives a meaning, and it sits next to a live ban.

## "On it" between two counts

**Forms:** `zazozon dogozelx gragel aer grazal vayebel.` (entry `stackedPointBackBeforeVerb`)

**Today:** Refused. With `oer` the sentence is *Azozon sees some number of cats from 3 to 5*.

**Parts:** `gragel` and `grazal` are two counts, 3 and 5. `aer` is *on it*.

**Meanings considered:**

1. *Some number on the way from 3 to 5*: that is `oer`, and `ae` *on* adds nothing to it.
2. *Three cats on it, five …*: the point-back. The second count then has nothing to count.

**Best:** no good meaning. Today you say `zazozon dogozelx gragel oer grazal vayebel.` for the range, and `zazozon dogozelx gragel vayebel aer.` for *three cats on it*.

**Clashes:** `oer` in the same place is live and one letter away, so any meaning for `aer` would be misheard as the range.

**Rating:** none, because one count too many spoils the point-back, and *on* is no kind of range.

## "On it" after two bare nouns

**Forms:** `zazozon dodozel zalazun aer vayebel.` (entry `stackedPointBackBeforeVerb`)

**Today:** Refused. It would still be refused with the hook taken out or changed: `zazozon dodozel zalazun vayebel.` has two subjects and no word that joins them.

**Parts:** `zazozon` and `zalazun` are both doers. `aer` is *on it*.

**Meanings considered:**

1. *Azozon and Alazun see a dog on it*: this needs a join word (`zazozon zalazun zal dodozel vayebel.`).
2. `aer` as a kind of join between them: a hook joins the words on its two sides, and here both nouns stand on its left.

**Best:** no good meaning. With one subject it is the first form in this file: `zazozon dodozel aer vayebel.` *Azozon sees a dog on it*.

**Clashes:** not checked further, since the rest of the sentence is not right Ageben.

**Rating:** none, because the fault lies in the two bare subjects and not in `aer`.

## Between two phrases of one role

**Forms:** `zuvayal er zazozon vowurol.`, `zuvayal ar zazozon`, `dedudal er dogudal` (untaught; refused by the row `hookResumeNoun`)

**Today:** Refused. With `-l` these are *including*, *instead of*, *except* and *or rather*.

**Parts:** `zuvayal al zazozon` is *the family, including Azozon*. `-r` is a member not named.

**Meanings considered:**

1. *The family, including someone*: the unnamed member. But the noun right after the hook names them.
2. *The family there, and Azozon*: a point-back. The two nouns are then not joined.

**Best:** no good meaning. For *including Azozon and maybe others* you say `zuvayal am zazozon`.

**Clashes:** `zuvayal oer zazozon` is live as *some member from … through …*, so a learner may take any `-r` there as a range.

**Rating:** none, because `-r` says *not named* and the next word names it.

## Contrary to a surprise (`uom themem`)

**Forms:** `uom themem`, `uom themel`, `uom themer` (entry `reserved.zoneKind`, named there as MIRATIVE)

**Today:** Refused: `themem` already says *against what I expected*.

**Parts:** `themem` is *it turns out*, *to my surprise* (`zazozon themem vowurol.`). `uom` is *contrary to*.

**Meanings considered:**

1. *Surprisingly*: the two words agree and just add weight. Then it is `themem`.
2. *Unsurprisingly*: contrary to a surprise, so no surprise at all.

**Best:** no good meaning.

**Clashes:** the two guesses are opposites, and each is natural. `uom thabem` *against my gut* already covers the first.

**Rating:** none, because half the listeners would hear *surprisingly* and half *unsurprisingly*. The stated reason holds.

## Contrary to a maybe (`uom thomam`)

**Forms:** `uom thomam`, `uom thomal`, `uom thomar` (entry `reserved.zoneKind`, named there as MAY)

**Today:** Refused. The page says MAY is not something an event could go against.

**Parts:** `thomam` is *could be so* (`zalazun thomam dahelan vudurul.`). `uom` is *contrary to*.

**Meanings considered:**

1. *Contrary to my guess*: English makes this easy. But the guess would be *maybe not*, and a walk doesn't go against *maybe not*.
2. *Though it hardly seemed possible*: contrary to *could be*. This is the opposite of the first in strength.

**Best:** no good meaning. For *contrary to my guess* you say `uom thabem` *against my gut* or `uom theyom` *contrary to my calculations*.

**Clashes:** the page on MAY says a later plain sentence settles a guess and never contradicts it. The first meaning breaks that rule.

**Rating:** none, because it would teach that a *maybe* can be wrong, and the language is careful to say it can't.

## Contrary to an if, an although or a date

**Forms:** `uom thohem blerulal`, `uom thohel blerulal`, `uom thezem blerulal`, `uom thenam blawan`, `uom thunom` (entry `reserved.zoneKind`, named there among *clause hinges*)

**Today:** Refused with the other joining words.

**Parts:** `thohem` is *if*, `thezem` *despite*, and `thenam` and `thunom` say as of when a thing is so. `uom` is *contrary to*.

**Meanings considered:**

1. `uom thohem blerulal`, *though it isn't raining*: but *walks if it rains* leaves a dry walk open, so nothing is broken. *Unless it rains* is an equal guess.
2. `uom thezem blerulal`, *despite* said twice, or the two cancelling out.
3. `uom thenam blawan`, *not as of then*: a date is not a thing to go against.

**Best:** no good meaning. For a broken condition, `uom thebem` *only if* above is the one that works. `thohel` *if and only if* could follow it, if that one is taken up.

**Clashes:** `uom blerulal` and `thezem blerulal` are both *despite the rain*, so `uom thezem blerulal` puts two words for *despite* side by side.

**Rating:** none, because an *if* is not broken by the thing happening anyway, and the other two give a double word or nothing.

## Contrary to being able (`uom hodaxam`)

**Forms:** `uom hodaxam`, `uom hodaxal` (entry `reserved.zoneKind`, named there as *ability*)

**Today:** Refused as having nothing to go against.

**Parts:** `hodaxam` is *can*. `uom` is *contrary to*.

**Meanings considered:**

1. *Though they could have done otherwise*: this needs an *otherwise* that no part gives.
2. *Though they can't*: the bare opposite, which is the word `hodaxol`.

**Best:** no good meaning.

**Clashes:** `uom hodaxul` above is one vowel away and would mean nearly the reverse.

**Rating:** none, because doing a thing never goes against being able to do it. Here the stated reason is right.
