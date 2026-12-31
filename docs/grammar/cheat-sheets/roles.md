---
pageClass: cheat-sheet
outline: false
movedFrom:
  - from: /cheat-sheets/roles-comparing.html
    note: Public URL after splitting Roles and comparing into Roles and Comparing.
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Inbound links: npm run page-refs -- cheat-sheets/roles.md
-->

<PrintButton />

# Roles cheat sheet {#roles-cheat-sheet}

This sheet summarizes [role compounds](/roles) and [viewpoint](/viewpoint). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## Naming a part of an event {#roles}

Write a thing letter (`/z/` `/d/` `/b/`), `w`{data-form=form.wordMark.roleMarker}, a reach vowel, a part consonant, the event root, then the ending. The part consonant is the role letter the participant had in the event. `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} mean anyone in that part; `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} means this instance, from the latest matching event.

| Part | Names | Example | English | Stage |
|------|-------|---------|---------|-------|
| [`z`{data-form=form.roleLetter.subject}](/roles#role-compounds) | the doer | `zwuzeduyol` | *someone who teaches* | B |
| [`d`{data-form=form.roleLetter.object}](/roles#the-undergoer-d) | what it acts on or makes | `zwudayeber` | *the one seen* | B |
| [`b`{data-form=form.roleLetter.extraNoun}](/roles#the-extra-b-party-b) | the extra `/b/` party | `zwubezuyor` | *the one told* | B |

| Vowel | Reach | Example | English | Stage |
|-------|-------|---------|---------|-------|
| [`u`{data-form=form.vowelSeries.close}](/roles#one-time-or-a-practice) | this episode | `zwuzeduyol` | *someone who teaches* | B |
| [`o`{data-form=form.vowelSeries.back}](/roles#one-time-or-a-practice) | practiced role | `zwozeduyol` | *a teacher* | B |
| [`e`{data-form=form.vowelSeries.front}](/role-parts#reach) | toward one party | `gwezeduyol blalazun` | *is a teacher to Alazun* | I |
| [`a`{data-form=form.vowelSeries.open}](/role-parts#reach) | a type across scenes | `zwazeduyol` | *a teacher type* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [The one, from an earlier event](/roles#this-instance-r): `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | `zazozon vehohel. zwuzehoher vowurol.` | *Azozon sits. The one who sat walks.* | B |
| [A noun in the stem](/compounds#two-roots-one-word): another `x`{data-form=form.wordMark.compoundSeam} | `zwuzodozexowurol veruvol.` | *Someone who walks dogs runs.* | B |
| [Is one who](/roles#saying-someone-is-a-teacher): on `/ɡ/` | `zazozon gwuzeduyol.` | *Azozon is someone who teaches.* | B |
| [A practiced role](/roles#one-time-or-a-practice): reach `o`{data-form=form.vowelSeries.back} | `zwozeduyol veruvol.` | *A teacher runs.* | B |
| [Is a teacher](/roles#saying-someone-is-a-teacher) | `zazozon gwozeduyol.` | *Azozon is a teacher.* | B |
| [The event itself](/roles#the-event-itself): no `w`{data-form=form.wordMark.roleMarker} | `duvuvul` | *a fight* | B |
| [What it makes](/roles#the-undergoer-d): `d`{data-form=form.roleLetter.object} | `dwudoguyol` | *something built* | B |
| [A kind of tool, place, or time](/role-parts#places-tools-times): a compound with a head root | `daruyoxuwal` | *a writing tool* | I |
| [Acting as](/role-parts#acting-as): on `/h/` | `zazozon vezuyol hwozeduyol.` | *Azozon speaks as a teacher.* | I |

A role compound has one part consonant, right after its reach vowel. Its stem is an event or a state (`zwuzonumul` *someone who is angry*); `zwuzuwen` is not a word.

<PageBreak />

### Content of the event {#content}

A part consonant can name a quality of the event, not a person in it. Pointers drop the stem.

| Part | Names | Compound | Pointer | Stage |
|------|-------|----------|---------|-------|
| [`h`{data-form=form.roleLetter.adverb}](/role-parts#content-of-the-event) | how, when, or where | `dwuhowurol` | `dwuher` | I |
| [`g`{data-form=form.roleLetter.adjective}](/role-parts#content-of-the-event) | the state it leaves | `dwuguguyol` | `dwuger` | I |
| [`th`{data-form=form.roleLetter.stance}](/role-parts#content-of-the-event) | a reason or feeling | `dwuthowurol` | `dwuther` | I |
| [`w`{data-form=form.roleLetter.nextDescriber}](/role-parts#content-of-the-event) | how much | `dwuwowurol` | `dwuwer` | I |
| [`y`{data-form=form.roleLetter.act}](/role-parts#content-of-the-event) | the turn that said it | `dwuyowurol` | `dwuyer` | I |
| [`x`{data-form=form.roleLetter.joiner}](/role-parts#content-of-the-event) | what followed | `dwuxowurol` | `dwuxer` | I |
| [`v`{data-form=form.roleLetter.verb}](/role-parts#content-of-the-event) | the event itself | (the event noun: `dowurol`) | `dwuver` | I |

### Without the stem {#pointers}

A role pointer drops the stem. The pointer vowel picks the event by position: `e`{data-form=form.vowelSeries.front} the latest, `a`{data-form=form.vowelSeries.open} the other, `o`{data-form=form.vowelSeries.back} this sentence's own, `u`{data-form=form.vowelSeries.close} the one that left the part unsaid. `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is the participant, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} a new one of its kind, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} its part.

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Whoever did the latest thing](/pronouns#role-pointers) | `zwuzer` | *they* | B |
| [The landmark a clause named](/role-parts#places-tools-times): resume its noun | `zazozon vuguyol aol blanewul. zahelan danewur vayebel.` | *Azozon cooks with a knife. Ahelan sees the knife.* | I |
| [That landmark as a means](/role-parts#places-tools-times): the hook's pointer | `zazozon vuguyol aol blanewul. zahelan vuguyol aor.` | *Azozon cooks with a knife. Ahelan cooks with it too.* | I |

## Left, right, up, down {#directions}

<!-- cheat-sheet: roles -->
| Ageben | Compass | On a face | Stage |
|--------|---------|-----------|-------|
| [`onuhol`](/viewpoint#the-eight-arrow-roots) | *north* | *ahead* | I |
| [`azuhol`](/viewpoint#the-eight-arrow-roots) | *south* | *back* | I |
| [`ahol`](/viewpoint#the-eight-arrow-roots) | *east* | *right* | I |
| [`ewuhol`](/viewpoint#the-eight-arrow-roots) | *west* | *left* | I |
| [`unuhol`](/viewpoint#the-eight-arrow-roots) | *northeast* | *forward-right* | I |
| [`anuhol`](/viewpoint#the-eight-arrow-roots) | *northwest* | *forward-left* | I |
| [`ozuhol`](/viewpoint#the-eight-arrow-roots) | *southeast* | *back-right* | I |
| [`uzuhol`](/viewpoint#the-eight-arrow-roots) | *southwest* | *back-left* | I |

<!-- cheat-sheet: roles -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`abuhol`](/viewpoint#gravity) | skyward, shared frame | *up* | I |
| [`oduhol`](/viewpoint#gravity) | toward the pull, shared frame | *down* | I |
| [`evuhol`](/viewpoint#gravity) | the vertical axis | *up–down axis* | I |

<PageBreak />

Bare arrow words are compass headings. With mid-word `th`{data-form=form.wordMark.reachSeam} and a facing person they become that direction from the person's body. Gravity words need no facing person.

<!-- cheat-sheet: roles -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [Bare DIR](/viewpoint#viewpoint-vs-landmark) | compass / gravity | `gewuhol` *west*; `gabuhol` *up* | I |
| [`DIR th ANCHOR`](/viewpoint#viewpoint-vs-landmark) | that point on ANCHOR's facing rose | `gewuhothawan` *listener-left* | I |
| [DIR + `th`{data-form=form.wordMark.reachSeam} + `e`{data-form=form.vowelSeries.front} + `/b/`](/viewpoint#landmark-facing) | that point on the landmark's own rose | `gazuhothel blohahal` *behind the house* | I |
| [complex `/ɡ/` + `/b/`](/viewpoint#viewpoint-vs-landmark) | region on a side of a landmark | `gewuhothazozon bledalol` *left of the tree, from Azozon's view* | I |

The anchor can be `uwe` *speaker*, `awa` *listener*, a name, or a role pointer on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. The ending applies to the anchor, not the direction.

<!-- cheat-sheet: roles -->
| Ageben | English | Stage |
|--------|---------|-------|
| [`gewuhol`](/viewpoint#endings-and-resume) | *west* (shared map) | I |
| [`gewuhothazozon`](/viewpoint#endings-and-resume) | *Azozon's left* | I |
| [`gewuhothawan`](/viewpoint#endings-and-resume) | *your left* (listener facing) | I |
| [`gewuhothuwen`](/viewpoint#endings-and-resume) | *my left* (speaker facing) | I |
| [`gewuhothayan`](/viewpoint#endings-and-resume) | *our left* (shared facing) | I |
| [`gabuhol` / `habuhol`](/viewpoint#endings-and-resume) | gravity *up* | I |

<!-- cheat-sheet: roles -->
| Ageben | English | Stage |
|--------|---------|-------|
| [`gazuhothel blohahal`](/viewpoint#landmark-facing) | *behind the house* (its own back) | I |
| [`gonuhothel blohahal`](/viewpoint#landmark-facing) | *in front of the house* | I |
| [`gewuhothel blohahal`](/viewpoint#landmark-facing) | *on the house's left* | I |
| [`gewuhothazozon blohahal`](/viewpoint#landmark-facing) | *left of the house, from Azozon's view* | I |
| [`gewuhol blohahal`](/viewpoint#landmark-facing) | *west of the house* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Compass](/viewpoint#a-side-of-a-facing-person) | `yol vowurol hewuhol.` | *Walk west.* | I |
| [Azozon's left](/viewpoint#a-side-of-a-facing-person) | `yol vowurol hewuhothazozon.` | *Walk left.* (Azozon's left) | I |
| [Your left](/viewpoint#a-side-of-a-facing-person) | `yol vowurol zawan hewuhothawan.` | *You, walk left.* (your left) | I |
| [Their left](/viewpoint#a-side-of-a-facing-person) | `zazozon vowurol. zalazun vehohel hewuhothazozor.` | *Azozon walks. Alazun sits on their left.* | I |
| [Up](/viewpoint#gravity) | `yol vowurol habuhol.` | *Walk up.* | I |
| [Under](/viewpoint#viewpoint-vs-landmark) | `zodozel vezuvel hoduhol bledalol.` | *The dog sleeps under the tree.* | I |
| [Above](/viewpoint#viewpoint-vs-landmark) | `zebezel vehohel habuhol blodozel.` | *A bird sits above the dog.* | I |
| [Left of a landmark](/viewpoint#viewpoint-vs-landmark) | `zanal gewuhothazozon bledalol.` | *The book is left of the tree, from Azozon's view.* | I |
| [Behind](/viewpoint#landmark-facing) | `zodozel vehohel hazuhothel blohahal.` | *The dog sits behind the house.* | I |

<PageBreak />

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `zwuzeduyol` *someone who teaches* ([any one who does it](/roles#role-compounds)) | | `zwozeduyol` *a teacher* ([a practiced role](/roles#one-time-or-a-practice)) |
| `dwuhowurol` *a way of walking* ([a quality of the event](/role-parts#content-of-the-event)) | | `dwuzowurol` *someone who walks* ([a participant](/roles#role-compounds)) |
| `zwuzeduyor` *the one teaching* ([this instance](/roles#role-compounds)) | | `gwuzeduyol` *is one who teaches* ([a label](/roles#saying-someone-is-a-teacher)) |
| `daruyoxuwal` *a writing tool* ([a compound](/role-parts#places-tools-times)) | | `aol` *using* ([a hook on the clause](/hooks#extra-noun)) |
| `gewuhol` *west* ([compass](/viewpoint#endings-and-resume)) | | `gewuhothazozon` *Azozon's left* ([a face](/viewpoint#endings-and-resume)) |
| `gewuhothazozon bledalol` *left of the tree, from Azozon's view* ([a facing person](/viewpoint#viewpoint-vs-landmark)) | | `gewuhothel blohahal` *on the house's left* ([the landmark's own front](/viewpoint#landmark-facing)) |
| `hwozeduyol` *as a teacher* ([acting as](/role-parts#acting-as)) | | `hewem blwozeduyol` *like a teacher* ([likeness](/relations#likeness)) |
