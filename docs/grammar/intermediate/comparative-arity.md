---
band: intermediate
checkpoint:
  path: 91
  status: exists
  setting: a weighing room
  introduces: >-
    Ranking on any scale: full comparative arity; place (`w#N`), manner `/h/`, amount `gral`, frequency `hral`, and
    time `bral` scales; covarying clauses; factor (*twice as … as*)
  notes: The PLAN bar is Intermediate on `bars.md`
movedFrom:
  - from: /comparatives.html#intermediate
  - from: /comparative-arity.html#place-on-a-scale-sitting
    to: ranking-on-any-scale
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #full-comparative-arity: 16 grammar row cites (src/grammar/)
- #place-on-a-scale: 1 rejection, 12 grammar row cites (src/grammar/)
- #manner-scale: 1 rejection, 8 grammar row cites (src/grammar/)
- #amount-scale: 1 construction home, 11 grammar row cites (src/grammar/)
- #frequency-scale: 1 construction home, 1 interpreter class, 3 grammar row cites (src/grammar/)
- #time-scale: 1 construction home, 3 grammar row cites (src/grammar/)
- #covarying: 1 construction home, 1 interpreter class, 6 grammar row cites (src/grammar/)
- #factor: 1 construction home, 8 grammar row cites (src/grammar/)
- #sizing: 4 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-ageben-to-english: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- comparative-arity.md
-->

# Ranking on any scale {#ranking-on-any-scale}

English *less than*, *the second biggest*, *more often than*, *earlier than*, *the more … the more*, and *twice as … as* rank things on more kinds of scale than a plain quality: how, how much, how often, when, and by how many times. Each one reuses the rank join you already know and changes the words around it, so once you can say *more … than* you can rank on any of these scales.

### *Less than*, *the least*, and *no biggest* {#full-comparative-arity}
<a id="comparative-arity"></a>
<!-- Agent summary: pattern = names, rank join, shared adjective naming the scale. Join: `zol` first name higher (`zazozon zalazun zol gamahum.` = Azozon is more challenging than Alazun); reverse rank `uo`{data-form=parser.RANK_SERIES.rankLess}, `zuol` first name lower (`zazozon zalazun zuol gamahum.` = less challenging than). Count the names before the join: 2+ = comparative, earlier above later under `zol`, later above earlier under `zuol`; 1 = superlative (`zazozon zuol gamahum.` = the least challenging); 0 = empty superlative (`zol gamahum.` = there is no most challenging; `zuol gamahum.` = no least). A rank join with no names says only that nothing is at that end, not why (a tie, no end to the scale, items that do not compare); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = a fact, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = none comes to mind (`zom gamahum`), unsure → `zom`; tie → `zoel`; someone on top, not saying who → `zor` (`zor gamahum`; `zazozon zalazun zor gamahum` = whichever of the two ranks higher). `zom` after 2+ names = others may fit in the ranking too (`zazozon zalazun zahelan zom gamahum`). No shared adjective → an ordinary rank join (*A matters more than B*). *Not as ADJ as* = `zuol` (`zalazun zazozon zuol gamahum.`); *no more ADJ than* (below or tied) = the `zol` comparison + `zul` (`zalazun zazozon zol gamahum zul.`); firm tie → `zoel`. -->

You have already ranked two names with `zol` (*more … than*) and picked out one name as the top (*the …-est*). The pattern is the names, then a rank join, then the shared adjective that names the scale. Two parts of that pattern can change. The first is the join: reverse rank **`uo`{data-form=parser.RANK_SERIES.rankLess}** puts the first name below the second.

> `zazozon zalazun zol gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | g-challenge]
>
> "Azozon is more challenging than Alazun."

> `zazozon zalazun zuol gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/less | g-challenge]
>
> "Azozon is less challenging than Alazun."

The second is the number of names before the join: two or more, one, or none. Count them to know which sentence you have.

<!-- cheat-sheet: comparing -->
| Ageben | Use | English | Cue |
|---------|-----|---------|-----|
| **Multi (2+)** + shared scale under `o`{data-form=parser.RANK_SERIES.rankMore} / `uo`{data-form=parser.RANK_SERIES.rankLess} | comparative ladder | earlier above later (`o`{data-form=parser.RANK_SERIES.rankMore}); later above earlier under `uo`{data-form=parser.RANK_SERIES.rankLess} | `o`{data-form=parser.RANK_SERIES.rankMore} ≈ rank; `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |
| **Single-item (1)** + shared scale under `o`{data-form=parser.RANK_SERIES.rankMore} / `uo`{data-form=parser.RANK_SERIES.rankLess} | superlative | *the …-est* / *the least …* under `uo`{data-form=parser.RANK_SERIES.rankLess} | one name is the extreme |
| **Standalone (0)** + shared scale under `o`{data-form=parser.RANK_SERIES.rankMore} / `uo`{data-form=parser.RANK_SERIES.rankLess} | empty superlative | *there is no biggest* / *there is no smallest* under `uo`{data-form=parser.RANK_SERIES.rankLess}; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = none comes to mind | empty list: nobody is on top |

With one name, that name is at the end of the scale: the top under `zol`, and the bottom under `zuol`.

> `zazozon zuol gamahum.`
>
> [z-Azozon | z-rank/less | g-challenge]
>
> "Azozon is the least challenging."

With no name, the join stands alone before the adjective, and the sentence says that nobody is at that end.

> `zol gamahum.`
>
> [z-rank/more | g-challenge]
>
> "There is no most challenging."

The sentence doesn't say why nothing is on top (a tie, no end to the scale, or items that do not compare). To assert a tie, use [equative](/comparatives#equatives) `zoel`. To say someone is on top without naming them, use **`zor`**.

The ending on a join with no names says how much you claim. Closed `zol` states it as a fact, and open `zom` says only that no top one comes to mind. If you can't tell which fits, use `zom`. After two or more names, the open ending leaves the list open instead: the ranking holds, and others may fit in it too.

Here is one sentence for each case:

<!-- cheat-sheet: comparing -->
| Example | Reading |
|---------|---------|
| `zazozon zalazun zahelan zom gamahum` | *Azozon is more challenging than Alazun, who is more challenging than Ahelan* (open: others may fit in the ranking too) |
| `zazozon zalazun zuol gamahum` | *Azozon is less challenging than Alazun* |
| `zol gamahum` | *there is no most challenging* |
| `zom gamahum` | *no most challenging comes to mind* |
| `zuol gamahum` | *there is no least challenging* |
| `zazozon zuol gamahum` | *Azozon is the least challenging (of all)* |
| `zor gamahum` | *whatever ranks highest on challenging* (someone is on top; not saying who) |
| `zazozon zalazun zor gamahum` | *whichever of Azozon or Alazun ranks higher on challenging* |

**Compare with:** a rank join with no shared adjective is an ordinary [rank join](rank-joins.md#rank-joins), which says which item matters more (*A matters more than B*). Add the shared `/ɡ/` when you mean *more ADJ than*.

Two English phrasings are easy to mix up here. *Not as challenging as* says the first name is below the second, so it is `zuol`. *No more challenging than* says less: the first name is below the second or tied with them. For that one, write the whole `zol` comparison as usual, then put `zul` (*not*) after it, the way you [deny a whole list](set-joins.md#and-or-and-denying-a-whole-list).

> `zalazun zazozon zuol gamahum.`
>
> [z-Alazun | z-Azozon | z-rank/less | g-challenge]
>
> "Alazun is not as challenging as Azozon."

> `zalazun zazozon zol gamahum zul.`
>
> [[z-Alazun | z-Azozon | z-rank/more | g-challenge] | z-not]
>
> "Alazun is no more challenging than Azozon."

The `zul` sentence allows a tie, and the `zuol` sentence doesn't. English *no more … than* often hints that neither is very challenging, and the Ageben sentence doesn't say that. For a firm tie, use [`zoel`](/comparatives#equatives).

### Place on a scale (`w#N`) {#place-on-a-scale}
<!-- Agent summary: *the Nth ADJ-est* = the superlative shape (one name + `zol`) + an ordinal in the degree role, `/w/` right before the adjective: `wrodol` (`w#2`) second, `wrogel` (`w#3`) third; `zazozon zol wrodol gelazem.` = the second biggest. Under `zuol` the place counts from the bottom (`zazozon zuol wrodol gelazem.` = the second smallest). From second on; first place = the plain superlative. One name only: with two names the ordinal has no group to rank within; outside a rank fence an ordinal on `/w/` has no reading. A name holds one place only (the second biggest → not the biggest, not the third biggest). Near misses: an ordinal after a noun = the Nth thing (`zodozel grodol` = the second dog); a factor (*twice as big*) goes on `/h/`. Cue: `o`{data-form=form.vowelSeries.back} ≈ rank. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #place-on-a-scale | rows f249689f7bec | prose d6c10654cb17 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/comparatives/arity.ts)
row reserved.degreePlaceShape | word | open | rejects degreePlaceShape
  slot: w
  predicate: structureVisitor (kept as code)
  note: `w#N` needs one name before the fence to rank within.
  advice: Write a place on a scale with one name before `zol` or `zuol` (`zazozon zol wrodol gelazem.`).
  also cites: comparative-arity.md#place-on-a-scale, number-roles.md#number-as-degree, number-roles.md#number-as-degree, comparative-arity.md#place-on-a-scale, comparative-arity.md#place-on-a-scale, comparative-arity.md#place-on-a-scale
  accept: zazozon zol wrodol gelazem.
  teach: zazozon zol wrodol gelazem. ; zazozon zuol wrodol gelazem.
  reject: zazozon zalazun zol wrodol gelazem.
-->

English *the second biggest* names a place just below the winner. Keep the superlative shape, one name before `zol`, and put an ordinal in the degree role, on `/w/` right before the adjective: **`wrodol`** (`w#2`) is *second*, and `wrogel` (`w#3`) is *third*. The place is on the scale the adjective names. (cue: think of the marker vowel `o`{data-form=form.vowelSeries.back} as *rank*, as in `grodol` *the second*)

> `zazozon zol wrodol gelazem.`
>
> [z-Azozon | z-rank/more | [w-2nd | g-big]]
>
> "Azozon is the second biggest."

Under `zuol` the same place counts from the bottom:

> `zazozon zuol wrodol gelazem.`
>
> [z-Azozon | z-rank/less | [w-2nd | g-big]]
>
> "Azozon is the second smallest."

Use the ordinal from *second* on, because first place is the plain superlative. Write it only with one name before `zol` or `zuol`. With two names, the ordinal has no group to rank within, and outside a rank fence (the names and the rank join that closes them) an ordinal on `/w/` has no reading.

A name holds only one place on a scale: if Azozon is the second biggest, Azozon is neither the biggest nor the third biggest.

**Compare with:** an ordinal after a noun picks the Nth *thing* and ranks nothing: `zodozel grodol` is *the second dog*. That word is on `/ɡ/`, and the place on a scale is on `/w/`. A factor (*twice as big*) goes on `/h/`.

### Manner scale (`/h/`) {#manner-scale}
<!-- Agent summary: rank how they act = names, rank join, a manner adverb (`/h/`) immediately after the join, then the verb; the first name is higher on that manner: `zalazun zazozon zol hahunom vowurol.` = Alazun walks more intensely than Azozon. One name = *the most* (`zalazun zol hahunom vowurol.`); tie `zoel` = *as … as* (`zalazun zazozon zoel hahunom vowurol.`). Every name in the rank does the act; the rank or the tie compares only how. Near misses: `/ɡ/` after the join with no verb = a quality of the people (`zalazun zazozon zol gahunom.` = Alazun is more intense than Azozon); `hahunom` after the verb = an ordinary *how*, ranks nothing. -->

When English would say *Alazun walks more intensely than Azozon*, you rank how they walk, not a quality of the people. Keep the same rank join, and write a manner adverb (`/h/`) immediately after it, then the verb. The first name is higher on that manner.

> `zalazun zazozon zol hahunom vowurol.`
>
> [z-Alazun | z-Azozon | z-rank/more | h-intensity] | v-walk
>
> "Alazun walks more intensely than Azozon."

The rest works as it does with an adjective. One name before `zol` is *the most*, and the tie `zoel` is *as … as*:

> `zalazun zol hahunom vowurol.`
>
> [z-Alazun | z-rank/more | h-intensity] | v-walk
>
> "Alazun walks the most intensely."

> `zalazun zazozon zoel hahunom vowurol.`
>
> [z-Alazun | z-Azozon | z-equal-rank | h-intensity] | v-walk
>
> "Alazun walks as intensely as Azozon."

With a verb, every name in the rank does the act: in both `zalazun zazozon zol hahunom vowurol` and `zalazun zazozon zoel hahunom vowurol`, Alazun and Azozon both walk. The rank or the tie compares only how they walk.

**Compare with:** the role letter and the place of the word decide what is ranked. With `g`{data-form=form.roleLetter.adjective} after `zol` and no verb, the same root is a quality of the people:

> `zalazun zazozon zol gahunom.`
>
> [z-Alazun | z-Azozon | z-rank/more | g-intensity]
>
> "Alazun is more intense than Azozon."

After the verb, `hahunom` is an ordinary *how* they walk and ranks nothing.

### Amount scale (`gral`) {#amount-scale}
<!-- Agent summary: rank how many or how much = names, rank join, digitless `gral` as the shared word (after a rank join = *by amount*), then the verb: `zogozelx zodozelx zol gral vuzuvem.` = there are more cats than dogs; `zuol` = fewer (`zogozelx zodozelx zuol gral vuzuvem.`); `zoel` = as many as (`zogozelx zodozelx zoel gral vuzuvem.`). The same `gral` for counted and measured nouns (`zedudal zogudal zol gral vuzuvem.` = there is more tea than coffee). `gral` = you counted or measured; open `gram` = a rough impression, *it looks like more* (`zogozelx zodozelx zol gram vuzuvem.`). How many more = the difference in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `gral`, no unit noun for a count (`zogozelx zodozelx zol gral blragel vuzuvem.` = three more cats than dogs). Another digitless number names the scale of its own kind: `grol` by placing (`zazozon zalazun zoel grol vavurol.` = tied for place), `grul` by a negative amount, `grel` by code. Near misses: after set join `a`{data-form=parser.JOIN_SERIES.and} the shared `gral` describes each item (`zogozelx zodozelx zal gral vuzuvem.` = several cats and several dogs); a named quantity (weight, time) takes its own word (`garolem`, `godurom`). -->

English *more cats than dogs* ranks the cats and the dogs by how many there are. The rank join stays the same, and the shared word is **`gral`**, a [digitless number](digitless-exponents.md#a-number-with-no-digits): a number word that gives no value. After a rank join it means *by amount*.

> `zogozelx zodozelx zol gral vuzuvem.`
>
> [z-cat-x | z-dog-x | z-rank/more | g-amount] | v-exist
>
> "There are more cats than dogs."

The join still says which way the ranking goes. `zuol` is *fewer*, and the tie `zoel` is *as many as*:

> `zogozelx zodozelx zuol gral vuzuvem.`
>
> [z-cat-x | z-dog-x | z-rank/less | g-amount] | v-exist
>
> "There are fewer cats than dogs."

> `zogozelx zodozelx zoel gral vuzuvem.`
>
> [z-cat-x | z-dog-x | z-equal-rank | g-amount] | v-exist
>
> "There are as many cats as dogs."

The noun decides whether English says *many* or *much*: cats are counted, tea is measured. Ageben uses the same `gral` for both.

> `zedudal zogudal zol gral vuzuvem.`
>
> [z-tea | z-coffee | z-rank/more | g-amount] | v-exist
>
> "There is more tea than coffee."

Open **`gram`** ranks by a rough impression instead of a count: *it looks like more cats than dogs*. Use `gral` when you counted or measured, and `gram` when you are going by how it seems.

> `zogozelx zodozelx zol gram vuzuvem.`
>
> [z-cat-x | z-dog-x | z-rank/more | g-amount.about] | v-exist
>
> "It looks like there are more cats than dogs."

To say how many more, put the difference in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `gral`. A count needs no unit noun: the unit is the thing counted.

> `zogozelx zodozelx zol gral blragel vuzuvem.`
>
> [z-cat-x | z-dog-x | z-rank/more | [g-amount | bl-three]] | v-exist
>
> "There are three more cats than dogs."

Another digitless number after a rank join names the scale of its own kind: `grol` (*some rank*) ranks by placing, `grul` (*some negative amount*) by a negative amount, and `grel` (*some code*) by code. Use `grol` when the items hold places in an order, such as the order people arrive in.

> `zazozon zalazun zoel grol vavurol.`
>
> [z-Azozon | z-Alazun | z-equal-rank | g-some-rank] | v-arrival
>
> "Azozon arrives tied for place with Alazun."

**Compare with:** `gral` names the scale only after a rank join. After set join `a`{data-form=parser.JOIN_SERIES.and}, a shared word describes each item, so the same word says *several* of each:

> `zogozelx zodozelx zal gral vuzuvem.`
>
> [z-cat-x | z-dog-x | z-and | g-more-than-one] | v-exist
>
> "There are several cats and several dogs."

For a named quantity such as weight or time, the scale is that quantity's own word (`garolem`, `godurom`): `zodozel zogozel zol garolem` is *the dog is heavier than the cat*.

### Frequency scale (`hral`) {#frequency-scale}
<!-- Agent summary: rank how often = digitless `hral` (*multiple times*) in the manner role, right after the rank join, then the verb: `zazozon zalazun zol hral vowurol.` = Azozon walks more often than Alazun; `zuol` = less often (`zazozon zalazun zuol hral vowurol.`). Only digitless `hral` sets this scale; other number words do not rank how often. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #frequency-scale | rows d01dd12b8351 | prose 3ed235bddf1b | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/comparatives/arity.ts)
row rankJoinNumberManner | partner | allowed | rejects rankJoinNumberManner
  slot: h
  partner: before {parser.RANK_SERIES} [required, adjacent]
  at: afterListJoin
  predicate: enforceShared (kept as code)
  also cites: comparative-arity.md#manner-scale, comparative-arity.md#manner-scale, comparative-arity.md#factor, comparative-arity.md#manner-scale, comparative-arity.md#factor
  accept: zazozon zalazun zol hral vowurol.
  teach: zazozon zalazun zol hral vowurol. ; zalazun zazozon zol hahunom vowurol. ; zalazun zol hahunom vowurol. ; zalazun zazozon zoel hahunom vowurol.
  reject: zazozon zalazun zol hradol vowurol.
row reading.frequencyScale | partner | allowed
  slot: h family number body(markers ra, digits 0)
  partner: before {parser.RANK_SERIES} [required, adjacent]
  at: afterListJoin
  reads: detail:degree | key reading:frequencyScale
  also cites: comparative-arity.md#frequency-scale
  accept: zazozon zalazun zol hral vowurol.
  teach: zazozon zalazun zol hral vowurol. ; zazozon zalazun zuol hral vowurol.
  reject: zazozon zalazun zol hradol vowurol. (rankJoinNumberManner)
-->

English *walks more often than* ranks how many times something happens. Write digitless **`hral`** (*multiple times*) in the manner role, right after the rank join. Only digitless `hral` sets this scale; other number words do not rank how often.

> `zazozon zalazun zol hral vowurol.`
>
> [z-Azozon | z-Alazun | z-rank/more | h-how-often] | v-walk
>
> "Azozon walks more often than Alazun."

With `zuol` in place of `zol`, the first name is the one who does it less often:

> `zazozon zalazun zuol hral vowurol.`
>
> [z-Azozon | z-Alazun | z-rank/less | h-how-often] | v-walk
>
> "Azozon walks less often than Alazun."

### Time scale (`bral`) {#time-scale}
<!-- Agent summary: rank when = digitless `bral` (*later*) right after the rank join, then the verb. `zol` = *later than* (`zazozon zalazun zol bral vavurol.`); `zuol` = *earlier than* (`zazozon zalazun zuol bral vavurol.`). -->

English *arrives earlier than* ranks when something happens. Write digitless **`bral`** (*later*) in the same place, right after the rank join. The scale it names is *later*: rank `o`{data-form=parser.RANK_SERIES.rankMore} is *later than*, and `uo`{data-form=parser.RANK_SERIES.rankLess} is *earlier than*.

> `zazozon zalazun zol bral vavurol.`
>
> [z-Azozon | z-Alazun | z-rank/more | b-later] | v-arrival
>
> "Azozon arrives later than Alazun."

> `zazozon zalazun zuol bral vavurol.`
>
> [z-Azozon | z-Alazun | z-rank/less | b-later] | v-arrival
>
> "Azozon arrives earlier than Alazun."

### *The more …, the more …*: two amounts rise together {#covarying}
<!-- Agent summary: *the more …, the more …* = a digitless number word in each clause (`hral` how often, `gral` how many or how much, `bral` how late), the clauses joined with `xoel`: under the equal-rank join each amount is a scale, and the two move in step (`zazozon hral vowurol xoel zalazun hral vezuvel.` = the more Azozon walks, the more Alazun sleeps). *The more …, the less …* = `xuol`: when the first scale rises, the second falls (`zazozon hral vowurol xuol zalazun hral vezuvel.`). The two clauses need not use the same word; each word keeps its usual place (`gral` after its noun, `bral` in `/b/`); a number with digits = an ordinary amount, not a scale (`zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.` = the more cats there are, the more dogs there are). States only that the two go together, not which one causes the other; cause → a causation hinge. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #covarying | rows 8adb172fc695 | prose b61725cf7b7e | first stamp by agent 2026-12-12
rows: 1 (src/grammar/comparatives/arity.ts)
row reading.covarying | predicate | allowed
  reads: link | key reading:covarying
  predicate: covaryingScales (kept as code)
  also cites: comparative-arity.md#covarying, comparative-arity.md#covarying, comparative-arity.md#covarying
  accept: zazozon hral vowurol xoel zalazun hral vezuvel.
  teach: zazozon hral vowurol xoel zalazun hral vezuvel. ; zazozon hral vowurol xuol zalazun hral vezuvel. ; zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.
-->

English *the more Azozon walks, the more Alazun sleeps* says two amounts rise together. Put a digitless number word in each clause (`hral` for how often, `gral` for how many or how much, `bral` for how late), and join the clauses with **`xoel`**, the equal-rank join on the clause letter `x`{data-form=form.roleLetter.joiner}. On the [frequency scale](#frequency-scale), `hral` after a rank join is the scale of how often. Here too, under the equal-rank join each amount is a scale, and the sentence says the two scales move in step.

> `zazozon hral vowurol xoel zalazun hral vezuvel.`
>
> [z-Azozon | h-more-than-one | v-walk | x-equal-rank | z-Alazun | h-more-than-one | v-sleep]
>
> "The more Azozon walks, the more Alazun sleeps."

For *the more …, the less …*, use **`xuol`**: when the first scale rises, the second falls.

> `zazozon hral vowurol xuol zalazun hral vezuvel.`
>
> [z-Azozon | h-more-than-one | v-walk | x-rank/less | z-Alazun | h-more-than-one | v-sleep]
>
> "The more Azozon walks, the less Alazun sleeps."

The two clauses need not use the same word, and each word keeps its usual place: `gral` after its noun, `bral` in `/b/`. Only a digitless number is a scale here; a number with digits is an ordinary amount.

> `zogozelx gral vuzuvem xoel zodozelx gral vuzuvem.`
>
> [[z-cat-x | g-more-than-one] | v-exist | x-equal-rank | [z-dog-x | g-more-than-one] | v-exist]
>
> "The more cats there are, the more dogs there are."

**Compare with:** `xoel` / `xuol` state only that the two go together, not which one causes the other. To say the first causes the second, use a [causation](/causation) hinge.

### Factor (*twice as … as*) {#factor}
<!-- Agent summary: *N times as ADJ as* = equative `zoel` + the shared adjective + a factor number right after the adjective (`/h/` + marker `ra`{data-form=form.numberMarker.plus}): the first name is at N times the second's height on the scale (`zazozon zalazun zoel gelazem hradol.` = twice as big; `zazozon zalazun zoel gelazem hragel.` = three times as big). Inverse marker `ru`{data-form=form.numberMarker.minus} divides: `hrudol` = *half as* (`zalazun zazozon zoel gelazem hrudol.`). The factor hosts nothing: no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after it. *Three times bigger* usually = the same ratio → `zoel` + `hragel`, not rank `zol`; after `zol` a number `/h/` = an ordinary *N times* on the clause. A gap in units (*two meters taller*) → a measure noun on the scale, not a factor. -->

English *twice as big as* gives the ratio between the two heights on the scale. Use the [equative](/comparatives#equatives) `zoel` (*as … as*) and its shared adjective, then a factor number right after the adjective: `/h/` plus the marker `ra`{data-form=form.numberMarker.plus}, a [number used as an adverb](number-roles.md#number-as-adverb-by-marker). The first name is at that many times the second's height.

> `zazozon zalazun zoel gelazem hradol.`
>
> [z-Azozon | z-Alazun | z-equal-rank | g-big | h-two]
>
> "Azozon is twice as big as Alazun."

English *three times bigger* usually means the same ratio: use `zoel` with `hragel`, not rank `zol`.

> `zazozon zalazun zoel gelazem hragel.`
>
> [z-Azozon | z-Alazun | z-equal-rank | g-big | h-three]
>
> "Azozon is three times as big as Alazun."

After `zol`, a number on `/h/` is not a factor; it is an ordinary *N times* on the clause.

Inverse marker `ru`{data-form=form.numberMarker.minus} divides: `hrudol` is *half as*. The factor hosts nothing, so no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word comes after it.

> `zalazun zazozon zoel gelazem hrudol.`
>
> [z-Alazun | z-Azozon | z-equal-rank | g-big | h-divided-by-two]
>
> "Alazun is half as big as Azozon."

For a gap in units (*two meters taller*), put a measure noun on the scale instead of a factor.

### Sizing a comparison {#sizing}
<!-- Agent summary: where a comparison's size goes, one slot per kind of size: a vague gap = a degree word on `/w/` right before the shared adjective, after `zol` or `zuol` (`zazozon zalazun zol wohalal gamahum.` = far more challenging than); a place = an ordinal on `/w/` right before the adjective, one name only (`zazozon zol wrodol gelazem.` = the second biggest); a count difference = a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after `gral` (`zogozelx zodozelx zol gral blragel vuzuvem.` = three more cats than dogs); a factor = a number on `/h/` right after the adjective, under a tie (`zazozon zalazun zoel gelazem hradol.` = twice as big as). Why a tie takes no `/w/` word (D-83): the `/w/` slot in a rank fence is about the comparison, and a tie has no gap to size; its size is a factor, and its ending says how close the match is; a `/w/` word there would grade the quality, so the tie would claim the quality, which a bare tie does not. A gap in units → a measure noun on the scale. -->

English sizes a comparison in several ways: *far more*, *the second biggest*, *three more*, *twice as big*. Ageben gives each kind of size its own slot, so where the word sits tells you which kind you hear:

| Size | Where it goes | Example | English |
|------|---------------|---------|---------|
| a vague gap | a [degree word](/comparatives#degree) on `/w/` right before the shared adjective, after `zol` or `zuol` | `zazozon zalazun zol wohalal gamahum.` | *far more challenging than* |
| a place | an [ordinal](#place-on-a-scale) on `/w/` right before the adjective, with one name | `zazozon zol wrodol gelazem.` | *the second biggest* |
| a count difference | a [`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word](#amount-scale) right after `gral` | `zogozelx zodozelx zol gral blragel vuzuvem.` | *three more cats than dogs* |
| a factor | a [number on `/h/`](#factor) right after the adjective, under a tie | `zazozon zalazun zoel gelazem hradol.` | *twice as big as* |

Inside a rank fence the `/w/` slot is about the comparison, and a tie (`zoel`, `zoem`) has no gap to size, so it takes no `/w/` word. A tie's size is a factor instead, and its ending says how close the match is. A `/w/` word there would grade the quality itself, so the tie would say the two have the quality, which a bare tie doesn't.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a weighing room

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *pie* | `abodal` | 🥧 |
| *lift* | `velunel` | 🏋️: its abstract is *exertion* |
| *arrival* | `vavurol` | 🛬 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *heavy* | `arolem` |
| *intensity* | `ahunom` |
| *mango* | `amedel` |
| *doughnut* | `ededel` |
| *sleep* | `vezuvel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon is less heavy than Alazun.*

::: details Show answer
`zazozon zalazun zuol garolem.`

[z-Azozon | z-Alazun | z-rank/less | g-heavy]
:::

**2.** *There is no heaviest.*

::: details Show answer
`zol garolem.`

[z-rank/more | g-heavy]
:::

**3.** *Alazun lifts more intensely than Azozon.*

::: details Show answer
`zalazun zazozon zol hahunom velunel.`

[z-Alazun | z-Azozon | z-rank/more | h-intensity] | v-lift
:::

**4.** *There are more mangoes than pies.*

::: details Show answer
`zamedelx zabodalx zol gral vuzuvem.`

[z-mango-x | z-pie-x | z-rank/more | g-amount] | v-exist
:::

**5.** *The pie is twice as heavy as the mango.*

::: details Show answer
`zabodal zamedel zoel garolem hradol.`

[z-pie | z-mango | z-equal-rank | g-heavy | h-two]
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun zol wrodol garolem.`

::: details Show answer
[z-Alazun | z-rank/more | [w-2nd | g-heavy]]

*Alazun is the second heaviest.*
:::

**2.** `zazozon zalazun zol hral velunel.`

::: details Show answer
[z-Azozon | z-Alazun | z-rank/more | h-how-often] | v-lift

*Azozon lifts more often than Alazun.*
:::

**3.** `zahelan zalazun zuol bral vavurol.`

::: details Show answer
[z-Ahelan | z-Alazun | z-rank/less | b-later] | v-arrival

*Ahelan arrives earlier than Alazun.*
:::

**4.** `zazozon hral velunel xoel zalazun hral vezuvel.`

::: details Show answer
[z-Azozon | h-more-than-one | v-lift | x-equal-rank | z-Alazun | h-more-than-one | v-sleep]

*The more Azozon lifts, the more Alazun sleeps.*
:::

**5.** `zalazun zazozon zol garolem zul.`

::: details Show answer
[[z-Alazun | z-Azozon | z-rank/more | g-heavy] | z-not]

*Alazun is no heavier than Azozon.*
:::

**6.** `zabodalx zededelx zol gram vuzuvem.`

::: details Show answer
[z-pie-x | z-doughnut-x | z-rank/more | g-amount.about] | v-exist

*It looks like there are more pies than doughnuts.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun is not as heavy as Azozon.* `zalazun zazozon zuol garolem.` or `zalazun zazozon zol garolem zul.`

::: details Show answer
`zalazun zazozon zuol garolem.`

[z-Alazun | z-Azozon | z-rank/less | g-heavy]

*Not as … as* puts Alazun below, **`zuol`**; denying **`zol`** also allows a tie.
:::

**2.** *Azozon lifts more intensely than Ahelan.* `zazozon zahelan zol hahunom velunel.` or `zazozon zahelan zol gahunom velunel.`

::: details Show answer
`zazozon zahelan zol hahunom velunel.`

[z-Azozon | z-Ahelan | z-rank/more | h-intensity] | v-lift

The ranking is how they lift, so the scale is `/h/`; `/ɡ/` would rank the people.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon is three times as heavy as Ahelan.* <!-- lint: error -->`zazozon zahelan zol garolem hragel.`

::: details Show answer
`zazozon zahelan zoel garolem hragel.`

[z-Azozon | z-Ahelan | z-equal-rank | g-heavy | h-three]

A factor goes with the equative **`zoel`**; after **`zol`** the number is just *three times* on the clause.
:::
