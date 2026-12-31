---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/people-pointing.md
-->

<PrintButton />

# People and pointing cheat sheet {#people-pointing-cheat-sheet}

This sheet summarizes [pronouns](/pronouns), [topic](/topic), and [plurality](/plurality). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Pointing back {#pointing-back}

### Which pointer to use {#which-pointer}

| You want | Use | Example | English | Stage |
|----------|-----|---------|---------|-------|
| [The same one again, by name](/pronouns#resume-r) | role letter + whole stem + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | `zazozor` | *Azozon* (again) | B |
| [The same kind again](/pronouns#resume-r) | the same, on a kind | `zodozer` | *the dog* | B |
| [By the part they played](/pronouns#role-pointers) | role letter + `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close} + part consonant + pointer vowel + `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | `zwuzer` | *the latest doer* | B |
| [A new one of that kind](/pronouns#a-new-one) | the same pointer with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | `dwudel` | *another one* (as object) | B |
| [Their part, not them](/pronouns#share) | the same pointer with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `zwuzem` | *what the doer did* | B |
| [Pin one sense](/resume-sense#resume-sense) | `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} concrete, `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} abstract | `dodozerl` | *the dog* (not the loyalty) | I |
| [A label you chose](/tag-pronouns#naming-with-a-tag) | role letter + `w`{data-form=form.wordMark.roleMarker} + tag vowel | `zwar` | *A* | I |
| [The talk's topic](/topic#topic-pronoun) | `ale` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | `zalen` | *the topic* | I |

### Role pointers {#role-pointers}

A role pointer is the role letter for its role now, then `wu`{data-form=form.wordMark.roleMarker+form.vowelSeries.close}, a part consonant (the role letter it had before), a pointer vowel, then the ending. A resume uses the whole stem instead. See [role pointers](/pronouns#role-pointers).

| Part consonant | Part in the earlier event | Where it sat | Example | Stage |
|----------------|---------------------------|--------------|---------|-------|
| `z`{data-form=form.roleLetter.subject} | the doer | `/z/` | `zwuzer` | B |
| `d`{data-form=form.roleLetter.object} | the one it happens to | `/d/` | `dwuder` | B |
| `b`{data-form=form.roleLetter.extraNoun} | the extra party | `/b/` | `zwuber` | B |

| Pointer vowel | Picks | Example | English | Stage |
|---------------|-------|---------|---------|-------|
| `e`{data-form=form.vowelSeries.front} | [the latest sentence with someone in that part](/pronouns#role-pointers) | `zwuzer` | *they* | B |
| `a`{data-form=form.vowelSeries.open} | [the nearest one other than the last](/pronouns#the-other-one) | `zwuzar` | *the other one* | B |
| `o`{data-form=form.vowelSeries.back} | [this sentence's own event](/pronouns#themself) | `dwuzor` | *themself* | B |
| `u`{data-form=form.vowelSeries.close} | [the latest sentence that left the part unsaid](/pronouns#whoever-it-was) | `zwuzur` | *whoever did it* | B |

Endings: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the same one, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} [a new one](/pronouns#a-new-one) (not with `u`{data-form=form.vowelSeries.close}), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} [their part](/pronouns#share) (not with `o`{data-form=form.vowelSeries.back}). A pointer never names its own role. It reaches across a [topic change](/topic#topic-resets), and a [goodbye](/pronouns#role-pointers) ends its reach.

<PageBreak />

### Other ways to point {#other-pointing}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Same action again](/resume-sense#resuming-in-a-different-role): change only the role letter | `zalazun vazozor.` | *Alazun does the same with Azozon.* | I |
| [Each other](/collectives#reciprocal) | `zazozon zalazun zal vayebel hewum.` | *Azozon and Alazun see each other.* | I |
| [A new one with a new property](/resume-sense#resuming-in-a-different-role) | `zalazun dar godozer gubulel vayebel.` | *Alazun sees a black one.* | I |

### Tags {#tags}

A [tag](/tag-pronouns#naming-with-a-tag) is a label you choose (role letter, `w`{data-form=form.wordMark.roleMarker}, a vowel, then the ending; the vowels go `a`{data-form=form.vowelSeries.open} first, then `o`{data-form=form.vowelSeries.back}, `e`{data-form=form.vowelSeries.front}, and `u`{data-form=form.vowelSeries.close} last). It stays on its referent. Tags fill `/z/`, `/d/`, `/b/` only.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| Assign: tag `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} after a phrase | `zodozel zwal` | *a dog, call it A* | I |
| A placeholder, no one in particular | `zwal` | *someone, call them A*; *suppose A* | I |
| Several new ones as a placeholder | `zwalx` | *some new ones, call them A* | I |
| [Bound](/universals-domains#bound-tags): tag `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} after a `zual` / `zuam` / `zul` fence, each member in turn, to the end of its sentence and the sentences its stand-ins point to | `zual gogozel zwal` | *every cat, each one A* | I |
| Recall | `zwar` / `dwar` / `bwar` | *A* | I |
| A pseudonym: a real person, name kept back; assign it after a person phrase | `zeyel zwan` | *a person, call her A* | I |
| Recall a pseudonym | `zwan` / `dwan` / `bwan` | *A* | I |
| A's part in the latest event | `zwam` / `dwam` / `bwam` | *what A did* | I |
| A and associates | `zwarx` / `zwanx` | *A and associates* | I |
| [Two tags](/tag-pronouns#tag-pairs) (six stacks: `zwaor` `zwaer` `zwoer` `zwuar` `zwuor` `zwuer`) | `zwaor` | *A and O* | I |
| [Two tags](/tag-pronouns#tag-pairs), their parts | `zwaom` | *what A and O did* | I |
| [Two tags](/tag-pronouns#tag-pairs) and associates | `zwaorx` | *A, O, and associates* | I |
| [Two pseudonyms](/tag-pronouns#tag-pairs) together, both already assigned | `zwaon` | *A and O*, two real people | I |

<PageBreak />

## The topic {#topic}

Only an `/x/` word at the start of a sentence sets the [topic](/topic#topic). Being first, being the subject, and *as for* don't.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| Introduce a person | `xazozon` | *now, about Azozon* | I |
| Introduce a kind | `xodozel` | *now, about a dog* | I |
| [Return to an earlier topic](/topic#topic-return) | `xazozor` | *back to Azozon* | I |
| [Return to the kind from before](/topic#topic-return) | `xodozer` | *back to the dog* | I |
| [Clear the topic](/topic#topic) | `xevewom` / `xavedam` | *next* / *by the way* | I |
| [The topic itself, in any slot](/topic#topic-pronoun) | `zalen` / `dalen` / `balen` | *the topic* | I |

The topic pronoun is never a topic word or a resume. A dropped subject is never the topic: write `zalen`. A [topic change](/topic#topic-resets) resets bare-number magnitude; role pointers, whole-stem `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} and tags carry on.

## People in the conversation {#people}

### Special pronouns {#special-pronouns}

Role letter + the root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Prefer a proper name when you have one. See [special pronouns](/pronouns#special-pronouns).

| Word | Means | In a slot | English | Same root as | Stage |
|------|-------|-----------|---------|--------------|-------|
| [`uwen`](/pronouns#special-pronouns) | the speaker | `zuwen` | *I* | `uwel` *microphone* | B |
| `awan` | the one listening | `zawan` / `dawan` | *you* | `awal` *headphones* | B |
| `ayan` | speaker and addressees together | `zayan` | *we* (you and I) | `ayal` *handshake* | B |
| [`eyen`](/pronouns#generic-pronoun) | any person, as a rule | `zeyen` | *one*, generic *you* | `eyel` *person* | B |

As an object, *we* is `dayan`. `awan` is the person actually listening. `eyen` takes no `-x`{data-form=form.pluralMark.plural}.

### Groups with `-x`{data-form=form.pluralMark.plural} {#groups}

| Form | Means | Example | English | Stage |
|------|-------|---------|---------|-------|
| [name `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural}](/plurality#associative) | anchor and associates | `zazozonx` | *Azozon and associates* | B |
| [`-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural}](/plurality#associative) | an indefinite group | `zogozelx` | *some cats* | B |
| [`-lnx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance+form.pluralMark.plural}](/proper-names#name-instance--ln) | some of a name | `dazozolnx` | *some Azozons* | I |
| [`-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural}](/plurality#associative) | someone mentioned, and associates | `zazozorx` | *they* | B |
| [speaker `-x`{data-form=form.pluralMark.plural}](/plurality#person-role-x) | the speaker and their people, you not included | `uwenx` (`zuwenx`, `duwenx`) | *I and my people* | B |
| [listener `-x`{data-form=form.pluralMark.plural}](/plurality#person-role-x) | the address set, speaker not included | `awanx` (`zawanx`, `dawanx`) | *you all* | B |
| [interlocutors `-x`{data-form=form.pluralMark.plural}](/plurality#person-role-x) | everyone here, and their people | `ayanx` | *we all* | B |

Who counts as an associate is [open unless you say](/collectives#associate-resolution).

<PageBreak />

### One act, one unit {#collective}

`-x`{data-form=form.pluralMark.plural} on a verb or adjective: the group acts, or the property holds, as one.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Group, act left open](/collectives#verbs-v) | `zazozonx vozuyel` | *Azozon and associates sing* | I |
| [One shared act](/collectives#verbs-v) | `zazozonx vozuyelx` | *they sing as one performance* | I |
| [Joint doing, others unnamed](/collectives#verbs-v) | `zazozon vozuyelx` | *Azozon sings jointly* | I |
| [The group as one unit](/collectives#verbs-v) | `zuvayal vowurolx` | *the family walks as one unit* | I |
| [Property of each member](/collectives#adjectives-g) | `zavonal zuwal zal garolem` | *the file-box and the toolbox are each heavy* | I |
| [Property of the whole](/collectives#adjectives-g) | `zavonal zuwal zal garolemx` | *heavy together* | I |
| [Group-level size](/collectives#adjectives-g) | `zuvayal gagalam` | *the family is vast* | I |
| [Members, plain](/collectives#adjectives-g) | `zavonalx garolem` | *the file-boxes are heavy* | I |
| [Members, collectively](/collectives#adjectives-g) | `zavonalx garolemx` | *the file-boxes are heavy collectively* | I |
| [Call a group](/collectives#vocatives-y) | `yawanx` | *hey, you all* | I |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `zazozor` *Azozon, again* ([the stem, resumed](/pronouns#resume-r)) | | `zwuzer` *the latest doer* ([by the part they played](/pronouns#role-pointers)) |
| `dwuder` *the same one* ([-r](/pronouns#a-new-one)) | | `dwudel` *another one* ([-l](/pronouns#a-new-one)) |
| `zwuzer` *the person* ([-r](/pronouns#share)) | | `zwuzem` *what they did* ([-m](/pronouns#share)) |
| `zayan` *you and I* ([`aya`](/pronouns#special-pronouns)) | | `zuwenx` *I and my people*, not you ([speaker -x](/plurality#person-role-x)) |
| `zawan` *you* ([one listener](/pronouns#special-pronouns)) | | `zawanx` *you all* ([the address set](/plurality#person-role-x)) |
| `zeyel zar` *someone* ([tied to no event](/joins#unspecified-member-r-phrase)) | | `zwuzur` *whoever did that* ([tied to one known event](/pronouns#whoever-it-was)) |
| `zeyen` *one*, people at large ([generic](/pronouns#generic-pronoun)) | | `zawan` *you*, the listener ([just them](/pronouns#special-pronouns)) |
| `xazozon` *now, about Azozon* ([sets the topic](/topic#topic)) | | `zalen` *the topic* ([refers to it](/topic#topic-pronoun)) |
