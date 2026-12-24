# Unassigned forms: Hooks in the clause, part 1 of 4

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

All of these are hooks at the front of a sentence, where a hook says how the sentence ties to the talk before it. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `uor …` | *Against all that, …* (it stands against what was said before) | strong |
| `uar …` | *Leaving all that aside, …* | strong |
| `uom …` | *Despite that, …* | possible |
| `uol …` | *Against that, …* (a point on the other side) | possible |
| `ual …`, `uam …` | *Apart from that, …* (`uam`: *apart from that and the like*) | possible |
| `aer …` | *An example of what I said earlier: …* | possible |
| `aor …` | *Going further on that earlier point, …* | possible |
| `oer …` | *To that end, …* | possible |
| `uer …` | *Through all that, …* | possible |
| `en …` | *Failing that, …* (the named fallback) | possible |
| `on …` | *As the saying goes, …* (the set wording) | possible |
| `aen …` | *The stock example: …* | possible |
| `an …` | *Then, …* | weak |
| `oel …`, `oem …` | *Equally, …* / *Similarly, …* | weak |
| `uel …`, `uem …` | *Through that, …* | weak |
| `un …` | *With the usual exception: …* | weak |
| `uon …` | *Before that, …* | weak |
| `aon …` | no good meaning | none |
| `oen …`, `uan …`, `uen …` | no good meaning | none |

**What the rows say, and what I found.** The rows say these forms have no guess. That is only partly true, for three reasons:

- English ties sentences together with these very words plus *that*: *against that*, *despite that*, *apart from that*, *to that end*, *through all that*.
- On a hook, `-r` is what supplies the *that*. After the verb, `uor` is *against it*. At the front, the taught rule says `-r` points back to the talk so far. Put together, `uor …` is *against that talk*.
- The parser already accepts the long version of each: `verulal. uol blarth zazozon vowurol.` prints *against that same claim*. No page shows a hook with `blarth`. The pages teach `blarth` after a hinge (`thezem blarth` *despite that*) and after `hewem`.

The `-l` and `-m` forms are a step weaker, because nothing in them says *that*. The listener has to know which side the hook looks to. This does little harm when the relation runs both ways (*against*, *apart from*). It does real harm when it runs one way (*toward*, *through*).

**What holds for every form here.** The same spelling with a `bl-` word right after it stays an ordinary extra (`ual blohahal zazozon vowurol.` *Azozon walks out of a house*). That is the rule for `al` and `el` too.

## Against all that

**Forms:** `uor zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** The parser rejects it (`hookDiscourseStack`). The row says a two-vowel hook on `-r` has no guess as sentence glue, and tests only *for example* and *in fact*. It never tries *against*.

**Parts:** `uo` on a hook is *against* (`zazozon uol blagayul vuvuvul.` *Azozon fights against a guard*). `-r` leaves the thing unsaid: `zalazun vuvuvul uor.` is *Alazun fights against it*. At the front, `-r` points back to an earlier stretch of talk (`er …` *Anyway*, `or …` *As I said*).

**Meanings considered:**

1. *Against all that, …*: *against it*, where *it* is the talk so far. Each part does its taught job. Against it: the one-vowel hooks change meaning at the front (`or` is *for it* after the verb and *As I said* at the front), so a learner may not trust the carry-over at first.
2. *Against it (the guard), …*: the point-back to a person or thing, moved to the front. The page rules this out, since a front `-r` means the talk and not a landmark.

**Best:** *Against all that, …*. Example: `verulal. zalazun gadamul. uor zazozon vowurol.` "It rains. Alazun is tired. Against all that, Azozon walks." Today you say `thezem blarth zazozon vowurol.`, but `blarth` picks up only the last statement (*Alazun is tired*). No short form takes in the whole stretch.

**Clashes:** `zazozon uor vowurol.` and `zazozon vowurol uor.` stay *against it*, about a landmark. Word order keeps them apart, just as it does for `er`. `ur …` *Never mind that* is one vowel away. A listener who mishears it thinks the earlier talk was dropped, so that is the slip to watch. `xezel` *nevertheless* and `xugohul` *on the contrary* tie to the last sentence only. None of these is a true clash.

**Rating:** strong, because the point-back meaning and the front-of-sentence rule lead to the same place. It also helps honest claims: the speaker keeps the counter-evidence in view and doesn't drop it.

## Leaving all that aside

**Forms:** `uar zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** Rejected (`hookDiscourseStack`), for the same general reason as `uor`.

**Parts:** `ua` means *all but this* or *outside this* wherever it turns up: the join `zual` *everything but*, `guan` *without*, the range `ual` *outside*, and the hook `ual` *out of*. `-r` at the front is the talk so far.

**Meanings considered:**

1. *Leaving all that aside, …*: outside what has been said. The *out of* sense agrees, since the abstract use is *out of a condition you leave*.
2. *Out of that came …* (a result): English allows it. In Ageben, though, what something comes from is `ul` *from*, and a result is `xahom` *therefore*, so this guess is weaker.

**Best:** *Leaving all that aside, …*. Example: `verulal. zuvayal vuguyol. uar zazozon gadamul.` "It rains. The family cooks. Leaving all that aside, Azozon is tired." Today the nearest are `er …` *Anyway*, which goes back to a main line, and `xavedam` *by the way*, which opens a side topic and clears the topic.

**Clashes:** `ur …` *Never mind that* drops the last point. `uar …` leaves everything standing and only steps outside it. `ar …` *Going back to that* is close in sound and nearly opposite in direction, which is a cost in fast speech. After the verb, `uar` stays *out of there*.

**Rating:** strong, because the join, the range and the extra all point to *outside that*, and `-r` says what *that* is.

## Despite that

**Forms:** `uom zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`). The row lists *against* among the hooks with no guess, and never looks at `uom` on its own.

**Parts:** `uom` is taught as *contrary to* or *despite* (`zazozon vowurol uom blerulal.` *Azozon walks despite the rain*). A hook at the front ties to the sentence just before.

**Meanings considered:**

1. *Despite that, …*: the hook's everyday meaning, with the last sentence as the obstacle.
2. *Contrary to this: …*, where the coming sentence is the thing gone against. A hook does look to its right for a landmark, so this is a real rival until the learner remembers that a front hook ties backward.

**Best:** *Despite that, …*. Example: `verulal. uom zazozon vowurol.` "It rains. Despite that, Azozon walks." Today you say `verulal. thezem blarth zazozon vowurol.` or `verulal. xezel zazozon vowurol.`

**Clashes:** One real limit. Right before a stance word, `uom` already forms a pair with it: `verulal. uom thebam zazozon vowurol.` is *contrary to what I was told, Azozon walks*, and `uom theguyom …` is *against my hopes*. So *Despite that, reportedly …* needs another order, such as `verulal. uom zazozon vowurol thebam.` A stated rule could settle it: the pair wins, just as a `bl-` word wins after any hook. If `uor` is taken too, the two split as `al` and `ar` do: `uom` for the last sentence, `uor` for the stretch before it.

**Rating:** possible, because *despite that* comes quickly but nothing in the word says *that*, and a stance word right after it changes the meaning.

## Against that

**Forms:** `uol zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`). The row says *against* gives no guessable glue, but *Against that, …* is ordinary English when you weigh two sides.

**Parts:** `uol` is *against* an opponent. `-l` is the exact one, here the last claim. By the vowel rule, `u` turns round the `o` that comes after it. `aol …` at the front is *In fact*, a point that goes further the same way, so a point that pushes back is a fair opposite.

**Meanings considered:**

1. *Against that, …*: a counterweight. Both claims stand and pull different ways.
2. *That's wrong: …*: a denial of the last claim. This is `xugohul` *on the contrary*. A learner might reach for it, but *against* names an opponent and doesn't remove it.
3. *Least of all, …*: from the join `zuol` *last in rank*. Few would think of it at the front.

**Best:** *Against that, …*. Example: `zazozon gadamul. uol zazozon vuguyol.` "Azozon is tired. Against that, Azozon cooks." Today you say `xezem …` *however*.

**Clashes:** Between two phrases `uol` is *strictly between*, but that needs a phrase on its left, so the front is free. `uom …` would be the looser neighbour (*despite that*), and the two are close enough that a page would have to show both. `aol …` *In fact* has a different first vowel and nearly the opposite sense.

**Rating:** possible, because a counterweight and a denial compete. It is useful for bias awareness: it gives the other side a word that doesn't cancel the first side.

## Apart from that

**Forms:** `ual zalazun vezuvel.`, `uam zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`). The row tests only *out of*. It doesn't test the *everything but* meaning that `ua` has on joins.

**Parts:** `zodozel zual godozel` is *every dog but this one*: first the exception, then the general case. `ul …` at the front is *Except, …*: first the general case, then the exception. `-m` on a front hook adds *and maybe more*.

**Meanings considered:**

1. *Apart from that, …*: the last sentence is the exception, and this sentence is the general case. That is `ul` turned round, and it matches the order of `zual`.
2. *Not counting this: …*, where the coming sentence is the exception. That would copy `ul`, whose right side is what gets taken out.
3. *Out of that, …* (it came from that): weak, for the reason given under `uar`.

**Best:** *Apart from that, …*. Example: `zalazun vowurol vul. ual zuvayal vowurol.` "Alazun doesn't walk. Apart from that, the family walks." With `uam`: *Apart from that, and maybe a few others, the family walks.* Today you have to turn the sentences round: `zuvayal vowurol. ul zalazun vowurol vul.`

**Clashes:** `ul …` *Except* is the near neighbour. If a listener takes `ual` for `ul`, the two sentences still name the same exception, so the slip is mild. Before a `bl-` word it stays *out of*. The range `ual` *outside* needs a phrase on its left.

**Rating:** possible, because the second guess is only one step away and nothing in the word says which side is the exception. `uar …` doesn't have that problem.

## An example of an earlier point

**Forms:** `aer zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** Rejected (`hookDiscourseStack`). The row tried *For example, anyway?* and gave up. That guess joins `ael` to the whole word `er`. The parts are really `ae` and `-r`.

**Parts:** `ael …` is *For example*, one case of what you just said. `-r` moves a front hook's job to an earlier point: `al …` adds to the last point, and `ar …` adds to an earlier one.

**Meanings considered:**

1. *An example of what I said earlier: …*: `aer` is to `ael` as `ar` is to `al`.
2. *On that basis, …*: from the point-back `aer` *on it*, with the talk as what you stand on. English says this too, so it is a serious rival.
3. *On it, …* (the chair): the point-back moved to the front, which the front rule excludes.

**Best:** *An example of what I said earlier: …*. Example: `zuvayal vozuyel. verulal. aer zalazun vozuyel.` "The family sings. It rains. An example of what I said earlier: Alazun sings." Today you need two hooks in a row, `ar ael …` *Going back to that, for example, …*.

**Clashes:** With `ael …` here a listener would look for a link between the rain and the song, so the two endings do different work. A listener who hears `ar` for `aer` gets *Going back to that*, which is nearly right. After the verb, `aer` stays *on it* (`zogozel vezuvel aer.` *a cat sleeps on it*).

**Rating:** possible. It follows exactly from two taught front hooks, but anyone thinking of *on it* arrives at *on that basis*.

## Going further on an earlier point

**Forms:** `aor zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** Rejected (`hookDiscourseStack`). The row tried *In fact, as I said?*, which again reads the ending as the whole word `or`.

**Parts:** `aol …` is *In fact* or *What's more*, a point that goes further than the last one. `-r` moves the job to an earlier point, as in `ar …`.

**Meanings considered:**

1. *Going further on that earlier point, …*: `aor` is to `aol` as `ar` is to `al`.
2. *With that, …* or *By means of that, …*: from the point-back `aor` *with it*. English *With that, he left* makes this tempting.

**Best:** *Going further on that earlier point, …*. Example: `zazozon gadamul. verulal. aor zazozon gezamul.` "Azozon is tired. It rains. In fact, on that earlier point, Azozon is sick." Today you say `ar aol …`, two hooks in a row.

**Clashes:** Mishearing it as `ar …` or `or …` still leaves the listener at an earlier point, so the slip is mild. Between two phrases `aor` is *whoever's turn it is*. Between a subject and its verb it is *with it* (`zazozon aor varuyol.`). Neither stands at the front.

**Rating:** possible, because the rule is regular, but *with that* is a close rival and *in fact* is not an easy word to aim at an earlier point.

## To that end

**Forms:** `oer zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** Rejected (`hookDiscourseStack`). There is no taught `oel …` at the front for it to build on, and the row doesn't test *toward*.

**Parts:** `oel` is *toward* (`zazozon vowurol oel blohahal.`), and it also takes an abstract goal. After the verb, `oer` is *toward it*. `-r` at the front is the talk so far.

**Meanings considered:**

1. *To that end, …*: *toward that*, where the talk has named an aim.
2. *Leading up to that, …*: toward an event in the story, so in time before it. It fits when the talk named an event and no aim.
3. *Toward it, …* (the house): excluded by the front rule. It still tempts a listener when the sentence has a verb of going.

**Best:** *To that end, …*. Example: `zalazun valom dehuyum. verulal. oer zalazun vunuvel.` "Alazun wishes for recovery. It rains. To that end, Alazun rests." Today the parser accepts `oel blarth zalazun vunuvel.`, which points to the last statement only. It is taught nowhere.

**Clashes:** `ol` is *for*, and `or …` is *As I said*, one vowel away. The motive word `thovam` names someone's aim. `oer …` would only say the act leads that way, which is the honest choice when you don't know the person's motive. With `vowurol`, use a page note, since *walks toward it* is so near.

**Rating:** possible, because it depends on the talk having named an aim. If it named an event, the time guess takes over.

## Through all that

**Forms:** `uer zazozon vowurol.` (entry `reserved.discourseStackedR`)

**Today:** Rejected (`hookDiscourseStack`). The row doesn't test *through*.

**Parts:** `uel` is *through*, also in the abstract sense of something you last through. After the verb, `uer` is *through there*. `-r` at the front is the talk so far.

**Meanings considered:**

1. *Through all that, …*: the event lasted while the earlier things went on.
2. *That way, …* or *by doing that, …*: the path as a means. In Ageben a means is `aol` *using*, so this is weaker, but English *through that* covers both.
3. *Anything but that: …*: from the join `zuel`. It doesn't fit a plain statement.

**Best:** *Through all that, …*. Example: `verulal. vozulul. uer zalazun vezuvel.` "It rains. It storms. Through all that, Alazun sleeps." Today you say `zalazun vezuvel uel blozulul.`, naming the thing again, or `xugorom …` *meanwhile*, which reaches one sentence back.

**Clashes:** `er …` *Anyway* is one vowel away, and mishearing it loses the link but not the claim. `zazozon uer vowurol.` stays *through there*.

**Rating:** possible, because it reads well after a run of events but gives little sense after a plain fact such as *Azozon is tired*.

## Failing that

**Forms:** `en zalazun vezuvel.`, `zazozon vowurol xam en zalazun vezuvel.`, `xahom en zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`). The row says `-n` at the front gives no guessable glue. It doesn't compare the clause joins, where `-n` has a meaning.

**Parts:** `el …` is *Instead*. `-n` marks one fixed, named thing. The clause join `xen` is *failing that* (`yom varuyol xen vezuyol.` *Please write, or failing that, talk*).

**Meanings considered:**

1. *Failing that, …*: two routes meet here. The vowel and ending match `xen`, and *the named replacement* is what a plan B is.
2. *The usual substitute: …*: `-n` as *the set one*, as in `zazozon zon` *Azozon first, as usual*. It is close to the first and does no harm.

**Best:** *Failing that, …*. Example: `yom varuyol. en vezuyol.` "Please write. Failing that, talk." Today you must plan ahead and use one sentence, `yom varuyol xen vezuyol.` You can't add the fallback after the period.

**Clashes:** Decision D-90 bars `xen` from opening a sentence, because a finished claim can't turn into one of two options. That reason weighs on `en` after a statement. It is not final, though: `el …` already takes back a finished claim (the solver stops concluding it), so a front hook may revise what the period closed. After a request there is no finished claim, and the reason falls away. After `xam` the form is awkward, since *and* asserts both sides: write `xen` there. After `xahom` nothing clashes. `em …` *Instead, for instance* is the nearest sound.

**Rating:** possible, because the guess is good but D-90 would have to be looked at again. It serves authentic choice: the speaker can offer a second way as an afterthought.

## As the saying goes

**Forms:** `on zalazun vezuvel.`, `zazozon vowurol xam on zalazun vezuvel.`, `xahom on zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`), for the general reason above.

**Parts:** `ol …` is *In other words*, and `om …` is *To put it one way*. `-n` makes a set phrase: `zobodel zubudal zan` is the familiar *bread and butter*. So `on …` gives the last point in its set wording.

**Meanings considered:**

1. *As the saying goes, …*: other words that are a set phrase.
2. *In the official wording, …*: the same idea in a formal setting. `-n` on an adverb does name an official frame. Both fit one gloss, *in the set words*.
3. *Namely, …* or *called …*: `-n` as naming. It fits a noun better than a sentence.

**Best:** *As the saying goes, …*. Example: `zalazun valom dohaham. on zohaham guvayam.` "Alazun wishes for home. As the saying goes, home is kinship." Today `om …` says only that this is one way to put it, and `thebam` says you were told it. Neither says the words are a set phrase.

**Clashes:** The clause join `xon` has no meaning, so nothing pulls the other way. One point to settle: does the speaker vouch for the saying? The other front hooks leave the sentence as the speaker's claim, and this one should too, with `thebam` added if not. After `xam` and `xahom` it reads the same: *and, as the saying goes, …*.

**Rating:** possible, because *namely* competes. It helps honest claims, since it marks words that aren't your own.

## The stock example

**Forms:** `aen zalazun vezuvel.`, `zazozon vowurol xam aen zalazun vezuvel.`, `xahom aen zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`). *For example* has only `-l` and `-m`.

**Parts:** `ael …` is *For example*, and `aem …` is *For example, among others*. `-n` is one fixed, known individual, or *as usual* on a join.

**Meanings considered:**

1. *The stock example: …*: the example everyone gives.
2. *And/or, failing that, …*: from the clause join `xaen`. Few learners know that join well enough to think of it here.
3. *One example, by name: …*: `-n` as a name. It adds nothing to `ael`, since the names are in the sentence.

**Best:** *The stock example: …*. Example: `zuvayal vozuyel. aen zalazun vozuyel.` "The family sings. The stock example: Alazun sings." There is no short way today.

**Clashes:** `aem …` is the nearest sound, and a listener who hears it still gets *for example*. Before a `bl-` word `aen` titles a phrase, which is a different slot. After `xam` and `xahom` nothing clashes.

**Rating:** possible, because a learner who sees `-n` as *name* may miss *stock*. It serves bias awareness: it admits that the case is the one that always comes to mind, not a fresh sample.

## Then

**Forms:** `an zalazun vezuvel.`, `zazozon vowurol xam an zalazun vezuvel.`, `xahom an zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`).

**Parts:** `al …` is *Additionally*. `-n` is a fixed unit. On a clause join that unit is a sequence, so `xan` is *and then*.

**Meanings considered:**

1. *Then, …*: from `xan`. But the pages say `-n` means order on clause joins only, and that on a hook it makes a name.
2. *And, as always, …*: the usual addition, from `-n` as the set one. It keeps to the hook's own ending, but nobody would think of it before the first.

**Best:** *Then, …*. Example: `zazozon vehohel. an zalazun vehohel.` "Azozon sits. Then Alazun sits." Today you say `xan zalazun vehohel.`, which may start a sentence and is one letter longer.

**Clashes:** None in meaning: `xam an …` would equal `xan …`, and `xahom an …` would be *Therefore, then, …*. The cost is to the system, since `-n` would mean *time order* on this hook and *the set one* on `on` and `aen`.

**Rating:** weak, because the meaning is borrowed from a look-alike word and does not come from what `-n` means on a hook.

## Equally, similarly

**Forms:** `oel zalazun vezuvel.`, `oem zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`). The row tests only *toward*.

**Parts:** `oe` is a tie on joins and on relation words (`zoel` *as … as*, `goen` *on a par with*), and `-m` on a tie is *about as*. On hooks, though, `oe` is *toward*, or *from A through B*.

**Meanings considered:**

1. *Equally, …* and *Similarly, …*: the tie, with the last sentence on the other side. It runs both ways, so it doesn't matter which side the hook looks to.
2. *Which leads to this: …*: *toward* the coming sentence.
3. *To that end, …*: *toward* the last sentence, the opposite direction from the second.

**Best:** *Equally, …* / *Similarly, …*. Example: `zazozon vuguyol. oel zalazun varuyol.` "Azozon cooks. Equally, Alazun writes." Today `hewem blarth zalazun varuyol.` is *like that*, but it is about the manner of writing.

**Clashes:** If `oer …` becomes *To that end*, `oel …` as *Equally* would break the pattern that a hook and its `-r` form share one meaning. Between two amounts, the clause join `xoel` is *the more …, the more …*, so the tie on sentences already leans another way.

**Rating:** weak, because a learner of hooks thinks of *toward* first, and *toward* splits into two opposite directions.

## Through that

**Forms:** `uel zalazun vezuvel.`, `uem zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`).

**Parts:** `uel` is *through*, and `uem` is *by way of*. At the front, `e` alone is *Instead*, and a leading `u` turns the next vowel round. On joins, `ue` is *anything but*.

**Meanings considered:**

1. *Through that, …*: the event lasted through the last one.
2. *Not instead of that: …*, so *that still stands, and …*: this is the strict result of the vowel rule at the front. It would be useful, but few would hear it.
3. *By way of that, …*: a means, or a passing remark. It is the natural pull of `uem`.

**Best:** *Through that, …*. Example: `vozulul. uel zalazun vezuvel.` "It storms. Through that, Alazun sleeps." Today you say `zalazun vezuvel uel blozulul.` or `xugorom zalazun vezuvel.`

**Clashes:** No live form is hit. The trouble is inside the word: the three guesses are about equally good, and `uem` leans to the third while `uel` leans to the first.

**Rating:** weak, because no guess wins. `uer …` is better, since *all that* gives *through* something long enough to last through.

## With the usual exception

**Forms:** `un zalazun vezuvel.`, `zazozon vowurol xam un zalazun vezuvel.`, `xahom un zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`).

**Parts:** `ul …` is *Except, …*, and the sentence after it says what the exception does. `-n` is the set one: `zun` is a fixed, conventional *not*. The clause join `xun` is *and then not*.

**Meanings considered:**

1. *With the usual exception: …*: the exception everyone knows about. The sentence after it is still claimed.
2. *Then … not*: from `xun`. This would make the hook deny its own sentence.

**Best:** *With the usual exception: …*. Example: `zuvayal vowurol. un zalazun vehohel.` "The family walks. With the usual exception: Alazun sits." Today `ul …` gives the exception but doesn't say it is the usual one.

**Clashes:** The second guess is dangerous. A learner of `xun` would hear *then Alazun doesn't sit*, the opposite of what is claimed. No other front hook denies its sentence, so that meaning should not be given to `un` either.

**Rating:** weak, because the rival guess flips the truth of the sentence.

## Before that

**Forms:** `uon zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`).

**Parts:** The clause join `xuon` is *and before that*. On hooks `uo` is *against* or *strictly between*, and `-n` makes a name.

**Meanings considered:**

1. *Before that, …*: from `xuon` alone.
2. *The standing objection: …*: if `uol …` were *Against that*, `-n` would make it the known one. It follows, but only from another form that is itself just proposed.

**Best:** *Before that, …*. Example: `zazozon vowurol. uon zalazun vezuvel.` "Azozon walks. Before that, Alazun sleeps." Today you say `xuon zalazun vezuvel.`, which already starts a sentence.

**Clashes:** No live form is hit. It fits only if `an …` is *Then*, and both would go against the page's rule that `-n` marks order on clause joins only. It would also leave `uon` with no link to `uol` *against*.

**Rating:** weak, because only the look-alike `xuon` supports it, and the hook's own meanings point elsewhere.

## In fact, with the name ending

**Forms:** `aon zalazun vezuvel.`, `zazozon vowurol xam aon zalazun vezuvel.`, `xahom aon zalazun vezuvel.` (entry `discourseHookCall`)

**Today:** Rejected (`discourseHookCall`). *In fact* has only `-l` and `-m`.

**Parts:** `aol …` goes further than the last point. `-n` is the set or named one.

**Meanings considered:**

1. *To cap it all, …*: the one furthest point. But `-n` means the known one, not the top one, so this has to be told.
2. *As is well known, and more than that, …*: from the parts, but no one would guess it. If the point is well known, it is odd to offer it as the step beyond.
3. A sequence, as with `xan`: the clause join `xaon` has no meaning to borrow.

**Best:** no good meaning.

**Clashes:** Before a `bl-` word `aon` titles an act (`zazozon vozuyel aon bledudal.`), and that stays. At the front the nearest words are `aol …` and `aom …`, both *In fact*.

**Rating:** none, because *going further* and *the set one* pull apart, and no join helps.

## Toward, out of and through, with the name ending

**Forms:** `oen zalazun vezuvel.`, `uan zalazun vezuvel.`, `uen zalazun vezuvel.` (entry `reserved.discourseZoneHooks`)

**Today:** Rejected (`hookDiscourseStack`).

**Parts:** Between two phrases, `-n` titles the pair (`zazozon oen zahelan vowurol.` *Azozon-Through-Ahelan walks*). At the front there is no left-hand phrase to put in the title.

**Meanings considered:**

1. A sequence, as with `xan`: *at the same time* for `oen`. The clause joins `xoen`, `xuan` and `xuen` have no meaning between clauses. The page notes that `xoen` could be *at the same time* or *in either order*, with no winner.
2. *The usual …*, as with `aen`: *the usual tie*, *the usual thing apart*, *the usual way through*. None of these says how one sentence ties to another.
3. *Everyone: …* for `uan`, from the fixed phrase `zuan`: that is a word for people, not glue.

**Best:** no good meaning.

**Clashes:** Before a `bl-` word all three title an act, and between two phrases they title a range. I found no other live neighbour that fits.

**Rating:** none, because the matching `-l` forms are weak or two-sided themselves, and `-n` adds nothing a learner could work out.
