---
band: intermediate
checkpoint:
  path: 60
  status: exists
  setting: a wedding
  introduces: >-
    Rank joins (tie **`oe`{data-form=parser.JOIN_SERIES.equal-rank}**); invert **`ua`{data-form=parser.JOIN_SERIES.everything-but}/`uo`{data-form=parser.JOIN_SERIES.rank/less}/`ue`{data-form=parser.JOIN_SERIES.anything-but}**; route **`ao`{data-form=parser.JOIN_SERIES.in-order}**; rank with one item or none (`zol`, `zoel`,
    `zaol`, `zuol`, `zor`, …)
  notes: >-
    Top up the existing checkpoint: its SHARED, fence-nesting, *respectively*, *and/or*, and whole-list denial items
    moved off with their H3s to `list-structure.md` and `set-joins.md` and were dropped, so it is short of English →
    Ageben, Ageben → English, and decision items. **New words** *ring* and *dress* have no item, and Review *wine*,
    *beer*, *walk*, *punch*, *see* are unused. `review-intermediate.md` has no item for this page (its *SHARED after
    the join* item now links `list-structure.md`): add one. Universals/domains are Intermediate on
    `universals-domains.md`. Sample **decisions**, not every H3
movedFrom:
  - from: /joins.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- generated tables (3): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (scripts/cheat-sheet-blocks.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #rank-joins: 1 interpreter class, 10 grammar row cites (src/grammar/)
- #invert-u-stacks: 2 construction homes, 2 interpreter classes, 2 frame keys, 20 grammar row cites (src/grammar/)
- #route-ao: 1 construction home, 1 interpreter class, 12 grammar row cites (src/grammar/)
- #rank-single-standalone: 19 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- rank-joins.md
-->

# Rank joins {#rank-joins-sitting}

A rank join puts the listed items in order: a tie, the order reversed, or a route from first to last. Like the other joins, it can also close a list of one item, or of none.

### Rank joins {#rank-joins}
<a id="priority-ranking-e"></a>
<!-- Agent summary: tie = a rank join with two vowels, `o`{data-form=parser.JOIN_SERIES.rank/more} then `e`{data-form=parser.JOIN_SERIES.or-exactly-one}: closed `zoel`, open `zoem`. *A is as ADJ as B* = the names, the tie, then the adjective right after it (`zazozon zalazun zoel gamahum.`); the adjective grades the whole list. In a tie the order of the names does not matter (`zalazun zazozon zoel gamahum.` = the same claim). Ending: `zoel` = exact match; `zoem` = *about as … as* (`zazozon zalazun zoem gamahum.`), the open ending worked on a tie (joins#join-endings); unsure → `zoem`. Near miss: plain rank `zol` in the same place ranks the first name higher (`zazozon zalazun zol gamahum.` = more challenging than). *More* / *most* and *less* / *least* = `o`{data-form=parser.JOIN_SERIES.rank/more} / `uo`{data-form=parser.JOIN_SERIES.rank/less} + the same shared adjective (comparatives). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #rank-joins | rows 6ca42e3eeea8 | prose ef8df8e765c9 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/joins/structure.ts)
form oe | set parser.JOIN_SERIES
row joinSeries.equalRank | word | allowed
  slot: root equalRank {parser.JOIN_SERIES}
  reads: structure | key joinSeries:equalRank
  solve: fn Translator.ranked | heads tie(S, A, B, E) over orderedPair; ratio(S, A, B, V) over one
  also cites: rank-joins.md#rank-joins, comparatives.md#equatives-oe-shared-scale, comparatives.md#equatives-oe-shared-scale, rank-joins.md#rank-joins, rank-joins.md#rank-joins, rank-joins.md#rank-joins, comparatives.md#equatives-oe-shared-scale
  accept: zazozon zalazun zoel gamahum.
  teach: zazozon zalazun zoel gamahum. ; zazozon zalazun zoem gamahum. ; zoel
-->

When English would say two people are *as ADJ as* each other, use a tie: a rank join with two vowels, `o`{data-form=parser.JOIN_SERIES.rank/more} then `e`{data-form=parser.JOIN_SERIES.or-exactly-one} (**`zoel`**, or open **`zoem`**). Write the names, then the tie, then the adjective right after it, so the adjective grades the whole list.

> `zazozon zalazun zoel gamahum.`
>
> [z-Azozon | z-Alazun | z-equal-rank | g-challenge]
>
> "Azozon is as challenging as Alazun."

In a tie, the order of the names doesn't matter. Swap them and you've made the same claim:

> `zalazun zazozon zoel gamahum.`
>
> [z-Alazun | z-Azozon | z-equal-rank | g-challenge]
>
> "Alazun is as challenging as Azozon."

The ending says how close the match is. Closed `zoel` is an exact match, and open `zoem` is *about as … as*. If you can't tell whether the match is exact, say `zoem`: it's the open ending, the same claim with exactness dropped ([endings on a join](/joins#join-endings)).

> `zazozon zalazun zoem gamahum.`
>
> [z-Azozon | z-Alazun | z-equal-rank.open | g-challenge]
>
> "Azozon is about as challenging as Alazun."

Plain rank `zol` goes in the same place as the tie, and there the order of the names does matter, because the first name ranks higher:

> `zazozon zalazun zol gamahum.`
>
> [z-Azozon | z-Alazun | z-rank/more | g-challenge]
>
> "Azozon is more challenging than Alazun."

**Compare with:** *more / most* and *less / least* use `o`{data-form=parser.JOIN_SERIES.rank/more} / `uo`{data-form=parser.JOIN_SERIES.rank/less} plus the same shared adjective ([comparatives](/comparatives)).

### *Everything but*, *last first*, *anything but these* {#invert-u-stacks}
<!-- Agent summary: a leading `u`{data-form=parser.JOIN_SERIES.not} inverts the vowel after it. `ua`{data-form=parser.JOIN_SERIES.everything-but} (invert add) = *everything but* the listed (`zedudal zogudal zual`); `ue`{data-form=parser.JOIN_SERIES.anything-but} (invert menu) = *anything but* the listed, a free choice outside the list (`zedudal zogudal zuel`); `uo`{data-form=parser.JOIN_SERIES.rank/less} (invert rank) = the ranking reversed, *A after B after C*, last first (`zazozon zalazun zahelan zuol`; with `zol` the first name ranks highest). `zuol` + a SHARED adjective = *less … than* (`zazozon zalazun zuol gamahum.` = Azozon is less challenging than Alazun). What *everything* / *anything* ranges over = context, or a SHARED `/ɡ/` that names the kind (`zual gogozel` = every cat). Endings: *optional* = plain `…em` only; on `ue`{data-form=parser.JOIN_SERIES.anything-but}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open (`zedudal zogudal zuem`). As two-vowel joins, the stacks take no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (joins#join-endings). Near miss: plain `u`{data-form=parser.JOIN_SERIES.not} = *not* / *none of* the listed (`zedudal zogudal zul` = neither tea nor coffee), not an invert stack. Cues: `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `a`{data-form=parser.JOIN_SERIES.and} ≈ add / `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank / `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #invert-u-stacks | rows 90f6fc71e46d | prose 9b2fb234ee1e | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/joins/structure.ts)
form uo / ue | set parser.JOIN_SERIES
row joinSeries.rankLess | word | allowed
  slot: root rankLess {parser.JOIN_SERIES}
  reads: frame:binder | family binder | reach clause | key joinSeries:rankLess
  also cites: rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks, rank-joins.md#rank-single-standalone, comparative-arity.md#full-comparative-arity, rank-joins.md#rank-single-standalone, comparative-arity.md#full-comparative-arity
  accept: zazozon zalazun zahelan zuol
  teach: zazozon zalazun zahelan zuol ; zazozon zalazun zuol gamahum. ; zazozon zuol gamahum. ; zazozon zuom
row joinSeries.anythingBut | word | allowed
  slot: root anythingBut {parser.JOIN_SERIES}
  reads: frame:polarity | family polarity | reach list | key joinSeries:anythingBut
  solve: fn Translator.body | holds(neg(T[k])) :- on(Id).
  also cites: rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks, rank-joins.md#invert-u-stacks
  accept: zedudal zogudal zuel
  teach: zedudal zogudal zuel ; zedudal zogudal zuem
  reject: zedudal zogudal zuer (stackedJoinResume)
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

You already know *everything but* (`ua`{data-form=parser.JOIN_SERIES.everything-but}): a leading `u`{data-form=parser.JOIN_SERIES.not} inverts the add vowel `a`{data-form=parser.JOIN_SERIES.and}, which turns *these items* into *all but these items*. It inverts the rank vowel `o`{data-form=parser.JOIN_SERIES.rank/more} and the choice vowel `e`{data-form=parser.JOIN_SERIES.or-exactly-one} the same way: **`uo`{data-form=parser.JOIN_SERIES.rank/less}** reverses a ranking, and **`ue`{data-form=parser.JOIN_SERIES.anything-but}** offers everything outside the list. So one join word says *last first* or *anything but these*.

<!-- table-source: parser.JOIN_SERIES column=Ageben -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `ua`{data-form=parser.JOIN_SERIES.everything-but} | invert add | *everything but* the listed | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `uo`{data-form=parser.JOIN_SERIES.rank/less} | invert rank | *A after B after C* (last first) | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |
| `ue`{data-form=parser.JOIN_SERIES.anything-but} | invert menu | *anything but* the listed (free choice outside) | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |

`ua`{data-form=parser.JOIN_SERIES.everything-but} and `ue`{data-form=parser.JOIN_SERIES.anything-but} both set the listed items aside. `ua`{data-form=parser.JOIN_SERIES.everything-but} then takes all the rest, and `ue`{data-form=parser.JOIN_SERIES.anything-but} offers the rest as a free choice:

> `zedudal zogudal zual`
>
> [z-tea | z-coffee | z-everything-but]
>
> "everything but tea and coffee"

> `zedudal zogudal zuel`
>
> [z-tea | z-coffee | z-anything-but]
>
> "anything but tea and coffee"

Which things *everything* or *anything* covers comes from context, or from a [SHARED](list-structure.md#a-word-for-the-whole-list) `/ɡ/` that names the kind. SHARED is a word right after the join word: *every cat* is `zual gogozel`.

`uo`{data-form=parser.JOIN_SERIES.rank/less} reverses the ranking of the same names. With plain `o`{data-form=parser.JOIN_SERIES.rank/more} the first name ranks highest, and with `uo`{data-form=parser.JOIN_SERIES.rank/less} it ranks last:

> `zazozon zalazun zahelan zol`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-rank/more]
>
> "Azozon before Alazun before Ahelan"

> `zazozon zalazun zahelan zuol`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-rank/less]
>
> "Azozon, Alazun, Ahelan, from last to first"

With a SHARED adjective after it, `zuol` is *less … than*: `zazozon zalazun zuol gamahum.` is *Azozon is less challenging than Alazun*.

On `ue`{data-form=parser.JOIN_SERIES.anything-but}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open, as it does on an and-list: `zedudal zogudal zuem` is *anything but tea and coffee (and possibly more)*. It doesn't mean *optional*, which is the reading of plain `…em` only. As two-vowel joins, these three stacks don't take `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ([endings on a join](/joins#join-endings)).

**Compare with:** plain `u`{data-form=parser.JOIN_SERIES.not} is *not* / *none of* the listed, not an invert stack. It only denies the items:

> `zedudal zogudal zul`
>
> [z-tea | z-coffee | z-not]
>
> "neither tea nor coffee"

### In order: *A, then B* {#route-ao}
<!-- Agent summary: *A, then B* (an itinerary, a turn order, *from 3 to 5*) = the items in that order, closed with `ao`{data-form=parser.JOIN_SERIES.in-order} (`zazozon zalazun zahelan zaol`). First item = where the sequence starts, not the winner; rank `o`{data-form=parser.JOIN_SERIES.rank/more} would put the first item at the top (`zazozon zalazun zahelan zol` = Azozon before Alazun before Ahelan). Open `zaom` = *roughly A, then B* (`zazozon zalazun zaom`); unsure whether the order is exact → `zaom`. One item: `zazozon zaol` = *start with Azozon* / *from Azozon on*; `zazozon zaom` = *maybe start with Azozon*. Standalone: `zaol` = *in no particular order* / *any order*; `zaom` = *not sure where to start*. A route does not say which item is better; with a SHARED quality it sorts the list from low to high (`zazozon zalazun zahelan zaol gamahum.`). Two numbers in a route = two values in order (`zragel zrazal zaol` = 3, then 5). Cue: `a`{data-form=parser.JOIN_SERIES.and} ≈ add, then `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank: *and then*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #route-ao | rows 2698cdeaf8ee | prose 4e94fa0f89f3 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/joins/structure.ts)
form ao | set parser.JOIN_SERIES
row joinSeries.inOrder | word | allowed
  slot: root inOrder {parser.JOIN_SERIES}
  reads: structure | key joinSeries:inOrder
  also cites: rank-joins.md#route-ao, rank-joins.md#route-ao, rank-joins.md#route-ao, rank-joins.md#route-ao, rank-joins.md#route-ao, rank-joins.md#route-ao
  accept: zazozon zalazun zahelan zaol
  teach: zazozon zalazun zahelan zaol ; zazozon zalazun zaom ; zragel zrazal zaol ; zazozon zaol ; zaol ; zazozon zalazun zahelan zaol gamahum.
-->

When English says *A, then B* (an itinerary, a turn order, *from 3 to 5*), write the items in that order and close the list with **`ao`{data-form=parser.JOIN_SERIES.in-order}**. The first item is then where the sequence starts, not the winner.

> `zazozon zalazun zahelan zaol`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-in-order]
>
> "Azozon, then Alazun, then Ahelan"

Rank `o`{data-form=parser.JOIN_SERIES.rank/more} on the same names would instead put the first item at the top (*A matters more than B*):

> `zazozon zalazun zahelan zol`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-rank/more]
>
> "Azozon before Alazun before Ahelan"

The table gives the route with one item and with none.

<!-- cheat-sheet: joins-hooks -->
<!-- generated: join-arity series=ao -->
| Ageben | Items | English |
|--------|-------|---------|
| `zaom` | one | *maybe start with X* |
| `zaol` | one | *start with X* / *from X on* |
| `zaom` | none | *not sure where to start* |
| `zaol` | none | *in no particular order* / *any order* |
<!-- /generated -->


With two or more items, closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} gives the order and open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} gives it roughly:

> `zazozon zalazun zaom`
>
> [z-Azozon | z-Alazun | z-in-order.open]
>
> "roughly Azozon, then Alazun"

If you can't tell whether the order is exact, say `zaom` ([endings on a join](/joins#join-endings)).

One item before the join is where the route starts: `zazozon zaol` is *start with Azozon* or *from Azozon on*, and open `zazozon zaom` is *maybe start with Azozon*. The join alone is a route with no items. `zaol` is then *in no particular order* or *any order*, and `zaom` is *not sure where to start*.

A route does not say which item is better. With a SHARED quality it sorts the list from low to high:

> `zazozon zalazun zahelan zaol gamahum.`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-in-order | g-challenge]
>
> "Azozon, Alazun, Ahelan, from least to most challenging."

Two numbers in a route are two values in order: `zragel zrazal zaol` is *3, then 5*. (cue: think of `a`{data-form=parser.JOIN_SERIES.and} as *add*, then `o`{data-form=parser.JOIN_SERIES.rank/more} as *rank*: *and then*)

### Rank with one item or none {#rank-single-standalone}
<!-- Agent summary: a rank join closes a list of one item, or of none, like the set joins. Both tables hold the same eleven join words, generated from the arity rows; count the items before the join. Vowels: `o`{data-form=parser.JOIN_SERIES.rank/more} rank, `oe`{data-form=parser.JOIN_SERIES.equal-rank} tie, `ao`{data-form=parser.JOIN_SERIES.in-order} route, `uo`{data-form=parser.JOIN_SERIES.rank/less} last place. Endings: the four of joins#join-endings (link, not restated); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a fixed phrase (`on`, `oen`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on `o`{data-form=parser.JOIN_SERIES.rank/more} (`or`). One item: `zazozon zol` = *only Azozon matters*, `zazozon zom` = *mainly Azozon*; `zazozon zuol` = *Azozon last*, `zazozon zuom` = *mainly leave Azozon for last*; `zazozon zoel` / `zazozon zoem` = equal priority to Azozon, closed / soft; `zazozon zaol` = *start with Azozon*; `zazozon zon` = *Azozon first* (fixed phrase) / *Azozon, as usual*; `zedudal zor` = *preferably some tea*. + SHARED scale: `zol` → superlative, `zuol` → *least* (`zazozon zuol gamahum.`). Standalone: `zol` = nothing on top (*no favorite*; + SHARED scale *there is no biggest*); `zuol` = nothing at the bottom (*no least-favorite*, no veto); neither = tied (that is `zoel`, *it's a draw*) or *whichever is on top* (that is `zor`); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = a fact about the set, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = you know of none. -->

You already know single-item *just X* and standalone *nothing*: a join can close a list of one item, or of none. A rank join takes one item, or none, the same way: a rank of one, a tie of one, a route start, or a last place. So one join word can say *only X matters*, *X last*, or *it's a draw*.

Both tables below hold the same eleven join words, and you can learn them as four vowels and four endings. The vowels are `o`{data-form=parser.JOIN_SERIES.rank/more} for rank, `oe`{data-form=parser.JOIN_SERIES.equal-rank} for a tie, `ao`{data-form=parser.JOIN_SERIES.in-order} for a route, and `uo`{data-form=parser.JOIN_SERIES.rank/less} for last place. The endings are the four [endings on a join](/joins#join-endings). In these tables, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes a fixed phrase on `o`{data-form=parser.JOIN_SERIES.rank/more} and `oe`{data-form=parser.JOIN_SERIES.equal-rank}, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes on `o`{data-form=parser.JOIN_SERIES.rank/more}. To know which table a join word is in, count the items before it.

**Rank: single-item**

<!-- generated: join-arity series=o|oe|ao|uo items=1 -->
| Ageben | Use | English |
|--------|-----|---------|
| `zol` | closed rank of one | *only X matters* / *X, period*; + SHARED scale → superlative ([comparatives](/comparatives)) |
| `zom` | open rank of one | *X first* / *mainly X*; + SHARED scale → open superlative |
| `zoel` | closed tie of one | *X tied for* / equal priority to X |
| `zoem` | open tie of one | *X about tied for* / soft equal priority |
| `zoen` | fixed tie of one | *X tied for* (a fixed, conventional draw label) |
| `zaom` | open route start | *maybe start with X* |
| `zaol` | closed route start | *start with X* / *from X on* |
| `zuol` | closed last place | *X last*; + SHARED scale → least |
| `zuom` | open last place | *mainly leave X for last* |
| `zon` | fixed first | *X first* (fixed phrase) / *X, as usual* |
| `zor` | unspecified ranked member | *preferably some X* / *X as a priority* |
<!-- /generated -->


With one item, watch the ending. Closed `zuol` puts Azozon last, and open `zuom` says *mainly*:

> `zazozon zuol`
>
> [z-Azozon | z-rank/less]
>
> "Azozon last"

> `zazozon zuom`
>
> [z-Azozon | z-rank/less.open]
>
> "mainly leave Azozon for last"

Rank `o`{data-form=parser.JOIN_SERIES.rank/more} has the same pair, which you know from Beginner: `zazozon zol` is *only Azozon matters*, and `zazozon zom` is *mainly Azozon*. On a tie, `zazozon zoel` is equal priority to Azozon, and `zazozon zoem` is soft equal priority. On a route, `zazozon zaol` is *start with Azozon* and `zazozon zaom` is *maybe start with Azozon*.

A SHARED scale right after the join makes a rank of one a superlative, and a last place of one *least*:

> `zazozon zuol gamahum.`
>
> [z-Azozon | z-rank/less | g-challenge]
>
> "Azozon is the least challenging."

The `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} forms are fixed phrases. `zazozon zon` is *Azozon first* as a set expression, or *Azozon, as usual*, and `zazozon zoen` is *Azozon tied for* as a conventional draw label. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the join stands for a ranked member you aren't naming, so `zedudal zor` is *preferably some tea*.

**Rank: standalone**

Standalone `o`{data-form=parser.JOIN_SERIES.rank/more} says nothing is on top (no favorite; with a SHARED scale, *there is no biggest*). Standalone `uo`{data-form=parser.JOIN_SERIES.rank/less} says nothing is at the bottom (no least, no veto). Neither says the items are tied (that is `oe`{data-form=parser.JOIN_SERIES.equal-rank}), and neither picks out *whichever is on top* (that is `zor`). Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} states it as a fact about the set; open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} says only that you know of none.

<!-- generated: join-arity series=o|oe|ao|uo items=0 -->
| Ageben | Use | English |
|--------|-----|---------|
| `zol` | closed empty rank | *no favorite* / *nobody's first*; + SHARED scale → *there is no biggest* |
| `zom` | open empty rank | *no favorite, as far as I know*; + SHARED scale → *no biggest comes to mind* |
| `zoel` | closed empty tie | *it's a draw* / *tie* |
| `zoem` | open empty tie | *probably a tie* / *looks even* |
| `zoen` | fixed empty tie | *it's a draw* (fixed phrase) |
| `zaom` | open empty route | *not sure where to start* |
| `zaol` | closed empty route | *in no particular order* / *any order* |
| `zuol` | closed empty last | *no least-favorite* / *nobody's last*; + SHARED scale → *there is no smallest* |
| `zuom` | open empty last | *no objection* (not naming a veto) |
| `zon` | fixed empty rank | *no favorite* (fixed phrase) |
| `zor` | unspecified empty rank | *whatever's most important* |
<!-- /generated -->


The same join word reads differently with one item and with none:

> `zazozon zol`
>
> [z-Azozon | z-rank/more]
>
> "only Azozon matters"

> `zol`
>
> z-rank/more
>
> "no favorite"

A tie with no items is `zoel`, *it's a draw*, with open `zoem` for *probably a tie* and `zoen` as the fixed phrase. A route with no items is `zaol`, *in no particular order*, or `zaom`, *not sure where to start*. `zuom` is *no objection*: you aren't naming a veto. `zon` is *no favorite* as a fixed phrase, and `zor` is *whatever's most important*.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a wedding

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *ring* | `orebel` | 💍 |
| *veil* | `ovobul` | 👰 |
| *dress* | `edobal` | 👗 |
| *kiss* | `veguyal` | 💏 |
| *white* | `ewulel` | ⚪ |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *wine* | `owudal` |
| *beer* | `obudal` |
| *walk* | `vowurol` |
| *see* | `vayebel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon kisses first, then Alazun.*

::: details Show answer
`zazozon zalazun zaol veguyal.`

[z-Azozon | z-Alazun | z-in-order] | v-kiss
:::

**2.** *Ahelan sees everything but the ring and the dress.*

::: details Show answer
`zahelan dorebel dedobal dual vayebel.`

z-Ahelan | [d-ring | d-dress | d-everything-but] | v-see
:::

**3.** *Azozon, Ahelan, and Alazun walk, from last to first.*

::: details Show answer
`zazozon zahelan zalazun zuol vowurol.`

[z-Azozon | z-Ahelan | z-Alazun | z-rank/less] | v-walk
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zovobul zuel`

::: details Show answer
[z-veil | z-anything-but]

*anything but the veil*
:::

**2.** `zahelan zuol`

::: details Show answer
[z-Ahelan | z-rank/less]

*Ahelan last*
:::

**3.** `zowudal zor`

::: details Show answer
[z-wine | z-whatever-ranks]

*preferably some wine*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan, then Alazun, then Azozon.* (a turn order) `zahelan zalazun zazozon zaol` or `zahelan zalazun zazozon zol`

::: details Show answer
`zahelan zalazun zazozon zaol`

[z-Ahelan | z-Alazun | z-Azozon | z-in-order]

Route **`ao`{data-form=parser.JOIN_SERIES.in-order}** makes the first item the start; rank **`o`{data-form=parser.JOIN_SERIES.rank/more}** would make it the most important.
:::

**2.** *The dress is as white as the veil.* `zedobal zovobul zoel gewulel.` or `zedobal zovobul zol gewulel.`

::: details Show answer
`zedobal zovobul zoel gewulel.`

[z-dress | z-veil | z-equal-rank | g-white]

The tie **`oe`{data-form=parser.JOIN_SERIES.equal-rank}** puts the two on a par; rank **`o`{data-form=parser.JOIN_SERIES.rank/more}** would make the dress the whiter one.
:::

**3.** *Anything but beer.* (any other drink is fine) `zobudal zuel` or `zobudal zul`

::: details Show answer
`zobudal zuel`

[z-beer | z-anything-but]

The invert **`ue`{data-form=parser.JOIN_SERIES.anything-but}** offers a free choice outside the list; plain **`u`{data-form=parser.JOIN_SERIES.not}** only says *not beer*.
:::
