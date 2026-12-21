---
band: intermediate
checkpoint:
  path: 82
  status: exists
  setting: a mountain trail
  introduces: Defined core (full); conjuncts; dependent *when*
movedFrom:
  - from: /restrictors.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #exclusive-and-ranked-times: 2 grammar row cites (src/grammar/)
- #occasions-vs-a-dependent-when: 7 grammar row cites (src/grammar/)
- #more-occasions: 1 construction home, 1 rejection, 23 grammar row cites (src/grammar/)
- #ranked-with-listed-occasions: 1 construction home, 14 grammar row cites (src/grammar/)
- #unspecified-member-r: 12 grammar row cites (src/grammar/)
- #intermediate-ageben-to-english: 2 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- more-occasions.md
-->

# Exclusive and ranked times {#exclusive-and-ranked-times}

Beginner restrictors said *only when*, *always*, and *sometimes*. This page first sets them apart from a whole sentence used as the occasion (*if Azozon walks*), which takes a hinge word instead. It then gives the rest of the restrictor vowel map, for *either when A or when B* and *always except when…*. Next come the ranked restrictors, for *preferably when A, or else when B*, and last the restrictors that point at some time without saying which.

### A whole sentence as the occasion (*when*, *if*) {#occasions-vs-a-dependent-when}
<!-- Agent summary: occasion = an adverb word → restrictor list (`zahelan vozuyel herulal hal.`). Occasion = a whole sentence (*if Azozon walks*) → hinge + `blarl`: `/th/` `thohem` *if*, or an `/h/` time hinge such as `herom` *while*; the main sentence stops after `blarl` and the next sentence is the occasion (`zahelan vozuyel thohem blarl zazozon vowurol.`, `zahelan vozuyel herom blarl zazozon vowurol.`). English *when* + a sentence = one of three, by meaning: at the same time → `herom blarl`; once the other event is over → `halam blarl` (`zahelan vozuyel halam blarl zazozon vowurol.`); *whenever* / *in the case that* → `thohem blarl`. Near miss: `blarl` right after a restrictor such as `hal`; a restrictor is not a hinge. A listed occasion can also be a longer unit: an `/h/` word with its `/b/`, or a run of adjacent `/w/` words. On a command: plain `thohem blarl` is checked once, when carried out; bare `hual` before it = a standing order, done each time the condition comes true (`yol vowurol hual thohem blarl zazozon vehohel.`); a time hinge waits and is done once, when the time comes (`yol vowurol herom blarl zazozon vehohel.`). -->

A restrictor comes after a list of occasions, and each occasion in the list is an adverb: `herulal` *when it rains*, `hanurul` *at night*. English *when* and *if* can also introduce a whole sentence as the occasion, as in *if Azozon walks*. Write that with a hinge word and the stand-in [`blarl`](/dependents#hinges), the pair you know from *because*: the hinge names the link, the main sentence stops after `blarl`, and the next sentence is the occasion. The hinge is on `/th/` for *if* (`thohem`), and on `/h/` for a link in time, such as *while* or *until*.

English *when* with a sentence is one of three. At the same time is `herom blarl`, once the other event is over is `halam blarl`, and *whenever* or *in the case that* is `thohem blarl`.

In the first sentence below, the occasion is the one word `herulal`, so it's listed before the restrictor `hal`. In the second, the occasion is Azozon's walking, which takes a sentence to say, so it follows `thohem blarl`:

> `zahelan vozuyel herulal hal.`
>
> z-Ahelan | v-sing | h-rain | h-only-when
>
> "Ahelan sings only when it rains."

> `zahelan vozuyel thohem blarl zazozon vowurol.`
>
> z-Ahelan | v-sing | [th-if | bl-that-clause] | z-Azozon | v-walk
>
> "Ahelan sings if Azozon walks."

A time hinge on `/h/` takes its sentence the same way. Here it is `herom` *while*:

> `zahelan vozuyel herom blarl zazozon vowurol.`
>
> z-Ahelan | v-sing | [h-while | bl-that-clause] | z-Azozon | v-walk
>
> "Ahelan sings while Azozon walks."

With `halam` *after* in the same place, `zahelan vozuyel halam blarl zazozon vowurol.` is *Ahelan sings after Azozon walks*, the *when* that means the walk is over first.

The mistake to avoid is `blarl` right after a restrictor such as `hal`. A restrictor closes a list of occasion words and isn't a hinge, so no sentence can follow it as its occasion.

A listed occasion doesn't have to be a single word. It can be a longer unit: an `/h/` word with its `/b/`, or a run of adjacent `/w/` words.

> `zahelan vozuyel halam blozulul hal.`
>
> z-Ahelan | v-sing | [h-after | bl-storm] | h-only-when
>
> "Ahelan sings only after the thunderstorm."

On a command, the occasion also says how long the order lasts. A plain *if* on a command is [checked once](/causation#if), when the command is carried out: if the condition doesn't hold then, there is nothing to do. Put a bare `hual` *at all times* (from [Restrictors](/restrictors)) before `thohem blarl`, and the order stands instead: the listener does it each time the condition comes true. Here that is each time Azozon sits:

> `yol vowurol hual thohem blarl zazozon vehohel.`
>
> y-command | v-walk | h-always | [th-if | bl-that-clause] | z-Azozon | v-sit
>
> "Whenever Azozon sits, walk."

With a time hinge on a command, the listener waits for that time instead. With `herom blarl`, they don't walk now: they walk once, when Azozon sits, and then the order is over.

> `yol vowurol herom blarl zazozon vehohel.`
>
> y-command | v-walk | [h-while | bl-that-clause] | z-Azozon | v-sit
>
> "Walk while Azozon sits."

### *Either when*, *and/or when*, *not when* {#more-occasions}
<a id="defined-core-full"></a>
<!-- Agent summary: restrictor vowels and endings = the join's, stated once here (joins#join-series, knowing#ending-traits); the `/h/` occasion words + their restrictor = one unit. `a`{data-form=parser.JOIN_SERIES.and} listed times: `hal` *only when…* / bare *never*, `ham` *when…, among other occasions* (`zazozon vowurol herulal hanurul hal.`). `e`{data-form=parser.JOIN_SERIES.or-exactly-one} one exclusive time menu: `hel` *either when A or when B (not both)* (`zazozon vowurol herulal hanurul hel.`); `hem` also allows *or never* (`zazozon vowurol herulal hanurul hem.`). `ae`{data-form=parser.JOIN_SERIES.and/or} any of the listed times suffices: `hael` / `haem` *when A and/or when B*, open `haem` adds *and maybe at other times* (`zalazun vezuvel herulal hozulal hael.`). `u`{data-form=parser.JOIN_SERIES.not} inverts the list: `hul` *not when…* (`zazozon vowurol herulal hul.`), `hum` *not when…, for one*. `ua`{data-form=parser.JOIN_SERIES.everything-but} every time minus the listed exceptions: `hual` / `huam` *always except when…*, bare *always* / *usually* (`zazozon vowurol herulal hual.`). `ue`{data-form=parser.JOIN_SERIES.anything-but} any leftover time minus the listed exceptions: `huel` / `huem` *anytime except when…*, open `huem` adds *for one* (`zazozon vowurol herulal huel.`). Near miss: `hur` = some leftover occasion (*some other time*) vs `huel` = leftover times in general. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on every row leaves the list open as on a join. Bare: only `hal` / `ham` and `hual` / `huam` (and the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words); `hel`, `hael`, `hul`, `huel` and their `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} partners need ≥ 1 occasion before them, on `/h/` and `/w/`, and with none are no word (rejected, `bareRestrictor`). Same map on `/w/` before an adjective or prefix-less hook (`wal`, `wam`, `wual`, `wuam`, `war`, `wer`, `wur`, and every row of the table), in one run of words immediately before it (`zazozon werulal wanurul wael guzemel.`, `zazozon werulal wanurul wel guzemel.`). Cues: `a`{data-form=parser.JOIN_SERIES.and} ≈ add, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice, `u`{data-form=parser.JOIN_SERIES.not} ≈ undo. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #more-occasions | rows d33826e86adf | prose 2f4f1e39fe21 | confirmed by agent 2026-12-21, prose unchanged
rows: 2 (src/grammar/restrictors/occasions.ts)
form set | set parser.RESTRICTOR_CONSTRUCTIONS
form e / ae / u / ue / o / ao / oe / uo | set parser.JOIN_SERIES
row restrictor.set | word | allowed
  slot: root set {parser.RESTRICTOR_CONSTRUCTIONS}
  also cites: more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#more-occasions
  accept: zazozon vowurol herulal hanurul hel.
  teach: zazozon vowurol herulal hanurul hel. ; zazozon vowurol herulal hanurul hem. ; zalazun vezuvel herulal hozulal hael. ; zazozon vowurol herulal hul. ; zazozon vowurol herulal huel. ; zazozon werulal wanurul wael guzemel. ; zazozon werulal wanurul wel guzemel.
row bareRestrictor | predicate | closed | rejects bareRestrictor
  slot: h|w root orExactlyOne {parser.JOIN_SERIES} -l|m ; h|w root andOr {parser.JOIN_SERIES} -l|m ; h|w root not {parser.JOIN_SERIES} -l|m ; h|w root anythingBut {parser.JOIN_SERIES} -l|m ; h|w root rankMore {parser.JOIN_SERIES} -l|m ; h|w root inOrder {parser.JOIN_SERIES} -l|m ; h|w root equalRank {parser.JOIN_SERIES} -l|m ; h|w root rankLess {parser.JOIN_SERIES} -l|m
  predicate: enforceRestrictorOccasion (kept as code)
  decision: D-98
  advice: Name an occasion before it (`herulal hel`, `werulal wel`), or use a bare restrictor: `hal` *never*, `hual` *always*, `har` *sometimes*, `her` *anytime*, `hor` *at the preferred time*.
  also cites: more-occasions.md#more-occasions, more-occasions.md#more-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#more-occasions, more-occasions.md#ranked-with-listed-occasions
  accept: zazozon vowurol herulal hel.
  reject: zazozon vowurol hel.
-->

Beginner already used *only when* / *never* (`hal`), *always* (`hual`), and *sometimes* / *anytime* / *some other time* (`har` / `her` / `hur`). A restrictor's vowels and endings are the join's: each vowel reads as in the [join series](/joins#join-series), and each ending as in the [ending traits](/knowing#ending-traits). So the rest of the join's vowel map covers other ways English combines listed times. `e`{data-form=parser.JOIN_SERIES.or-exactly-one}, the choice vowel, makes the list a menu: *either when A or when B*, not both. `ae`{data-form=parser.JOIN_SERIES.and/or} is *when A and/or when B*, `u`{data-form=parser.JOIN_SERIES.not} alone is *not when…*, and `ue`{data-form=parser.JOIN_SERIES.anything-but} is *anytime except when…*.

Start with `e`{data-form=parser.JOIN_SERIES.or-exactly-one}. With `hal`, the rain and the night are both times when Azozon walks. With `hel` they are alternatives:

> `zazozon vowurol herulal hanurul hal.`
>
> z-Azozon | v-walk | h-rain | h-night | h-only-when
>
> "Azozon walks only when it rains and at night."

> `zazozon vowurol herulal hanurul hel.`
>
> z-Azozon | v-walk | h-rain | h-night | h-when-one
>
> "Azozon walks either when it rains or at night." (not both)

Open `hem` also allows *or never*. It's the reading you know from `zem` on a join, where the pick is optional and may be none of the listed items:

> `zazozon vowurol herulal hanurul hem.`
>
> z-Azozon | v-walk | h-rain | h-night | h-when-one.open
>
> "Azozon walks either when it rains or at night, or never."

When either time is enough and both together are fine too, put `a`{data-form=parser.JOIN_SERIES.and} in front of the `e`{data-form=parser.JOIN_SERIES.or-exactly-one}:

> `zalazun vezuvel herulal hozulal hael.`
>
> z-Alazun | v-sleep | h-rain | h-snow | h-when-any-of
>
> "Alazun sleeps when it rains and/or when it snows."

`hel` in the same place is *either when it rains or when it snows*, not both.

The other three words start with `u`{data-form=parser.JOIN_SERIES.not}, and the times you list before them are the times you take out. `hul` is the plain *not when…*:

> `zazozon vowurol herulal hul.`
>
> z-Azozon | v-walk | h-rain | h-not-when
>
> "Azozon walks, but not when it rains."

With open `hum`, the same sentence is *not when it rains, for one*.

`hual` you know: it's *always except when…*, every time minus the exceptions you list. `huel` has `e`{data-form=parser.JOIN_SERIES.or-exactly-one} where `hual` has `a`{data-form=parser.JOIN_SERIES.and}, and it's *anytime except when…*. The *anytime* is the one you know from `her`: any one time will do, whichever you pick, where *always* is every time.

> `zazozon vowurol herulal hual.`
>
> z-Azozon | v-walk | h-rain | h-always-except
>
> "Azozon always walks except when it rains."

> `zazozon vowurol herulal huel.`
>
> z-Azozon | v-walk | h-rain | h-anytime-except
>
> "Azozon walks anytime except when it rains."

**Compare with:** `hur` is some leftover occasion (*some other time*). `huel` is leftover times in general (*anytime except when…*).

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English (with occasions) | English (bare) | Cue |
|--------|-----|--------------------------|----------------|-----|
| `hal` / `ham` | listed times; empty list is *never* | *only when…* (closed) / *when…, among other occasions* (open) | *never* / *never, as far as I know* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| **`hel` / `hem`** | one exclusive time menu | *either when A or when B (not both)*; `hem` also allows *or never* | | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |
| **`hael` / `haem`** | any of the listed times suffices | *when A and/or when B* | | `a`{data-form=parser.JOIN_SERIES.and} ≈ add the others + `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice: any listed time suffices |
| **`hul` / `hum`** | invert the listed times | *not when…* / *not when…, for one* | | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |
| `hual` / `huam` | every time minus listed exceptions | *always except when…* | *always* / *usually* (*always, as far as I know*) | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo then `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| **`huel` / `huem`** | any leftover time minus listed exceptions | *anytime except when…* | | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |

To learn the six rows, take the closed words as two groups of three. `hal`, `hel` and `hael` list times when the claim holds: all of them with `a`{data-form=parser.JOIN_SERIES.and}, one of them with `e`{data-form=parser.JOIN_SERIES.or-exactly-one}, any of them with `ae`{data-form=parser.JOIN_SERIES.and/or}. `hul`, `hual` and `huel` start with `u`{data-form=parser.JOIN_SERIES.not}, and the listed times are taken out: `hul` is *not when* those times, `hual` is every time but those, and `huel` is any time but those.

Each row pairs a closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word with an open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word, and the table gives the open word's English where it has its own: `ham` is *when…, among other occasions* (bare, *never, as far as I know*), `hem` also allows *or never*, `hum` is *not when…, for one*, and bare `huam` is *usually*. On `haem` and `huem`, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves the list open as on a join: `haem` is *when A and/or when B, and maybe at other times*, and `huem` is *anytime except when A, for one*.

The bare column is empty for `hel`, `hael`, `hul` and `huel` and their open partners. Each of them needs at least one occasion before it, and with none it isn't a word. With no occasion to list, use `hal`, `hual` or one of the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words.

`/w/` uses that same map on the next adjective or prefix-less hook: `wal`, `wam`, `wual`, `wuam`, `war`, `wer` and `wur`, which you know, and now every row of the table. A word that needs an occasion on `/h/` needs one on `/w/` too. On `/h/`, the occasion words and their restrictor count as one unit and limit the whole clause. On `/w/` they are one run of words immediately before the adjective or hook they limit:

> `zazozon werulal wanurul wael guzemel.`
>
> z-Azozon | [w-rain | w-night | w-when-any-of | g-sleepy]
>
> "Azozon is sleepy when it rains and/or at night."

With `wel` in the same place, Azozon is sleepy at one of the two times:

> `zazozon werulal wanurul wel guzemel.`
>
> z-Azozon | [w-rain | w-night | w-when-one | g-sleepy]
>
> "Azozon is sleepy either when it rains or at night." (not both)

### Ranked (with listed occasions) {#ranked-with-listed-occasions}
<!-- Agent summary: rank vowel `o`{data-form=parser.JOIN_SERIES.rank/more} on a restrictor ranks the listed occasions. `hol` / `hom` = priority among occasions, first listed = the preferred time: *preferably when A, or else when B* (`zazozon vowurol heyaham hanurul hol.`); plain `hal` = *only when* these times, no ranking among them (`zazozon vowurol heyaham hanurul hal.`). `haol` / `haom` = occasions in order, *first when A, then when B* (`zazozon vowurol heyaham hanurul haol.`). `hoel` / `hoem` = equal frequency among occasions, *as often as* (`zazozon vowurol heyaham hanurul hoel.`). `huol` / `huom`: one occasion = the last resort, the claim counts there but only when nothing better applies (`zazozon vowurol herulal huol.`); several = the order reverses as with `zuol`, the last one listed is the most preferred (`herulal hanurul huol` → night first choice, rain last). `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} closed / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open (`hom`, `haom`, `hoem`, `huom`) = there may be occasions you haven't ranked (`zazozon vowurol heyaham hanurul hom.` = preferably on weekends, or else at night, and maybe at other times after those). On `/w/` the same words limit the next adjective (`wuol` / `wuom`). Each of the eight needs ≥ 1 occasion before it, on `/h/` and `/w/`; with none it is no word (rejected). Cues: `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank; + `a`{data-form=parser.JOIN_SERIES.and} ≈ add, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice, `u`{data-form=parser.JOIN_SERIES.not} ≈ undo. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ranked-with-listed-occasions | rows 7d477d4ebf0d | prose e238ddef129b | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/restrictors/occasions.ts)
form ranked | set parser.RESTRICTOR_CONSTRUCTIONS
row restrictor.ranked | word | allowed
  slot: root ranked {parser.RESTRICTOR_CONSTRUCTIONS}
  also cites: more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#unspecified-member-r, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#ranked-with-listed-occasions, more-occasions.md#unspecified-member-r, more-occasions.md#unspecified-member-r, more-occasions.md#unspecified-member-r
  accept: zazozon vowurol heyaham hanurul hol.
  teach: zazozon vowurol heyaham hanurul hol. ; zazozon vowurol heyaham hanurul hom. ; zazozon vowurol heyaham hanurul haol. ; zazozon vowurol heyaham hanurul hoel. ; zazozon vowurol herulal huol. ; zazozon vowurol hor. ; zazozon vowurol heyaham hanurul hor. ; yel hor zayan vowurol. ; yel heyaham hanurul hor zayan vowurol.
-->

English *preferably when A, or else when B* ranks the times it lists. For that, a restrictor takes the rank vowel `o`{data-form=parser.JOIN_SERIES.rank/more}, the same `o`{data-form=parser.JOIN_SERIES.rank/more} that ranks the items of a join. Closed **`hol`** ranks the listed occasions: the first one listed is the preferred time. Plain `hal` means *only when* these times, with no ranking among them.

Both sentences below list the weekend and the night, and the last word says whether they're ranked:

> `zazozon vowurol heyaham hanurul hal.`
>
> z-Azozon | v-walk | h-weekend | h-night | h-only-when
>
> "Azozon walks only on weekends and at night."

> `zazozon vowurol heyaham hanurul hol.`
>
> z-Azozon | v-walk | h-weekend | h-night | h-when-ranked
>
> "Azozon walks preferably on weekends, or else at night."

With `hol` the order of the list is the ranking, so `hanurul heyaham hol` would make night the preferred time.

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`hol` / `hom`** | priority among occasions | *preferably when A ≻ when B…* (closed / open) | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |
| **`haol` / `haom`** | occasions in order | *first when A, then when B* (closed / open) | `a`{data-form=parser.JOIN_SERIES.and} ≈ add + `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |
| **`hoel` / `hoem`** | equal frequency among occasions | *as often as* / *equally when A and when B* | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank + `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |
| **`huol` / `huom`** | occasions last-first | *as a last resort when A* (one occasion); several run last-listed first (closed / open) | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank |

The other three rows add a second vowel to the `o`{data-form=parser.JOIN_SERIES.rank/more}, and each pair is one you know from the rank joins. `ao`{data-form=parser.JOIN_SERIES.in-order} is the *A, then B* pair, and on a restrictor it gives the occasions in order:

> `zazozon vowurol heyaham hanurul haol.`
>
> z-Azozon | v-walk | h-weekend | h-night | h-when-in-order
>
> "Azozon walks first on weekends, then at night."

`oe`{data-form=parser.JOIN_SERIES.equal-rank} is the tie. On a restrictor the tie is in frequency: the claim holds as often at one listed occasion as at another.

> `zazozon vowurol heyaham hanurul hoel.`
>
> z-Azozon | v-walk | h-weekend | h-night | h-equally-when
>
> "Azozon walks as often on weekends as at night."

`uo`{data-form=parser.JOIN_SERIES.rank/less} is the rank reversed. One occasion before `huol` is the last resort: the claim counts there, but only when nothing better applies.

> `zazozon vowurol herulal huol.`
>
> z-Azozon | v-walk | h-rain | h-when-last
>
> "When it rains, Azozon walks only as a last resort."

With several occasions, the order reverses, as with [`zuol`](rank-joins.md#invert-u-stacks), the join that ranks its items last first. The last one listed is the most preferred, so `herulal hanurul huol` makes night the first choice and rain the last.

Each of the four has an open partner in `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`hom`, `haom`, `hoem`, `huom`), which says there may be occasions you haven't ranked: `zazozon vowurol heyaham hanurul hom.` is *Azozon walks preferably on weekends, or else at night, and maybe at other times after those*. On `/w/` the same words limit the next adjective (`wuol` / `wuom`).

Each of the eight ranks the occasions before it, so it needs at least one, on `/h/` and on `/w/`. With no occasion before it, none of them is a word.

### At some time, without saying which (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) {#unspecified-member-r}
<!-- Agent summary: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a restrictor = the claim holds at some time, without saying which; bare or with occasions before it. Glossed as the set case of the hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} rule (in-clause-hooks#hook-resume): a member not spelled out, picked from the set of times. The vowel keeps its reading: `har` *sometimes* (with occasions: *sometimes among these*), `her` *anytime* (*anytime among these*), `hur` *some other time* (*some time other than these*), `hor` *at the preferred time* (*at whichever of these ranks first*): `zazozon vowurol hor.`, `zazozon vowurol heyaham hanurul hor.` vs `hol` in the same place (ranking stated: weekends first). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} only on a one-vowel restrictor: a two-vowel one (`hael`, `hual`) takes none. These are statement readings; under a question bare `har` asks *when?*, and `hor` asks which time ranks first, *When's best?* (`yel hor zayan vowurol.`); with occasions before it, the listener picks the one they prefer (`yel heyaham hanurul hor zayan vowurol.`). Cues: the vowel's cue + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} some member. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #unspecified-member-r | rows ea84cab33e35 | prose 385e73aea80d | confirmed by agent 2026-12-16, prose unchanged
rows: 1 (src/grammar/restrictors/occasions.ts)
row reserved.stackedJoinResume | word | open | rejects stackedJoinResume
  note: Other join spellings under `/h/` / `/w/` beyond the defined restrictor core and the join-relations have no reading: a stacked blank (`-r` after two vowels) has no statement job.
  also cites: more-occasions.md#unspecified-member-r
  accept: zazozon vowurol hor.
  teach: zazozon vowurol hor.
  reject: zazozon vowurol haer.
-->

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, a restrictor says the claim holds at some time without saying which. It's the same `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as on a [hook](/in-clause-hooks#hook-resume): it stands for a member you don't spell out. A restrictor's times are a set to pick from, so that member is one of them. Beginner had three of these: `har` *sometimes*, `her` *anytime* and `hur` *some other time*. The rank vowel takes `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} too. **`hor`** is the occasion that ranks first, left unnamed, as `zor` on a join is *whatever ranks highest*:

> `zazozon vowurol hor.`
>
> z-Azozon | v-walk | h-preferred-time
>
> "Azozon walks at the preferred time."

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English (with occasions) | English (bare) | Cue |
|--------|-----|--------------------------|----------------|-----|
| `har` | unspecified member of the listed times | *sometimes among these* | *sometimes* | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} some member |
| `her` | unspecified member of a one-choice time menu | *anytime among these* | *anytime* | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} |
| `hur` | unspecified leftover occasion | *some time other than these* | *some other time* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} |
| **`hor`** | unspecified first-ranked occasion | *at whichever of these ranks first* | *at the preferred time* | `o`{data-form=parser.JOIN_SERIES.rank/more} ≈ rank + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} |

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it.

Each of the four also takes occasion words before it. With `har` and `her` the unnamed time is then one of those listed, and with `hur` it's one outside them, as in `zahelan vowurol herulal hur.`, *Ahelan walks at some time other than when it rains*. With `hor` it's whichever of the listed occasions ranks first:

> `zazozon vowurol heyaham hanurul hor.`
>
> z-Azozon | v-walk | h-weekend | h-night | h-preferred-time
>
> "Azozon walks on weekends or at night, whichever ranks first."

`hol` in that sentence states the ranking: weekends first. `hor` leaves unsaid which of the two ranks first.

The table gives the statement readings. Under a question, bare `har` is the blank that asks *when?* ([asking when](/fill-ask-jobs#when)), and `hor` asks which time ranks first: *When's best?*

> `yel hor zayan vowurol.`
>
> y-question | h-when-best | z-interlocutors | v-walk
>
> "When's best for us to walk?"

With occasions before it, the listener picks the one they prefer:

> `yel heyaham hanurul hor zayan vowurol.`
>
> y-question | h-weekend | h-night | h-when-best | z-interlocutors | v-walk
>
> "When's best for us to walk, on weekends or at night?"

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a mountain trail

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *climb* | `voguvol` | 🧗 |
| *snow* | `ozulal` | 🌨️ |
| *fog* | `ovulul` | 🌫️ |
| *ice* | `uzulel` | 🧊 |
| *fall* | `voduhol` | ⏬ from *down* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *interlocutors* | `ayan` |
| *rain* | `erulal` |
| *night* | `anurul` |
| *storm* | `ozulul` |
| *sleepy* | `uzemel` |
| *walk* | `vowurol` |
| *run* | `veruvol` |
| *sleep* | `vezuvel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon climbs either when it snows or at night.* (not both)

::: details Show answer
`zazozon voguvol hozulal hanurul hel.`

z-Azozon | v-climb | h-snow | h-night | h-when-one
:::

**2.** *Alazun climbs when it rains and/or when it's foggy.*

::: details Show answer
`zalazun voguvol herulal hovulul hael.`

z-Alazun | v-climb | h-rain | h-fog | h-when-any-of
:::

**3.** *Ahelan walks, but not when it's icy.*

::: details Show answer
`zahelan vowurol huzulel hul.`

z-Ahelan | v-walk | h-ice | h-not-when
:::

**4.** *Azozon climbs preferably when it snows, or else when it rains.*

::: details Show answer
`zazozon voguvol hozulal herulal hol.`

z-Azozon | v-climb | h-snow | h-rain | h-when-ranked
:::

**5.** *When's best for us to climb?*

::: details Show answer
`yel hor zayan voguvol.`

y-question | h-when-best | z-interlocutors | v-climb
:::

**6.** *Alazun falls if Azozon runs.*

::: details Show answer
`zalazun voduhol thohem blarl zazozon veruvol.`

z-Alazun | v-fall | [th-if | bl-that-clause] | z-Azozon | v-run
:::


#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan vowurol hovulul huel.`

::: details Show answer
z-Ahelan | v-walk | h-fog | h-anytime-except

*Ahelan walks anytime except in fog.*
:::

**2.** `zazozon voguvol hozulal hanurul haol.`

::: details Show answer
z-Azozon | v-climb | h-snow | h-night | h-when-in-order

*Azozon climbs first when it snows, then at night.*
:::

**3.** `zalazun vowurol huzulel huol.`

::: details Show answer
z-Alazun | v-walk | h-ice | h-when-last

*When it's icy, Alazun walks only as a last resort.*
:::

**4.** `zazozon wozulal wanurul wel guzemel.`

::: details Show answer
z-Azozon | [w-snow | w-night | w-when-one | g-sleepy]

*Azozon is sleepy either when it snows or at night.* (not both)
:::

**5.** `zahelan voguvol herulal hovulul hoel.`

::: details Show answer
z-Ahelan | v-climb | h-rain | h-fog | h-equally-when

*Ahelan climbs as often in rain as in fog.*
:::

**6.** `zalazun voguvol hozulul hem.`

::: details Show answer
z-Alazun | v-climb | h-storm | h-when-one.open

*Alazun climbs during a thunderstorm, or never.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon sleeps when it rains and/or when it snows.* `zazozon vezuvel herulal hozulal hael.` or `zazozon vezuvel herulal hozulal hel.`

::: details Show answer
`zazozon vezuvel herulal hozulal hael.`

z-Azozon | v-sleep | h-rain | h-snow | h-when-any-of

**`hael`** lets both count; **`hel`** says one or the other, not both.
:::

**2.** *Ahelan climbs preferably when it's foggy.* `zahelan voguvol hovulul hol.` or `zahelan voguvol hovulul hal.`

::: details Show answer
`zahelan voguvol hovulul hol.`

z-Ahelan | v-climb | h-fog | h-when-ranked

Rank **`hol`** names the preferred time; **`hal`** would say *only* when foggy.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan sleeps if Azozon climbs.* <!-- lint: error -->`zahelan vezuvel hal barl zazozon voguvol.`

::: details Show answer
`zahelan vezuvel thohem blarl zazozon voguvol.`

z-Ahelan | v-sleep | [th-if | bl-that-clause] | z-Azozon | v-climb

A restrictor lists occasion words; a whole sentence as the occasion takes a hinge word and **`blarl`**.
:::
