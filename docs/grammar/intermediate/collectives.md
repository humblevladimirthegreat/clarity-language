---
band: intermediate
checkpoint:
  path: 58
  status: exists
  setting: a choir loft
  introduces: >-
    Associate resolution; verb collective; each other **`hewum`**; collective `/ɡ/`…**-x**; addressing several people
    **`awanx`**; vocative **-x**
  notes: >-
    Top up the existing checkpoint: *Each other* and *Addressing several people* moved here from `tag-pronouns.md`.
    The *each other* item came with them; the *you all* items did not fit a choir loft, so add at least one `zawanx`
    item (not the vocative `yawanx`). English → Ageben now has 7 items: trim it to 6
movedFrom:
  - from: /plurality.html#intermediate
  - from: /tag-pronouns.html#reciprocal
    to: reciprocal
  - from: /tag-pronouns.html#addressing-several-people
    to: addressing-several-people
  - from: /collectives.html#the-group-as-one
    to: groups-further
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (4): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #groups-further: 1 grammar row cite (src/grammar/)
- #associate-set-resolution: 1 construction home, 1 interpreter class, 15 grammar row cites (src/grammar/)
- #verbs-v: 1 construction home, 18 grammar row cites (src/grammar/)
- #reciprocal: 1 interpreter class, 14 grammar row cites (src/grammar/)
- #adjectives-g: 1 construction home, 1 interpreter class, 20 grammar row cites (src/grammar/)
- #addressing-several-people: 1 closed word, 2 interpreter classes, 9 discourse slot cells, 11 grammar row cites (src/grammar/), 1 solver law quote (solver-laws/lists.ts)
- #vocatives-y: 1 construction home, 1 rejection, 10 grammar row cites (src/grammar/)
- #where-x-sits: 13 grammar row cites (src/grammar/)
- #intermediate-pick-one: 2 grammar row cites (src/grammar/)
- #intermediate-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- collectives.md
-->

# Groups, further {#groups-further}

This page finishes the associative ending from Beginner. It covers who counts when you leave the group open; the same ending on a verb for one shared act, and on an adjective for a property of the whole group; how to say *each other*; how to address several people, in a sentence and in a call; and a table of every word that takes the ending.

### Who counts in the group {#associate-set-resolution}
<a id="associate-resolution"></a>
<!-- Agent summary: `-x`{data-form=form.pluralMark.plural} leaves membership open unless said. List matters → name the members with a join (`zazozon zalazun zal vowurol.`). Else the listener guesses in order: a group already named in the conversation → the obvious group in the scene (this meeting, this household) → open, the listener may or may not be in it. Wrong reading would matter → say so: *you and I* = `aya` or a join; *not you* = speaker `-x`{data-form=form.pluralMark.plural} (`zuwenx vowurol.`) or the *except* hook `ul` (`zazozonx ul zawan vowurol.`). A topic word takes `-x`{data-form=form.pluralMark.plural} like any noun (`xazozonx`); the published linkers take none. A linker's resume takes no `-x`{data-form=form.pluralMark.plural}: `xahor` after `xahom`, not `xahorx`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #associate-set-resolution | rows ee0b3c5f3de3 | prose a628915aad6f | confirmed by agent 2026-12-24, prose changed
rows: 3 (src/grammar/plurality.ts)
form ahol / ahom / avedam / evewom / ezel / ezem / ugohul / ugohum / ugorom | set parser.LINKER_ENGLISH
row resolve.group.bound | word | allowed
  slot: z|d|b -n plural
  reads: link | key anaphor:group
  accept: zazozon zalazun zal vowurol. zazozonx veruvol.
  teach: zazozon zalazun zal vowurol. zazozonx veruvol.
row reserved.pluralOnPos | word | open | rejects pluralOnPos
  slot: h|w ; x {parser.LINKER_ENGLISH}
  note: An adverb, a degree word, or a linker names no group.
  advice: Put `-x` on the noun whose group it is, or on the `/v/` or `/ɡ/` word for a collective act or property.
  accept: xazozonx zazozon vowurol.
  reject: zazozon vowurol hurolx.
row reserved.pluralLinkerAgain | predicate | open | rejects pluralOnPos
  slot: x family content plural
  bind: content linkerGroup
  note: A linker's resume is the linker again, and it names no group.
  advice: Write it without the `-x`: `xahor` for `xahorx`.
  accept: zalazun vuvuvul. xahom zazozon veruvol. xahor zahelan vehohel.
  reject: zalazun vuvuvul. xahom zazozon veruvol. xahorx zahelan vehohel.
-->

English *Azozon and them* doesn't say who belongs. Ageben [`-x`{data-form=form.pluralMark.plural}](/plurality#associative) on a name is the same: who counts as an associate is **open** unless you say.

> `zazozonx vowurol.`
>
> z-Azozon-x | v-walk
>
> "Azozon and associates walk."

When the list matters, name the members with a [join](/joins) such as `zal` *and*. The group is then the people you listed:

> `zazozon zalazun zal vowurol.`
>
> [z-Azozon | z-Alazun | z-and] | v-walk
>
> "Azozon and Alazun walk."

When it doesn't matter, leave `-x`{data-form=form.pluralMark.plural} as it is, and the listener guesses in this order: a group already named in the conversation, then the obvious group in the scene (this meeting, this household). With neither cue the group stays open, and the listener may or may not be in it.

A list you joined earlier is a group already named. Once Azozon and Alazun have walked together, Azozon's associates are Alazun:

> `zazozon zalazun zal vowurol. zazozonx veruvol.`
>
> [z-Azozon | z-Alazun | z-and] | v-walk . z-Azozon-x | v-run
>
> "Azozon and Alazun walk. Azozon and associates run." (Azozon and Alazun)

If the wrong reading would matter, say so. Use `aya` or a join for *you and I*. For *not you*, one way is `-x`{data-form=form.pluralMark.plural} on the speaker word, `uwenx`, which leaves the listener out:

> `zuwenx vowurol.`
>
> z-speaker-x | v-walk
>
> "My people and I walk."

The other way keeps the name and subtracts the listener with the *except* [hook](/hooks) `ul`:

> `zazozonx ul zawan vowurol.`
>
> z-Azozon-x | except | z-listener | v-walk
>
> "Azozon and associates, not counting you, walk."

| Priority | Use | English |
|----------|-----|---------|
| Explicit join / except | listed members win | *Azozon and Alazun*; associates minus the listener |
| Group already named | family, team title already in the conversation | that group |
| Obvious group in the scene | this meeting, this household | the scene’s default group |
| Open | no further cue | the listener may or may not be in the set |

**Compare with:** a [topic word](topic.md#topic-groups) takes `-x`{data-form=form.pluralMark.plural} like any noun (`xazozonx`, *now, about Azozon and associates*). The six [sentence linkers](sentence-linkers.md#sentence-linkers) take no `-x`{data-form=form.pluralMark.plural}. A linker's resume takes none either: after `xahom`, write `xahor`, not `xahorx`.

### Verbs (`/v/`): collective {#verbs-v}
<!-- Agent summary: `-x`{data-form=form.pluralMark.plural} on a verb, after its ending = collective: one shared act. No verb `-x`{data-form=form.pluralMark.plural} → a group subject leaves open together or separately (`zazozonx vozuyel.` vs `zazozonx vozuyelx.`), with a counted object too. Noun `-x`{data-form=form.pluralMark.plural} = who is in the group; verb `-x`{data-form=form.pluralMark.plural} = they did it as one act. Named person + verb `-x`{data-form=form.pluralMark.plural} = joint doing, unnamed others share the act, not a solo (`zazozon vozuyelx.`); it adds no associates to the name. Group-kind singular + verb `-x`{data-form=form.pluralMark.plural} = the group acts as one unit (`zuvayal vowurolx.`). A `/v/` join word takes it too (`zayan varx.`, `zayan valx.`). Set subject + counted object, same rule: no verb `-x`{data-form=form.pluralMark.plural} → apiece or total left open (`zazozon zalazun zal dogozelx gragel vayebel.`); verb `-x`{data-form=form.pluralMark.plural} → the count is the total for one shared act (`zazozon zalazun zal dogozelx gragel vayebelx.`). A resume drops the marking after the stem, so a plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} after a collective verb resumes the action only and leaves together or separately open (`zazozon vozuyelx. zalazun vozuyer.` = Alazun sings too); `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} on `/v/` keeps it collective (`zazozon vozuyelx. zalazun vozuyerx.` = still as one shared act). *Three times* → a number under `/h/`; *always* → `hual`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #verbs-v | rows 9257d78b5b41 | prose adcdc21f16b7 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/clauses.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row join.plural.verb | word | allowed
  slot: v {parser.JOIN_SERIES}
  also cites: join-limits.md#allowed-joins-by-pos
  accept: zayan varx.
  teach: zayan varx. ; zayan valx.
-->

English *they walk* doesn't say whether it was one shared outing. Put `-x`{data-form=form.pluralMark.plural} on the verb, after its ending, when the event is one shared act (a **collective** act). Without verb `-x`{data-form=form.pluralMark.plural}, a group subject leaves open whether they acted together or separately, and that holds with a counted object too (below).

> `zazozonx vozuyel.`
>
> z-Azozon-x | v-sing
>
> "Azozon and associates sing."

> `zazozonx vozuyelx.`
>
> z-Azozon-x | v-sing-x
>
> "They sing as one performance." (Azozon and associates)

Noun `-x`{data-form=form.pluralMark.plural} says who is in the group, and verb `-x`{data-form=form.pluralMark.plural} says they did it as one act. That's why `-x`{data-form=form.pluralMark.plural} on the verb adds no associates to a plain name:

> `zazozon vozuyelx.`
>
> z-Azozon | v-sing-x
>
> "Azozon sings jointly."

Azozon is the only one named here, and still this is no solo, because unnamed others share the act. For *Azozon and associates sing*, the `-x`{data-form=form.pluralMark.plural} goes on the noun, as in the first example.

A singular noun such as `uvayal` *family* names a group already. With verb `-x`{data-form=form.pluralMark.plural}, that group acts as one unit:

> `zuvayal vowurolx.`
>
> z-family | v-walk-x
>
> "The family walks as one unit."

| Ageben | Use | English |
|--------|-----|---------|
| subject set + singular `/v/` | how they act is left open | *they walk* (together, separately, or don’t care) |
| subject set + `/v/`…`-x`{data-form=form.pluralMark.plural} | collective: one shared act | *they walk as one outing* |
| named person + `/v/`…`-x`{data-form=form.pluralMark.plural} | joint doing; unnamed others share the act | *Azozon sings jointly* (not a solo) |
| group-kind singular (*the family*) + `/v/`…`-x`{data-form=form.pluralMark.plural} | the group acts as one unit | *the family walks as one unit* |

<!-- cheat-sheet: people-pointing -->
| Ageben | English |
|--------|---------|
| `zazozonx vozuyel` | *Azozon and associates sing* (together or each, or don’t care) |
| `zazozonx vozuyelx` | *they sing as one performance* |
| `zazozon vozuyelx` | *Azozon sings jointly* (not a solo) |
| `zuvayal vowurolx` | *the family walks as one unit* |

A `/v/` join word is a verb too, so it takes the same `-x`{data-form=form.pluralMark.plural}: `zayan varx.` is *we do something together*, and `zayan valx.` is *we do nothing together*.

A counted object follows the same rule. With a group subject and a verb without `-x`{data-form=form.pluralMark.plural}, the sentence doesn't say whether the count is each member's (*apiece*) or the total. Verb `-x`{data-form=form.pluralMark.plural} makes the count the total for one shared act.

> `zazozon zalazun zal dogozelx gragel vayebel.`
>
> [z-Azozon | z-Alazun | z-and] | [d-cat-x | g-three] | v-see
>
> "Azozon and Alazun see three cats." (three each or three in all, not said which)

> `zazozon zalazun zal dogozelx gragel vayebelx.`
>
> [z-Azozon | z-Alazun | z-and] | [d-cat-x | g-three] | v-see-x
>
> "Azozon and Alazun see three cats between them."

A resume copies the stem and drops whatever followed it, as a plain resume of a verb with *can* in it drops the *can* ([can and can't](/can-and-cant#can)). So a plain `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume after a collective verb resumes the action only, and leaves open whether the new subject sang together or separately:

> `zazozon vozuyelx. zalazun vozuyer.`
>
> z-Azozon | v-sing-x . z-Alazun | v-←sing
>
> "Azozon sings jointly. Alazun sings too."

To keep it collective, keep the `-x`{data-form=form.pluralMark.plural} on the resume as well, `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} (*still as one shared act*):

> `zazozon vozuyelx. zalazun vozuyerx.`
>
> z-Azozon | v-sing-x . z-Alazun | v-←sing-x
>
> "Azozon sings jointly. Alazun sings jointly too."

**Related form:** *three times* uses a [number](/numbers) under `/h/`; *always* uses `hual`.

### Each other {#reciprocal}
<!-- Agent summary: *each other* = join the people in `/z/` + `hewum` after the verb (`zazozon zalazun zal vayebel hewum.`); root `ewu` *reciprocity*: each one does it to the others. No resume in `/d/`: `dazozor` = Azozon again (`zazozon zalazun zal dazozor vayebel.`). `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} `hewum` = everyday *each other* / *one another*, it only has to go both ways in general; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} `hewul` = strictly pairwise, every one of them does it to every other one. `thewum blarl` on `/th/` = *if and only if*; on `/h/` with no `/b/` the same root = *each other*. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #reciprocal | rows c485ce702207 | prose 9fa745243a94 | confirmed by agent 2026-12-25, prose unchanged
rows: 1 (src/grammar/plurality.ts)
form ewu
row reciprocal.each | word | allowed
  slot: h root ewu -m|l !plural !bl
  reads: detail:adverb | key reading:reciprocal
  solve: fn reciprocalOf | holds(M) :- holds(T), on(Id).
  also cites: collectives.md#reciprocal, collectives.md#reciprocal, collectives.md#reciprocal
  accept: zazozon zalazun zal vayebel hewum.
  teach: zazozon zalazun zal vayebel hewum. ; zazozon zalazun zahelan zal vayebel hewum. ; zazozon zalazun zahelan zal vayebel hewul.
-->

For *each other*, join the people in `/z/` and add **`hewum`** after the verb. The root is `ewu` *reciprocity*: each one does it to the others.

> `zazozon zalazun zal vayebel hewum.`
>
> [z-Azozon | z-Alazun | z-and] | v-see | h-reciprocity
>
> "Azozon and Alazun see each other."

English *each other* sits where an object would, but don't write a resume in `/d/` for it. `zazozon zalazun zal dazozor vayebel.` is *Azozon and Alazun see Azozon*, because `dazozor` means Azozon again.

The ending says how strict the *each other* is. `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is the everyday *each other* / *one another*, where it only has to go both ways in general. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, **`hewul`** is strictly pairwise: every one of them does it to every other one. Three people show the difference:

> `zazozon zalazun zahelan zal vayebel hewum.`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-and] | v-see | h-reciprocity
>
> "Azozon, Alazun and Ahelan see one another."

> `zazozon zalazun zahelan zal vayebel hewul.`
>
> [z-Azozon | z-Alazun | z-Ahelan | z-and] | v-see | h-lock-and-key
>
> "Azozon, Alazun and Ahelan each see both of the others."

In the gloss line, *lock-and-key* is the meaning of `ewul`, the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} word on this root.

**Compare with:** `thewum blarl` on `/th/` is *if and only if* ([causation](/causation#only-if)). On `/h/` with no `/b/`, the same root is *each other*.

### Adjectives (`/ɡ/`): collective {#adjectives-g}
<a id="collective"></a>
<!-- Agent summary: `-x`{data-form=form.pluralMark.plural} on an adjective, after its ending = collective: the property holds of the noun's group as one unit, so a pile can be heavy when no single box is. No `-x`{data-form=form.pluralMark.plural} → open whether it holds of each member or of the whole pile (`zavonalx garolem.` vs `zavonalx garolemx.`). After nouns joined into a list with `a`{data-form=parser.JOIN_SERIES.and}: one plain `/ɡ/` word applies to each member; with `-x`{data-form=form.pluralMark.plural} it applies to the list as one unit (`zavonal zuwal zal garolem.` vs `zavonal zuwal zal garolemx.`). `gorelx` likewise: the group as one unit is the one the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names (`zalazun zazozon zal gorelx blagayulx.` = Alazun and Azozon together are the guards). `zuvayal gagalam` = the family is vast, group-level size with no `-x`{data-form=form.pluralMark.plural}. `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} on `/ɡ/` resumes a prior collective adjective. *Red books* → `-x`{data-form=form.pluralMark.plural} on the noun, the color plain (`zanalx gerulol.`); a character trait → plain `/ɡ/` + `hual`, no `-x`{data-form=form.pluralMark.plural} (`zazozon gugowul hual.` = Azozon is always quiet). Who is in the set = `-x`{data-form=form.pluralMark.plural} on the noun. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #adjectives-g | rows b8846e7f58da | prose 8beb2ef38314 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/plurality.ts)
row shared.collective | partner | allowed
  slot: g
  partner: before root and {parser.JOIN_SERIES} [required, adjacent]
  at: afterListJoin
  reads: link | key shared:collective
  prefer: slot afterHost
  predicate: classifySharedRole (kept as code)
  solve: fn Translator.asOne | heads isa(ls(Id, z), K) over one
  also cites: collectives.md#intermediate-pick-one, collectives.md#adjectives-g
  accept: zavonal zuwal zal garolemx.
  teach: zavonal zuwal zal garolemx. ; zadorol zehorol zal garolemx.
-->

English *the boxes are heavy* can mean each box or the pile. Put `-x`{data-form=form.pluralMark.plural} on the adjective, after its ending, when the property holds of the noun's group as one unit. Without `-x`{data-form=form.pluralMark.plural}, the adjective leaves open whether it holds of each member or of the whole pile.

> `zavonalx garolem.`
>
> z-file-box-x | g-heavy
>
> "The file-boxes are heavy."

> `zavonalx garolemx.`
>
> z-file-box-x | g-heavy-x
>
> "The file-boxes are heavy as a pile." (but not individually)

With `-x`{data-form=form.pluralMark.plural}, a pile can be heavy when no single box is.

| Ageben | Use | English |
|--------|-----|---------|
| plural noun or list + singular `/ɡ/` | each member, or don’t care | *the boxes are heavy* |
| plural noun or list + `/ɡ/`…`-x`{data-form=form.pluralMark.plural} | collective: the set as one pile | *heavy as a pile* |

After nouns joined into a list with `a`{data-form=parser.JOIN_SERIES.and} ([joins](/joins)), one plain `/ɡ/` word applies to each member:

> `zavonal zuwal zal garolem.`
>
> [z-file-box | z-tool | z-and | g-heavy]
>
> "The file-box and the tool are each heavy."

With `-x`{data-form=form.pluralMark.plural}, it applies to the list as one unit: `zavonal zuwal zal garolemx.` is *the file-box and the tool are heavy together*.

`-x`{data-form=form.pluralMark.plural} on `gorel` ([identity](/predication#identity)) works the same way: the group as one unit is the one that the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word names.

> `zalazun zazozon zal gorelx blagayulx.`
>
> [z-Alazun | z-Azozon | z-and | [g-IDENTITY-x | bl-guard-x]]
>
> "Alazun and Azozon together are the guards."

<!-- cheat-sheet: people-pointing -->
| Ageben | English |
|--------|---------|
| `zavonal zuwal zal garolem` | *the file-box and the tool are each heavy* |
| `zavonal zuwal zal garolemx` | *the file-box and the tool are heavy together* (collective) |
| `zuvayal gagalam` | *the family is vast* (group-level size) |
| `zavonalx garolem` | *the file-boxes are heavy* (members / plain) |
| `zavonalx garolemx` | *the file-boxes are heavy collectively* |

In `zuvayal gagalam`, nothing takes `-x`{data-form=form.pluralMark.plural}: `uvayal` *family* is a singular noun, and *vast* is the size of the family as a group.

`-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} on `/ɡ/` resumes a prior collective adjective (*still collectively so*).

For *red books*, put `-x`{data-form=form.pluralMark.plural} on the noun and leave the color word plain, since each book is red on its own:

> `zanalx gerulol.`
>
> z-book-x | g-red
>
> "The books are red."

A character trait is likewise a plain `/ɡ/` word, plus `hual` *always*. Here the trait belongs to one person, so nothing takes `-x`{data-form=form.pluralMark.plural}:

> `zazozon gugowul hual.`
>
> z-Azozon | g-quiet | h-always
>
> "Azozon is always quiet."

**Related form:** who is in the set uses [`-x`{data-form=form.pluralMark.plural} on the noun](/plurality#associative).

### Addressing several people
<!-- Agent summary: English *you* → one addressee = `awa` (`zawan vehohel.`); listener root + associative `-x`{data-form=form.pluralMark.plural} = `awanx`, everyone this turn addresses = everyone the turn's calls named + anyone you were already addressing (`zawanx vehohel.`; `yazozon yalazun zawanx vehohel.`); a later call adds, never replaces (`yazozon. zawan vowurol. yalazun. zawanx vehohel.` = Azozon and Alazun); no call at all → everyone else in the conversation; as for `awa`, anyone's goodbye ends it, an aside keeps the outer addressees, a quote has the quoted person's. Inclusive *shall we* is still `aya`; soft `zayam` hedges whether you really share the act. `zayam vowurol.` → that you walk is claimed, that the listener walks too is left open (`zayan vowurol.` claims both). *You and I* → `aya`; *Azozon and associates* → the name + `-x`{data-form=form.pluralMark.plural}. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #addressing-several-people | rows 34f6c7ef2b35 | prose 15f037b92600 | confirmed by agent 2026-12-25, prose unchanged
rows: 2 (src/grammar/plurality.ts)
form awanx = you all | job youAll | set closed.pronoun
form ayam = soft we, shall we | job softWe | set closed.pronoun
row link.addressees | predicate | allowed
  slot: root youAll {closed.pronoun}
  reads: link | key slot:addressees
  predicate: buildHeadTerm (kept as code)
  also cites: collectives.md#addressing-several-people, plurality.md#person-role-x, collectives.md#vocatives-y, plurality.md#person-role-x
  exception to: word.plural.subject
  accept: zawanx vehohel.
  teach: zawanx vehohel. ; yazozon yalazun zawanx vehohel. ; yazozon. zawan vowurol. yalazun. zawanx vehohel. ; zawanx vowurol. ; yawanx.
row word.softWe | word | allowed
  slot: z|d|b root softWe {closed.pronoun}
  reads: label | key word:softWe
  solve: fn softWeRows | holds(may(T)) :- on(Id).
  also cites: collectives.md#addressing-several-people
  accept: zayam vowurol.
  teach: zayam vowurol.
-->

English *you* doesn't say whether you are talking to one person or several. Ageben does: one addressee is `awa`, and the listener root plus associative `-x`{data-form=form.pluralMark.plural} (`awanx`) names everyone this turn addresses.

> `zawan vehohel.`
>
> z-listener | v-sit
>
> "You sit."

> `zawanx vehohel.`
>
> z-listener-x | v-sit
>
> "You all sit."

*Everyone this turn addresses* is everyone the turn’s calls named, plus anyone you were already addressing. A [call](/speech-moves#vocative) is `/y/` before a name in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, such as `yazozon`. Call two people, and `awanx` covers them both:

> `yazozon yalazun zawanx vehohel.`
>
> y-Azozon | y-Alazun | z-listener-x | v-sit
>
> "Azozon, Alazun, you all sit."

A later call adds to the people you are addressing. It doesn't replace them:

> `yazozon. zawan vowurol. yalazun. zawanx vehohel.`
>
> y-Azozon . z-listener | v-walk . y-Alazun . z-listener-x | v-sit
>
> "Azozon! You walk. Alazun! You all sit."

Here *you all* is Azozon and Alazun. If you have called no one, `awanx` is everyone else in the conversation. The rest works as it does for `awa`: a goodbye by anyone ends it, an aside addresses the same people as the sentence around it, and inside a quote it's whoever the quoted person was talking to.

*Shall we*, which includes the listener, is still `aya`, and soft **`zayam`** hedges whether you really share the act.

> `zayam vowurol.`
>
> z-co-participation | v-walk
>
> "We walk, if you're coming along."

It's a claim about you and a guess about the listener: you do walk, and whether they walk too stays open. `zayan vowurol.` claims it of you both.

**Compare with:** *you and I* is `aya`. *Azozon and associates* is name…`-x`{data-form=form.pluralMark.plural} ([plurality](/plurality#associative)).

### Vocatives (`/y/`)
<!-- Agent summary: group call at the start of a turn = `-x`{data-form=form.pluralMark.plural} on the call word (vocative, `/y/`) after its ending, as on a noun; it names who you are talking to as the set built on the call word (plurality#associative; `yazozon.` vs `yazozonx.`). A call ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (or resumes with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) → a kind you address takes `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as a title (`yogozenx.` = hey, cats). `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} = a name, or a kind as a title, and associates; `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} = as on a resume, prior addressee and associates (`yazozon. yazozorx.`); `yawanx` = current addressees, no name. An interjection (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) calls no one → no `-x`{data-form=form.pluralMark.plural}. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #vocatives-y | rows ea524c29e694 | prose 987f7a7f2f3d | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/plurality.ts)
row pluralInterjection | word | open | rejects pluralInterjection
  slot: y -l|m plural
  note: An interjection addresses no one.
  advice: Turn the kind into a title in `-n` and call it (`yogozenx`).
  accept: yogozenx.
  teach: yogozenx.
  reject: yogozelx.
-->

To call a group at the start of a turn, put `-x`{data-form=form.pluralMark.plural} on the call word (the vocative, `/y/`) after its ending, the same way you mark associates on a noun. That names who you are talking to as the [set built on the call word](/plurality#associative).

> `yazozon.`
>
> y-Azozon
>
> "Hey, Azozon!"

> `yazozonx.`
>
> y-Azozon-x
>
> "Hey, Azozon and associates!"

A call ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (or resumes with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}), so a kind you address takes `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as a title. To call the cats, turn `ogozel` *cat* into the title `ogozen`, then add `-x`{data-form=form.pluralMark.plural}:

> `yogozenx.`
>
> y-Ogozen-x
>
> "Hey, cats!"

An interjection (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) calls no one, so it takes no `-x`{data-form=form.pluralMark.plural}.

| Ageben | Use | English |
|--------|-----|---------|
| `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} | a name, or a kind as a title, and associates | *hey, kids*; *hey, Ahelan and associates* |
| `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} | prior addressee and associates | *hey, you (that one) and associates* |
| `yawanx` | current addressees, no name | *hey, you all* |

`-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} works as on a resume: in `yazozon. yazozorx.` the second call is *hey, you (that one) and associates*.

When you have no name to use, **`yawanx`** calls the people you are addressing now:

> `yawanx.`
>
> y-listener-x
>
> "Hey, you all!"

### Every word that takes `-x`{data-form=form.pluralMark.plural} {#where-x-sits}
<!-- Agent summary: all `-x`{data-form=form.pluralMark.plural} hosts; on each, `-x`{data-form=form.pluralMark.plural} = the set built on the word (plurality#associative). The word stands for the set: nouns `/z/` `/d/` `/b/` (anchor + associates on a name / resume / role pointer; some of the kind on `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}, `zodozelx` = some dogs), a topic word `/x/` (`xazozonx`, the group is the topic) and a holder (the view of a person and their associates), which take it as a noun does, vocatives `/y/` (group address), person-role specials (`uwenx` speaker's people, `awanx` address set, an exception), join `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} (`zarx vowurol.` = some of them walk). Does not say who is in the group, takes the set as one unit: `/v/`…`-x`{data-form=form.pluralMark.plural} = collective event, one shared act; `/ɡ/`…`-x`{data-form=form.pluralMark.plural} = collective property, the set as one pile. Inner words of a non-opaque span take `-x`{data-form=form.pluralMark.plural} for a group reference inside the span; an opaque span's inside is not read as Ageben words. A count = a number on `/ɡ/` (digitless `gral` = more than one; `gragel` = three); `-x`{data-form=form.pluralMark.plural} and a count can combine (`zogozelx gragel`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #where-x-sits | rows d9595b81a41a | prose 364ef47fc588 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/plurality.ts)
row pluralOnPos | word | allowed | rejects pluralOnPos
  slot: z|d|b|v|g|y
  also cites: collectives.md#where-x-sits
  accept: zazozonx vowurol.
  teach: yogozenx.
  reject: zazozon vowurol hurolx.
-->

On each word that takes it, `-x`{data-form=form.pluralMark.plural} means the [set built on the word](/plurality#associative). Beginner already used `-x`{data-form=form.pluralMark.plural} on nouns and on the special pronouns for the speaker and the listener (the person-role specials in the table). The table adds the rest of the words that take it:

| Word | Use | English |
|------|-----|---------|
| nouns `/z/` `/d/` `/b/` | the anchor and associates (name / resume / role pointer); some of the kind (`-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}) | *Azozon and associates*; *some dogs* |
| [topic word](topic.md#topic-groups) `/x/` | the group as the topic | *now, about Azozon and associates* |
| holder, the person whose view a sentence gives | the holder and associates; some people of the kind (`-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural}) | *Azozon and co. think*; *some people think* |
| vocatives `/y/` | the one you call and associates: group address | *hey, cats*; *hey, Ahelan and associates* |
| person-role specials | speaker’s people / address set (an [exception](/plurality#person-role-x)) | *I and my people*; *you all* |
| join `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} (`zarx`) | [unnamed group](/joins#unspecified-member-r-phrase) of members | *some ones* / *some of them* |
| `/v/`…`-x`{data-form=form.pluralMark.plural} | collective event: the set taken as one unit | one shared act |
| `/ɡ/`…`-x`{data-form=form.pluralMark.plural} | collective property: the set taken as one unit | the set as one pile |
| inner words of a non-opaque span | group reference inside the span | `-x`{data-form=form.pluralMark.plural} on those inner words |

The first eight rows fall into two groups. On the first six, the word stands for the set itself. A noun gives a name and associates, or *some dogs* on a kind word (`zodozelx`). A topic word and a holder take `-x`{data-form=form.pluralMark.plural} as a noun does: `xazozonx` makes Azozon and associates the topic, and a holder with `-x`{data-form=form.pluralMark.plural} gives the view of a person and their associates. A call addresses a group the same way (`yogozenx`).

The speaker and listener words give the speaker's people (`uwenx`) and everyone you address (`awanx`). A join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} stands for one member you aren't naming, and with `-x`{data-form=form.pluralMark.plural} it stands for an unnamed group of members: `zarx vowurol.` is *some of them walk*.

On a verb or an adjective, `-x`{data-form=form.pluralMark.plural} doesn't say who is in the group. It takes the set as one unit: the event is one shared act, or the property holds of the set as one pile.

The last row is about spans. Inside a span that isn't opaque, such as a [cite](/spans#writing), the inner words are Ageben and take `-x`{data-form=form.pluralMark.plural} for a group as they do outside. An [opaque](/spans#loans) span is taken exactly as spelled, so its inside isn't read as Ageben words and has no `-x`{data-form=form.pluralMark.plural} to read.

**Related form:** a count uses a [number](/numbers) on `/ɡ/` (digitless `gral` is *more than one*, and `gragel` is *three*). `-x`{data-form=form.pluralMark.plural} and a count can combine (`zogozelx gragel`).

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a choir loft

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *sheet-music* | `ehorol` | 🎼 |
| *heavy* | `arolem` | 🪨 from *rock* |
| *socks* | `ubal` | 🧦 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *listener* | `awan` |
| *topic* | `alen` |
| *family* | `uvayal` |
| *trumpet* | `adorol` |
| *page* | `obonol` |
| *sing* | `vozuyel` |
| *see* | `vayebel` |
| *reciprocity* | `hewum` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *They sing as one performance.* (Azozon and associates)

::: details Show answer
`zazozonx vozuyelx.`

z-Azozon-x | v-sing-x
:::

**2.** *The sheets of music are heavy as a pile.*

::: details Show answer
`zehorolx garolemx.`

z-sheet-music-x | g-heavy-x
:::

**3.** *You all see the socks.*

::: details Show answer
`zawanx dubal vayebel.`

z-listener-x | d-socks | v-see
:::

**4.** *Azozon and Alazun see three pages between them.*

::: details Show answer
`zazozon zalazun zal dobonolx gragel vayebelx.`

[z-Azozon | z-Alazun | z-and] | [d-page-x | g-three] | v-see-x
:::

**5.** *Ahelan and associates, not counting you, sing.*

::: details Show answer
`zahelanx ul zawan vozuyel.`

z-Ahelan-x | except | z-listener | v-sing
:::

**6.** *Azozon and Alazun see each other.*

::: details Show answer
`zazozon zalazun zal vayebel hewum.`

[z-Azozon | z-Alazun | z-and] | v-see | h-reciprocity
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zuvayal vozuyelx.`

::: details Show answer
z-family | v-sing-x

*The family sings as one unit.*
:::

**2.** `zalazun zahelan zal dehorolx gradol vayebel. zalazunx vozuyel.`

::: details Show answer
[z-Alazun | z-Ahelan | z-and] | [d-sheet-music-x | g-two] | v-see . z-Alazun-x | v-sing

*Alazun and Ahelan see two sheets of music. Alazun and associates sing.* (two each or two in all, not said which; Alazun's associates are Ahelan, the group already named)
:::

**3.** `zobonol zadorol zal garolemx.`

::: details Show answer
[z-page | z-trumpet | z-and | g-heavy-x]

*The page and the trumpet are heavy together.*
:::

**4.** `xazozonx zalen vozuyel.`

::: details Show answer
x-Azozon-x | z-TOPIC | v-sing

*Now, about Azozon and associates: they sing.*
:::

**5.** `yalazunx.`

::: details Show answer
y-Alazun-x

*Hey, Alazun and associates!*
:::

**6.** `zehorolx garolem.`

::: details Show answer
z-sheet-music-x | g-heavy

*The sheets of music are heavy.* (each one or the whole pile, not said which)
:::

#### Pick one {#intermediate-pick-one}

**1.** *The trumpet and the sheet music are each heavy.* `zadorol zehorol zal garolem.` or `zadorol zehorol zal garolemx.`

::: details Show answer
`zadorol zehorol zal garolem.`

[z-trumpet | z-sheet-music | z-and | g-heavy]

A plain adjective after an *and*-list applies to each member; **-x** would make them heavy only together.
:::

**2.** *Hey, Ahelan and associates!* `yahelanx.` or `zahelanx`

::: details Show answer
`yahelanx.`

y-Ahelan-x

A call is `/y/` with **-nx**. `zahelanx` only names Ahelan and associates; it calls no one.
:::

#### Fix it {#intermediate-fix-it}

**1.** *They sing.* (Ahelan and associates) <!-- lint: error -->`zahelan vozuyelx.`

::: details Show answer
`zahelanx vozuyel.`

z-Ahelan-x | v-sing

**-x** on the noun says who is in the group; on the verb it only says Ahelan sang jointly.
:::
