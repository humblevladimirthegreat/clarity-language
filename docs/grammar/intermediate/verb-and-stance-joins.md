---
band: intermediate
checkpoint:
  path: 63
  status: exists
  setting: a baton pass
  introduces: >-
    Verb-phrase and clause joins (`vam`, `xam`); stance joins (`thahum … thul`, before `blarl`, standalone `thul` /
    `thar`)
  notes: >-
    Stance joins merged here from `join-across-roles.md` with their relay-race items, which fit a baton pass: trim the
    decision items to 3 (Pick one, Fix it, and What changes now hold 4). Sequence `xan` is Beginner on
    `clause-sequence.md`. List verbs are Intermediate on `list-verbs.md`. Join-relations are Intermediate on
    `join-relations.md`. Recycle = all Beginner + earlier Intermediate (path before 17)
movedFrom:
  - from: /join-extras.html
    note: Public URL after renaming join-extras.md to join-across-roles.md.
  - from: /join-derived-forms.html
    note: Public URL after renaming join-derived-forms.md to join-across-roles.md.
  - from: /join-across-roles.html
    note: Public URL after merging join-across-roles.md into vp-clause-forms.md.
  - from: /vp-clause-forms.html
    note: Public URL after renaming vp-clause-forms.md to verb-and-stance-joins.md.
  - from: /verb-and-stance-joins.html#intermediate
  - from: /verb-and-stance-joins.html#vp-clause-forms
  - from: /verb-and-stance-joins.html#vowels--endings
  - from: /verb-and-stance-joins.html#ending-senses-clause-joins
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (8): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (3): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #joins-on-verbs-and-stances: 1 grammar row cite (src/grammar/)
- #vp-clause-forms: 9 construction homes, 1 rejection, 2 interpreter classes, 149 grammar row cites (src/grammar/)
- #stance-joins: 3 construction homes, 32 grammar row cites (src/grammar/), 1 word test quote (word-test-lists.ts)
- #stance-join-before-barl: 1 construction home, 13 grammar row cites (src/grammar/)
- #standalone-stance-joins: 1 construction home, 10 interpreter classes, 10 frame keys, 13 pair-table rules, 46 grammar row cites (src/grammar/), 2 word test quotes (word-test-lists.ts), 1 solver law quote (solver-laws/lists.ts)
- #stance-join-reach: 8 pair-table rules, 13 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-what-changes: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- verb-and-stance-joins.md
-->

# Joins on verbs and stances {#joins-on-verbs-and-stances}

The join vowels and endings from [joins](/joins) also join verbs (`/v/`), whole clauses (`/x/`), and stance words (`/th/`). Joining verbs or clauses lets you say several acts in one sentence. A stance join denies or weighs the grounds you give for a claim, or, with no grounds before it, says how to take the claim. Either way the claim itself still stands.

### Verb-phrase and clause forms {#vp-clause-forms}
<a id="vowels--endings"></a>
<a id="ending-senses-clause-joins"></a>
<!-- Agent summary: a join word for verbs starts `v`{data-form=form.roleLetter.verb} and closes its list on the right (`zazozon vowurol veruvol val.`); one for whole clauses starts `x`{data-form=form.roleLetter.joiner} and goes between the clauses (`zazozon vowurol xan zalazun veruvol.`); `th`{data-form=form.roleLetter.stance} joins stance words. Vowel and ending keep their phrase-list meanings: `val` listed acts only, `vam` and possibly more, `var` an act not named; `vol` rank = earlier act preferred (would rather walk than run); `vaol` = steps in order, the first item is the start; `vel` exactly one; `vul` neither. A two-vowel join takes no `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} under `/v/` or `/x/`; a two-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} exists only on a stance join, in a question. Items: an item = a verb + its words and ends at its verb; a word before a verb belongs to that verb (a verb's head side is before it, joins#right-close); an `/h/`, `/d/` or `/b/` word, or a hook with its `/b/`, between two joined verbs → the verb after it (`zazozon vowurol dahelan vayebel val.` = walks, and sees Ahelan; `vowurol hadurom veruvol val` = hastily is on run). The first item starts at the subject, or at the start of the clause with no subject. SHARED (every verb takes it; the words that could go with one verb, list-structure#a-word-for-the-whole-list) = after the join (`/d/` object, recipient `/b/`, `/h/` adverb: `zazozon vugudol vozedal val dabedal.`; the join counts as the verb, so a recipient right after it is in its usual place) or before the subject (scene-setting words; a shared object when the verbs should come last: `dabedal zazozon vugudol vozedal val.`). A verb with its own object takes no shared object, and one with its own recipient no shared recipient; put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`). A `/th/` stance word and an intention adverb are never item words; a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after an `/h/`, `/ɡ/` or `/th/` word still completes that word. No subject + shared object: the statement starts with its verbs (`vugudol vozedal val dabedal`) = the default order of a command → name the subject when the act could be misheard. `/x/`: nothing SHARED after it, each clause carries its own words; all clauses share one speech act, any `/y/` word before the first clause only; `xaol` = steps whose order is part of the message, standalone `xaol` = any order; `xan` = what happened next; `xuon` = the later clause happened first; standalone `xal` = nothing happened, `xam.` = nothing happened, as far as I know. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vp-clause-forms | rows 1d2b8be70c86 | prose d96c5fe1cf82 | confirmed by agent 2026-12-24, prose unchanged
rows: 10 (src/grammar/joins/verbs.ts)
row sentence.vpCoordPart.vpItemUnit | placement | allowed
  template: [list] items:d|b|h+ verb:v
  reads: structure | key unit:vp
  prefer: realizer itemOrder
  also cites: verb-and-stance-joins.md#vp-clause-forms, verb-and-stance-joins.md#vp-clause-forms
  accept: zazozon vowurol dahelan vayebel val.
  teach: zazozon vowurol dahelan vayebel val. ; zazozon vowurol bahelan vezuyol val. ; zazozon vowurol al blahaham vezuvel val.
row sentence.vpItemUnit.objectCoord | placement | allowed
  template: [list] items:d+
  reads: structure | key unit:vp
  prefer: realizer clauseVerb
  accept: zazozon vowurol dahelan vayebel val.
  teach: zazozon vowurol dahelan vayebel val. ; dabedal vugudol daledel vozedal val.
row sentence.vpItemUnit.extraNounCoord | placement | allowed
  template: [list] items:b+
  reads: structure | key unit:vp
  accept: zazozon vowurol bahelan vezuyol val.
  teach: zazozon vowurol bahelan vezuyol val. ; zalazun bahelan vezuyol bazozon varal val.
row sentence.vpItemUnit.adverbCoord | placement | allowed
  template: [list] items:h+
  reads: structure | key unit:vp
  accept: zazozon vowurol hadurom veruvol val.
  teach: vowurol hadurom veruvol val
row sentence.vpItemUnit.hookUnit | placement | allowed
  template: [list] hook:hook noun:b
  reads: structure | key unit:vp
  accept: zazozon vowurol al blahaham vezuvel val.
  teach: zazozon vowurol al blahaham vezuvel val.
row sentence.verbJoinClose.sharedAfterJoin | placement | allowed
  template: [list] shared:d|b|h+
  at: afterListJoin
  reads: structure | key unit:vp
  also cites: verb-and-stance-joins.md#vp-clause-forms
  accept: zazozon vowurol veruvol val hahunom.
  teach: zazozon vowurol veruvol val hahunom. ; zazozon vugudol vozedal val dabedal. ; zalazun vezuyol varal val bazozon hahunom.
row sentence.sharedAfterJoin.hUnitRule | placement | allowed
  template: [list] shared:h
  at: afterListJoin
  reads: detail:adverb | key unit:adverb
  prefer: realizer plainWord
  accept: zazozon vowurol veruvol val hahunom.
  teach: zazozon vowurol veruvol val hahunom.
row reading.verbFirstItem | placement | allowed
  template: [list] items:d|b|h+ verb:v
  at: listFirst
  reads: structure | key reading:verbFirstItem
  prefer: slot detailsFront | realizer bodyPieces
  also cites: verb-and-stance-joins.md#vp-clause-forms
  accept: zazozon dabedal vugudol vehohel val.
  teach: zazozon dabedal vugudol vehohel val. ; zazozon hadurom vugudol veruvol val. ; dabedal vugudol daledel vozedal val. ; dabedal zazozon vugudol vozedal val.
row reading.verbSharedNoun | placement | allowed
  template: [list] shared:d|b+
  at: afterListJoin
  reads: link | key reading:verbSharedNoun
  prefer: slot afterHost
  accept: zazozon vugudol vozedal val dabedal.
  teach: zazozon vugudol vozedal val dabedal. ; vugudol vozedal val dabedal. ; zalazun vezuyol varal val bazozon hahunom.
row verbSharedOwn | placement | closed | rejects verbSharedOwn
  count: 0 to 1 of d|b perWordRole in unitList
  predicate: doubledVerbSlot (kept as code)
  decision: D-47
  advice: Put the second object in its own verb's item (`dabedal vugudol daledel vozedal val`), or share it and drop the item's own.
  also cites: verb-and-stance-joins.md#vp-clause-forms
  accept: dabedal vugudol daledel vozedal val.
  teach: dabedal vugudol daledel vozedal val. ; dabedal zazozon vugudol vozedal val.
  reject: dabedal vugudol vozedal val daledel.
-->

English joins acts with *and* or *or*: *Azozon walks and runs*. Ageben joins them with the join words you already use on a phrase list. A join word that starts with `v`{data-form=form.roleLetter.verb} goes after the verbs it joins, and one that starts with `x`{data-form=form.roleLetter.joiner} goes between whole clauses, as `xam` did in [Joins](/joins#clause-joins). With a `/v/` join, one clause holds several acts by one subject, and where you put each object or adverb says which verbs it goes with.

> `zazozon vowurol veruvol val.`
>
> z-Azozon | [v-walk | v-run | v-and]
>
> "Azozon walks and runs."

When the subject is an *and* list too, each of them does each act: `zazozon zalazun zal vowurol veruvol val.` is *Azozon and Alazun walk and run*, and both of them do both. To give each person an act of their own, use [*respectively*](list-structure.md#respectively).

You can read every word in the table below in three parts. The first letter says what the word joins: `v`{data-form=form.roleLetter.verb} for verbs, `x`{data-form=form.roleLetter.joiner} for clauses, and `th`{data-form=form.roleLetter.stance} for stance words, which the next section teaches. The vowel and the ending mean what they mean on a phrase list. So `val` means the listed acts and no others, `vam` adds *and possibly more*, and `var` stands for an act you aren't naming (`zazozon var` *Azozon does something*). The clause joins that end in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, such as `xan` *and then*, are in [Sequence](/clause-sequence#sequence).

<!-- table-source: parser.JOIN_SERIES column=1 complete -->
| | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} |
|---|--------|--------|--------|
| `a`{data-form=parser.JOIN_SERIES.and} | `val` / `xal` / `thal` | `vam` / `xam` / `tham` | `var` / `xar` / `thar` |
| `o`{data-form=parser.JOIN_SERIES.rankMore} | `vol` / `xol` / `thol` | `vom` / `xom` / `thom` | `vor` / `xor` / `thor` |
| `u`{data-form=parser.JOIN_SERIES.not} | `vul` / `xul` / `thul` | `vum` / `xum` / `thum` | `vur` / `xur` / `thur` |
| `ao`{data-form=parser.JOIN_SERIES.inOrder} | `vaol` / `xaol` / `thaol` | `vaom` / `xaom` / `thaom` | none |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} | `vual` / `xual` / `thual` | `vuam` / `xuam` / `thuam` | none |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | `vuol` / `xuol` / `thuol` | `vuom` / `xuom` / `thuom` | none |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} | `vel` / `xel` / `thel` | `vem` / `xem` / `them` | `ver` / `xer` / `ther` |
| `ae`{data-form=parser.JOIN_SERIES.andOr} | `vael` / `xael` / `thael` | `vaem` / `xaem` / `thaem` | none |
| `oe`{data-form=parser.JOIN_SERIES.equalRank} | `voel` / `xoel` / `thoel` | `voem` / `xoem` / `thoem` | none |
| `ue`{data-form=parser.JOIN_SERIES.anythingBut} | `vuel` / `xuel` / `thuel` | `vuem` / `xuem` / `thuem` | none |

Those cells say *none* because `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} goes on a one-vowel join under `/v/` and `/x/` ([endings on a join](/joins#join-endings)). Only a stance join has a two-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and only as a question word.

The `ua`{data-form=parser.JOIN_SERIES.everythingBut} and `ue`{data-form=parser.JOIN_SERIES.anythingBut} words on `x`{data-form=form.roleLetter.joiner}, and the `x`{data-form=form.roleLetter.joiner} words on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, don't go between two clauses: each only stands for a clause of its own ([clause joins](/joins#clause-joins)).

Change the vowel, and the same two verbs are joined another way. A rank join on verb phrases puts the acts in order of priority, so the earlier act is the one preferred:

> `zazozon vowurol veruvol vol.`
>
> z-Azozon | [v-walk | v-run | v-rank/more]
>
> "Azozon would rather walk than run."

Route `ao`{data-form=parser.JOIN_SERIES.inOrder}, the join for *A, then B*, keeps its [phrase meaning](rank-joins.md#route-ao): the first item is where you start. Under `/v/` that is one subject doing steps in order:

> `zazozon vowurol veruvol vaol.`
>
> z-Azozon | [v-walk | v-run | v-in-order]
>
> "Azozon walks, then runs."

The choice vowel and the denying vowel work here too: `vowurol veruvol vel` is *walks or runs*, exactly one of the two, and `vowurol veruvol vul` is *neither walks nor runs*.

When one of the verbs has an object or an adverb of its own, where does that word go? Each item in a verb-phrase join is a verb plus the words that go with it, and an item ends at its verb. A verb's [head side](/joins#right-close) is before it, so one rule places every word: a word before a verb belongs to that verb. An `/h/`, `/d/`, or `/b/` word, or a hook with its `/b/`, between two joined verbs belongs to the verb after it. So an object or a `/b/` party between two verbs goes only with the second verb:

> `zazozon vowurol dahelan vayebel val.`
>
> z-Azozon | [v-walk | [d-Ahelan | v-see] | v-and]
>
> "Azozon walks and sees Ahelan."

> `zazozon vowurol bahelan vezuyol val.`
>
> z-Azozon | [v-walk | [b-Ahelan | v-tell] | v-and]
>
> "Azozon walks and talks to Ahelan."

An adverb follows the same rule, and here English word order can mislead you. In `vowurol hadurom veruvol val`, *hastily* comes right after *walk*, but it stands before *run*, so it is on *run*: Azozon walks, and runs hastily.

The first item starts at the subject: the words between the subject and the first verb belong to the first verb. With no subject in the clause, the first item reaches back to the start of the clause.

> `zazozon dabedal vugudol vehohel val.`
>
> z-Azozon | [[d-popcorn | v-cooking] | v-sit | v-and]
>
> "Azozon cooks popcorn and sits."

> `zazozon hadurom vugudol veruvol val.`
>
> z-Azozon | [[h-haste | v-cooking] | v-run | v-and]
>
> "Azozon cooks hastily and runs."

Each verb takes its own recipient the same way, so one clause can name two:

> `zalazun bahelan vezuyol bazozon varal val.`
>
> z-Alazun | [[b-Ahelan | v-tell] | [b-Azozon | v-pay] | v-and]
>
> "Alazun talks to Ahelan and pays Azozon."

A hook with its `/b/`, the pair Ageben uses where English has a preposition and its noun, is an item word too:

> `zazozon vowurol al blahaham vezuvel val.`
>
> z-Azozon | [v-walk | [[in | bl-locality] | v-sleep] | v-and]
>
> "Azozon walks, and sleeps in the village."

Words that every verb shares go in one of two places: after the join, or before the subject. After the join, a `/d/` object, a recipient `/b/`, or an `/h/` adverb is SHARED, which means every verb takes it. These are the words that could go with a single verb, which is the rule for any [SHARED](list-structure.md#a-word-for-the-whole-list) word. Compare popcorn between the verbs, where it is the object of *eat* alone, with popcorn after the join:

> `zazozon vugudol dabedal vozedal val.`
>
> z-Azozon | [v-cooking | [d-popcorn | v-eat] | v-and]
>
> "Azozon cooks, and eats popcorn."

> `zazozon vugudol vozedal val dabedal.`
>
> z-Azozon | [v-cooking | v-eat | v-and | d-popcorn]
>
> "Azozon cooks and eats popcorn."

An adverb after the join is shared the same way:

> `zazozon vowurol veruvol val hahunom.`
>
> z-Azozon | [v-walk | v-run | v-and | h-intensity]
>
> "Azozon walks and runs, both intensely."

A recipient normally stays right after its verb. The join counts as *the verb*, so a shared recipient right after the join is in its [usual place](/speech-moves#act-word-order).

> `zalazun vezuyol varal val bazozon hahunom.`
>
> z-Alazun | [v-tell | v-pay | v-and | b-Azozon | h-intensity]
>
> "Alazun talks to Azozon and pays them, both intensely."

Before the subject, a word covers every verb. That is the place for scene-setting words (`h_15,30 zazozon vowurol veruvol val` *at 15:30 Azozon walks and runs*), and for a shared object when you want the verbs last. English works the same way: an object at the front is shared, and the popcorn in *cooks popcorn and eats* is not.

> `dabedal zazozon vugudol vozedal val.`
>
> d-popcorn | z-Azozon | [v-cooking | v-eat | v-and]
>
> "Popcorn, Azozon cooks and eats."

A verb that has its own object takes no shared object, and a verb that has its own recipient takes no shared recipient. After `dabedal vugudol vozedal val`, a shared object would give *cook* two objects, so it is not a sentence. Put the second object in its own verb's item instead (`dabedal vugudol daledel vozedal val`, where *cook* has the popcorn and *eat* has an apple).

Two kinds of word are never item words, wherever they sit: a [stance](/clause#stance-th) `/th/` word, which says how you stand toward the whole claim, and an [intention adverb](/can-and-cant#intention-adverbs), an `/h/` word that is also about the whole claim. A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after an `/h/`, `/ɡ/`, or `/th/` word still completes that word.

With no subject, a statement with a shared object starts with its verbs (`vugudol vozedal val dabedal`), and that is also the default order for a command. Name the subject when the act could be misheard.

A clause join differs on shared words. Nothing is SHARED after a clause (`/x/`) join, since no word could go with a whole clause, and each clause carries its own words. What the clauses do share is one speech act. Any `/y/` word goes before the first clause only, and the later clauses take the same act and leave `/y/` out.

> `zazozon vowurol xan zalazun veruvol.`
>
> [z-Azozon | v-walk | x-and-then | z-Alazun | v-run]
>
> "Azozon walks, and then Alazun runs."

> `zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.`
>
> [[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]
>
> "Either Azozon walks or Alazun runs, and Ahelan sleeps." (only one of the first two)

Under `/x/`, route `ao`{data-form=parser.JOIN_SERIES.inOrder} joins a list of steps whose order is part of the message, as in a recipe or directions. Standalone **`xaol`**, with no clause before it, says the steps can go in any order.

**Compare with:** clause `xan` ([sequence](/clause-sequence#sequence)) tells what happened next, one step at a time. `xaol` makes the order part of the claim: `A xaol B xaol C` says these steps go in this order. With rank `uo`{data-form=parser.JOIN_SERIES.rankLess}, **`xuon`** tells what happened earlier: `A xuon B` says B happened before A.

A clause join with no clause before it is standalone, like `zal` *nothing*: `xal` means *nothing happened*, and open `xam` adds *as far as I know*.

> `xam.`
>
> x-none.open
>
> "Nothing happened, as far as I know."

### Stance joins {#stance-joins}
<!-- Agent summary: a `/th/` join word after stance words is about that stance run only (the word or run it attaches to) and takes no part in which word covers which, as a `u`{data-form=parser.JOIN_SERIES.not} list join is about its list and a `/w/` word about the adjective after it: the claim stands and its grounds are denied or weighed (`zazozon vowurol thahum blerulal thul.` = walks, but not because of the rain; it also denies `thahur` partly because and `thahul` to blame). One rule: a join denies or weighs what it attaches to → after stance words the grounds, on the verb the event (`zazozon vowurol vul thahum blerulal.` = doesn't walk, because of the rain), standalone the whole claim (how to take it). Vowels as on a phrase list: `thal` these grounds and no others (`zazozon vowurol thahum blerulal thohem blalazun thal.`; open `tham` = *(and possibly more)*), `thel` one of these grounds, not both, `thael` at least one of them (*and/or*), `thol` first ground is the main one, `thuol` first is the weakest, `thaol` the order the grounds arose, `thual` every ground but these, `thuel` any ground but these, `thoel` equal weight. One ground + `thal` closes the list of grounds (`zazozon vowurol thahum blerulal thal.` = because of the rain, and for no other reason); *only because* = `thebem thahum`, the claim needs the ground. Nothing SHARED after an `/h/` or `/th/` join. Clause as grounds: the join goes between the hinge and `blarl` (`zazozon vowurol thahum thul blarl zalazun veruvol.`); one join only, and only when the last stance word before it can take `blarl` (a hinge, a reasoned channel) and has no `/b/` yet; every join vowel, every hinge. Standalone (no stance word before it) = how to take the claim, claim untouched: `thul` no judgment, `thal` at face value, `thual` all things considered (table: 10 vowels × `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = the open version of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}; one-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} = a reason not named (`thar`, `thor`, `thur`, `ther`); a two-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a word only under a question. Under a question a standalone `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stance join = fill-ask for the grounds, every vowel (`yel thar zazozon vowurol.` = on what grounds do you say Azozon walks; table of ten). A standalone stance join is optional: unsure which one fits → leave it out; vowel known, ending unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zazozon vowurol thum.`). No stance word = your stance is unsaid and the listener may guess one; `thul` says outright that you give none (no cause, likelihood or value to read into the claim); a *no chance* stance number is a stance that the claim is false. `thar` asks for the speaker's grounds; what caused the event = `thahum blar`. Reach: a join attaches to the stance words right before it with nothing between (a hinge's `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word doesn't count); a stance word with other words between it and the join is a stance of its own, and the join is standalone (`zazozon vowurol thomam thul.` = walks, and not just maybe; `thomam zazozon vowurol thul.` = may walk, no judgment; the earlier covers the later). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stance-joins | rows ae9feadab498 | prose 98cf0f8d1581 | confirmed by agent 2026-12-24, prose unchanged
rows: 2 (src/grammar/joins/verbs.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row sentence.adverbCoord.adverbCoordPart | placement | allowed
  template: [list] items:th* join:(th {parser.JOIN_SERIES})
  reads: detail:adverb | key unit:adverb
  accept: zazozon vowurol thahum blerulal thul.
  teach: zazozon vowurol thahum blerulal thul. ; zazozon vowurol thahum blerulal thohem blalazun thol. ; zazozon vowurol thahum blerulal thal.
  reject: zazozon vowurol thahum thul blerulal. (blNoHost)
row sentence.adverbJoinClose.JoinH | word | allowed
  slot: th {parser.JOIN_SERIES}
  reads: structure | key wordFamily:joinMarker
  accept: zazozon vowurol thahum blerulal thul.
  teach: zazozon vowurol thahum blerulal thul. ; zazozon vowurol thul.
-->

English can deny or weigh the grounds you give for a claim and keep the claim: *Azozon walks, but not because of the rain*. In Ageben, put a `/th/` join word after the [stance](/clause#stance-th) words, the words that say how you stand toward the claim, such as why it holds. The join is about the run of stance words it attaches to, so it takes no part in which word covers which in the clause. The claim itself still stands, and its grounds are what the join denies or ranks. A `u`{data-form=parser.JOIN_SERIES.not} join on a list of nouns is about that list in the same way ([negation](/joins#negation-u)), as a `/w/` word is about the adjective after it ([extra detail on an adjective](/clause#adjective-detail-w)). (cue: same vowels as every other join.)

> `zazozon vowurol thahum blerulal thul.`
>
> z-Azozon | v-walk | [[th-because | bl-rain] | th-not]
>
> "Azozon walks, but not because of the rain."

*Not because* rules the rain out as any part of the reason. So it also denies that the rain was part of the reason ([`thahur`](/fault#fault) *partly because*) and that it is to blame (`thahul`).

A join denies or weighs the word or run it attaches to. After stance words, that's the grounds they give. On the verb, it's the event, as with English *not* in *Azozon does not walk*. Standalone, without a stance word before it, it's the whole claim, and the join says how to take it (standalone joins come below).

So to deny the event, put the join on the verb (`vowurol vul`), and the reason is left as it is. Watch which word the `u`{data-form=parser.JOIN_SERIES.not} join follows:

> `zazozon vowurol vul thahum blerulal.`
>
> z-Azozon | [v-walk | v-not] | [th-because | bl-rain]
>
> "Azozon doesn't walk, because of the rain."

The other join vowels work on stance words the same way they work on a phrase list ([recap](/joins#join-type-vowel-series)). A rank join says which ground matters most: the first stance word is the main one.

> `zazozon vowurol thahum blerulal thohem blalazun thol.`
>
> z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-rank/more]
>
> "Azozon walks mainly because of the rain, and also if Alazun is involved."

Change `thol` to `thuol` and the same two grounds are ranked the other way, with the first as the weakest:

> `zazozon vowurol thahum blerulal thohem blalazun thuol.`
>
> z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-rank/less]
>
> "Azozon walks chiefly if Alazun is involved, and a little because of the rain."

<!-- table-source: parser.JOIN_SERIES column=Vowel -->
| Vowel | After stance words | Example reading |
|---|---|---|
| `a`{data-form=parser.JOIN_SERIES.and} | `thal` these grounds and no others | *because of the rain and if Alazun, and for no other reason* |
| `o`{data-form=parser.JOIN_SERIES.rankMore} | `thol` ranked, first is the main ground | *mainly because of the rain, also if Alazun* |
| `ao`{data-form=parser.JOIN_SERIES.inOrder} | `thaol` in the order the grounds arose | *first because of the rain, then if Alazun* |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} | `thual` every ground but these | *on every ground but these two* |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | `thuol` ranked, first is the weakest | *chiefly if Alazun, a little because of the rain* |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} | `thel` one of these grounds, not both | *either because of the rain or if Alazun* |
| `ae`{data-form=parser.JOIN_SERIES.andOr} | `thael` at least one of these grounds | *because of the rain and/or if Alazun* |
| `oe`{data-form=parser.JOIN_SERIES.equalRank} | `thoel` equal weight | *the rain and the if-clause count the same* |
| `ue`{data-form=parser.JOIN_SERIES.anythingBut} | `thuel` any ground but these | *any ground but these two will do* |

You can learn the table in groups. `a`{data-form=parser.JOIN_SERIES.and}, `e`{data-form=parser.JOIN_SERIES.orExactlyOne} and `ae`{data-form=parser.JOIN_SERIES.andOr} say how many of the listed grounds hold: all of them and no others, one and not both, or at least one. `o`{data-form=parser.JOIN_SERIES.rankMore}, `uo`{data-form=parser.JOIN_SERIES.rankLess} and `ao`{data-form=parser.JOIN_SERIES.inOrder} put the listed grounds in an order: by weight from the top, by weight from the bottom, or as they arose. `ua`{data-form=parser.JOIN_SERIES.everythingBut} and `ue`{data-form=parser.JOIN_SERIES.anythingBut} are about the grounds you didn't list, every one of them or any one of them. `oe`{data-form=parser.JOIN_SERIES.equalRank} gives the listed grounds equal weight.

Closed `thal` says the grounds you list are the only ones:

> `zazozon vowurol thahum blerulal thohem blalazun thal.`
>
> z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-and]
>
> "Azozon walks because of the rain and if Alazun is involved, and for no other reason."

With `tham` the list of grounds stays open: *(and possibly more)*. Change `thal` to `thel` and only one of the two grounds holds: `zazozon vowurol thahum blerulal thohem blalazun thel.` is *Azozon walks either because of the rain or if Alazun is involved, not both.*

**Compare with:** with one ground, closed `thal` says the ground you give is the only one: `zazozon vowurol thahum blerulal thal.` is *Azozon walks because of the rain, and for no other reason*. English *only because* is the hinge pair `thebem thahum`, which says the walk needs the rain: `zazozon vowurol thebem thahum blerulal.`

Nothing is SHARED after an `/h/` or `/th/` join.

#### Stance join before `blarl` {#stance-join-before-barl}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stance-join-before-barl | rows bcb593525c53 | prose 63cc460f5046 | confirmed by agent 2026-12-27, prose changed
rows: 1 (src/grammar/joins/verbs.ts)
row sentence.adverbCoordPart.lateBound | placement | allowed
  template: [list] hinge:th join:(th {parser.JOIN_SERIES}) standIn:standIn
  reads: detail:adverb | key unit:adverb
  also cites: verb-and-stance-joins.md#stance-join-before-barl, verb-and-stance-joins.md#stance-join-before-barl, verb-and-stance-joins.md#stance-joins
  accept: zazozon vowurol thahum thul blarl zalazun veruvol.
  teach: zazozon vowurol thahum thul blarl zalazun veruvol.
  reject: zazozon vowurol thahum blerulal thul blarl zalazun veruvol.
-->

When the grounds are a whole clause (*not because Alazun runs*), the [hinge](/dependents#hinges), the word that names the link (here `thahum` *because*), takes the stand-in `blarl`, and the next sentence is the grounds. That sentence comes last, so the join can't go after it the way `thul` goes after `blerulal` above. Put the join word between the hinge and `blarl` instead. It closes the stance words before it as usual, and `blarl` still belongs to the hinge.

> `zazozon vowurol thahum thul blarl zalazun veruvol.`
>
> z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run
>
> "Azozon walks, but not because Alazun runs."

Only one join fits there, and only when the last stance word before it can take `blarl`, as a hinge can, and has no `/b/` yet. The same works for every join vowel and every hinge.

#### Standalone stance joins {#standalone-stance-joins}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #standalone-stance-joins | rows 052ac1e91407 | prose 50f1029cb2d1 | confirmed by agent 2026-12-26, prose unchanged
rows: 11 (src/grammar/joins/verbs.ts)
form u / a / o / ao / ua / uo / e / ae / oe / ue | set parser.JOIN_SERIES
row sentence.adverbCoordPart.standaloneJoin | placement | allowed
  template: [list] join:(th {parser.JOIN_SERIES})
  reads: structure | key wordFamily:joinMarker
  also cites: verb-and-stance-joins.md#standalone-stance-joins, verb-and-stance-joins.md#stance-joins, join-limits.md#allowed-joins-by-pos
  exception to: stackedJoinResume
  accept: zazozon vowurol thul.
  teach: zazozon vowurol thul. ; zazozon vowurol thal. ; zazozon vowurol thual. ; zazozon vowurol thum.
row joinSeries.not.standalone | word | allowed
  slot: th root not {parser.JOIN_SERIES}
  reads: frame:polarity | family polarity | reach clause | key joinSeries:not:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thul.
  teach: zazozon vowurol thul. ; zazozon vowurol thum.
row joinSeries.and.standalone | word | allowed
  slot: th root and {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:and:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thal.
  teach: zazozon vowurol thal.
row joinSeries.rankMore.standalone | word | allowed
  slot: th root rankMore {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:rankMore:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thol.
  teach: thor
row joinSeries.inOrder.standalone | word | allowed
  slot: th root inOrder {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:inOrder:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thaol.
  teach: thaol
row joinSeries.everythingBut.standalone | word | allowed
  slot: th root everythingBut {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:everythingBut:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thual.
  teach: zazozon vowurol thual.
row joinSeries.rankLess.standalone | word | allowed
  slot: th root rankLess {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:rankLess:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thuol.
  teach: thuol
row joinSeries.orExactlyOne.standalone | word | allowed
  slot: th root orExactlyOne {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:orExactlyOne:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thel.
  teach: thel
row joinSeries.andOr.standalone | word | allowed
  slot: th root andOr {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:andOr:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thael.
  teach: thael
row joinSeries.equalRank.standalone | word | allowed
  slot: th root equalRank {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:equalRank:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thoel.
  teach: thoel
row joinSeries.anythingBut.standalone | word | allowed
  slot: th root anythingBut {parser.JOIN_SERIES}
  reads: frame:stance | family stance | reach clause | key joinSeries:anythingBut:standalone
  prefer: slot stanceList | realizer standaloneJoinFrame
  accept: zazozon vowurol thuel.
  teach: thuel
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which)*
<!-- /trait-badge -->

When English would say how to take a claim without naming any grounds (*at face value*, *no judgment*, *all things considered*), put a `/th/` join with no stance words before it. It works like standalone `zal` *nothing*: the list of stance words is empty, and the join says what that empty stance means. The claim itself is untouched.

> `zazozon vowurol thul.`
>
> z-Azozon | v-walk | th-not
>
> "Azozon walks. No judgment."

A different vowel says a different thing about how to take the same claim:

> `zazozon vowurol thal.`
>
> z-Azozon | v-walk | th-and
>
> "Azozon walks, at face value."

> `zazozon vowurol thual.`
>
> z-Azozon | v-walk | th-everything-but
>
> "Azozon walks, all things considered."

In the table, *reason* means any grounds a stance word can give: a cause, a source, a likelihood, or a value.

<!-- table-source: parser.JOIN_SERIES column=Vowel complete -->
| Vowel | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} |
|---|---|---|---|
| `a`{data-form=parser.JOIN_SERIES.and} | `thal` *at face value* | `tham` *I don't think there's more to it* | `thar` *for reasons I'm not stating* |
| `o`{data-form=parser.JOIN_SERIES.rankMore} | `thol` *impartially* / *no decisive grounds* | `thom` *I don't lean either way* | `thor` *for one main reason, not named* |
| `u`{data-form=parser.JOIN_SERIES.not} | `thul` *no judgment* | `thum` *not weighing in* | `thur` *not for the reason you'd think* |
| `ao`{data-form=parser.JOIN_SERIES.inOrder} | `thaol` *in no particular order* | `thaom` *not sure where to start* | question only |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} | `thual` *all things considered* | `thuam` *all known things considered* | question only |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | `thuol` *no reason to object* | `thuom` *no objection that I know of* | question only |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} | `thel` *no single reason to pick* | `them` *I'm not sure which reason it is* | `ther` *for some reason or other* |
| `ae`{data-form=parser.JOIN_SERIES.andOr} | `thael` *take it however you like* | `thaem` *any framing is fine, I think* | question only |
| `oe`{data-form=parser.JOIN_SERIES.equalRank} | `thoel` *equally balanced* | `thoem` *equally balanced, I think* | question only |
| `ue`{data-form=parser.JOIN_SERIES.anythingBut} | `thuel` *anything goes* | `thuem` *anything goes, I think* | question only |

The endings give you a way to learn the table by its columns. Each `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word is the open version of the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word beside it, and most of them say so with *I think* or *that I know of*: `thuol` is *no reason to object*, and `thuom` is *no objection that I know of*. Each of the four `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words says there is a reason and leaves it unnamed, the way `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} on a join stands for a member you aren't naming ([endings on a join](/joins#join-endings)). As a memory aid for the rows, start from what the vowel does on any join: `u`{data-form=parser.JOIN_SERIES.not} denies (*no judgment*), `o`{data-form=parser.JOIN_SERIES.rankMore} ranks (*no decisive grounds*), `ao`{data-form=parser.JOIN_SERIES.inOrder} puts in order (*in no particular order*), and `ua`{data-form=parser.JOIN_SERIES.everythingBut} is *everything* (*all things considered*).

A standalone stance join is optional. If you can't tell which one fits, leave it out, and the sentence says nothing about how to take the claim ([when you're not sure](/knowing#when-unsure)). If you know the vowel and can't tell the ending, use the open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ([endings on a join](/joins#join-endings)): `zazozon vowurol thum.` (*Azozon walks. Not weighing in.*)

Outside a question, only the single-vowel `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} cells are words. Under a question, a standalone `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stance join is a [fill-ask](/questions#fill-ask-r) for the grounds: it is the blank, and the reply names the grounds that fill it. Every vowel takes `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} there.

> `yel thar zazozon vowurol.`
>
> y-question | th-why | z-Azozon | v-walk
>
> "On what grounds do you say Azozon walks?"

With `thor`, the same question asks for one ground, the main one:

> `yel thor zazozon vowurol.`
>
> y-question | th-which-rank | z-Azozon | v-walk
>
> "What's the main reason you say Azozon walks?"

| Word | Question |
|---|---|
| `thar` | *Why do you say so?* / *On what grounds?* |
| `ther` | *For any reason?* |
| `thur` | *On what other grounds?* |
| `thaer` | *How do you want me to take this?* |
| `thuar` | *What's your overall take?* |
| `thuer` | *What reasons would you rule out?* |
| `thor` | *What's the main reason?* |
| `thaor` | *What would settle it?* |
| `thoer` | *What are you torn between?* |
| `thuor` | *What's your objection?* |

The four single-vowel words are the `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} words from the table above, asked instead of stated. As a statement `thor` says *for one main reason, not named*, and under `yel` it asks for that reason. To learn a two-vowel question, pair it with the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word of the same vowel where the two match: `thuol` is *no reason to object* and `thuor` asks *What's your objection?*, and `thoel` is *equally balanced* and `thoer` asks *What are you torn between?*

**Compare with:** with no stance word, the sentence leaves your stance unsaid, and the listener may still guess one. `thul` says outright that you give none: after `zazozon vowurol thul.` the listener shouldn't read a cause, a likelihood or a value into *Azozon walks*.

**Compare with:** `thul` *no judgment* gives no stance at all, while a *no chance* stance number is a stance that the claim is false. `thar` asks for the speaker's grounds. To ask what caused the event (*Why does it happen?*), use [`thahum blar`](/fill-ask-jobs#why).

#### How far a stance join reaches {#stance-join-reach}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #stance-join-reach | rows b0170ac77930 | prose 1fd55405b5eb | confirmed by agent 2026-12-24, prose unchanged
rows: 1 (src/grammar/joins/verbs.ts)
row sentence.adverbCoordPart.adverbJoinClose | placement | allowed
  template: [list] join:(th {parser.JOIN_SERIES})
  at: listLast
  reads: structure | key wordFamily:joinMarker
  prefer: slot stanceList
  also cites: verb-and-stance-joins.md#stance-joins, verb-and-stance-joins.md#stance-joins
  exception to: shared.distribute
  accept: zazozon vowurol thahum blerulal thul.
  teach: zazozon vowurol thomam thul.
-->

When a sentence has more than one stance word, which of them does the join work on? A `/th/` join attaches only to the stance words right before it, with nothing between them and the join, and that run is what it denies or weighs. A hinge's `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word does not count as something between, because it belongs to the hinge (`thahum blerulal thul`). A stance word with other words between it and the join is a stance of its own, and the join after it is standalone. Watch where MAY (the *maybe* stance) sits in this pair:

> `zazozon vowurol thomam thul.`
>
> z-Azozon | v-walk | [th-MAY | th-not]
>
> "Azozon walks, and not just maybe."

> `thomam zazozon vowurol thul.`
>
> th-MAY | z-Azozon | v-walk | th-not
>
> "Azozon may walk. No judgment."

In the first, the join denies MAY, the way `thul` denies *because of the rain* above. In the second, MAY and the standalone join are each about the whole claim, and the earlier covers the later: it is about the later word and the claim together ([which covers which](/clause#which-covers-which)).

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a baton pass

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *run* | `veruvol` |
| *punch* | `vabuvul` |
| *walk* | `vowurol` |
| *sleep* | `vezuvel` |
| *scream* | `vozumul` |
| *because* | `thahum` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun runs and punches Ahelan.*

::: details Show answer
`zalazun veruvol dahelan vabuvul val.`

z-Alazun | [v-run | [d-Ahelan | v-punch] | v-and]
:::

**2.** *Azozon walks and Alazun runs.*

::: details Show answer
`zazozon vowurol xam zalazun veruvol.`

[z-Azozon | v-walk | x-and.open | z-Alazun | v-run]
:::

**3.** *Ahelan sleeps, and something else happened too.*

::: details Show answer
`zahelan vezuvel xam xar.`

[z-Ahelan | v-sleep | x-and.open | x-something]
:::

**4.** *Alazun runs, but not because Azozon punches.*

::: details Show answer
`zalazun veruvol thahum thul blarl zazozon vabuvul.`

z-Alazun | v-run | [th-because | th-not] | bl-that-clause | z-Azozon | v-punch
:::

**5.** *Azozon screams, but not because Ahelan punches.*

::: details Show answer
`zazozon vozumul thahum thul blarl zahelan vabuvul.`

z-Azozon | v-scream | [th-because | th-not] | bl-that-clause | z-Ahelan | v-punch
:::

**6.** *Azozon runs. No judgment.*

::: details Show answer
`zazozon veruvol thul.`

z-Azozon | v-run | th-not
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun veruvol dahelan vabuvul vel.`

::: details Show answer
z-Alazun | [v-run | [d-Ahelan | v-punch] | v-or-exactly-one]

*Alazun runs or punches Ahelan.* (exactly one)
:::

**2.** `zazozon vozumul xam zalazun vezuvel.`

::: details Show answer
[z-Azozon | v-scream | x-and.open | z-Alazun | v-sleep]

*Azozon screams, and Alazun sleeps.*
:::

**3.** `xam.`

::: details Show answer
x-none.open

*Nothing happened, as far as I know.*
:::

**4.** `zahelan veruvol thahum thul blarl zalazun vabuvul.`

::: details Show answer
z-Ahelan | v-run | [th-because | th-not] | bl-that-clause | z-Alazun | v-punch

*Ahelan runs, but not because Alazun punches.*
:::

**5.** `yel thar zazozon veruvol.`

::: details Show answer
y-question | th-why | z-Azozon | v-run

*Why do you say Azozon runs?*
:::

**6.** `zazozon veruvol thahum blozumul thul.`

::: details Show answer
z-Azozon | v-run | [[th-because | bl-scream] | th-not]

*Azozon runs, but not because of the screaming.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun walks and runs.* `zalazun vowurol veruvol val.` or `zalazun vowurol xam veruvol.`

::: details Show answer
`zalazun vowurol veruvol val.`

z-Alazun | [v-walk | v-run | v-and]

Two verbs of one subject close with a `/v/` join; `/x/` would start a new clause.
:::

**2.** *Azozon runs, but not because Alazun screams.* `zazozon veruvol thahum thul blarl zalazun vozumul.` or `zazozon veruvol vul thahum blarl zalazun vozumul.`

::: details Show answer
`zazozon veruvol thahum thul blarl zalazun vozumul.`

z-Azozon | v-run | [th-because | th-not] | bl-that-clause | z-Alazun | v-scream

The `/th/` join denies the ground; **`vul`** after the verb would deny the running.
:::

#### What changes {#intermediate-what-changes}

**1.** `zazozon veruvol thul.` / `zazozon veruvol thol.`

::: details Show answer
z-Azozon | v-run | th-not

z-Azozon | v-run | th-rank/more

**`thul`** withholds any stance: no judgment. **`thol`** says there are no decisive grounds, or ranks an empty list.
:::

## See also

- List joins (right-close fence): [Joins](/joins)
