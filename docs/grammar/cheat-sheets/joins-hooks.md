---
pageClass: cheat-sheet
outline: false
movedFrom:
  - from: /joins-hooks-cheatsheet.html
    note: Public URL after moving joins-hooks-cheatsheet.md into cheat-sheets/.
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Inbound links: npm run page-refs -- cheat-sheets/joins-hooks.md
-->

<PrintButton />

# Joins and hooks cheat sheet {#joins-hooks-cheat-sheet}

This sheet summarizes [joins](/joins), [joins on verbs and stances](/verb-and-stance-joins), [hooks](/hooks), and [discourse hooks](/discourse-hooks). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## One vowel map {#vowel-map}

Joins and hooks share their vowels. Single vowels and the join `ua`{data-form=parser.JOIN_SERIES.everythingBut} are Beginner; the other stacked vowels are Intermediate.

| Vowel | [Join](/joins#join-type-vowel-series) after a list | Hook between two same-role words | Hook before `/b/` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) |
|-------|------------------------------------------------------|----------------------------------|--------------------------------------|
| `a`{data-form=parser.JOIN_SERIES.and} | *and* | [*including*](/hooks#including) | [*in* / *amid*](/hooks#extra-noun) |
| `o`{data-form=parser.JOIN_SERIES.rankMore} | rank: first matters most | [*or rather*](/hooks#rather) | *for* / *used by* |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} | *pick one* | [*instead*](/hooks#instead) | *at* / *near* |
| `u`{data-form=parser.JOIN_SERIES.not} | *not* / *neither* / *none of* | [*except*](/hooks#except) | *from* / *away from* |
| `ao`{data-form=parser.JOIN_SERIES.inOrder} | [in order](/rank-joins#route-ao): *A, then B* | | [*using* / *by*](/extra-noun-hooks#extra-noun-intermediate) |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} | [*everything but*](/joins#everything-ua); alone *everything* | [range](/ranges#ranges): outside *A–B* | *out of* / *out from among* |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | [rank reversed](/rank-joins#invert-u-stacks): last first | [range](/ranges#ranges): strictly between | *against* / *contrary to* |
| `ae`{data-form=parser.JOIN_SERIES.andOr} | [*and/or*](/set-joins#and-or-and-denying-a-whole-list) (at least one) | | *on* / *over* |
| **oe** | [tie](/rank-joins#rank-joins): equal rank | [range](/ranges#ranges): *A through B* | *toward* / *in the direction of* |
| `ue`{data-form=parser.JOIN_SERIES.anythingBut} | [*anything but*](/rank-joins#invert-u-stacks) | | *through* / *by way of* |

## Joins {#joins}

### Endings {#join-endings}

| Ending | On a join | Stage |
|--------|-----------|-------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | [closed](/joins#join-type-vowel-series): the listed items are the only ones | B |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | [open](/joins#and-lists-a): *(and possibly more)*; [alone](/joins#standalone-phrase), *as far as I know* | B |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | [one unnamed member](/joins#unspecified-member-r-phrase) (*something*, *someone*); one vowel only | B |
| `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} | [an unnamed group](/joins#unspecified-member-r-phrase) (`zarx` *some ones*); `/z/` `/d/` `/b/` only | B |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | `/z/` `/d/` `/b/`: [a named list](/set-joins#named-list); `/x/`: [sequence](/clause-sequence#clause-sequence); `/v/`: [list verb](/list-verbs#list-verbs); `/ɡ/` `/h/`: [join-relation](/join-relations#join-relations) | I–A |

<PageBreak />

### Shape {#join-shape}

| Rule | Example | English | Stage |
|------|---------|---------|-------|
| [Items first, then the join](/joins#and-lists-a); its first letter matches the items | `zodozel zogozel zal` | *a dog and a cat* | B |
| | `vowurol veruvol vam` | *walks and runs* (and possibly more) | B |
| [Clause joins](/joins#clause-joins) (`/x/`) go between clauses | `zazozon vowurol xam zalazun veruvol` | *Azozon walks and Alazun runs* | B |
| A [different clause join](/joins#clause-joins) closes everything before it | `A xel B xal C` | *(A or B) and C* | B |
| [Nest](/list-structure#fence-nesting) by stacking joins | `zedudal zogudal zel zowulal zal` | *either tea or coffee, and water* | I |
| [Scope island](/scope-islands#scope-islands) keeps a small list inside a bigger one of the same role | `zazozon { zalazun zal } zam` | *Azozon and (just Alazun)* | A |

### How many items {#arity}

The same join reads differently with two or more items, [one item](/joins#standalone-phrase), or none. Shown under `/z/`; swap the first letter for any role. Full lists: [rank](/rank-joins#rank-single-standalone) and [set](/set-joins#set-joins-with-one-item-or-none) joins with one item or none.

| Join | 2+ items | 1 item (X) | No items | Stage |
|------|----------|------------|----------|-------|
| `zal` | *A and B* | *just X* | *nothing* / *nobody* | B |
| `zam` | *A and B (and possibly more)* | *X, for one* | *nothing, as far as I know* | B |
| `zel` | *A or B* (pick one) | *the only option is X* | *no options* | B |
| `zem` | *A or B* (optional) | *X (optional)* | *no pick, as far as I know* | B |
| `zul` | *neither A nor B* | *not X* | *no* | B |
| `zum` | *neither A nor B (and possibly more)* | *not X (and possibly more)* | *no, as far as I know* | B |
| `zual` | *everything but A and B* | *everything but X* | *everything* / *everyone* | B |
| `zol` | *A matters more than B* | *only X matters* | *no favorite* | B |
| `zom` | | *X first* / *mainly X* | *no favorite, as far as I know* | B |
| `zar` | *some one of A and B* | *some (unknown) X* | *something* / *someone* | B |
| `zer` | *any of A and B is fine* | *any X* | *anything* / *anyone* | B |
| `zur` | *some one other than A and B* | *something other than X* | *something else* | B |
| `zor` | pick by ranking | *preferably some X* | *whatever's most important* | B |
| `zael` | *A and/or B* | *X is enough* | *all set* | I |
| `zuel` | *anything but A and B* | *anything but X* | *anything (goes)* | I |
| `zaol` | *A, then B* | *start with X* | *in no particular order* | I |
| `zaom` | *roughly A, then B* | *maybe start with X* | *not sure where to start* | I |
| `zoel` | *A and B tied* | *X tied for* | *it's a draw* | I |
| `zuol` | *A, B, from last to first* | *X last* | *no least-favorite* | I |

A clause join (`/x/`) has no one-item reading. Alone, it stands for a clause: `xal` *nothing happened*, `xar` *something happened*.

<PageBreak />

### Around a join {#around-a-join}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [SHARED](/list-structure#a-word-for-the-whole-list): describe every item, right after the join | `zodozel zogozel zal gamahum` | *a challenging dog and a challenging cat* | I |
| [Every K](/universals-domains#universals-domains-generics) | `zual gogozel` | *every cat* | I |
| [K in general](/universals-domains#universals-domains-generics) | `zuam gogozel` | *cats in general* | I |
| [The kind itself](/universals-domains#kind-reference) | `zuan gogozel` | *the cat* (as a species) | I |
| [No K](/universals-domains#universals-domains-generics) | `zul gogozel` | *no cat* | I |
| [Not every K](/universals-domains#not-every) | `zual gogozel zul` | *not every cat* | I |
| [Every, by set](/universals-domains#kind-domains) | `zual gwedanam blayan` | *everyone we know* | I |
| [Respectively](/list-structure#respectively) | `zazozon zalazun zal dogozel dodozel wubam dal vayebel` | *saw a cat and a dog, respectively* | I |
| [Deny the whole list](/set-joins#and-or-and-denying-a-whole-list) | `vowurol veruvol val vul` | *not both walk and run* | I |
| [Deny each item](/set-joins#and-or-and-denying-a-whole-list) | `vowurol veruvol vul` | *neither walk nor run* | B |
| [Named list](/set-joins#named-list) | `zobodel zubudal zan` | *bread and butter* (the set phrase) | I |

## Joins across roles {#across-roles}

The vowels keep their meanings under `/v/`, `/ɡ/`, `/h/`, and `/x/`. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, they become [list verbs](/list-verbs#list-verbs), [join-relations](/join-relations#join-relations) (always followed by one `/b/`), and [clause sequence](/clause-sequence#clause-sequence) words. Sequence is Beginner; list verb and join-relations are Intermediate.

| Vowel | Verb (`/v/` + object) | Relation (`/ɡ/` / `/h/` + `/b/`) | Between clauses (`/x/`) |
|-------|------------------------|----------------------------------|--------------------------|
| `a`{data-form=parser.JOIN_SERIES.and} | `van` *includes* | `gan` / `han` *including*, *with* | `xan` *and then* |
| `o`{data-form=parser.JOIN_SERIES.rankMore} | `von` *prioritizes* | `gon` / `hon` *prioritizing* | |
| `ao`{data-form=parser.JOIN_SERIES.inOrder} | `vaon` *starts with* | `gaon` / `haon` *starting with* | |
| `u`{data-form=parser.JOIN_SERIES.not} | `vun` *refuses* | `gun` / `hun` *against*, *refusing* | `xun` *and then not* |
| `ua`{data-form=parser.JOIN_SERIES.everythingBut} | `vuan` *excludes* | `guan` / `huan` *without* | |
| `uo`{data-form=parser.JOIN_SERIES.rankLess} | `vuon` *deprioritizes* | `guon` / `huon` *deprioritizing* | `xuon` *and before that* |
| `e`{data-form=parser.JOIN_SERIES.orExactlyOne} | `ven` *chooses* | `gen` / `hen` *exclusive for* | `xen` *or maybe*, *failing that* |
| `ae`{data-form=parser.JOIN_SERIES.andOr} | `vaen` *picks* (more may follow) | `gaen` / `haen` *open to*, *among options* | `xaen` *and/or maybe* |
| `oe`{data-form=parser.JOIN_SERIES.equalRank} | `voen` *equates* | `goen` / `hoen` *on a par with* | |
| `ue`{data-form=parser.JOIN_SERIES.anythingBut} | `vuen` *bars* | `guen` / `huen` *anything but* | |

[Stance joins](/verb-and-stance-joins#stance-joins) (`/th/`) work on the stance words before them, not the claim: `thahum blerulal thul` *not because of the rain*. With clause grounds, the join goes [before `blarl`](/verb-and-stance-joins#stance-join-before-barl): `thahum thul blarl` *not because …*. [Alone](/verb-and-stance-joins#standalone-stance-joins), they say how to take the claim:

| Ageben | English | Ageben | English |
|--------|---------|--------|---------|
| `thal` | *at face value* | `thul` | *no judgment* |
| `thual` | *all things considered* | `thol` | *impartially* |
| `thoel` | *equally balanced* | `thar` (in a question) | *why do you say so?* |

<PageBreak />

## Hooks {#hooks}

A hook has no role letter: only a vowel (or two) and an ending. Tell the kinds apart by what sits around it.

| Around the hook | Kind | Example | English | Stage |
|-----------------|------|---------|---------|-------|
| two words in the same role | [same-role](/hooks#including) | `zuvayal al zazozon` | *the family, including Azozon* | B |
| front of the sentence | [glue to prior talk](/hooks#discourse-hooks) | `al zazozon vowurol` | *Additionally, Azozon walks* | B |
| `/b/` right after, no recipient `/b/` right before | [extra noun](/hooks#extra-noun) | `zodozel vezuvel al blohahal` | *a dog sleeps in a house* | B |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, nothing on the right | [point back](/in-clause-hooks#hook-resume) | `zalazun vehohel er` | *Alazun sits there* | I |
| stacked vowel between two same-role words | [range](/ranges#ranges) | `zazozon oel zahelan` | *Azozon through Ahelan* | I |
| fused onto a citation | [hook compound](/hook-compounds#hook-compounds) | `vowurolul` | *leave* | A |
| hook vowels, then `x`{data-form=form.wordMark.compoundSeam} and a stem | [hook prefix](/hook-compounds#hook-prefixes) | `guoxuvuvul` | *anti-fighting* | A |
| role letter, hook vowels, `x`{data-form=form.wordMark.compoundSeam}, a join, then a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} landmark | [hooked join](/hooked-joins#hooked-joins) | `zexual blohahal` | *everyone at the house* | A |

### Same-role and front of sentence {#same-role-discourse}

`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} means B and nothing more. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} means *and maybe more* (in-clause) or *one of several* (at the front). `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the whole phrase: `dedudal en dogudal` *Coffee-Instead-of-Tea* (a cafe).

| Hook | `A HOOK B` | [At the front](/hooks#discourse-hooks) | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} at the front | Stage |
|------|------------|--------------|---------------------|-------|
| `al` | [*A, including B*](/hooks#including) | *Additionally, …* | `am` *Among other things, …* | B |
| `ol` | [*A, or rather B*](/hooks#rather) | *In other words, …* | `om` *To put it one way, …* | B |
| `el` | [*B instead of A*](/hooks#instead) | *Instead, …* / *Actually, …* | `em` *Instead, for instance, …* | B |
| `ul` | [*A except B*](/hooks#except) | *Except, …* | `um` *Except, among other exceptions, …* | B |
| `aol` | | [*In fact, …*](/discourse-hooks#stacked-discourse) | `aom` *In fact, and maybe more, …* | I |
| `ael` | | [*For example, …*](/discourse-hooks#stacked-discourse) | `aem` *For example, among others, …* | I |
| `er` | | [*Anyway, …*](/discourse-hooks#discourse) | | I |
| `or` | | [*As I said, …*](/discourse-hooks#discourse) | | I |
| `ar` | | [*Going back to that, …*](/discourse-hooks#discourse) | | I |
| `ur` | | [*Never mind that, …*](/discourse-hooks#discourse) | | I |

More: [parallel chains](/in-clause-hooks#parallel-chains) `zuvayal am zazozon ul zalazun` (each hook applies to A); [detail on the hook](/in-clause-hooks#hook-w) `wemem al` *even*; ranges `uel` *through, B left out*, `ual` *outside*, `uol` *strictly between*, `aol` *in turn*, `uor` *someone between*, `aor` *whoever's turn it is*. All Intermediate.

<PageBreak />

### Extra nouns {#extra-nouns}

Hook, then the landmark in `/b/`. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} makes the landmark the general setting. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} drops the landmark and [points back](/in-clause-hooks#hook-resume).

Fused onto a citation, the hook makes a [verb](/hook-compounds#hook-compounds) (shown from *walk*). Its vowels before `x`{data-form=form.wordMark.compoundSeam} (or `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam} for the `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} setting) and a stem make a [hook prefix](/hook-compounds#hook-prefixes). With an [abstract landmark](/extra-noun-hooks#abstract-landmarks) the hook keeps its place meaning: `al blabowum` *in a crisis*, `ual blaram` *out of debt*.

| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | Fused `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Prefix `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Prefix `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} |
|--------|--------|--------|--------------|---------------|---------------|
| `al` *in* | `am` *amid* | `ar` *in there* | `owurolal` *enter* | `gaxohahal` *indoor* | `gamxohalal` *mid-ocean* |
| `ael` *on* | `aem` *over* | `aer` *on it* | `owurolael` *mount* | `gaexohalal` *seagoing* | `gaemxohalal` *over the ocean* |
| `el` *at* | `em` *near* | `er` *there* | `owurolel` *attend* | `gexohahal` *at the house* | `gemxohahal` *near the house* |
| `oel` *toward* | `oem` *in the direction of* | `oer` *toward it* | `owuroloel` *head for* | `goexohahal` *houseward* | `goemxohahal` *facing the house* |
| `ul` *from*, [*since*](/hooks#since) | `um` *away from* | `ur` *from there* | `owurolul` *leave* | `guxohahal` *from the house* | `gumxohahal` *away from the house* |
| `ual` *out of* | `uam` *out from among* | `uar` *out of there* | `owurolual` *exit* | `guaxowulal` *out of the water* | `guamxegayal` *picked from the group* |
| `uel` *through* | `uem` *by way of* | `uer` *through there* | `owuroluel` *traverse* | `guexohalal` *transoceanic* | `guemxohol` *bridge-routed* |
| `ol` *for* | `om` [*used by*](/social-ties#genitive) (*B's*) | `or` *for it* | `owurolol` *serve* | `goxohahal` *household* | `gomxegayal` *group-owned* |
| `aol` *using* | `aom` *by* | `aor` *with it* | `owurolaol` *wield* | `gaoxowulal` *water-powered* | `gaomxorahol` *road-borne* |
| `uol` *against* | `uom` *contrary to* | `uor` *against it* | `owuroluol` *oppose* | `guoxohalal` *sea-facing* | `guomxawulol` *headwind* |

Stage: one-vowel extra-noun `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`al` `el` `ul` `ol`) Beginner on [hooks](/hooks#extra-noun); two-vowel extra-noun, `om` and [abstract landmarks](/extra-noun-hooks#abstract-landmarks) Beginner on [extra nouns](/extra-noun-hooks#extra-noun-intermediate); fused forms and prefixes Advanced.

<PageBreak />

### Hooked joins {#hooked-joins}

Role letter, the hook's vowels (`m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for its setting, `r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} to point back), `x`{data-form=form.wordMark.compoundSeam}, then a join; the landmark follows as a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word and bounds who counts. On `/h/` the join is a bare restrictor and the landmark a time. All Advanced.

| Ageben | English |
|--------|---------|
| `zexual blohahal` | [*everyone at the house*](/hooked-joins#hooked-joins) |
| `zemxual bluwen` / `zumxual blayan` | [*everyone here*](/hooked-joins#hooked-joins-hooks) / *everyone over there* |
| `zuoxual bluwen` | [*everyone against me*](/hooked-joins#hooked-joins-hooks) |
| `doxar bluwen` | [*something for me*](/hooked-joins#hooked-joins-endings) |
| `zexuam blual` | [*people anywhere, in general*](/hooked-joins#hooked-joins-endings) |
| `zerxual` | [*everyone there*](/hooked-joins#hooked-joins-point-back) (the place just named) |
| `haxual blozulul` | [*always, during the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `huexual blozulul` | [*always, throughout the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hexar blozulul` | [*at some point at the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `huxal blozulul` | [*never since the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hoexual blozulul` | [*always, until the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hamxual blozulul` | [*always, in the thick of the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hemxual blozulul` | [*always, around the time of the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hoemxual blozulul` | [*always, in the run-up to the thunderstorm*](/hooked-joins#hooked-joins-time) |
| `hurxal` | [*never since then*](/hooked-joins#hooked-joins-time) |
| `huxal blarl` + clause | [*never since* (that happened)](/hooked-joins#hooked-joins-clause) |

<PageBreak />

### Handy phrases {#handy-phrases}

| Ageben | English | Stage |
|--------|---------|-------|
| `ul blarl` + clause | [*since*](/hooks#since) (that happened) | B |
| `el blarl` + clause | [*at the moment when*](/hooks#since) | B |
| `al blarl` + clause | [*while*, *during*](/hooks#since) | B |
| `el blar` | [*somewhere*](/here-there#place-indefinites); in a question, *where?* | B |
| `el blur` / `el blal` / `el blual` | [*somewhere else*](/here-there#place-indefinites) / *nowhere* / *everywhere* | B |
| `aol blar` (in a question) | [*with what?*](/fill-ask-jobs#how) | B |
| `em bluwen` / `em blawan` | [*here*, *this*](/here-there#deixis) / *there by you*, *that* | B |
| `em blayan` / `um blayan` | [*here with us*](/here-there#deixis) / *over there* | B |
| `vavobol oel bluwen` | [*comes to me*](/here-there#deixis) | B |
| `dubogal velobal oel bluwen` | [*brings me the package*](/here-there#deixis) | B |
| `zodozel om bluwen` | [*my dog*](/social-ties#genitive) (in my use) | B |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `zodozel zul` *no dog* ([join denies](/universals-domains#universals-domains-generics)) | | `zuvayal ul zazozon` *the family except Azozon* ([hook takes B out of A](/hooks#except)) |
| `zexual blohahal vezuvel` *everyone at the house sleeps* ([who counts](/hooked-joins#hooked-joins)) | | `zual vezuvel el blohahal` *everyone sleeps at the house* (where it happens) |
| `zuhunam gan blazozon` *a team including Azozon* ([join-relation](/join-relations#join-relations)) | | `zuhunam al zazozon` *the team, including Azozon* (afterthought) |
| `zazozon zahelan zal` *the two of them* ([vs a range](/ranges#ranges)) | | `zazozon oel zahelan` *Azozon through Ahelan*; `zazozon zahelan zaol` *Azozon, then Ahelan* |
| hook `oel` *toward X* ([where a path ends](/extra-noun-hooks#extra-noun-intermediate)) | | `zaol` + X *start with X* ([where it starts](/rank-joins#route-ao)) |
| `xan` *and then* ([what happened next](/clause-sequence#clause-sequence)) | | `xaol` ([the order is part of the claim](/verb-and-stance-joins#vp-clause-forms): a recipe) |
| `vun` [*refuses*](/list-verbs#list-verbs) | | `vuan` *excludes* |
| `el …` *Instead, …* ([replaces the last claim](/hooks#discourse-hooks)) | | `er …` *Anyway, …* ([back to the main line](/discourse-hooks#discourse)) |
