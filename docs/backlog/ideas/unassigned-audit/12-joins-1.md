# Unassigned forms: Joins, part 1 of 2

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `A xer B` | *A or B, either one is fine* | strong |
| `A xoen B` | *A, and at the same time B* | strong |
| `zalazun zahelan zanx` | *the Alazun-and-Ahelan pair and the people around them* | strong |
| `galx` after adjectives | *with these qualities as one group* (the pile, not each box) | strong |
| `xarx.` | *some things happened* | strong |
| `A xar B` | *one of the two happened, and I'm not saying which* | possible |
| `A xor B` | *A or B, whichever matters more* | possible |
| `A xur B` | *neither of these: something else happened* | possible |
| `A xual B`, `A xuam B` | *everything happened but A and B* | possible |
| `A xuel B`, `A xuem B` | *anything but A or B* | possible |
| `A xuan B` | *A, without B* | possible |
| `A xuen B` | *A, and then anything but B* | possible |
| `A xon B` | *first A, then B* | possible |
| `A xaon B` | *starting with A, then B* | possible |
| `zualx` | *all of them* | possible |
| `zalx`, `zamx` alone | *none of them* | possible |
| `zamx`, `zalx` after a list | *A, B and others with them* | weak |
| `A xual xar` | *everything happened but A and one other thing* | weak |
| `darlx` | *that …*, with several sentences to follow | weak |
| `zanx` alone | no good meaning | none |
| `A. xual B.`, `A. xar B.`, `xar B.` | no good meaning | none |

**What the group shows.** I tested the reasons these forms were left open. Most don't hold.

- *"One clause names no kind the other could be left out of"* (entry 2). The kind is already there: `xual` is *everything that happened*, and `xual ul zazozon vowurol.` is taught as "Everything happened except that Azozon walked" (`hooks.md`). The guess also treats B as left out of A. In every other list, both items are left out.
- *"Between clauses, `-r` is already the clause of its own"* (entry 2). That is true with no clause after it. With items on both sides, `-r` has a taught reading: `zedudal zogudal zar` is "one of tea and coffee".
- *"`xon` and `xaon` put order into a sequence that is already ordered"* (entry 3). That makes them a second way to say something, which is no objection. `xuon` *and before that* is already a rank vowel in a sequence.
- *"`xon` is also a departure mark after a name"* (entry 3). The mark is part of the name (`alazuxon`), not a word. The same marks exist for `a`, `e` and `u`, and `xan`, `xen` and `xun` are live all the same.
- *"`-x` contradicts the `-l`"* (entry 1) is half true. `zar` and `zarx` differ only by *someone* and *some of them*, and `valx` is live as *do nothing together*.

**A page and the parser disagree today.** `sentence-linkers.md` says `xer` can't start a sentence, and tells you to join the clauses in one sentence instead. The parser rejects `xer` there too. Giving `A xer B` a meaning would make the page true.

**One cost the clause joins share.** `xar.`, `xer.`, `xual.` and their like are whole sentences too. Said aloud, `A. xar. B.` and `A xar B` differ only by the pauses. In the first, A and B are both claimed; in the second, neither is claimed on its own. Decision D-39 closed `A xul.` for this reason. The live `xal` and `xul` already carry the risk, so I name it where it bites and don't rule a form out for it.

In the examples a proposed form is rejected by the parser today. I checked the rest of each sentence with a live join in its place.

## Either one is fine

**Forms:** `zazozon vowurol xer zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected. The advice is to use `xel` for a choice.

**Parts:** `x` joins clauses. `e` is a menu. `-r` is a member you don't name. Together, with nouns, they are taught: `zedudal zogudal zowulal zer` is "any of tea, coffee, or water" (any one is fine). `her` after listed times is *anytime among these*.

**Meanings considered:**
1. *A or B, either one is fine*: the taught noun reading, moved to clauses. The joins page says the vowels and endings work the same under `x`.
2. *exactly one of them*: this is `xel`, and `-l` and `-r` are taught as different.

**Best:** *A or B, either one is fine*. Example: `yol debodal vozebul xer dohel vubowul.` "Wash the plates or sweep the doorway, whichever you like." A second: `yol vozuyel xer vudurol.` "Sing or dance, either is fine."

Today `yol vozuyel vudurol ver.` parses with two bare verbs. With whole clauses there is only `xel`, and in a command `xel` is not neutral: the listener does the first step that can be done, so the order shows what you want most. `xer` would be the one free choice between clauses. That serves authentic choice.

**Clashes:** `xel` ranks the options in a command, and `xem` lets the listener pick none. `xer.` alone is *anything*. `xen` is *failing that*. All stay different. D-90 already keeps `xer` from opening a sentence, which fits this reading. In a question it would ask whether any of them happened, as `ver` does.

**Rating:** strong, because the noun form is taught with this meaning and it fills a real gap in commands.

## At the same time

**Forms:** `zazozon vehohel xoen zazozor vowurol.` (entry `sequenceSeries`)

**Today:** rejected. It was left open because it could be *at the same time* or *in either order*.

**Parts:** `oe` is a tie: `zoel` puts two items on the same rank. `-n` on `x` places clauses in time. `xuon` shows what rank means there: `uo` turns the order around, and `xuon` is *and before that*. So on `x…n`, rank is place in time.

**Meanings considered:**
1. *A, and at the same time B*: a tie in time is the same place in time.
2. *A and B, in either order*: this says the order is unknown or doesn't matter. A tie doesn't say that. `zazozon zalazun zoel gamahum.` claims the two are equal, not that nobody knows. *Any order* is already `xaol.` alone, and `xam` leaves the order open.

**Best:** *A, and at the same time B*. Example: `zazozon vozuyel xoen zalazun vudurol.` "Azozon sings while Alazun dances." In a command: `yol vozuyel xoen vudurol.` "Sing and dance at the same time."

Today you say `zazozon vozuyel herom blarl zalazun vudurol.`, which makes one event the background of the other. `xoen` would treat them as equals, and it could be repeated for three or more events.

**Clashes:** `xoel` is a tie with no time, used for *the more …, the more …*. `xaen` (*and/or maybe*) is one vowel away, and so is `xuen` if it gets a meaning. The linker `xugorom` *meanwhile* starts a new sentence and stays as it is.

**Rating:** strong, because `xuon` settles which of the two guesses is right.

## A named pair and the people around them

**Forms:** `zalazun zahelan zanx` (entry `joinPlural`; its listed spelling is `zanx vowurol.`, which has a section of its own below)

**Today:** rejected. The note says a named package with associates "has no job yet".

**Parts:** `zalazun zahelan zan` is taught as the familiar pair *Alazun and Ahelan*, one name. `-nx` on a name is that one and associates (`zazozonx`). The plurality page already covers a group with a name: "With `-nx`, that group is the anchor, and the set adds the people around it."

**Meanings considered:**
1. *the pair and the people around them*: both halves are taught, and the rule for named groups says the same.
2. *several such pairs*: not how `-x` works on a name.

**Best:** *the Alazun-and-Ahelan pair and the people around them*. Example: `zazozon balazun bahelan banx dewal vewal.` "Azozon gives a present to Alazun and Ahelan and their people." Think of a couple and their household. With things: `zazozon dobodel dubudal danx vozedal.` "Azozon eats bread and butter and what goes with it."

Today you say `zazozon balazunx bahelanx bal dewal vewal.`, which gives each of the two their own people. The new form has one shared circle.

**Clashes:** `zan` with no `-x` is the pair alone. `zam` leaves open whether anyone else is there. Neither is close in meaning, though `zamx` and `zanx` sound alike, which is a reason to give only one of them a meaning.

**Rating:** strong, because a learner who knows `zazozonx` and `zan` has both halves already.

## Qualities of the whole pile

**Forms:** `galx`, `gamx` after a row of adjectives (*untaught*: the row `joinPlural` rejects them, but its entry lists no spelling)

**Today:** rejected.

**Parts:** `gal` closes a row of adjectives as one list. `-x` on an adjective takes the noun's group as one unit: `zavonalx garolemx` is a pile that is heavy, though no one box need be. On a verb list, `-x` on the join covers the whole list: `vezuvel vowurol valx`.

**Meanings considered:**
1. *these qualities, all of the group as one unit*: what `valx` does for verbs, done for adjectives.
2. *these qualities and others like them*: this is `gam`.

**Best:** *with these qualities as one group*. Example: `zavonalx garolem gelazem galx.` "The boxes, taken together, are heavy and big." Today you mark each adjective: `zavonalx garolemx gelazemx gal.`

**Clashes:** none found. I checked `gal`, `gam`, `garolemx` and `valx`. The other letters in the row, `h`, `w`, `th` and `y`, don't follow: `-x` means nothing on an adverb, a degree word or a stance, and an interjection such as `yal` addresses no one.

**Rating:** strong, because it copies a live pattern and has no rival guess.

## Some things happened

**Forms:** `xarx.`, `xurx.` (*untaught*: rejected on its own, and not listed in the entry)

**Today:** the parser says `-x` is unused on the linkers, though `xar` isn't one of the six linkers that rule names.

**Parts:** `xar.` is *something happened*. `zar` is *someone*, and `zarx` is *some of them*. The `-x` makes the unnamed member more than one.

**Meanings considered:**
1. *some things happened*: the step from `zar` to `zarx`, repeated.
2. *something happened, as one shared act*: from `varx`. But that `-x` belongs to verbs, and `x` is no verb.

**Best:** *some things happened*. Example: `zazozon vowurol xam xarx.` "Azozon walked, and a few other things happened." `xurx.` would be *some other things happened*. Today `xar` leaves the number at one.

**Clashes:** topic words take `-x` (`xazozonx`), but they are names or nouns, not joins. None found among `xar`, `xam` and `varx`.

**Rating:** strong, because `zar` to `zarx` is a taught step and this is the same step.

## One of the two, not saying which

**Forms:** `zazozon vowurol xar zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected.

**Parts:** `a` with `-r` is a member of the list you don't name. `zedudal zogudal zar` is taught as "one of tea and coffee", and `har` after listed times is *sometimes among these*.

**Meanings considered:**
1. *one of the two happened, and I'm not saying which*: the taught noun reading.
2. *A, and something else happened, and B*: from `xar.` *something happened*. A learner who has just met `zazozon vowurol xam xar.` may try this. But there `xar` needs a join of its own, and here it stands where the join goes.

**Best:** *one of the two happened, and I'm not saying which*. Example: `zazozon duwohel vohel xar zalazun duwohel vohel.` "Either Azozon or Alazun opened the window. I'm not saying which." With one verb you can already say `zazozon zalazun zar duwohel vohel.`; with two different clauses there is only `xel`.

`xel` says exactly one is true. `xar` would also say openly that you are leaving something out. That is honest about a gap, so it serves honest claims. In a question the `-r` would be a blank, as in `yel zazozon zalazun zar duwohel vohel.`, giving *which of these happened?*

**Clashes:** `xam xar` stays *and something else happened*, since a join comes before `xar`. The real cost is by ear: `A. xar. B.` claims A and B, and `A xar B` claims neither one. *Something happened* is a likely thing to say between two sentences, so the risk is higher here than for `xer`.

**Rating:** possible, because the noun form settles the meaning but a missed pause changes what is claimed.

## Whichever matters more

**Forms:** `zazozon vowurol xor zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected.

**Parts:** `o` is rank, and `-r` leaves the member unnamed. `zor` is *whatever ranks highest*. `hor` after two times is taught: "Azozon walks on weekends or at night, whichever ranks first."

**Meanings considered:**
1. *A or B, whichever matters more*: straight from `hor`.
2. *exclusive or*: people who know programming may read *xor* this way. It is chance, but it will happen.

**Best:** *A or B, whichever matters more*. Example: `yol vozedal xor vezuvel.` "Eat or sleep, whichever matters more to you." The bare-verb form `yol vozedal vezuvel vor.` parses today; the clause form would let each step have its own words. It hands the ranking to the listener, which serves authentic choice.

**Clashes:** `xol` states the ranking itself: A over B. `xer` says no ranking matters. Both stay different. As a plain statement the form is odd, because it says that whichever clause ranks higher is the one that happened.

**Rating:** possible, because it is clear in a command, thin in a statement, and has the *xor* trap.

## Neither, but something else

**Forms:** `zazozon vowurol xur zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected. The advice is `xam xar` for *and something else happened*.

**Parts:** `u` with `-r` is an unnamed member outside the list. One item with `zur` is *something other than X*. `herulal hur` is *at some time other than when it rains*.

**Meanings considered:**
1. *neither of these: something else happened*: the reading of `hur` and `zur`, with both clauses as the list.
2. *A; something else happened: B*: from `xur.` alone, and from the English word order.

**Best:** *neither of these: something else happened*. Example: `zalazun vuguyol xur zahelan vudurol.` "It wasn't that Alazun cooked or that Ahelan danced. It was something else." Today you say `zalazun vuguyol xul zahelan vudurol xam xur.` It serves bias awareness, since it rejects two offered stories and leaves room for a third.

**Clashes:** `xul` denies both and stops there. `xam xur` keeps A as true. The second guess is close, and it takes A as true where the first denies it.

**Rating:** possible, because the parts give one answer but the wrong guess is a natural one.

## Everything but these

**Forms:** `zazozon vowurol xual zalazun veruvol.`, `zazozon vowurol xuam zalazun veruvol.`, `zazozon vowurol xal zalazun veruvol xual zahelan vezuvel.` (entry `clauseJoinSeries`)

**Today:** rejected.

**Parts:** `ua` is *everything but* the listed items: `zazozon zalazun zual` is everyone but those two. `xual.` alone is *everything happened*. `xul` shows that a clause join in the middle takes the clauses on both sides: *neither A nor B*.

**Meanings considered:**
1. *everything happened but A and B*: both clauses are listed, so both are left out, as with `zual` and `xul`.
2. *A, always except when B*: from `herulal hual` and from English *but*, which stands in the same place. Here only B is left out, and A is claimed.

**Best:** *everything happened but A and B*. Example: `zalazun vuguyol xual zahelan vudurol.` "Everything went ahead except Alazun's cooking and Ahelan's dancing." With `xuam` there may be more exceptions. In the listed three-clause form, `xal` closes A and B as one group first, so it says *everything but A-with-B, and C*.

Today `xual ul zalazun vuguyol.` gives one exception. Two exceptions have no short form, because a join after that hook closes the whole phrase.

**Clashes:** `xual ul A` agrees with this reading. The second guess is a real rival, since it claims A. *Always except when* already has `hual`, and *unless* has `thohem blurl`. By ear, `xual` and `xuam` are one vowel away from `xal` and `xam`, which say the opposite. The same is true of `zual` and `zal`.

**Rating:** possible, because the list rule decides it, but the word order invites the English *A, but not B*.

## Anything but these

**Forms:** `zazozon vowurol xuel zalazun veruvol.`, `zazozon vowurol xuem zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected.

**Parts:** `ue` is a free choice outside the list: `zedudal zogudal zuel` is *anything but tea or coffee*. `xuel.` alone is *anything goes*.

**Meanings considered:**
1. *anything but A or B*: the noun reading.
2. *A, anytime except when B*: from `herulal huel`, with the same trouble as `xual`.

**Best:** *anything but A or B*. Example: `yol vozuyel xuel dohel vohel.` "Do anything you like except sing or open the door." `xuem` leaves room for more exceptions. With two bare verbs, `yol vuguyol vubowul vuel.` parses today; with whole clauses there is no way. It leaves the listener a wide choice and names only the limits.

**Clashes:** a command that opens with a clause it goes on to forbid is risky. The listener hears *sing* first, and the join that turns it around comes after. `vuel` has the same order inside one clause, and `xul` has it between clauses. `xuel` is one vowel away from `xel`, which asks for one of the two.

**Rating:** possible, because the parts are clear and the use is good, but missing the `u` turns a ban into a request.

## A, without B

**Forms:** `zazozon vehohel xuan zazozor vowurol.` (entry `sequenceSeries`)

**Today:** rejected. The reason given is that *everything but* has no clause job.

**Parts:** with `-n`, `ua` leaves one thing out: `vuan` is *excludes*, and `guan` and `huan` are *without*. `-n` on `x` tells the story in steps. The cheat sheet sets these words side by side, and the `x` cell for `ua` is empty.

**Meanings considered:**
1. *A, without B*: the step B is left out of the story. It is the reading of `huan`, with a clause in place of a noun.
2. *A, and then everything but B*: from `zual`, applied to the later clause as `xun` applies *not* to it. It fits the parts, but people seldom mean it.

**Best:** *A, without B*. Example: `zazozon vudurul xuan zazozor varal.` "Azozon leaves without paying."

Today `zazozon vudurul huan blaral.` says *without money*, with a noun. A clause can't follow `huan`: the parser rejects `huan blarl`. The nearest way is `xun`, *and then does not pay*.

**Clashes:** `xun` is close, and both say that B doesn't happen. The difference is that `xun` puts the *not* after A, and `xuan` says A went on with B missing from it. `xuon`, `xun` and `xan` are each one vowel away.

**Rating:** possible, because `huan` supports it well and English needs it, but the second guess also follows from the parts.

## And then anything but B

**Forms:** `zazozon vehohel xuen zazozor vowurol.` (entry `sequenceSeries`)

**Today:** rejected, for the same reason as `xuan`.

**Parts:** `ue` is *anything but*. With `-n`, `guen` is *anything but* and `vuen` is *bars*. On `x…n` the vowel works on the later clause, as in `xun` *and then not*.

**Meanings considered:**
1. *A, and then anything but B*: every use of `ue` gives this.
2. *A, and from then on never B*: from *bars*. It goes further than the parts do.

**Best:** *A, and then anything but B*. Example: `yol vehohel xuen vozuyel.` "Sit down, and then do anything you like except sing." Today you say `yol vehohel xan vozuyel vuel.`, which works while both steps have the same doer.

**Clashes:** `xun` in a command is *and then don't*. `xuen` bans the same act but also says the rest is free. `xuel` would ban both clauses, and `xuen` only the later one. That follows from the split between `xul` and `xun`, but a learner has to remember it.

**Rating:** possible, because all the parts agree but the difference from `xun` is small.

## First A, then B

**Forms:** `zazozon vehohel xon zazozor vowurol.` (entry `sequenceSeries`)

**Today:** rejected, because the sequence is already ordered.

**Parts:** `o` is rank, with the earlier item on top. `-n` on `x` is time order. `xuon`, the same vowel turned around, is *and before that*. So `xon` should be its opposite.

**Meanings considered:**
1. *first A, then B*: the plain partner of `xuon`. It says the same as `xan`, with more weight on the order.
2. *above all A, and then B*: from `von` *prioritizes* and `zon` *X first*. Here A matters more; it need not come earlier.

**Best:** *first A, then B*. Example: `yol debodal vozebul xon dobodel vozedal.` "First wash the plate, then eat the bread." Today you say it with `xan`, or with `xaol` when the order is part of the message.

**Clashes:** `xon` and `xuon` mean opposite orders and differ by one short vowel, so a slip turns the story around. `xol` ranks two clauses with no time in it. The leaving mark in `alazuxon` is inside a name and can't be mistaken for a word between clauses.

**Rating:** possible, because `xuon` points straight to it, but *first* in English also means *most important*, and the slip to `xuon` is costly.

## Starting with A

**Forms:** `zazozon vehohel xaon zazozor vowurol.` (entry `sequenceSeries`)

**Today:** rejected, for the same reason as `xon`.

**Parts:** `ao` is a route: the first item is where it starts. With `-n`, `vaon` is *starts with*, and `gaon` and `haon` are *starting with*. One item with `zaol` is *start with X* or *from X on*.

**Meanings considered:**
1. *starting with A, then B*: the first step is marked as the start.
2. *A, and from then on B*: from *from X on*. It is more useful, but it adds that B keeps going, and no part says that.

**Best:** *starting with A, then B*. Example: `zazozon vudurul xaon zalazun vuguyol xaon zahelan vudurol.` "It starts with Azozon leaving; then Alazun cooks; then Ahelan dances." Today you say it with `xan`, or with `xaol`, which makes the order part of the claim. The second reading takes a time hinge today: `zazozon vudurul. zalazun hual vuguyol halam blarth.` "Azozon leaves. After that, Alazun always cooks."

**Clashes:** none in meaning, since both guesses put A before B. `xaen` and `xuon` are one vowel away.

**Rating:** possible, because the main guess is safe, but it adds little to `xaol` and `xan`, and a learner may expect *from then on*.

## All of them

**Forms:** `zualx`, `dualx`, `bualx` (the *universal* in the note of entry `joinPlural`)

**Today:** rejected. The note says `-x` on a universal repeats it.

**Parts:** `zual` is *everyone*. `-x` makes a set. `zar` *someone* becomes `zarx` *some of them*.

**Meanings considered:**
1. *all of them*: everyone in a group you both have in mind.
2. *everyone together, as one*: this is `-x` on the verb, `zual vudurolx.`

**Best:** *all of them*. Example: `zualx vudurol.` "All of them dance." Today you say `zual vudurol.` and leave the group to context, or name it, as in `zual gwedanam blayan` *everyone we know*. That it repeats `zual` is no objection. *All of them* is also a smaller and more honest claim than *everyone*, if the group is clear.

**Clashes:** `zual vudurolx.` is close by, and `zualx vudurol.` could be heard as the same. On nouns `-x` says who is in the group, and on verbs it says they act as one, so the rule keeps them apart.

**Rating:** possible, because `zarx` suggests it, but *all together* is a near rival.

## None of them

**Forms:** `zalx vowurol.`, `zamx vowurol.` (entry `joinPlural`)

**Today:** rejected. The note calls it *several nobodies*.

**Parts:** `zal` alone is *nobody*. `-x` turned `zar` *someone* into `zarx` *some of them*. `-m` adds *as far as I know*.

**Meanings considered:**
1. *none of them*: the same step from *someone* to *some of them*, taken from *nobody*.
2. *no group does it*, though one person might: from `-x` as *a group of*. `zal vudurolx.` already says that nobody dances as one shared act.

**Best:** *none of them*. Example: `zazozon balx dewal vewal.` "Azozon gives a present to none of them." With `bamx`, *to none of them, as far as I know*. Today you say `zazozon bal dewal vewal.` *to nobody*.

**Clashes:** the second guess is a weaker claim, and that matters: *no group walks* leaves room for one walker. `valx` *do nothing together* pulls toward it.

**Rating:** possible, because *some of them* leads to *none of them*, but the second guess says something else, and the gain over `zal` is small.

## A, B and others with them

**Forms:** `zazozon zalazun zamx`, `zazozon zalazun zalx` (entry `joinPlural`, which lists the words with no items before them)

**Today:** rejected.

**Parts:** `zam` closes a list that may have more members. `zal` closes one with nobody else. `-x` on a name adds the people around it.

**Meanings considered:**
1. *A, B and others with them*: `-x` adds associates to the list, as it does to a name.
2. *A and B, as one group*: a role pointer with `-x` can stand for a whole list as one group.

**Best:** *A, B and others with them*, on `zamx` only. Example: `zazozon balazun bahelan bamx dewal vewal.` "Azozon gives a present to Alazun, Ahelan and others with them." Today `bam` says there may be others, and `balazunx bahelanx bal` gives each their own people.

**Clashes:** on `zalx` the first reading contradicts the ending, because `-l` says *nobody else*. That leaves the second reading for it, so two words that differ by one letter would mean quite different things. `zanx` *the pair and their people* does the same job, and more clearly. The other vowels don't help: `zelx` would be *one of them, and associates*, which `zazozonx zalazunx zel` says plainly.

**Rating:** weak, because `zalx` contradicts itself and `zanx` takes the good meaning.

## Everything but A and one other thing

**Forms:** `zazozon vowurol xual xar.` (entry `clauseJoinSeries`)

**Today:** rejected.

**Parts:** `xual` is *everything but these*, as above. `xar` is a clause of its own, *something happened*, and it can be an item in a list (`xam xar`).

**Meanings considered:**
1. *everything happened but A and one other thing*: the two parts, read one after the other. It stands or falls with `A xual B`.
2. *everything but A, or something*: a learner who loses the thread may stop at a vague guess like this.

**Best:** *everything happened but A and one other thing*. Example: `zalazun vuguyol xual xar.` "Everything went ahead except Alazun's cooking and one other thing." There is no short way today.

**Clashes:** `xuam` would say nearly the same with less work: everything but A, and maybe more. With nouns, `zazozon zalazun zar zual` reads the other way in, *everyone but one of those two*, so the order of the joins matters.

**Rating:** weak, because the sum of the parts is right but two unnamed things in a row are hard to follow.

## Several sentences to follow

**Forms:** `darlx` (entry `joinPlural`)

**Today:** rejected. The page says what a sentence says is not a group.

**Parts:** `darl` holds the place of the next sentence: *that …*. `-x` makes one into several.

**Meanings considered:**
1. *that …, and that …*: several sentences follow, and all of them are what was said.
2. *that and things like it*: from `-x` as *associates*. But `darm` already gives only the gist.

**Best:** *that …*, with several sentences to follow. Example: `zazozon vezuyol balazun darlx zodozel veruvol. zahelan vezuvel.` "Azozon tells Alazun these things: a dog is running, and Ahelan is asleep." Today you join them in one sentence: `darl zodozel veruvol xam zahelan vezuvel.`

**Clashes:** a real one. `darl` covers the next sentence and stops at its period. `darlx` has no stopping point, so nobody can tell whether the third sentence is still what Azozon says or your own claim. That blurs who claims what, which the project cares about. It would need a marked end, and a join in one sentence already has one.

**Rating:** weak, because the guess is fair but the form can't say where it ends.

## `zanx` with nothing before it

**Forms:** `zanx vowurol.` (entry `joinPlural`)

**Today:** rejected.

**Parts:** `zan` alone is *null* or *void*, a fixed name for the empty list. `-nx` is the named one and associates.

**Meanings considered:**
1. *nobody and those around them*: what the parts say. An empty name has no one around it.
2. *none of them*, as a fixed phrase: `zalx` would do this better.

**Best:** no good meaning. `zuanx`, from `zuan` *everyone*, fails too, since no one is left to stand around *everyone*.

**Clashes:** if it meant anything, it would weaken the good reading of `zanx` after a pair.

**Rating:** none, because associates need someone to be the associates of.

## At the start of a sentence

**Forms:** `zazozon vowurol. xual zalazun veruvol.`, `zazozon vowurol. xar zalazun veruvol.`, `xar zalazun veruvol.` (entry `clauseJoinSeries`)

**Today:** rejected. A join that opens a sentence ties it to the one before. The last form has no sentence before it, so a second rule bars it too.

**Parts:** the same as between clauses, but the first sentence is finished and claimed.

**Meanings considered:**
1. *one of the two* for `xar`, *everything but these* for `xual`: neither fits. A has been claimed, so it can't become an unnamed *one of these* or something left out. D-90 bars `xel` here for the same reason.
2. *everything else happened, except that B* for `xual`: this reads well in English, but `xual ul zalazun veruvol.` says it already, and safely.
3. *something happened: B* for `xar`: tempting as an opening. But `xar. zalazun veruvol.` says it with no new rule.

**Best:** no good meaning.

**Clashes:** by ear, `xual. zalazun veruvol.` claims that everything happened and that Alazun runs. `xual zalazun veruvol.` in the second reading would leave her running out of it. One missed pause would flip the claim, which is why D-39 closed `A xul.`

**Rating:** none, because the first sentence is already claimed and the readings left over turn on a pause.
