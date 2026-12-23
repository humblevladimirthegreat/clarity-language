---
band: advanced
checkpoint:
  path: 117
  status: exists
  setting: a lockgate
  introduces: >-
    **Hooked joins** (hook vowels + **`x`{data-form=form.wordMark.compoundSeam}** + a join, `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} landmark; `/h/` time bounds)
  notes: >-
    Recycle extra-noun grid and abstract landmarks. Hooked join vs a free hook after the verb (who counts vs where)
movedFrom:
  - from: /hook-compounds.html#hooked-joins
  - from: /hook-compounds.html#hooked-joins-hooks
  - from: /hook-compounds.html#hooked-joins-endings
  - from: /hook-compounds.html#hooked-joins-point-back
  - from: /hook-compounds.html#hooked-joins-time
  - from: /hook-compounds.html#hooked-joins-clause
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (6): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #hook-plus-a-join: 1 grammar row cite (src/grammar/)
- #hooked-joins: 2 construction homes, 2 rejections, 1 interpreter class, 15 grammar row cites (src/grammar/)
- #hooked-joins-hooks: 13 grammar row cites (src/grammar/)
- #hooked-joins-endings: 14 grammar row cites (src/grammar/)
- #hooked-joins-point-back: 1 construction home, 3 rejections, 1 interpreter class, 1 discourse slot cell, 16 grammar row cites (src/grammar/)
- #hooked-joins-time: 2 rejections, 18 grammar row cites (src/grammar/)
- #hooked-joins-clause: 1 rejection, 6 grammar row cites (src/grammar/)
- #advanced-english-to-ageben: 4 grammar row cites (src/grammar/)
- #advanced-ageben-to-english: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- hooked-joins.md
-->

# Hook plus a join {#hook-plus-a-join}

English narrows a word like *everyone* or *someone* by adding a place or a relation, as in *everyone at the house*. In Ageben you write a hook inside the join word itself, so that one word says who counts. The first three sections give the word's shape, the hooks it can hold, and the endings on its join part. The fourth leaves the landmark out when it has already been named (*everyone there*). The last two put the same shape on `/h/`, where it says how often something happens over a stretch of time (*never since the thunderstorm*), and then name that stretch with a whole sentence.

### Bounding who counts {#hooked-joins}
<!-- Agent summary: hooked join = role letter (`/z/`, `/d/`, `/b/`, `/h/`) + extra-noun hook vowels (the hook's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} unwritten; optional `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the hook's looser relation, or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back) + seam `x`{data-form=form.wordMark.compoundSeam} + standalone join (vowels + ending), then the landmark right after as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zexual blohahal vezuvel.` = everyone at the house sleeps. The hook bounds the join's own set (the members in that relation to the landmark); the join keeps its meaning and ending. Near miss: a free hook after a join is an extra of the whole clause, `zual vezuvel el blohahal.` = everyone sleeps at the house; both in one clause: `zaxual bluzahal vezuvel el blohahal.` Landmark = any `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: name `blazozon`, content word `blohahal`, special pronoun `bluwen`, resume `blohahar`, standalone join; a SHARED `/ɡ/` comes after the landmark (`zexual blohahal gogozel` = every cat at the house). A sweeping claim names its bound: `zuoxual bluwen` closed = every one of them, `zuoxuam` open = as far as I know. Speech: `x`{data-form=form.wordMark.compoundSeam} starts the join's syllable, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} closes the hook's; one stressed beat in `zarxar` (someone in there) vs a fresh beat on `ar` in `zarx ar` (some people, in there). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hooked-joins | rows ee831f4526cf | prose a603b073d1f9 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/hooks/joined.ts)
row word.hookedJoin | word | allowed
  template: [word] PoS:z|d|b|h HOOK:ao|ae|oe|ua|ue|uo|a|e|o|u hookEnd:m|r? seam:x JOIN:{parser.JOIN_SERIES} ending:l|m|r plural:x?
  also cites: hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-clause, hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-hooks, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-clause, hooked-joins.md#hooked-joins-clause
  accept: zexual blohahal vezuvel.
  teach: zexual blohahal vezuvel. ; zaxual bluzahal vezuvel el blohahal. ; zawan vebal huxal blarl zayan vavobol al blohahal. ; doxar bluwen vuzuvem. ; zexar bledohel vehohel. ; zemxar bledohel vehohel. ; yel doxar bluwen vuzuvem.
row sentence.npJoinClose.joinLandmark | partner | allowed
  slot: z|d|b|h +lx ; z|d|b|h +mx
  partner: after * [required, adjacent]
  reads: detail:bound | key word:hookedJoin
  solve: fn Translator.body | holds(T[X]) :- holds(B[X]), on(Id).
  also cites: hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings
  accept: zexual blohahal vezuvel.
  teach: zexual blohahal vezuvel. ; zazozon zexal blohahal vowurol. ; yel zodozel zogozel zexar blohahal vuzuvem.
row hookedJoinSlot | word | open | rejects hookedJoinSlot
  slot: z|d|b|h !bl
  note: An adjective, act, stance, clause, or call has no set a landmark could bound.
  also cites: hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings, hooked-joins.md#hooked-joins-endings
  accept: zexual blohahal vezuvel.
  teach: zexual blohahal vezuvel.
  reject: zazozon gexual vezuvel.
-->

English narrows *everyone*, *someone*, and *nothing* with a preposition: *everyone at the house*, *something for me*, *everyone against me*. In Ageben, a free hook after a [standalone join](/joins#standalone-phrase) such as `zual` *everyone* doesn't narrow it, because a free hook is an extra of the whole clause ([every and none](/universals-domains#universals-domains-generics)). `zual vezuvel el blohahal.` says where the sleeping happens, not who counts.

To say who counts, put the hook inside the join's own word. Write the role letter, then the vowels of an extra-noun hook, then `x`{data-form=form.wordMark.compoundSeam}, then the join, and put the hook's landmark right after the word as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. The join keeps its meaning and its ending. The hook says which members count: the ones that stand in that relation to the landmark. (cue: the hook comes first, as in a [hook prefix](hook-compounds.md#hook-prefixes))

Watch where *at the house* is written. Inside the `/z/` word it says which people are meant, and after the verb it says where they sleep:

> `zexual blohahal vezuvel.`
>
> [z-at-x-everything | bl-house] | v-sleep
>
> "Everyone at the house sleeps."

> `zual vezuvel el blohahal.`
>
> z-everything | v-sleep | [at | bl-house]
>
> "Everyone sleeps at the house."

Because the two are spelled differently, one clause can say both:

> `zaxual bluzahal vezuvel el blohahal.`
>
> [z-in-x-everything | bl-school] | v-sleep | [at | bl-house]
>
> "Everyone in the school sleeps at the house."

Here are the pieces of a hooked join, in the order you write them:

| Piece | What it says | In `zexual` |
|-------|--------------|-------------|
| role letter | the role, as on any join: `/z/`, `/d/`, `/b/`, or `/h/` | `z`{data-form=form.roleLetter.subject} |
| hook vowels | an [extra-noun hook](/extra-noun-hooks#extra-noun-intermediate), with its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} left unwritten | `e`{data-form=form.vowelSeries.front} *at* |
| `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the hook's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a looser relation, or its `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back | none |
| `x`{data-form=form.wordMark.compoundSeam} | the seam: the letter that joins hook and join, as in a hook prefix | `x`{data-form=form.wordMark.compoundSeam} |
| join vowels + ending | any [standalone join](/joins#standalone-phrase), read as usual | `ual` *everyone* |

`zexual` has no third piece. Later sections add it: `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} as in `zemxual`, and `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as in `zerxual`.

The landmark takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} because it completes the word before it, as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word does after an `/h/` word. Any word that can be a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word works: a name (`blazozon`), a content word (`blohahal`), a [special pronoun](/pronouns#special-pronouns) (`bluwen` *me*), a resume on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} that points back to a house already mentioned (`blohahar`), or a standalone join. A [SHARED](/list-structure#a-word-for-the-whole-list) `/ɡ/` word, such as *cat* in *every cat*, comes after the landmark: `zexual blohahal gogozel` is *every cat at the house*.

With a hooked join, a sweeping claim says how far it reaches. *Everyone's against me* names its bound (`zuoxual bluwen`), and the join's ending says whether exceptions are ruled out. On the closed ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `zuoxual` is *every one of them*, and on the open ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `zuoxuam` is *as far as I know*. A listener can then check the bound, or ask for the exception.

In speech `x`{data-form=form.wordMark.compoundSeam} starts the join's syllable (*ze-xu-al*). With `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, that letter closes the hook's syllable (*zem-xu-al*, *zer-xu-al*). Because of the [first-syllable stress](phonology.md#rhythm-and-stress), you can hear a hooked join apart from a join followed by a hook: `zarxar` (*someone in there*) is one word with one stressed beat, and in `zarx ar` (*some people, in there*) `ar` takes a fresh beat.

### Which hook {#hooked-joins-hooks}
<!-- Agent summary: every hook of the extra-noun grid works, with its free-hook reading, holding between each member and the landmark. Spelling: the free hook minus `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, before `x`{data-form=form.wordMark.compoundSeam} (`el` at → `zexual`); a hook on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} keeps its `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`em` near → `zemxual`). No letter before the seam = the exact relation, `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = the hook's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a looser version of it (extra-noun-hooks; for a place, the zone): `zexar bledohel vehohel.` (someone at the table) vs `zemxar bledohel vehohel.` (someone near the table). Place: `a`{data-form=form.vowelSeries.open} in / `am` amid, `ae`{data-form=form.vowelSeries.openFront} on / `aem` over, `e`{data-form=form.vowelSeries.front} at / `em` near. Path: `oe`{data-form=form.vowelSeries.backFront} toward / `oem` in the direction of, `u`{data-form=form.vowelSeries.close} from / `um` away from, `ua`{data-form=form.vowelSeries.closeOpen} out of / `uam` out from among, `ue`{data-form=form.vowelSeries.closeFront} through / `uem` by way of. Purpose, means, opposition: `o`{data-form=form.vowelSeries.back} for / `om` used by, `ao`{data-form=form.vowelSeries.openBack} using / `aom` by, `uo`{data-form=form.vowelSeries.closeBack} against / `uom` contrary to. An abstract landmark reads the same way (`zaxual blabowum` = everyone in crisis, `zuoxual blonam` = everyone against the policy). A person landmark gives here / there: `zemxual bluwen` everyone here, `zemxual blawan` everyone there by you, `zumxual blayan` everyone over there, `zexual bluwen` everyone right where I am. Near miss: belonging and origin are of-relations (`zual gobom bluvayal` everyone in the family, `zual gaham blanaham` everyone from the town); `zaxual bluvayal` = everyone inside the family's space, `zuxual blanaham` = everyone who came from the town. -->

Every hook in the [extra-noun grid](/extra-noun-hooks#extra-noun-intermediate) works here, with the reading it has as a free hook. To spell one, take the free hook, leave off its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, and write what's left before the `x`{data-form=form.wordMark.compoundSeam}: `el` *at* gives `zexual`. A free hook on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is a [looser version](/extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m) of its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} relation (for a place, the zone, where the landmark is only the general surroundings), and it keeps its `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before the seam: `em` *near* gives `zemxual`. Either way, the relation holds between each member and the landmark.

Watch the letter before `x`{data-form=form.wordMark.compoundSeam}. With none, the person is at the table itself, and with `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the person is somewhere around it:

> `zexar bledohel vehohel.`
>
> [z-at-x-something | bl-table] | v-sit
>
> "Someone at the table sits."

> `zemxar bledohel vehohel.`
>
> [z-near-x-something | bl-table] | v-sit
>
> "Someone near the table sits."

<!-- table-source: parser.JOIN_SERIES column=Hook complete -->
| Hook | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Example | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | Example |
|------|--------|---------|--------|---------|
| `a`{data-form=form.vowelSeries.open} | *in* | `daxar blohahal` *something in the house* | *amid* | `zamxar bluzahal` *someone amid the school* |
| `ae`{data-form=form.vowelSeries.openFront} | *on* | `daexar bledohel` *something on the table* | *over* | `daemxar bledohel` *something over the table* |
| `e`{data-form=form.vowelSeries.front} | *at* | `zexual blohahal` *everyone at the house* | *near* | `zemxual bluwen` *everyone here* |
| `oe`{data-form=form.vowelSeries.backFront} | *toward* | `zoexarx bluzahal` *some people heading to the school* | *in the direction of* | `zoemxarx bluzahal` *some people headed the school's way* |
| `u`{data-form=form.vowelSeries.close} | *from* | `duxar blohahal` *something that came from the house* | *away from* | `zumxual bluwen` *everyone away from me* |
| `ua`{data-form=form.vowelSeries.closeOpen} | *out of* | `duaxar blohahal` *something out of the house* | *out from among* | `zuamxar blegayal` *someone picked out of the group* |
| `ue`{data-form=form.vowelSeries.closeFront} | *through* | `zuexar blohahal` *someone passing through the house* | *by way of* | `duemxar blohol` *something that came by way of the bridge* |
| `o`{data-form=form.vowelSeries.back} | *for* | `doxar bluwen` *something for me* | *used by* | `domxar bluwen` *something I use* |
| `ao`{data-form=form.vowelSeries.openBack} | *using* | `zaoxual blanewul` *everyone with a knife* | *by* | `zaomxual bledavol` *everyone going by train* |
| `uo`{data-form=form.vowelSeries.closeBack} | *against* | `zuoxual bluwen` *everyone against me* | *contrary to* | `zuomxual blonam` *everyone acting contrary to the policy* |

The rows are in the grid's three groups, which makes them easier to learn: place (`a`{data-form=form.vowelSeries.open}, `ae`{data-form=form.vowelSeries.openFront}, `e`{data-form=form.vowelSeries.front}), then path (`oe`{data-form=form.vowelSeries.backFront}, `u`{data-form=form.vowelSeries.close}, `ua`{data-form=form.vowelSeries.closeOpen}, `ue`{data-form=form.vowelSeries.closeFront}), then purpose, means, and opposition (`o`{data-form=form.vowelSeries.back}, `ao`{data-form=form.vowelSeries.openBack}, `uo`{data-form=form.vowelSeries.closeBack}).

An [abstract landmark](/extra-noun-hooks#abstract-landmarks), such as a crisis or a policy, reads the same way: `zaxual blabowum` *everyone in crisis*, `zuoxual blonam` *everyone against the policy*. A person landmark gives [here and there](/here-there#deixis), where *here* is the zone near the speaker and *there* is the zone near the listener: `zemxual bluwen` *everyone here*, `zemxual blawan` *everyone there by you*, and `zumxual blayan` *everyone over there*, away from both of you. With the exact hook, `zexual bluwen` is *everyone right where I am*.

**Compare with:** English *in* and *from* also mark belonging and origin, and those are [of-relations](/of-relations#of-relations), not places. *Everyone in the family* (its members) is `zual gobom bluvayal`, and *everyone from the town* (where they are from) is `zual gaham blanaham`. `zaxual bluvayal` is everyone inside the family's space, and `zuxual blanaham` is everyone who came from the town, since `u`{data-form=form.vowelSeries.close} names where a path starts.

### Endings and items {#hooked-joins-endings}
<!-- Agent summary: the join part takes every join ending but `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} with its usual reading, under any hook ending, and the hook takes no `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} there either; the hook's ending sits before `x`{data-form=form.wordMark.compoundSeam} and the join's at the end of the word, chosen separately (`zemxuam bluwen` = everyone around here, as far as I know). `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} joins: `zexar` someone, `zexer` anyone, `zexur` someone else, `zexor` whoever ranks highest, `zexarx` some people; under `yel` they ask: `doxar bluwen vuzuvem.` (there is something for me) vs `yel doxar bluwen vuzuvem.` (what is there for me?). Closed / open: `zexal` nobody, `zexam` nobody as far as I know, `zexual` everyone, no exceptions, `zexuam` everyone as far as I know; closed vs open = the choice on any join (joins#join-endings). A standalone join as the landmark names the widest bound: `zexual blual` everyone, anywhere, no exceptions; `zexuam blual` people anywhere, in general. Items before a closed or open hooked join → the whole set within the bound (`zazozon zexal blohahal vowurol.` = of everyone at the house, only Azozon walks); before `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} → the join stands for one of the items, the one in that relation (`yel zodozel zogozel zexar blohahal vuzuvem.`). Position: wherever a join of its role letter goes; a plain `/b/` one = recipient (`zazozon vezuyol bexar blohahal.`); right after an extra-noun hook = that hook's landmark, spelled `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (`zodozel vezuvel al blaexar bledohel.`). -->

The join inside a hooked join is still a join, so it takes every [join ending](/joins#standalone-phrase) with its usual reading, under any hook ending, except `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: neither the join nor the hook takes it here. Here are the endings on one hook, *at the house*:

| Join ending | Ageben | English | Under `yel` |
|-------------|--------|---------|-------------|
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | `zexar blohahal` | *someone at the house* | *who at the house?* |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, other series | `zexer blohahal` / `zexur blohahal` / `zexor blohahal` | *anyone at the house* / *someone else at the house* / *whoever ranks highest at the house* | *any? / who else? / which one most?* |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} + `-x`{data-form=form.pluralMark.plural} | `zexarx blohahal` | *some people at the house* | *who all at the house?* |
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `zexal blohahal` | *nobody at the house* | |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `zexam blohahal` | *nobody at the house, as far as I know* | |
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on `ua`{data-form=parser.JOIN_SERIES.everything-but} | `zexual blohahal` | *everyone at the house, no exceptions* | |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} on `ua`{data-form=parser.JOIN_SERIES.everything-but} | `zexuam blohahal` | *everyone at the house, as far as I know* | |

The first three rows are `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} joins, and under the question word `yel` they ask. Here is one as a statement and then as a question:

> `doxar bluwen vuzuvem.`
>
> [d-for-x-something | bl-speaker] | v-exist
>
> "There is something for me."

> `yel doxar bluwen vuzuvem.`
>
> y-question | [d-for-x-wh | bl-speaker] | v-exist
>
> "What is there for me?"

The last four rows pair the closed ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} with the open ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, which adds *as far as I know*: first for *nobody*, then on `ua`{data-form=parser.JOIN_SERIES.everything-but} for *everyone*. Pick between them as on any join ([endings on a join](/joins#join-endings)). To leave even *as far as I know* unclaimed, put the unpicked marker `wohevem` right before the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} join:

> `zazozon wohevem zexam blohahal vowurol.`
>
> [z-Azozon | w-UNPICKED | z-at-x-and.open | bl-house] | v-walk
>
> "Of the people at the house, Azozon walks; I'm not saying whether anyone else does."

The hook's ending and the join's ending are separate choices, written in separate places: the hook's sits before the seam, and the join's at the end of the word. In `zemxuam bluwen` (*everyone around here, as far as I know*), the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before `x`{data-form=form.wordMark.compoundSeam} belongs to the hook and loosens the bound to the zone around the speaker, and the last `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} belongs to the join. A standalone join as the landmark states the widest bound: `zexual blual` is *everyone, anywhere, no exceptions*, and `zexuam blual` is *people anywhere, in general*.

Items can come before a hooked join, as before any join. With a closed or open ending, the join then lists the whole set within the bound:

> `zazozon zexal blohahal vowurol.`
>
> [z-Azozon | z-at-x-and | bl-house] | v-walk
>
> "Of everyone at the house, only Azozon walks."

On `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the join stands for one of the items, and the hook says which one: the item in that relation to the landmark.

> `yel zodozel zogozel zexar blohahal vuzuvem.`
>
> y-question | [z-dog | z-cat | z-at-x-wh | bl-house] | v-exist
>
> "Which of the dog and the cat is at the house?"

A hooked join goes wherever a join with its role letter goes. A plain `/b/` one is the recipient (`zazozon vezuyol bexar blohahal.` *Azozon tells someone at the house.*). Right after an extra-noun hook, it is that hook's landmark, so it takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} like any landmark:

> `zodozel vezuvel al blaexar bledohel.`
>
> z-dog | v-sleep | [in | [bl-on-x-something | bl-table]]
>
> "The dog sleeps in something on the table."

### Point back (hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) {#hooked-joins-point-back}
<!-- Agent summary: `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before `x`{data-form=form.wordMark.compoundSeam} and no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word → the hook points back to the landmark already in play, as the free hook `er` does on its own: `zerxual` = everyone there (`zazozon vehohel el blohahal. zerxual vezuvel.`). The hooks that point back on their own take it: place `zarxual` everyone in there, `zerxual` everyone there, `zaerxual` everyone on it; path `zurxual` everyone from there, `zuerxual` everyone passing through there; purpose and means `zorxual` everyone it was for, `zaorxual` everyone using it. `oe`{data-form=form.vowelSeries.backFront}, `ua`{data-form=form.vowelSeries.closeOpen}, `uo`{data-form=form.vowelSeries.closeBack} take no `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} here: on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} they pick a member of a set, a set needs a word on each side (a range), and inside a word there is no set. Carry: the one rule of in-clause-hooks#hook-resume (the latest landmark of the hook's kind), linked; every landmark is of a hooked join's kind, as of a free hook's = a free hook's landmark, any other hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, or an earlier hooked join's landmark, which a later free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} takes too (after `zexual blohahal vezuvel.`, the `er` of `zalazun vehohel er.` = the house); the latest one counts (`zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.` → there = the school). A hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark already in play; every other hooked join needs its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. A goodbye takes the landmarks out of play, for a hooked join's `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as for a free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: after one, a hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark named since, and until then it is not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hooked-joins-point-back | rows 2cc48cd157be | prose cfa984d93ca5 | confirmed by agent 2026-12-23, prose unchanged
rows: 5 (src/grammar/hooks/joined.ts)
row hookedJoinLandmark | partner | allowed | rejects hookedJoinLandmark
  slot: z|d|b|h +lx ; z|d|b|h +mx
  partner: after * [required, adjacent]
  also cites: hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins, hooked-joins.md#hooked-joins
  accept: zexual blohahal vezuvel.
  teach: zexual blohahal vezuvel.
  reject: zexual vezuvel.
row hookedJoinPointBack | word | open | rejects hookedJoinPointBack
  slot: vowels open|openBack|front|close|closeFront|back|openFront +rx
  note: Those hooks' **-r** is a range.
  also cites: hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins-point-back
  accept: zazozon vehohel el blohahal. zerxual vezuvel.
  teach: zazozon vehohel el blohahal. zerxual vezuvel.
  reject: zoerxual vezuvel.
row hookedJoinPointBackLandmark | partner | allowed | rejects hookedJoinPointBackLandmark
  slot: +rx
  partner: after * [forbidden, adjacent]
  also cites: hooked-joins.md#hooked-joins-point-back
  accept: zazozon vehohel el blohahal. zerxual vezuvel.
  teach: zazozon vehohel el blohahal. zerxual vezuvel.
  reject: zerxual blohahal vezuvel.
row hookedJoinUnbound | binding | allowed | rejects hookedJoinUnbound
  slot: +rx
  depends on: antecedent
  also cites: hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins-time, hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins-point-back, hooked-joins.md#hooked-joins-time
  accept: zazozon vehohel el blohahal. zerxual vezuvel.
  teach: zazozon vehohel el blohahal. zerxual vezuvel. ; zazozon vowurol halam blozulul. zawan vebal hurxal.
  reject: zerxual vezuvel.
row resolve.landmark.bound | binding | allowed
  slot: +rx
  depends on: antecedent
  reads: link | key anaphor:landmark
  also cites: hooked-joins.md#hooked-joins-point-back
  accept: zazozon vehohel el blohahal. zerxual vezuvel.
  teach: zazozon vehohel el blohahal. zerxual vezuvel. ; zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.
-->

Once a place has been named, English says *everyone there* and doesn't name it again. To do the same, write `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before the seam and leave out the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. The hook then points back to a landmark that has already been named, the way the free hook [`er`](/in-clause-hooks#hook-resume) *there* does on its own: `zerxual` is *everyone there*.

> `zazozon vehohel el blohahal. zerxual vezuvel.`
>
> z-Azozon | v-sit | [at | bl-house] . z-there-x-everything | v-sleep
>
> "Azozon sits at the house. Everyone there sleeps."

Without the `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the second sentence has to name the house again: `zexual blohahal vezuvel.`

The hooks that point back on their own are the ones that take `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} here. For a place, there are `zarxual` *everyone in there*, `zerxual` *everyone there*, and `zaerxual` *everyone on it*. For a path, there are `zurxual` *everyone from there* and `zuerxual` *everyone passing through there*. For purpose and means, there are `zorxual` *everyone it was for* and `zaorxual` *everyone using it*.

With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the hooks `oe`{data-form=form.vowelSeries.backFront}, `ua`{data-form=form.vowelSeries.closeOpen}, and `uo`{data-form=form.vowelSeries.closeBack} stand for one member of a set, and a set needs a [word on each side](/ranges#ranges). Inside a word there's no set, so those three take no `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before the seam.

Which landmark is in play follows the [one rule](/in-clause-hooks#hook-resume) for hooks with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: the latest landmark of the hook's kind. Every landmark is of a hooked join's kind, as it is of a free hook's. The landmark may be a free hook's landmark, any other hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (one that completes the word before it), or an earlier hooked join's landmark. A hooked join's landmark is in play for a later free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} too: after `zexual blohahal vezuvel.`, the `er` of `zalazun vehohel er.` is the house. When more than one has been named, the latest one counts:

> `zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.`
>
> z-Azozon | v-sit | [at | bl-house] . z-Alazun | v-sit | [at | bl-school] . z-there-x-everything | v-sleep
>
> "Azozon sits at the house. Alazun sits at the school. Everyone there sleeps."

Here *there* is the school. A hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark that has already been named, and every other hooked join needs its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word.

A [goodbye](/word-endings#greeting) takes the landmarks out of play, for a hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as for a free hook with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. After a goodbye, a hooked join with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} needs a landmark that has been named since, and until one is named it is not a sentence. Here Azozon says hello and goodbye around the first sentence, so the house is out of play, and *there* is the school:

> `azozon. zazozon vehohel el blohahal. azozon. zalazun vehohel el bluzahal. zerxual vezuvel.`
>
> Azozon . z-Azozon | v-sit | [at | bl-house] . Azozon . z-Alazun | v-sit | [at | bl-school] . z-there-x-everything | v-sleep
>
> "Hello. Azozon sits at the house. Goodbye. Alazun sits at the school. Everyone there sleeps."

### Bounding a time (`/h/`) {#hooked-joins-time}
<!-- Agent summary: on `/h/`, the join of a hooked join is a bare restrictor, spelled as after the `h`{data-form=form.roleLetter.adverb} of `hal` never, `ham`, `hual` always, `huam`, `har` sometimes, `her`, `hur`, `hor`; the restrictor says how often, the hook + time landmark say over which stretch (`zawan vebal huxam blozulul.` = you haven't listened since the thunderstorm, as far as I know). Exact bounds: `a`{data-form=form.vowelSeries.open} within the landmark's span (`haxual` always, during), `ue`{data-form=form.vowelSeries.closeFront} every part of the span (`huexual` always, throughout), `e`{data-form=form.vowelSeries.front} at that moment (`hexar` at some point at), `u`{data-form=form.vowelSeries.close} from that point on (`huxal` never since), `oe`{data-form=form.vowelSeries.backFront} up to that point (`hoexual` always, until). Loose (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) bounds: `am` the busiest part of the span (`hamxual` in the thick of), `em` around that moment (`hemxual` around the time of), `oem` the stretch leading up to it (`hoemxual` in the run-up to). A loose bound is often the honest one (`hemxual`). The same eight hooks are the free hooks with a time reading: a free hook + the stand-in `blarl` takes the hook's time reading, and the sentence after it names the time (`al blarl` while, `uel blarl` throughout, `el blarl` at the moment when, `ul blarl` since, `oel blarl` until, `am blarl` in the thick of, `em blarl` around the time, `oem blarl` in the run-up to; `zazozon vowurol oel blarl zalazun vezuvel.`); every other hook and every other stand-in takes no sentence; the `/h/` hooked join adds the restrictor that says how often. Near misses: time hinges `harum` until and `habam` before place the event itself, where `hoexual` and `hoemxual` bound the always; `haxual` counts the times within the span, `huexual` says they fill every part of it, `hamxual` keeps to its busiest part. Point back: with `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `ar`, `er`, `ur` also point back, by the same carry rule with time as the kind (#hooked-joins-point-back), to the latest time landmark = the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of a time hinge (`herom`, `habam`, `halam`, `harum`, `huvahum`), the landmark of an earlier `/h/` hooked join, a `blarl` in either, or the `blarl` of a free hook with a time reading (`ul blarl` since); a place landmark does not count (`zazozon vowurol halam blozulul. zawan vebal hurxal.` = never since then). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hooked-joins-time | rows 4c0d346a101b | prose 35065d63d091 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/hooks/joined.ts)
form al / am / ar / er / or / ual / uam / ur | set parser.TIME_JOINS
form al / am / ar / el / em / er / oel / oem / uel / ul / ur | set parser.TIME_HOOKS
row hookedJoinRestrictor | word | open | rejects hookedJoinRestrictor
  slot: h {parser.TIME_JOINS}
  note: Another join bounded by a time has no reading yet.
  also cites: hooked-joins.md#hooked-joins-time, hooked-joins.md#hooked-joins-time, hooked-joins.md#hooked-joins-time
  accept: zawan vebal huxam blozulul.
  teach: zawan vebal huxam blozulul.
  reject: zawan vebal huxoel blozulul.
row hookedJoinTime | word | open | rejects hookedJoinTime
  slot: h {parser.TIME_HOOKS}
  note: *Away from*, *by way of*, or *over* a time has no reading a reader could guess.
  also cites: hooked-joins.md#hooked-joins-time, hooked-joins.md#hooked-joins-time, hooked-joins.md#hooked-joins-time
  accept: zawan vebal huxam blozulul.
  teach: zawan vebal huxam blozulul. ; zazozon vowurol halam blozulul. zawan vebal hurxal.
  reject: zawan vebal hoxal blozulul.
-->

English *never since …* and *always, until …* bound how often something happens by a stretch of time. On `/h/`, the join part of a hooked join is a bare [restrictor](/restrictors). Its spelling is what follows the `h`{data-form=form.roleLetter.adverb} of `hal` *never*, `ham`, `hual` *always*, `huam`, `har` *sometimes*, `her`, `hur`, or `hor`. A time landmark bounds which times it covers, so the restrictor still says how often, and the hook says over which stretch.

<!-- Exception to house-cast: *you never listen* is the complaint these forms answer, so the listener is the point. -->
> `zawan vebal huxam blozulul.`
>
> z-listener | v-hear | [h-from-x-never.open | bl-storm]
>
> "You haven't listened since the thunderstorm, as far as I know."

Here `huxam` is the open *never*, `ham`, with the hook `u`{data-form=form.vowelSeries.close} and the seam `x`{data-form=form.wordMark.compoundSeam} written after its `h`{data-form=form.roleLetter.adverb}.

<!-- cheat-sheet: joins-hooks -->
| Hook | Times it bounds | Ageben | English |
|------|-----------------|--------|---------|
| `a`{data-form=form.vowelSeries.open} | within the landmark's span | `haxual blozulul` | *always, during the thunderstorm* |
| `ue`{data-form=form.vowelSeries.closeFront} | every part of the landmark's span | `huexual blozulul` | *always, throughout the thunderstorm* |
| `e`{data-form=form.vowelSeries.front} | at that moment | `hexar blozulul` | *at some point at the thunderstorm* |
| `u`{data-form=form.vowelSeries.close} | from that point on ([since](/hooks#since)) | `huxal blozulul` | *never since the thunderstorm* |
| `oe`{data-form=form.vowelSeries.backFront} | up to that point | `hoexual blozulul` | *always, until the thunderstorm* |
| `am` | the busiest part of the span (a looser `a`{data-form=form.vowelSeries.open}) | `hamxual blozulul` | *always, in the thick of the thunderstorm* |
| `em` | around that moment (a looser `e`{data-form=form.vowelSeries.front}) | `hemxual blozulul` | *always, around the time of the thunderstorm* |
| `oem` | the stretch leading up to it (a looser `oe`{data-form=form.vowelSeries.backFront}) | `hoemxual blozulul` | *always, in the run-up to the thunderstorm* |

The first five rows are exact bounds. The last three are the hooks' `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, each a looser form of an exact row: `am` of `a`{data-form=form.vowelSeries.open}, `em` of `e`{data-form=form.vowelSeries.front}, and `oem` of `oe`{data-form=form.vowelSeries.backFront}. Here is the exact `oe`{data-form=form.vowelSeries.backFront} in a sentence:

> `zazozon vowurol hoexual blozulul.`
>
> z-Azozon | v-walk | [h-toward-x-always | bl-storm]
>
> "Azozon always walked, until the thunderstorm."

**Compare with:** [`harum`](/dependents#time-hinges) *until* places the event itself; `hoexual` bounds the *always*. Here is the same sentence with `harum`:

> `zazozon vowurol harum blozulul.`
>
> z-Azozon | v-walk | [h-until | bl-storm]
>
> "Azozon walked until the thunderstorm."

In the same way, [`habam`](/dependents#time-hinges) *before* places the event, and `hoemxual` bounds the *always* to the stretch leading up to the landmark.

Here is a loose bound, `em`, in a sentence:

> `zazozon vozuyel hemxual blozulul.`
>
> z-Azozon | v-sing | [h-near-x-always | bl-storm]
>
> "Azozon always sings around the time of the thunderstorm."

A loose bound is often the honest one: *you always get like this at the holidays* usually means *around* them (`hemxual`), and the listener can check that.

**Compare with:** `haxual` counts the times within the span, `huexual` says they fill every part of it, and `hamxual` keeps to its busiest part:

> `zazozon vozuyel haxual blozulul.`
>
> z-Azozon | v-sing | [h-in-x-always | bl-storm]
>
> "Azozon always sings during the thunderstorm."

> `zazozon vozuyel huexual blozulul.`
>
> z-Azozon | v-sing | [h-through-x-always | bl-storm]
>
> "Azozon always sings, throughout the thunderstorm."

> `zazozon vozuyel hamxual blozulul.`
>
> z-Azozon | v-sing | [h-amid-x-always | bl-storm]
>
> "Azozon always sings in the thick of the thunderstorm."

Used alone as free hooks, these eight hooks also have a time reading. With that reading, a free hook takes the stand-in `blarl`, and the sentence after it names the time: `al blarl` *while*, `uel blarl` *throughout*, `el blarl` *at the moment when*, `ul blarl` *since*, `oel blarl` *until*, `am blarl` *in the thick of*, `em blarl` *around the time*, and `oem blarl` *in the run-up to*. Every other hook, and every other stand-in, takes no sentence. As with `ul blarl`, the sentence runs to the period, so the pair comes last in the main clause.

> `zazozon vowurol oel blarl zalazun vezuvel.`
>
> z-Azozon | v-walk | [toward | bl-that-clause] | z-Alazun | v-sleep
>
> "Azozon walked until Alazun fell asleep."

A free hook says over which stretch but not how often; the `/h/` hooked join adds a restrictor that says how often over the same stretch.

With `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} before the seam, `ar`, `er`, and `ur` can also point back to a time. The [same rule](#hooked-joins-point-back) holds, with time as the kind: they point to the latest *time* landmark, which is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of a time hinge (`herom`, `habam`, `halam`, `harum`, `huvahum`), the landmark of an earlier `/h/` hooked join, or a `blarl` in either. The `blarl` of a free hook with a time reading is a time landmark too, so after `ul blarl` *since*, `hurxal` is *never since then*. A place landmark does not count.

> `zazozon vowurol halam blozulul. zawan vebal hurxal.`
>
> z-Azozon | v-walk | [h-after | bl-storm] . z-listener | v-hear | h-since.then-x-never
>
> "Azozon walked after the thunderstorm. You haven't listened since then."

### Bounded by a clause {#hooked-joins-clause}
<!-- Agent summary: a sentence as the time bound: the stand-in `blarl` after an `/h/` hooked join, then the sentence that names the time (as a free time hook takes one, #hooked-joins-time); that sentence runs to the period, so the hooked join comes last in the main clause: `zawan vebal huxal blarl zayan vavobol al blohahal.` = you haven't listened since we moved into the house. Near miss, the hook prefix (`guoxuvuvul` = anti-fighting): a root after `x`{data-form=form.wordMark.compoundSeam} → a prefix, and the stem is its landmark; only vowels and an ending after `x`{data-form=form.wordMark.compoundSeam} → a hooked join, the join is the head and the landmark is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zuoxual bluwen` = everyone against me). Prefix for a kind of member that can enter the dictionary (`zual gexohahal` everyone at-home); hooked join for one landmark (`zexual blohahal` everyone at that house), which may be a name, a special pronoun, a resume, a standalone join or a clause, and may be pointed back to. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hooked-joins-clause | rows a34ab3e0cd47 | prose 8211f0771b02 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/hooks/joined.ts)
row hookedJoinClause | partner | open | rejects hookedJoinClause
  slot: z|d|b +lx ; z|d|b +mx
  partner: after standIn [forbidden, adjacent]
  note: No reading for a set bounded by a clause yet.
  also cites: hooked-joins.md#hooked-joins-clause
  accept: zawan vebal huxal blarl zayan vavobol al blohahal.
  teach: zawan vebal huxal blarl zayan vavobol al blohahal.
  reject: zexual blarl zazozon vowurol.
-->

A noun landmark names the stretch with a thing: `huxal blozulul` is *never since the thunderstorm*. To name it with a sentence (*never, in all the time since we moved in*), put the stand-in `blarl` after an `/h/` hooked join, as a [free hook with a time reading](#hooked-joins-time) takes one. `blarl` fills the landmark's slot, and the sentence after it is the time that bounds the restrictor. That sentence runs to the period, so the hooked join comes last in the main clause.

> `zawan vebal huxal blarl zayan vavobol al blohahal.`
>
> z-listener | v-hear | [h-from-x-never | bl-that-clause] | z-interlocutors | v-go | [in | bl-house]
>
> "You haven't listened since we moved into the house."

**Compare with:** a [hook prefix](hook-compounds.md#hook-prefixes) also puts a hook before `x`{data-form=form.wordMark.compoundSeam}, but there the stem after the seam is the hook's landmark: `guoxuvuvul` is *anti-fighting*. In a hooked join, the join after the seam is the head and the landmark is the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zuoxual bluwen` is *everyone against me*. You can tell the two apart by what follows `x`{data-form=form.wordMark.compoundSeam}, which is a root in a prefix and only vowels and an ending in a hooked join. Use the prefix for a kind of member that can enter the dictionary (`zual gexohahal` *everyone at-home*). Use the hooked join for one landmark (`zexual blohahal` *everyone at that house*), which may be a name, a special pronoun, a resume, a standalone join, or a clause, and may be pointed back to.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a lockgate

**Review:**

| English | Ageben |
|---------|--------|
| *walk* | `vowurol` |
| *ship* | `ahaval` |
| *boat* | `ubaval` |
| *guard* | `agayul` |
| *anchor* | `awul` |
| *storm* | `ozulul` |
| *sit* | `vehohel` |
| *Alazun* | `alazun` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *The guard sits at the ship. Alazun sits at the boat. Everyone there walks.* (*there* is the boat)

::: details Show answer
`zagayul vehohel el blahaval. zalazun vehohel el blubaval. zerxual vowurol.`

z-guard | v-sit | [at | bl-ship] . z-Alazun | v-sit | [at | bl-boat] . z-there-x-everything | v-walk
:::

**2.** *Everyone against the guard walks.*

::: details Show answer
`zuoxual blagayul vowurol.`

[z-against-x-everything | bl-guard] | v-walk
:::

**3.** *Everyone on the boat always walks in the run-up to the storm.*

::: details Show answer
`zaexual blubaval vowurol hoemxual blozulul.`

[z-on-x-everything | bl-boat] | v-walk | [h-in-the-direction-of-x-always | bl-storm]
:::

**4.** *The guard always walks, throughout the storm.*

::: details Show answer
`zagayul vowurol huexual blozulul.`

z-guard | v-walk | [h-through-x-always | bl-storm]
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zuoxual blawul vowurol.`

::: details Show answer
[z-against-x-everything | bl-anchor] | v-walk

*Everyone against the anchor walks.*
:::

**2.** `zaexual blagayul vowurol.`

::: details Show answer
[z-on-x-everything | bl-guard] | v-walk

*Everyone on the guard walks.*
:::

**3.** `zexual blahaval vowurol.`

::: details Show answer
[z-at-x-everything | bl-ship] | v-walk

*Everyone at the ship walks.*
:::

**4.** `zagayul vowurol hamxual blozulul.`

::: details Show answer
z-guard | v-walk | [h-amid-x-always | bl-storm]

*The guard always walks in the thick of the storm.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Everyone at the ship walks.* `zexual blahaval vowurol.` or `zual vowurol el blahaval.`

::: details Show answer
`zexual blahaval vowurol.`

[z-at-x-everything | bl-ship] | v-walk

The hooked join bounds who counts; a free hook after the verb says where the walking happens.
:::

#### Fix it {#advanced-fix-it}

**1.** *Everyone against the anchor walks.* <!-- lint: error -->`zual vowurol uol blawul.`

::: details Show answer
`zuoxual blawul vowurol.`

[z-against-x-everything | bl-anchor] | v-walk

A free hook after the verb says where the walking happens; bound who counts with the hooked join.
:::

