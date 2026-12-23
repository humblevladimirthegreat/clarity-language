---
band: beginner
checkpoint:
  path: 22
  status: exists
  setting: a swimming pool
  introduces: >-
    **`hal`/`ham`/`hual`/`huam`/`har`/`her`/`hur`** (and `/w/` twins); *only when* vs co-manner *and*; bare *never* /
    *always*; **`herugom`** *again*, chosen against **`hur`**
  notes: >-
    Not sibling hooks. Not join **`zam`** as a restrictor. *Again* moved here from `very-and-slightly.md` without
    items: add an English → Ageben, an Ageben → English, and a What changes item for it, list **`herugom`** under
    **New words**, and set its `core` cell to this checkpoint
movedFrom:
  - from: /restrictors.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (3): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #restrictors: 2 grammar row cites (src/grammar/)
- #only-when-never-hal: 2 construction homes, 1 interpreter class, 1 frame key, 13 grammar row cites (src/grammar/)
- #always-hual: 1 construction home, 16 grammar row cites (src/grammar/)
- #sometimes-anytime-some-other-time: 1 construction home, 13 grammar row cites (src/grammar/)
- #again: 5 grammar row cites (src/grammar/)
- #on-the-following-adjective-w: 1 interpreter class, 1 frame key, 11 grammar row cites (src/grammar/)
- #listed-occasions-open: 10 grammar row cites (src/grammar/)
- #beginner-english-to-ageben: 6 grammar row cites (src/grammar/)
- #beginner-ageben-to-english: 5 grammar row cites (src/grammar/)
- #beginner-pick-one: 3 grammar row cites (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- restrictors.md
-->

# Restrictors {#restrictors}


Use a **restrictor** when you want to say *when* a claim counts: *only when it rains*, *never*, *always*. The times or cases it's about go right before it, and together they say when the verb's claim holds. That's a different job from an ordinary adverb's, which is to say how the action happens. On the letter `w`{data-form=form.roleLetter.nextDescriber}, right before an adjective, a restrictor limits that adjective instead of the whole clause.

A restrictor is built like a [join](joins.md) word, with the adverb letter `h`{data-form=form.roleLetter.adverb} in front, and its times sit before it as a join's items do. Its vowels and endings are the join's: each vowel reads as in the [join series](joins.md#join-series), and each ending as in the [ending traits](knowing.md#ending-traits).

**Compare with:** a [sake](sakes.md) names what a claim is *for*. A restrictor on `/h/` says *when* it counts.

### Only when / never (`hal`)
<!-- Agent summary: *only when X* = occasion words (times or cases, each on `/h/` and made from a lexicon root, not a grammar word), then the restrictor `hal` last, as a join closes its list: `zazozon vowurol herulal hal.` Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = the listed occasions are all the times the claim holds. No occasion → empty closed list → *never*: `zalazun vowurol hal.` The list = the whole run of `/h/` words made from a lexicon root right before the restrictor; with no restrictor after them, `/h/` words are manner adverbs (`zazozon vowurol hadurom halozum.` = quickly and quietly). Near misses: *only Azozon* limits who, not when → single-item join (`zazozon zal vowurol.`); *the guard who sits* picks out a person and is not a restrictor. Cue: `a`{data-form=form.forceVowel.and} ≈ add. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #only-when-never-hal | rows 680a5a09ac74 | prose 95a0a9310930 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/restrictors/core.ts)
form onlyWhen | set parser.RESTRICTOR_CONSTRUCTIONS
family occasion | seat body | order text | forms lexReading:restrictor/clause, lexReading:restrictor:nextDescriber/adjective
  in a short reply: carried
  boundary: outerFrames
row word.reading.restrictor | word | allowed
  reads: frame:occasion | family occasion | reach clause | key lexReading:restrictor
  prefer: slot restrictors
  solve: fn Translator.body | [hual] holds(T) :- on(Id). [hualMark] always(T) :- on(Id). [hal] holds(neg(T)) :- on(Id). [halMark] never(T) :- on(Id). [huam] { holds(T[X]) } :- holds(isa(X, K)), not holds(neg(T[X])), on(Id). [huam] holds(T[X]) :- holds(isa(X, K)), not holds(neg(T[X])), switch(defaults), on(Id). [hualMay] { holds(T) } :- on(Id). [hualMay] holds(may(T)) :- on(Id). [hualMay] always(may(T)) :- on(Id). [hualMay] clash(always(may(T))) :- never(T), on(Id). [hualMay] clash(always(may(T))) :- never(P), fits(P, T), on(Id).
  solve: fn Translator.body | [hualMark] always(T) :- on(Id). [halMark] never(T) :- on(Id).
  also cites: restrictors.md#restrictors, restrictors.md#on-the-following-adjective-w, fill-ask-jobs.md#when, label-seams.md#reach-vowels, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#on-the-following-adjective-w, fill-ask-jobs.md#when, label-seams.md#reach-vowels
  accept: zazozon vowurol herulal hal.
  teach: zazozon vowurol herulal hal. ; zahelan vozuyel hual. ; zalazun veruvol har. ; zazozon wal guzemel. ; zazozon werulal wal guzemel. ; zalazun wanurul wal gwozeduyol. ; yel war guzemel zahelan. ; hual zazozon vowurol thomam.
row restrictor.onlyWhen | word | allowed
  slot: root onlyWhen {parser.RESTRICTOR_CONSTRUCTIONS}
  also cites: restrictors.md#only-when-never-hal, restrictors.md#on-the-following-adjective-w, restrictors.md#listed-occasions-open, restrictors.md#listed-occasions-open, review.md#beginner-pick-one, restrictors.md#only-when-never-hal, restrictors.md#only-when-never-hal, restrictors.md#on-the-following-adjective-w, restrictors.md#on-the-following-adjective-w, restrictors.md#listed-occasions-open, restrictors.md#listed-occasions-open, more-occasions.md#occasions-vs-a-dependent-when, more-occasions.md#more-occasions, join-limits.md#allowed-joins-by-pos, more-occasions.md#occasions-vs-a-dependent-when, more-occasions.md#more-occasions, join-limits.md#allowed-joins-by-pos
  accept: zazozon vowurol herulal hal.
  teach: zazozon vowurol herulal hal. ; zalazun vowurol hal. ; zalazun vowurol ham. ; zazozon vezuvel herulal hanurul hal. ; zazozon vezuvel herulal hanurul ham. ; zazozon wal guzemel. ; zazozon werulal wal guzemel. ; zahelan vazuvol hanurul hal. ; zahelan vozuyel herulal hal. ; zazozon vowurol herulal hanurul hal.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *only when it rains* names the times when a claim is true and rules out every other time. In Ageben you name each of those times with an **occasion** word, a time or case word on the adverb letter `h`{data-form=form.roleLetter.adverb}, and then end the list with the restrictor **`hal`**. It comes last, the way a [join](joins.md) word comes after its items, and its closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} means what it means on a join: the list is complete, so these are all the times the claim holds. (cue: think of `a`{data-form=form.forceVowel.and} as *add*: the listed times add up to all the times you mean)

> `zazozon vowurol herulal hal.`
>
> z-Azozon | v-walk | h-rain | h-only-when
>
> "Azozon walks only when it rains."

Here the occasion is `herulal`, the word for *rain* on `h`{data-form=form.roleLetter.adverb}.

Now leave the occasion out. The list of times is empty and still closed, so there's no time when the claim holds, and bare `hal` means *never*:

> `zalazun vowurol hal.`
>
> z-Alazun | v-walk | h-never
>
> "Alazun never walks."

What makes an `/h/` word an occasion is the restrictor after it. [Adverbs](clause.md#adverbs-h) on `/h/` normally say how the action happens, and two in a row with no restrictor both describe the walk:

> `zazozon vowurol hadurom halozum.`
>
> z-Azozon | v-walk | h-haste | h-quietude
>
> "Azozon walks quickly and quietly."

Put `hal` after those two and they'd be its occasions. A restrictor's list is the whole run of `/h/` words right before it that are made from a lexicon root, such as `herulal` *rain* or `hadurom` *haste*, rather than grammar words such as `hal` itself.

English *only* has another use that isn't about time. *Only Azozon walks* limits who walks, and for that you put a join after the one name, where closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} says that this one item is the whole list ([how many items](joins.md#standalone-phrase)):

> `zazozon zal vowurol.`
>
> [z-Azozon | z-and] | v-walk
>
> "Just Azozon walks."

**Compare with:** English *the guard who sits* picks out which person you mean ([which person or thing](dependents.md#which-noun)). It says nothing about when a claim holds, so it isn't a restrictor.

### Always (`hual`)
<!-- Agent summary: *always* = bare `hual` (vowels `u`{data-form=form.forceVowel.not} then `a`{data-form=form.forceVowel.and}, as in `zual` *everything*): the claim holds at every time (`zahelan vozuyel hual.`). Occasion words before it = the exceptions, *always except when…* (`zazozon vowurol herulal hual.`; the same words with `hal` = *only when it rains*); the excepted times are left out, not denied (walking in the rain is neither claimed nor denied). Listed exception + `huam` = one exception among possibly others (`zazozon vowurol herulal huam.` = as a rule walks, except when it rains). Open `huam` leaves room for unlisted exceptions = *always, as far as I know* ≈ *usually* / *as a rule* (`zahelan vozuyel huam.`). Bare `hual` covers the time of any plain sentence, so it cannot be true together with the plain denial; with listed exceptions or `huam` it can. `hual` before MAY = possible on every occasion (`hual zazozon vowurol thomam.`): cannot be true with `zazozon vowurol hal.`, can with `zazozon vowurol vul.` Cue: `u`{data-form=form.forceVowel.not} ≈ undo, then `a`{data-form=form.forceVowel.and} ≈ add. Command + `hual` (bare or with exceptions) = standing order: stays in force, done again after each turn (`yol vowurol hual.`); a later *don't* of the same act ends it (`yul vowurol.`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #always-hual | rows 68db4803c259 | prose 92dde308684d | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/restrictors/core.ts)
form always | set parser.RESTRICTOR_CONSTRUCTIONS
row restrictor.always | word | allowed
  slot: root always {parser.RESTRICTOR_CONSTRUCTIONS}
  also cites: restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#listed-occasions-open, more-occasions.md#more-occasions, review-intermediate.md#intermediate-what-changes, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#always-hual, restrictors.md#listed-occasions-open, label-reach.md#how-firmly-a-kind-holds, more-occasions.md#more-occasions, label-reach.md#how-firmly-a-kind-holds
  accept: zahelan vozuyel hual.
  teach: zahelan vozuyel hual. ; zahelan vozuyel huam. ; zazozon vowurol herulal hual. ; zazozon vowurol herulal huam. ; zalazun vuvuvul hanurul hual. ; zalazun vowurol hanurul huam. ; zazozon godozel hual.
-->

To say a claim holds at every time, use **`hual`**, the restrictor with the two vowels `u`{data-form=form.forceVowel.not} then `a`{data-form=form.forceVowel.and}. It works like the join `zual` *everything* ([everything](joins.md#everything-ua)): on its own it covers every time, and items before it are the ones left out. (cue: think of `u`{data-form=form.forceVowel.not} as *undo*, then `a`{data-form=form.forceVowel.and} as *add*)

> `zahelan vozuyel hual.`
>
> z-Ahelan | v-sing | h-always
>
> "Ahelan always sings."

Closed `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} leaves no room for exceptions you haven't listed. When there may be some, use open **`huam`**, since `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves this list open as it does any other. That's *always, as far as I know*, which English usually says as *usually* or *as a rule*:

> `zahelan vozuyel huam.`
>
> z-Ahelan | v-sing | h-always.open
>
> "Ahelan usually sings."

Occasion words before `hual` are the exceptions. The next sentence has the same words as *Azozon walks only when it rains*, with `hual` in place of `hal`, and the rainy times are now the ones the claim leaves out:

> `zazozon vowurol herulal hual.`
>
> z-Azozon | v-walk | h-rain | h-always-except
>
> "Azozon always walks except when it rains."

The excepted times are left out, not denied: the sentence claims nothing about rainy days, so whether Azozon walks in the rain is left open. (English *except when* often hints that he doesn't; in Ageben that is context, as it is with `ham`.) With open `huam`, the listed exception is one of possibly several:

> `zazozon vowurol herulal huam.`
>
> z-Azozon | v-walk | h-rain | h-always-except.open
>
> "As a rule Azozon walks, except when it rains." (rain is one exception, and there may be others)

How much does bare `hual` claim? It covers every time, including whatever time a plain sentence is about, so *Ahelan always sings* and *Ahelan doesn't sing* can't both be true. With exceptions listed, or with open `huam`, the time the plain denial is about may be one the claim doesn't cover, and then both can be true.

You can use `hual` together with [MAY](/knowing#may), the stance word `thomam` that says something could be so without claiming it is. Both words are about the whole claim, and the earlier of two such words covers the later ([which word covers which](clause.md#which-covers-which)). So put `hual` first to say the thing is possible on every occasion: `hual zazozon vowurol thomam.` is *Azozon may walk any time*. That can't be true together with *Azozon never walks* (`zazozon vowurol hal.`). It can be true together with *Azozon is not walking* (`zazozon vowurol vul.`), because it doesn't say Azozon walks now.

A [command](speech-moves.md#speech-act-statement-question-command) can take `hual` too. A plain command is done once, but a command with `hual` is a **standing order**: it stays in force after the turn that gives it, and the listener does it again after each turn of the conversation.

> `yol vowurol hual.`
>
> y-command | v-walk | h-always
>
> "Always walk."

With exceptions listed, as in `yol vowurol herulal hual.` (*walk at all times except when it rains*), the order stands in the same way and doesn't cover the rainy times. To end a standing order, forbid the same act later. After `yol vowurol hual.`, the prohibition `yul vowurol.` (*don't walk*) ends the order to walk, and it also forbids walking from then on:

> `yul vowurol.`
>
> y-prohibition | v-walk
>
> "Don't walk."

### Sometimes / anytime / some other time
<!-- Agent summary: no occasion named = ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the restrictor, some time you aren't naming, as `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a join makes *something*; learn alongside `zar` / `zer` / `zur` (vowels are the join's, stated in the page lead). `har` = *sometimes*: there is some occasion, not *often* (`zalazun veruvol har.`). `her` = *anytime*: any one particular time will do, whichever you pick; not *at all times*, which is `hual` (`zahelan vowurol her.` vs `zahelan vowurol hual.`). `hur` = *some other time*: an occasion outside the times under discussion; bare = other than the times the conversation is about (`zahelan vowurol hur.` as a reply), with occasion words before it = other than the listed ones (`zahelan vowurol herulal hur.`). Bare `hur` says only that some such occasion exists, not that the claim holds at other times in general. Table: `har` / `her` / `hur`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #sometimes-anytime-some-other-time | rows 120d704bd07e | prose 3dc318d504a8 | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/restrictors/core.ts)
form sometimes | set parser.RESTRICTOR_CONSTRUCTIONS
row restrictor.sometimes | word | allowed
  slot: root sometimes {parser.RESTRICTOR_CONSTRUCTIONS}
  also cites: restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, fill-ask-jobs.md#when, fill-ask-jobs.md#when, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#sometimes-anytime-some-other-time, restrictors.md#again, digitless-exponents.md#how-big, more-occasions.md#unspecified-member-r, more-occasions.md#unspecified-member-r, more-occasions.md#unspecified-member-r, fill-ask-jobs.md#when, restrictors.md#again, digitless-exponents.md#how-big, more-occasions.md#unspecified-member-r
  accept: zalazun veruvol har.
  teach: zalazun veruvol har. ; zahelan vowurol her. ; zahelan vowurol hur. ; yel zahelan vowurol herulal. yuol. zahelan vowurol hur. ; zahelan vowurol herulal hur. ; zodozel hur veruvol. ; yel har zahelan vowurol. ; yel har zodozel veruvol.
-->

To say *sometimes*, *anytime* or *some other time*, you don't name an occasion at all. Put the ending `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on the restrictor: `har`, `her`, `hur`. On a join, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} makes *something*, one member of the list that you aren't naming ([unspecified member](joins.md#unspecified-member-r-phrase)), and on a restrictor it makes some time that you aren't naming. Learn the three words alongside `zar` *something*, `zer` *anything* and `zur` *something else*.

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `har` | unspecified member of the time inventory | *sometimes* / *at some time* | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} names a member |
| `her` | unspecified member of a one-choice time menu | *anytime* (any one particular time, whichever you pick) | `e`{data-form=form.forceVowel.orExactlyOne} ≈ choice |
| `hur` | unspecified leftover occasion | *some other time* | `u`{data-form=form.forceVowel.not} ≈ undo |

> `zalazun veruvol har.`
>
> z-Alazun | v-run | h-sometimes
>
> "Alazun runs sometimes."

`har` says there is some occasion when Alazun runs, the way *something* says there is some thing. It's the usual word for English *sometimes*, alongside *never* and *always*, and it doesn't mean *often*.

Don't read *anytime* as *at all times*. `her` says any one particular time will do, whichever you pick, and the claim about every time is `hual`:

> `zahelan vowurol her.`
>
> z-Ahelan | v-walk | h-anytime
>
> "Ahelan walks anytime." (whichever time you pick)

> `zahelan vowurol hual.`
>
> z-Ahelan | v-walk | h-always
>
> "Ahelan always walks."

`hur` is about an occasion outside the times already under discussion. On its own, that's a time other than the ones the conversation is about, as in this question and its reply:

> `yel zahelan vowurol herulal. yuol. zahelan vowurol hur.`
>
> y-question | z-Ahelan | v-walk | h-rain . y-no . z-Ahelan | v-walk | h-some-other-time
>
> "Does Ahelan walk when it rains?" "No. Ahelan walks at some other time."

Bare `hur` says only that some such other occasion exists. It doesn't say the claim holds at other times in general.

With occasion words before it, `hur` means a time other than the listed ones, so you can also name the occasion yourself:

> `zahelan vowurol herulal hur.`
>
> z-Ahelan | v-walk | h-rain | h-some-other-time
>
> "Ahelan walks at some time other than when it rains."

### Again {#again}
<!-- Agent summary: *again* = the fixed word `herugom`, an ordinary `/h/` adverb: it describes the action itself, takes no occasion words before it, and goes anywhere in the sentence (`zodozel herugom veruvol.`). Near miss: `hur` *some other time* = an occasion outside the times under discussion, with nothing about a repeat (`zodozel hur veruvol.`). -->

To say the same thing happens once more, use the fixed word **`herugom`** *again*. It's an ordinary adverb on `/h/`: it describes the action itself, so no occasion words come before it, and like any adverb it can go anywhere in the sentence.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | English | Cue |
|--------|---------|-----|
| `herugom` | *again* | 🔁: the same thing once more |

> `zodozel herugom veruvol.`
>
> z-dog | h-again | v-run
>
> "The dog runs again."

**Compare with:** `hur` *some other time* is about an occasion outside the times already under discussion. In place of `herugom`, it says when the dog runs and nothing about a repeat:

> `zodozel hur veruvol.`
>
> z-dog | h-some-other-time | v-run
>
> "The dog runs at some other time."

### On the following adjective (`/w/`)
<!-- Agent summary: a restrictor on `w`{data-form=form.roleLetter.nextDescriber} right before an adjective limits when that adjective holds, with the same vowels and endings as on `h`{data-form=form.roleLetter.adverb}: `wal` never, `wual` always, `war` sometimes, `wer` anytime, `wur` some other time (`zazozon wal guzemel.`). Its occasion words take `w`{data-form=form.roleLetter.nextDescriber} too, right before the restrictor (`zazozon werulal wal guzemel.` = sleepy only when it rains). A `/w/` occasion goes before a `/w/` restrictor only; before `hal` the occasion is on `/h/` (`herulal hal`). An `/h/` restrictor limits the whole clause: `zodozel wal guzemel veruvol.` (never sleepy, runs) vs `zodozel guzemel veruvol hal.` (sleepy, never runs). Near miss: an ordinary `/w/` word adds detail to the adjective (`zazozon welazem guzemel.` = very sleepy), not when it holds. Table: `/h/` vs `/w/`. -->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the word it attaches to](clause.md#which-covers-which) · Order: [takes no part](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

An `/h/` restrictor limits the whole clause. To limit one adjective instead, as in *never sleepy* or *sometimes sleepy*, use the same vowels and endings on the letter `w`{data-form=form.roleLetter.nextDescriber}, and put the word right before the adjective. Occasion words for that adjective take `w`{data-form=form.roleLetter.nextDescriber} too and sit immediately before the restrictor.

The bare restrictors mean what they mean on `h`{data-form=form.roleLetter.adverb}:

> `zazozon wal guzemel.`
>
> z-Azozon | [w-never | g-sleepy]
>
> "Azozon is never sleepy."

> `zalazun wual guzemel.`
>
> z-Alazun | [w-always | g-sleepy]
>
> "Alazun is always sleepy."

> `zahelan war guzemel.`
>
> z-Ahelan | [w-sometimes | g-sleepy]
>
> "Ahelan is sometimes sleepy."

An occasion goes in front of the restrictor, on `w`{data-form=form.roleLetter.nextDescriber} like it. An occasion takes `/w/` only before a `/w/` restrictor: before `hal` the occasion is on `/h/`, as in `herulal hal`.

> `zazozon werulal wal guzemel.`
>
> z-Azozon | [w-rain | w-only-when | g-sleepy]
>
> "Azozon is sleepy only when it rains."

The `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words for *anytime* and *some other time* work here too:

> `zalazun wer guzemel.`
>
> z-Alazun | [w-anytime | g-sleepy]
>
> "Alazun is sleepy anytime."

> `zahelan wur guzemel.`
>
> z-Ahelan | [w-some-other-time | g-sleepy]
>
> "Ahelan is sleepy at some other time."

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `/h/` | limits the clause | *when the verb claim counts* | `h`{data-form=form.roleLetter.adverb} starts *how* / *when* / *where* |
| `/w/` | same map on the next adjective | *never sleepy* | `w`{data-form=form.roleLetter.nextDescriber} ≈ with (stuck to that host) |

When a sentence has a verb as well as an adjective, the letter says which of them is limited. On `w`{data-form=form.roleLetter.nextDescriber}, *never* is about *sleepy*. On `h`{data-form=form.roleLetter.adverb}, it's about the running:

> `zodozel wal guzemel veruvol.`
>
> [z-dog | [w-never | g-sleepy]] | v-run
>
> "The dog that is never sleepy runs."

> `zodozel guzemel veruvol hal.`
>
> [z-dog | g-sleepy] | v-run | h-never
>
> "The sleepy dog never runs."

**Compare with:** an ordinary `/w/` word adds detail to the adjective after it ([extra detail on an adjective](clause.md#adjective-detail-w)), as `welazem` *very* does in `zazozon welazem guzemel.` (*Azozon is very sleepy*). A `/w/` restrictor says when the adjective holds.

### Listed occasions (open)
<!-- Agent summary: open `ham` in place of closed `hal` = *when X, among other times*: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves room for unlisted occasions, so not *only when* (`zazozon vezuvel herulal hanurul hal.` vs `zazozon vezuvel herulal hanurul ham.`). Same ending choice as on a join or a hook (hooks#closed-open). Bare `ham` = *never, as far as I know* (`zalazun vowurol ham.`). Each listed occasion = one simple content word with the restrictor's role letter (`/h/`, or `/w/` before an adjective). Same ending choice on `hual` / `huam`. Table: `hal` / `ham`, `hual` / `huam`. Command + listed occasions = standing order, done each time an occasion comes (`yol vowurol herulal hal.`); a later *don't* of the same act ends it. -->

To say *when it rains, among other times*, end the list with open **`ham`** instead of closed `hal`. Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves room for occasions you didn't list, so the claim no longer means *only when*. It's the same choice of ending you make on a join or a [hook](hooks.md#closed-open).

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `hal` / `ham` | listed times; empty list is *never* | *only when…* / *when…, among other occasions* · bare *never* / *never, as far as I know* | `a`{data-form=form.forceVowel.and} ≈ add |
| `hual` / `huam` | every time minus listed exceptions | *always except when…* · bare *always* / *usually* (*always, as far as I know*) | `u`{data-form=form.forceVowel.not} ≈ undo then `a`{data-form=form.forceVowel.and} ≈ add |

A list can hold more than one occasion. Here are two, closed with `hal` and then left open with `ham`:

> `zazozon vezuvel herulal hanurul hal.`
>
> z-Azozon | v-sleep | h-rain | h-night | h-only-when
>
> "Azozon sleeps only when it rains and at night."

> `zazozon vezuvel herulal hanurul ham.`
>
> z-Azozon | v-sleep | h-rain | h-night | h-when.open
>
> "Azozon sleeps when it rains and at night, among other times."

Each listed occasion is one simple content word, and each takes the same role letter as the restrictor: `h`{data-form=form.roleLetter.adverb}, or `w`{data-form=form.roleLetter.nextDescriber} before an adjective.

With no occasion before it, `ham` is the open form of *never*:

> `zalazun vowurol ham.`
>
> z-Alazun | v-walk | h-never.open
>
> "Alazun never walks, as far as I know."

The table's second row is the same choice for [always](#always-hual): closed `hual`, with or without exceptions, and open `huam`, which leaves room for exceptions you haven't listed.

> `zalazun vowurol hanurul huam.`
>
> z-Alazun | v-walk | h-night | h-always-except.open
>
> "As a rule Alazun walks, except at night." (night is one exception, and there may be others)

Listed occasions make a command a standing order too, as `hual` does. The listener does it each time one of its occasions comes, so here they walk each time it starts to rain:

> `yol vowurol herulal hal.`
>
> y-command | v-walk | h-rain | h-only-when
>
> "Walk only when it rains."

A later `yul vowurol.` (*don't walk*) ends this order too, and forbids walking from then on as well.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a swimming pool

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *swim* | `vazuvol` | 🏊 |
| *again* | `herugom` | 🔁 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *scream* | `vozumul` |
| *sit* | `vehohel` |
| *run* | `veruvol` |
| *angry* | `onumul` |
| *sleepy* | `uzemel` |
| *night* | `anurul` |
| *rain* | `erulal` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon swims only when it rains.*

::: details Show answer
`zazozon vazuvol herulal hal.`

z-Azozon | v-swim | h-rain | h-only-when
:::

**2.** *Alazun never swims.*

::: details Show answer
`zalazun vazuvol hal.`

z-Alazun | v-swim | h-never
:::

**3.** *Ahelan always swims, except at night.*

::: details Show answer
`zahelan vazuvol hanurul hual.`

z-Ahelan | v-swim | h-night | h-always-except
:::

**4.** *Alazun screams sometimes.*

::: details Show answer
`zalazun vozumul har.`

z-Alazun | v-scream | h-sometimes
:::

**5.** *Azozon screams again.*

::: details Show answer
`zazozon herugom vozumul.`

z-Azozon | h-again | v-scream
:::

**6.** *Azozon swims at night, among other times.*

::: details Show answer
`zazozon vazuvol hanurul ham.`

z-Azozon | v-swim | h-night | h-when.open
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zahelan vehohel huam.`

::: details Show answer
z-Ahelan | v-sit | h-always.open

*Ahelan usually sits.*
:::

**2.** `zalazun wual gonumul.`

::: details Show answer
z-Alazun | [w-always | g-angry]

*Alazun is always angry.*
:::

**3.** `zazozon vazuvol her.`

::: details Show answer
z-Azozon | v-swim | h-anytime

*Azozon swims anytime.*
:::

**4.** `zalazun gonumul herugom vazuvol.`

::: details Show answer
[z-Alazun | g-angry] | h-again | v-swim

*An angry Alazun swims again.*
:::

**5.** `zazozon vazuvol hur.`

::: details Show answer
z-Azozon | v-swim | h-some-other-time

*Azozon swims at some other time.*
:::

**6.** `zahelan wanurul wal guzemel.`

::: details Show answer
z-Ahelan | [w-night | w-only-when | g-sleepy]

*Ahelan is sleepy only at night.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Alazun always runs.* `zalazun veruvol hual.` or `zalazun veruvol hal.`

::: details Show answer
`zalazun veruvol hual.`

z-Alazun | v-run | h-always

Bare **`hual`** is *always*; bare **`hal`**, an empty list of times, is *never*.
:::

#### Fix it {#beginner-fix-it}

**1.** *Alazun sits when it rains, among other times.* <!-- lint: error -->`zalazun vehohel herulal hal.`

::: details Show answer
`zalazun vehohel herulal ham.`

z-Alazun | v-sit | h-rain | h-when.open

Closed **`hal`** says *only* when it rains; open **`ham`** leaves room for other times.
:::

#### What changes {#beginner-what-changes}

**1.** `zahelan vazuvol herugom.` / `zahelan vazuvol hur.`

::: details Show answer
z-Ahelan | v-swim | h-again

z-Ahelan | v-swim | h-some-other-time

In the first, Ahelan swims once more; in the second, Ahelan swims at a time other than the ones already in play.
:::

## See also

- Phrase lists (right-close fence): [Joins](joins.md)
- *When?* under question: [When?](fill-ask-jobs.md#when)
