---
band: intermediate
checkpoint:
  path: 62
  status: exists
  setting: a catalog counter
  introduces: >-
    Universals/domains (every and none, by set); kind-reference; not-every; bound tags
  notes: >-
    Rank joins are Intermediate on `rank-joins.md`; SHARED after the join on `list-structure.md`
movedFrom:
  - from: /rank-joins.html#universals-domains-generics
  - from: /rank-joins.html#not-every
  - from: /rank-joins.html#kind-reference
  - from: /rank-joins.html#generic-neighbors
  - from: /rank-joins.html#kind-domains
  - from: /rank-joins.html#generics
  - from: /rank-joins.html#every-k
  - from: /universals-domains.html#every-and-none
    to: talking-about-a-whole-kind
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (8): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #talking-about-a-whole-kind: 2 grammar row cites (src/grammar/)
- #universals-domains-generics: 1 rejection, 2 interpreter classes, 1 frame key, 50 grammar row cites (src/grammar/)
- #not-every: 37 grammar row cites (src/grammar/)
- #kind-reference: 1 construction home, 1 rejection, 1 interpreter class, 27 grammar row cites (src/grammar/)
- #generic-neighbors: 9 grammar row cites (src/grammar/)
- #kind-domains: 13 grammar row cites (src/grammar/)
- #bound-tags: 1 construction home, 4 rejections, 5 boundary cells, 72 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 1 grammar row cite (src/grammar/)
- #intermediate-ageben-to-english: 4 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- universals-domains.md
-->

# Talking about a whole kind {#talking-about-a-whole-kind}

English talks about a whole kind in several ways, and Ageben gives each its own form. For *every cat* and *no cat*, you put the kind after the *everything* join or the *no* join. Closing that *everything* phrase with a denial gives *not every cat*. With the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the join names the kind itself, as in *the dodo is extinct*.

A generic pronoun says *one* or *people* as a rule. A word after the join can name the set a claim covers (*everyone we know*). A tag after the join names each member in turn, so you can tell two members of one kind apart.

### Every kind {#universals-domains-generics}
<a id="generics"></a>
<a id="every-k"></a>
<!-- Agent summary: *every K* = `zual` + the kind right after it on `/ɡ/` (`zual gogozel` = every cat); an item before the join is the leftover, *everything but X* (`zogozel zual`); the same `ua`{data-form=parser.JOIN_SERIES.everythingBut} join does both. Standalone `zual` = *everything* / *everyone*. `zuam` + kind = open, *every K, as far as I know* ≈ *K in general*; `zuan` + kind = the kind itself. The kind word after the `ua`{data-form=parser.JOIN_SERIES.everythingBut} join takes no `-x`{data-form=form.pluralMark.plural}. Plain verb = one by one (`zual gogozel vehohel.` = each cat sits); all together = collective `-x`{data-form=form.pluralMark.plural} on the verb (`zual gogozel vehohelx.`). The phrase covers the Ks the situation is about; an extra-noun hook after the kind is a clause extra that places the act and leaves the Ks that count unchanged (`zual gogozel el blohahal vehohel.`). *No K* = `zul` + kind (`zul gogozel vehohel.`); with `vuzuvem` = *there is no K* (`zul godozel vuzuvem.`). *every K* and *everyone* don't say that there is a K: *is there a K?* (`yel zogozel vuzuvem.`) stays open after them. Any other question about a new K takes one for granted: after `zual gogozel vehohel.`, `yel zogozel vehohel.` = *yes*, and *no* once the talk leaves no such K. Near miss: `zodozel zul`, dog before the join = *not a dog*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #universals-domains-generics | rows 3bab1e098d43 | prose 7584134d3599 | confirmed by agent 2026-12-27, prose changed
rows: 3 (src/grammar/joins/universals.ts)
form u
row shared.kind | partner | allowed
  slot: g
  partner: before {parser.KIND_SERIES} [required, adjacent]
  at: afterListJoin
  reads: link | key shared:kind
  solve: fn Translator.body | [member] holds(T[X]) :- holds(C[X]), on(Id). [label] holds(C[X]) :- holds(L[X]), on(Id).
  also cites: set-joins.md#set-joins-with-one-item-or-none, rank-joins.md#invert-u-stacks, universals-domains.md#not-every, universals-domains.md#kind-domains, universals-domains.md#universals-domains-generics, universals-domains.md#universals-domains-generics
  accept: zual gogozel vezuvel.
  teach: yol duel gogozel vohurol. ; zual gogozel vehohel. ; zual gwuzowurol vozuyel. ; zual gwedanam blayan vezuvel. ; zual gwedanam bluwen vezuvel. ; zual gogozel
row pluralKindAfterUniversal | partner | allowed | rejects pluralKindAfterUniversal
  slot: g plural
  partner: before {parser.KIND_SERIES} [forbidden, adjacent]
  at: afterListJoin
  also cites: set-joins.md#set-joins-with-one-item-or-none
  accept: zual gogozel vezuvel.
  teach: zual gogozel vehohel. ; yol duel gogozel vohurol.
  reject: zual gogozelx vezuvel.
row scope.joinSeries.not.kind | partner | allowed
  slot: root not -l
  partner: after g [required, adjacent]
  reads: frame:binder | family binder | reach clause | key joinSeries:not:kind
  solve: fn Translator.body | clash(none(Id)) :- holds(isa(X, K)), on(Id).
  also cites: universals-domains.md#not-every
  accept: zul gogozel vehohel.
  teach: zul gogozel vehohel. ; zul godozel vuzuvem. ; zul gogozel vezuvel. ; zul godozel gubulel.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [from its place to the period](/clause#which-covers-which) · Order: [the earlier covers the later](/clause#which-covers-which) · [Part of the claim](/clause#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](/clause#which-covers-which)*
<!-- /trait-badge -->

For English *every cat*, write the *everything* join `zual` and put the kind right after it, as an adjective on `/ɡ/`. You know `zual` from [joins](/joins#everything-ua): on its own it's *everything* or *everyone*, and one item before it is the one thing left out. The same `ua`{data-form=parser.JOIN_SERIES.everythingBut} join is in both *every cat* and *everything but the cat*, so watch which side of it the cat is on:

> `zual gogozel`
>
> [z-everything | g-cat]
>
> "every cat"

> `zogozel zual`
>
> [z-cat | z-everything-but]
>
> "everything but the cat"

Any nouns listed before the join are the leftovers, left out of what the phrase covers. The tables on this page write SHARED for a word that comes after the join, as the kind does here.

<!-- cheat-sheet: joins-hooks -->
| Ageben | Use | English |
|--------|-------|---------|
| standalone `zual` | empty invert-add | *everything* / *everyone* |
| `zual` + SHARED `/ɡ/` | closed every-kind | *every K* (`zual gogozel` = *every cat*) |
| `zuam` + SHARED `/ɡ/` | open every-kind | *every K, as far as I know*; English often says *K in general* (`zuam gogozel` = *cats in general*) |
| `zuan` + SHARED `/ɡ/` | the kind itself | *the K* as a species |
| single-item `zual X` (no SHARED) | leftover only | *everything but X* |

The first row is the join alone, and the last is the leftover shape from the pair above. `zuam` is the same join with open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, the ending that leaves room for others on any list. It says *every cat, as far as I know*, which English often puts as *cats in general*. `zuan`, with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, names the kind itself, such as the cat as a species.

The kind word after the `ua`{data-form=parser.JOIN_SERIES.everythingBut} join takes no `-x`{data-form=form.pluralMark.plural}, because *every cat* already covers every member.

With a plain verb, the cats act one by one: `zual gogozel vehohel.` is *each cat sits*. When they all act together, put [collective `-x`{data-form=form.pluralMark.plural}](/plurality) on the verb, the ending that marks one shared act: `zual gogozel vehohelx.` is *all the cats sit together*.

*Every cat* covers the cats the situation is about. English *every cat at the house* can mean only the cats that are there, and the Ageben sentence below doesn't. An extra-noun [hook](/hooks#extra-noun) after the kind is a clause extra, as it is after any noun, so it says where the sitting happens and the cats that count stay the same.

> `zual gogozel el blohahal vehohel.`
>
> [z-everything | g-cat] | [at | bl-house] | v-sit
>
> "Every cat sits at the house."

*No cat* has the same shape, with the denying join `zul` in the place of `zual`:

> `zul gogozel vehohel.`
>
> [z-no | g-cat] | v-sit
>
> "No cat sits."

With `vuzuvem` *presence*, this shape says there is none of that kind (*there is no …*), because `vuzuvem` says that a thing [exists](/predication#existence):

> `zul godozel vuzuvem.`
>
> [z-no | g-dog] | v-exist
>
> "There is no dog."

*Every cat sits* doesn't tell you whether there is a cat, and neither does *everyone sits*. To ask that, use `vuzuvem` again: `yel zogozel vuzuvem.` is *Is there a cat?*

*Does a cat sit?* is another question. Whoever asks about *a cat* speaks of it as being there, so after *every cat sits* the answer to *does a cat sit?* is *yes*, and once the talk says that there is no cat, it's *no*.

> `yel zogozel vehohel.`
>
> y-question | z-cat | v-sit
>
> "Does a cat sit?"

Keep the kind after the join here too. `zodozel zul` has the dog before the join, so it's a list of one denied item and means *not a dog*.

### Not every (`zual` … `zul`) {#not-every}
<!-- Agent summary: *not every K* = close the `zual` phrase with `zul`: `zual gogozel zul vezuvel.`; the whole `zual` phrase is the one item before `zul` and is denied as a whole, so some K may still. Where the denial goes: `zul gogozel vezuvel.` = none sleeps; `zual gogozel vezuvel vul.` = each one does not; `zual gogozel zul vezuvel.` = not all; `zogozel vezuvel vul.` = some cat doesn't (one case of *not every*). `zual` / `zuam` + kind + a further `/ɡ/` = property of every member, *every K is ADJ*, never *there is …* (`zual gavulul gohamul.`). `zuam` = same claim, exceptions left open, the everyday general claim (`zuam gogozel guzemel.` = cats are sleepy); `zual` = no exceptions (`zual gogozel guzemel.`); unsure → `zuam`. A resumed noun = one cat already in the conversation (`zogozel vowurol. zogozer guzemel.`). In the sentence after `blarl` on a general claim, a resume of the kind = the same member, one at a time. `zul` + kind + `/ɡ/`: *no K is ADJ* = *there is no ADJ K* (`zul godozel gubulel.`). Joined subject + one thing marked `gorel` with no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label = *the same one* (`zazozon zalazun zal danal gorel varuyol.`). *Whoever* / *whatever* = `zual` + bare role compound: doer (part consonant `z`{data-form=form.roleLetter.subject}, `zual gwuzowurol`) / undergoer (part consonant `d`{data-form=form.roleLetter.object}, `zual gwudayebel`). Free choice, *any K will do* → `zer`. *Always* → `hual`. Plural `-x`{data-form=form.pluralMark.plural} = an anchor plus nearby associates ≠ *every K*. -->

English *not every cat* and *not all cats* deny *every cat* as a whole. To say that, close the `zual` phrase with the denying join `zul`. You know from [negation](/joins#negation-u) that one item before `zul` is *not X*. Here the one item is the whole phrase `zual gogozel`, so the claim is that the cats do not all sleep, and some cat may still sleep.

> `zual gogozel zul vezuvel.`
>
> [[z-everything | g-cat] | z-not] | v-sleep
>
> "Not every cat sleeps."

Where you put the denial changes the claim. Read down the table and ask what each sentence denies:

| Ageben | What it says | English |
|--------|--------------|---------|
| `zul gogozel vezuvel.` | none of the cats sleeps | *No cat sleeps.* |
| `zual gogozel vezuvel vul.` | each cat, one by one, does not sleep | *Every cat stays awake* (= no cat sleeps) |
| `zual gogozel zul vezuvel.` | the cats do not all sleep | *Not every cat sleeps.* |
| `zogozel vezuvel vul.` | a cat does not sleep | *Some cat doesn't sleep.* |

The last two come to the same thing: if not every cat sleeps, some cat stays awake. *Not every* denies the general claim, and the last row names one case of the denial.

After `zual` or `zuam` and its kind, one more `/ɡ/` word is a [property](/predication#classification-property) of every member: *every K is ADJ*. The listener can already pick out *every fire*, so the clause doesn't say *there is …*.

> `zual gavulul gohamul.`
>
> [z-everything | g-fire] | g-hot
>
> "Every fire is hot."

Open `zuam` makes the same claim and leaves the list of exceptions open, the way `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} leaves any list open: *every cat, as far as I know*. You aren't saying that you know of exceptions, only that you don't rule them out. English makes this everyday general claim with a bare plural (*cats are sleepy*) or with *cats in general*. Watch the join's ending in this pair:

> `zual gogozel guzemel.`
>
> [z-everything | g-cat] | g-sleepy
>
> "Every cat is sleepy."

> `zuam gogozel guzemel.`
>
> [z-everything.open | g-cat] | g-sleepy
>
> "Cats are sleepy."

Use closed `zual` plus kind when the claim allows no exceptions, and open `zuam` plus kind when you leave the exceptions open. If you can't tell which you mean, use `zuam`: it's the everyday claim, and the open ending is the one to pick when you're not sure ([endings on a join](/joins#join-endings)).

A general claim is about cats as a rule. A [resumed noun](/pronouns#resume-r), the noun with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} that points back to one already mentioned, is one cat already in the conversation:

> `zogozel vowurol. zogozer guzemel.`
>
> z-cat | v-walk . z-←cat | g-sleepy
>
> "A cat walks. The cat is sleepy."

A resume means something else after [`blarl`](/dependents#hinges), the stand-in that points to the next sentence. In the sentence after a `blarl` on a general claim, a resume of the kind means the same member, one at a time: `zual gogozel vezuvel thohem blarl zogozer guzemel.` is *every cat sleeps if it is sleepy*, each cat with its own sleepiness.

With `zul`, the property reading and the *there is* reading say the same thing: `zul godozel gubulel.` is both *no dog is black* and *there is no black dog*.

[IDENTITY](/predication#identity) is the adjective `gorel`, which says two labels are one individual and usually takes the other label in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it. When a joined subject shares one thing marked `gorel` with no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} label, the members are compared with each other: they all have *the same one*.

> `zazozon zalazun zal danal gorel varuyol.`
>
> [z-Azozon | z-Alazun | z-and] | [d-book | g-IDENTITY] | v-write
>
> "Azozon and Alazun write the same book."

For English *whoever* / *whatever*, put a bare [role compound](/roles#role-compounds) after `zual` as the kind. A role compound names a participant from an event, so *whoever walks* is *everyone who walks*. Use the doer compound, with part consonant `z`{data-form=form.roleLetter.subject}, for *whoever*:

> `zual gwuzowurol vozuyel.`
>
> [z-everything | g-episode-agent-walk] | v-sing
>
> "Whoever walks sings."

For *whatever*, use the [undergoer](/roles#the-undergoer-d) compound, with part consonant `d`{data-form=form.roleLetter.object}: `zual gwudayebel` is *whatever is seen*.

Two English forms close to *every* are said another way. Free-choice *any cat will do* uses `zer`, and for *always* you use `hual`, [the bare habitual](/restrictors). Plural `-x`{data-form=form.pluralMark.plural} ([plurality](/plurality)) isn't *every K* either: it names an anchor plus nearby associates.

### The kind itself (`zuan`) {#kind-reference}
<!-- Agent summary: the kind itself = `zuan` + the kind after it on `/ɡ/` (`zuan gedozel gedozem.` = the dodo is extinct; `zar duan gamowol vebuyom.`): neither one member nor every member, one individual (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as on a person's name). Verb and adjectives stay singular; kind word takes no `-x`{data-form=form.pluralMark.plural}; a further `/ɡ/` = property claim, never *there is …*. One member could have the property (sleepy) → `zual` / `zuam` (`zuam guwozul guzemel.`); no one member could (rare, extinct, invented) → `zuan` (`zuan guwozul guyazum.`). Table: `zual gogozel` every cat, no exceptions; `zuam gogozel` cats in general; `zuan gogozel` the cat as a species; `zual gogozel` + collective `-x`{data-form=form.pluralMark.plural} on the verb = all the cats together; `zual gogozel zul` = not every cat. A cause or condition on a `zuan` clause is about the kind, not each member. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #kind-reference | rows f8058a3a7df3 | prose 53598e2e90e2 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/joins/universals.ts)
form ua
row reading.kind | partner | allowed
  slot: root everythingBut -n
  partner: after g [required, adjacent]
  reads: structure | key reading:kind
  accept: zuan gedozel gedozem.
  teach: zuan gedozel gedozem. ; zar duan gamowol vebuyom. ; zuan guwozul guyazum.
row pluralKindReference | predicate | closed | rejects pluralKindReference
  predicate: enforceKindSingular (kept as code)
  decision: design-decisions.md#general-claims
  accept: zuan gogozel vezuvel.
  reject: zuan gogozel vezuvelx.
-->

English *the dodo is extinct* and *someone invented the megaphone* are not about any one dodo or megaphone, or about every one. They are about the **kind**: the one thing that lasts while its members come and go. Write **`zuan`** and put the kind after it on `/ɡ/`, as you do after `zual`. The `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names the kind the way it names a person: one individual, not a set of members.

> `zuan gedozel gedozem.`
>
> [z-the-kind | g-dodo] | g-obsolescence
>
> "The dodo is extinct."

> `zar duan gamowol vebuyom.`
>
> z-something | [d-the-kind | g-megaphone] | v-innovation
>
> "Someone invented the megaphone."

Because the kind is one individual, its verb and adjectives stay singular, and the kind word takes no `-x`{data-form=form.pluralMark.plural}. The kind is also a known thing, so a further `/ɡ/` word is a property claim and doesn't say *there is …*.

How do you choose between `zuan` and the every-kind joins? Ask whether one member could have the property. If none could, the claim is about the kind: no single wolf is rare, extinct, or invented. One wolf can be sleepy, so *wolves are sleepy* is about the members, and it takes `zual` or `zuam`.

> `zuan guwozul guyazum.`
>
> [z-the-kind | g-wolf] | g-rarity
>
> "The wolf is rare."

> `zuam guwozul guzemel.`
>
> [z-everything.open | g-wolf] | g-sleepy
>
> "Wolves are sleepy."

The table puts the three joins side by side on one kind. Its last two rows are the forms you met in the sections above: collective `-x`{data-form=form.pluralMark.plural} on the verb for one shared act, and `zul` closing the phrase for *not every*.

<!-- cheat-sheet: joins-hooks -->
| Ageben | Covers | English |
|--------|--------|---------|
| `zual gogozel` | each cat in this situation, no exceptions | *every cat* |
| `zuam gogozel` | the members, as a rule | *cats in general* |
| `zuan gogozel` | the kind itself, one individual | *the cat* (as a species) |
| `zual gogozel` + `/v/`…`-x`{data-form=form.pluralMark.plural} | all the members in one shared act | *all the cats together* |
| `zual gogozel zul` | the members, denied as a whole | *not every cat* |

A [cause or condition](/causation) on a `zuan` clause is about the kind, not each member: it says why the kind is the way it is.

### People in general (`eyen`) {#generic-neighbors}
<!-- Agent summary: *one*, generic *you*, *people* as a rule = generic pronoun `eyen` (`zeyen vezuvel.` = one sleeps): any person, as a rule, exceptions allowed ≈ a one-word `zuam geyel`; claims nothing about everyone or about the listener. Neighbors: `awan` = the person listening; `zeyel zar` = some person who exists; `zuam geyel` = people in general, as far as I know; `zual geyel` = every person, no exceptions (`zual geyel vezuvel.` = everyone sleeps); `zuan geyel` = humankind as a kind. *Everyone, no exceptions* → `zual geyel`. `xeyen` as a topic makes the topic pronoun mean *one*. -->

English *one*, generic *you*, and *people* make a claim about people as a rule. You can say that with the open every-kind phrase `zuam geyel`, and Ageben also has a pronoun for it. The [generic pronoun](/pronouns#generic-pronoun) `eyen` means any person, as a rule, with exceptions allowed, so it works like a one-word `zuam geyel`. That is a weaker claim than *everyone*. Watch the subject in this pair:

> `zeyen vezuvel.`
>
> z-ONE | v-sleep
>
> "One sleeps."

> `zual geyel vezuvel.`
>
> [z-everything | g-person] | v-sleep
>
> "Everyone sleeps."

If one person stays awake, the second sentence is false and the first can still be true. For *everyone, no exceptions*, use `zual geyel`.

English *you* covers both the person listening and people in general, and in Ageben you pick one. The table runs from particular people to the whole kind. `awan` is the listener and `zeyel zar` is some person who exists. `eyen` and `zuam geyel` are about people as a rule, `zual geyel` is every person, and `zuan geyel` is humankind as one kind.

| Form | Picks | English |
|------|-------|---------|
| `awan` | the person listening | *you* |
| `zeyel zar` | some person who exists, unknown or unsaid who | *someone* |
| `eyen` | nobody in particular; true of people as a rule, with exceptions | *one*, generic *you* |
| `zuam geyel` | people in general, as far as I know | *people in general* |
| `zual geyel` | every person, no exceptions | *everyone* |
| `zuan geyel` | humankind as a kind | *people* (the species) |

As a topic, `xeyen` (*now, about people in general*) makes the [topic pronoun](topic.md#topic-pronoun) mean *one*.

### Every and none, by set {#kind-domains}
<!-- Agent summary: name the set a claim covers = a SHARED word after the join that bounds it. *Everyone we know* = `zual gwedanam blayan`: the undergoer role compound of *know* with pair reach, the other party in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`gwedanam blayan` = known to the two of us; `blayan` = the two of you together). The same word after other joins: `zuam gwedanam blayan` exceptions left open; `zal gwedanam blayan` = nobody we know; `zarx gwedanam blayan` = some people we know; `zual gwedanam blayan zul` = not everyone we know. Change the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word to change the set: `zual gwedanam bluwen` = everyone I know. Plain `zual geyel` = the people in this situation. A named set lets the listener name someone in it. -->

English *everyone hates me* and *nobody ever listens* don't say which people they cover. To name the set a claim covers, put a SHARED word after the join that bounds it. For *everyone we know*, that word is the undergoer [role compound](/roles#the-undergoer-d) of *know*, which names whoever is known. It carries [pair reach](/label-seams#reach-relative), which says the label holds toward one other party, and that party goes in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it: `gwedanam blayan` is *known to the two of us*.

> `zual gwedanam blayan vezuvel.`
>
> [z-everything | [g-pair-patient-knowledge | bl-interlocutors]] | v-sleep
>
> "Everyone we know sleeps."

With `blayan`, the other party is the two of you together, so the set is the people both of you know. A different `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names a different set. With `bluwen`, the other party is you, the speaker:

> `zual gwedanam bluwen vezuvel.`
>
> [z-everything | [g-pair-patient-knowledge | bl-speaker]] | v-sleep
>
> "Everyone I know sleeps."

The bounding word works after the other joins too, and the join keeps its own meaning. In the table, `zuam` leaves exceptions open, `zal` makes it *nobody*, `zarx` is *some*, and a closing `zul` denies the whole phrase. The first row has plain `geyel` and no bounding word, so it covers the people in this situation.

| Ageben | Covers | English |
|--------|--------|---------|
| `zual geyel` | the people in this situation | *everyone* (here) |
| `zual gwedanam blayan` | the people we both know | *everyone we know* |
| `zuam gwedanam blayan` | the people we both know, exceptions left open | *everyone we know, as far as I know* |
| `zal gwedanam blayan` | none of the people we both know | *nobody we know* |
| `zarx gwedanam blayan` | some of the people we both know | *some people we know* |
| `zual gwedanam blayan zul` | the people we both know, denied as a whole | *not everyone we know* |
| `zual gwedanam bluwen` | the people I know | *everyone I know* |

Once the set is named, the listener can name someone in it, which an unbounded *everyone* never allows.

### Bound tags {#bound-tags}
<!-- Agent summary: a tag right after a `zual`, `zuam` or `zul` phrase, with or without the kind, binds = names each member in turn, not the group: `zual gogozel zwal` = every cat, each one A; a `zwar` after it = whichever cat is up. After an ordinary list a tag names the whole group (`zodozel zogozel zam zwal`), and after `zuan` it names the kind as one individual (`zuan gogozel zwan`; a later sentence's `zwar` still recalls it); *all together* stays collective `-x`{data-form=form.pluralMark.plural} on the verb. Table: `zogozel zwal` a cat A; `zual gogozel zwal`; `zul gogozel zwal` no cat A; `zual zwal` everything, each one A; `zuam gogozel zwal`; `zwan` or a name = one fixed one. A constant `zwan` after `zual gogozel` = not a sentence; no tag on the `zul` that denies a `zual` phrase (*some cat A does not sleep* = `zogozel zwal vezuvel vul.`). Reach: from the assigning phrase to the end of its sentence, plus every sentence a stand-in in that stretch points to (`blarl`, `darl`, nested); then it expires and a later recall is not a sentence, while a tag on a plain phrase, or on `zur` *something else*, carries on (`zogozel zwal vezuvel. zwar guzemel.`, `zur zwal vowurol. zwar vehohel.`). A tag assigned inside the reach expires with it. Shadowing: a live bound A hides an earlier A; after expiry A is its earlier holder again, or free; assigning A again while bound and live = not a sentence. Order: a tag assigned later is inside the reach of every bound tag before it; for wider scope move the phrase earlier in the clause or into an earlier sentence. Connectives: *and* / *or* = set joins, *not* = `vul` / `zul`, *if* / *only if* / *iff* = condition hinges inside the reach, *x is y* = identity. Two variables of one kind → two tags (`zual gogozel zwal dual gogozel dwol vayebel.`). A pair (`zwaor`) recalls two bound tags inside their reach. Bound tag = explicit form of the resume-after-`blarl` rule. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #bound-tags | rows 38925705ceb7 | prose 024c506679fd | confirmed by agent 2026-12-24, prose changed
rows: 4 (src/grammar/joins/universals.ts)
row tagConstantBound | partner | closed | rejects tagConstantBound
  slot: -n
  partner: before root everythingBut !-n [forbidden, adjacent]
  at: afterListJoin
  predicate: enforceFenceTag (kept as code)
  decision: D-71
  advice: Use `-l` (`zual gogozel zwal`).
  accept: zual gogozel zwal vezuvel.
  teach: zual gogozel zwal vezuvel.
  reject: zual gogozel zwan vezuvel.
row tagNegatedEvery | partner | closed | rejects tagNegatedEvery
  slot: *
  partner: before root not -l [forbidden, adjacent]
  at: afterListJoin
  predicate: enforceFenceTag (kept as code)
  decision: D-73
  advice: For *some cat A does not …*, write `zogozel zwal … vul`.
  also cites: universals-domains.md#bound-tags
  accept: zogozel zwal vezuvel vul.
  teach: zogozel zwal vezuvel vul.
  reject: zual gogozel zul zwal vezuvel.
row tagBoundExpired | binding | closed | rejects tagBoundExpired
  depends on: fence
  bind: tag expired
  decision: D-72
  advice: Keep the recall inside the reach (`zual gogozel zwal vezuvel thohem blarl zwar guzemel`).
  also cites: universals-domains.md#bound-tags, universals-domains.md#bound-tags, universals-domains.md#bound-tags, universals-domains.md#bound-tags, universals-domains.md#bound-tags, universals-domains.md#bound-tags, universals-domains.md#bound-tags, word-reach.md#reach-sizes, word-reach.md#boxes, word-reach.md#past-the-period
  accept: zual gogozel zwal vezuvel thohem blarl zwar guzemel.
  teach: zual gogozel zwal vezuvel thohem blarl zwar guzemel. ; zogozel zwal vezuvel. zwar guzemel. ; zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel. ; zur zwal vowurol. zwar vehohel.
  reject: zual gogozel zwal vezuvel. zwar guzemel.
row tagBoundRebind | binding | closed | rejects tagBoundRebind
  depends on: fence
  bind: tag rebind
  decision: D-72
  advice: Use another tag (`zual gogozel zwal dual gogozel dwol vayebel`).
  accept: zual gogozel zwal dual gogozel dwol vayebel.
  teach: zual gogozel zwal dual gogozel dwol vayebel.
  reject: zual gogozel zwal dogozel dwal vayebel.
-->

In English *Every cat sleeps if it's sleepy*, the word *it* stands for each cat in turn. In Ageben a [tag](/tag-pronouns#naming-with-a-tag) can do that job. A tag is a label you choose for a person or thing, such as A, so that you can recall it later.

Right after a `zual`, `zuam`, or `zul` phrase, with or without the kind, a tag **binds**: it names each member in turn, not the group. `zual gogozel zwal` is *every cat, each one A*, and a `zwar` after it is the cat named on that turn. After an ordinary list, a tag still names the whole group (`zodozel zogozel zam zwal` is *a dog and a cat, call them A*), and *all of them together* stays [collective `-x`{data-form=form.pluralMark.plural}](/plurality) on the verb. After a `zuan` phrase a tag doesn't bind either, because [`zuan`](#kind-reference) names the kind itself as one individual. `zuan gogozel zwan` is *the cat as a kind, A*, and a `zwar` in a later sentence still recalls the kind.

After `zur` *something else* a tag names that one thing, so `zur zwal vowurol. zwar vehohel.` is *Something else walks. It sits.*

The table sets each shape next to the way logic writes it, with a variable *x* where Ageben has the tag. The first five rows put the tag after a phrase, and the last row is a constant: `zwan`, like a name, is one fixed individual.

| Logic | Ageben | English |
|-------|--------|---------|
| there is an x, a cat | `zogozel zwal` | *a cat, A* |
| every x that is a cat | `zual gogozel zwal` | *every cat, each one A* |
| no x is a cat | `zul gogozel zwal` | *no cat A* |
| every x | `zual zwal` | *everything, each one A* |
| x is a cat, exceptions open | `zuam gogozel zwal` | *cats in general, each one A* |
| one fixed x | `zwan`, or a name | *A*, one real one |

A constant can't be bound: `zwan` after `zual gogozel` is not a sentence. A tag also can't go on the `zul` that denies a `zual` phrase. In `zual gogozel zul` (*not every cat*), the denial leaves no member for A to name. For *some cat A does not sleep*, tag the cat and deny the verb: `zogozel zwal vezuvel vul.`

**Reach.** A bound tag holds from the phrase that assigns it to the end of its sentence. It also holds through every sentence that a [stand-in](/dependents#hinges) in that stretch points to: a `blarl` condition, a `darl` content, and so on, as deep as they nest. At the end of that sentence it expires, and a recall after that is not a sentence.

English has the same limit. After *Every farmer owns a donkey*, a second sentence *He is happy* fails, and so does a `zwar` in the sentence after `zual gogozel zwal vezuvel.` After *A farmer owns a donkey*, *He is happy* works, and so does `zogozel zwal vezuvel. zwar guzemel.`, where the tag is on a plain phrase.

A tag assigned inside that reach expires with it, even one on a plain phrase: under *every dog*, *a cat O* is a different cat for each dog. A tag on a plain phrase outside any bound reach lasts as the [tag page](/tag-pronouns#naming-with-a-tag) says. In the example below, the recall `zwar` comes after `blarl`, so it's inside the reach:

> `zual gogozel zwal vezuvel thohem blarl zwar guzemel.`
>
> [[z-everything | g-cat] | z-tag.A] | v-sleep | [th-if | bl-that-clause] | z-←tag.A | g-sleepy
>
> "Every cat A sleeps if A is sleepy."

**Shadowing.** While a bound A is live, an earlier A is hidden. When the bound A expires, A is its earlier holder again, and with no earlier holder, A is free. That's why the last `zwar` below is the dog:

> `zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel.`
>
> [z-dog | z-tag.A] | v-walk . [[z-everything | g-cat] | z-tag.A] | v-sleep . z-←tag.A | g-sleepy
>
> "A dog (A) walks. Every cat, each one A, sleeps. A is sleepy." (the dog)

Assigning A again while it's bound and live is not a sentence either, since that would end the variable early. Use another tag.

**Order.** Tags follow [scope by order](/joins#everything-ua), the rule that a phrase like *every dog* reaches from where it stands to the end of its sentence. A tag assigned later is inside the reach of every bound tag before it. To give a phrase wider scope, move it earlier in the clause or into an earlier sentence. Watch where the cat O is assigned in these three:

> `zual godozel zwal dogozel dwol vayebel.`
>
> [[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see
>
> "Every dog A sees a cat O." (each dog may see a different cat)

> `zogozel zwol vuzuvem. zual godozel zwal dwor vayebel.`
>
> [z-cat | z-tag.O] | v-exist . [[z-everything | g-dog] | z-tag.A] | d-←tag.O | v-see
>
> "There is a cat O. Every dog A sees O." (one cat)

> `dogozel dwol zual godozel zwal vayebel.`
>
> [d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see
>
> "A cat O, every dog A sees." (one cat, in one sentence)

**Connectives.** A statement with bound tags uses the connectives you have. *And* and *or* are the [set joins](/set-joins), and *not* is `vul` on the verb or `zul` closing a list. *If*, *only if*, and *iff* are [condition hinges](/causation): `thohem blarl` plus its condition sentence, which falls inside the reach. *X is y* goes through [identity](/predication#identity).

Two variables of one kind take two tags, where a plain resume could not tell them apart:

> `zual gogozel zwal dual gogozel dwol vayebel.`
>
> [[z-everything | g-cat] | z-tag.A] | [[d-everything | g-cat] | d-tag.O] | v-see
>
> "Every cat A sees every cat O." (two tags keep the two cats apart)

**Pairs.** A [pair](/tag-pronouns#tag-pairs) recalls two bound tags together inside their reach, as it does for any tags:

> `zual godozel zwal dual gogozel dwol vayebel thohem blarl zwaor vowurol.`
>
> [[z-everything | g-dog] | z-tag.A] | [[d-everything | g-cat] | d-tag.O] | v-see | [th-if | bl-that-clause] | z-←tag.A+O | v-walk
>
> "Every dog A sees every cat O if A and O walk."

You already know a shorter way to say some of this: [after `blarl` on a general claim](#not-every), a resume of the kind means the same member. A bound tag is the explicit form of that rule. Use it when you have two variables of one kind, or when the resume would pick the wrong phrase.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a catalog counter

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *person* | `eyel` |
| *small* | `amezem` |
| *veil* | `ovobul` |
| *dress* | `edobal` |
| *ring* | `orebel` |
| *wine* | `owudal` |
| *beer* | `obudal` |
| *see* | `vayebel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *everything but wine and beer*

::: details Show answer
`zowudal zobudal zual`

[z-wine | z-beer | z-everything-but]
:::

**2.** *Azozon sees every dress.*

::: details Show answer
`zazozon dual gedobal vayebel.`

z-Azozon | [d-everything | g-dress] | v-see
:::

**3.** *There is such a thing as the veil.*

::: details Show answer
`zuan govobul vuzuvem.`

[z-the-kind | g-veil] | v-exist
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zuam gorebel gamezem.`

::: details Show answer
[z-everything.open | g-ring] | g-small

*Rings are small.* (as a rule)
:::

**2.** `zul gedobal gamezem.`

::: details Show answer
[z-no | g-dress] | g-small

*No dress is small.*
:::

**3.** `zual govobul zul`

::: details Show answer
[[z-everything | g-veil] | z-not]

*not every veil*
:::

**4.** `zual geyel zwal dedobal dwol vayebel.`

::: details Show answer
[[z-everything | g-person] | z-tag.A] | [d-dress | d-tag.O] | v-see

*Every person A sees a dress O.* (each person may see a different dress)
:::

#### Pick one {#intermediate-pick-one}

**1.** *every ring* `zual gorebel` or `zorebel zual`

::: details Show answer
`zual gorebel`

[z-everything | g-ring]

The kind goes after **`zual`** as a SHARED `/ɡ/`; a noun before the join is the leftover, *everything but the ring*.
:::

#### Fix it {#intermediate-fix-it}

**1.** *There is such a thing as the dress.* <!-- lint: error -->`zedobal zuan vuzuvem.`

::: details Show answer
`zuan gedobal vuzuvem.`

[z-the-kind | g-dress] | v-exist

Kind-reference **`zuan`** takes the kind as SHARED `/ɡ/` after the join.
:::

