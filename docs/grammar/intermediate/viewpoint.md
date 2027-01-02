---
band: intermediate
checkpoint:
  path: 85
  status: exists
  setting: a harbor
  introduces: >-
    A side of a facing person **`DIR th ANCHOR`**; bare arrow roots = compass; gravity **`abuho`/`oduho`**;
    name/listener anchor; landmark facing
  notes: >-
    Prefer `…thazawan` over silent speaker default. **`awa`/`uwe`** only when testing role-anchor. Include at least
    one bare cardinal and one gravity item
movedFrom:
  - from: /roles.html#intermediate
  - from: /viewpoint.html#viewpoint-laterals
    to: a-side-of-a-facing-person
  - from: /viewpoint.html#arrow-rose-compass-vs-face
    to: the-eight-arrow-roots
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (5): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #left-right-and-facing: 1 grammar row cite (src/grammar/)
- #a-side-of-a-facing-person: 1 construction home, 1 interpreter class, 37 grammar row cites (src/grammar/)
- #the-eight-arrow-roots: 7 grammar row cites (src/grammar/)
- #gravity: 1 rejection, 23 grammar row cites (src/grammar/)
- #viewpoint-vs-landmark: 15 grammar row cites (src/grammar/)
- #landmark-facing: 3 rejections, 49 grammar row cites (src/grammar/)
- #endings-and-resume: 7 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- viewpoint.md
-->

# Left, right, and facing {#left-right-and-facing}

Ageben's eight arrow roots name compass headings (*west*), and with `th`{data-form=form.wordMark.reachSeam} and a facing person they name a side of that person (*Azozon’s left*). Gravity *up* / *down* needs no facing person, since everyone shares it. Later sections add a landmark (*left of the tree*) and the landmark's own front (*behind the house*), and say which part of the compound takes the ending.

### A side of a facing person {#a-side-of-a-facing-person}
<a id="spatial-laterals"></a>
<a id="my-left-your-left"></a>
<!-- Agent summary: viewpoint lateral = role letter + arrow root (DIR) + mid-word `th`{data-form=form.wordMark.reachSeam} + anchor + ordinary ending, one word; the anchor's facing counts as north. `yol vowurol hewuhothazozon.` = walk left (Azozon's left); bare `yol vowurol hewuhol.` = walk west (compass, north-up map). Anchor: special pronoun roots `uwe` / `awa` / `aya` (`hewuhothuwen` my left, `hewuhothawan` your left, `hewuhothayan` our left), a person's name, or a resumed person or oriented object on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`zazozon vowurol. zalazun vehohel hewuhothazozor.` = Alazun sits on Azozon's left). Role letter as usual: `/h/` path or manner, `/ɡ/` property (`zanal gewuhothazozon.` = the book is on Azozon's left), `/z/` `/d/` `/b/` side-region. Front: a person's = the direction they face; an object's = what its design or current use makes forward, else make the frame clear from context. Sake roots are never a direction: `th`{data-form=form.wordMark.reachSeam} after one starts a sake word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #a-side-of-a-facing-person | rows 27f5d40a6cc7 | prose 1deddeeb462c | confirmed by agent 2026-12-30, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
form lateral | set parser.WORD_XFAMILY_CONSTRUCTIONS
row word.xFamily.lateral | word | allowed
  slot: root lateral {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: label | key xFamily:lateral
  also cites: viewpoint.md#viewpoint-vs-landmark, viewpoint.md#the-eight-arrow-roots, viewpoint.md#gravity, viewpoint.md#endings-and-resume, compound-families.md#families-by-shape, compound-families.md#which-family-is-this
  accept: gewuhothazozon
  teach: gewuhothazozon ; yol vowurol hewuhothazozon. ; zanal gewuhothazozon. ; yol vowurol hewuhothuwen. ; zazozon vowurol. zalazun vehohel hewuhothazozor. ; yol vowurol honuhothawan. ; yol vowurol habuhothazozon. ; zanal gewuhothazozon bledalol. ; zalazun vehohel hewuhothodozel. ; zalazun vehohel hewuhothazozon. zahelan vehohel hahothazozor.
  reject: zanal gurothazozon. (sakeEnding)
-->

English *left*, *right*, *ahead* and *back* can mean a compass heading (*west*) or a side of someone who faces a certain way (*Azozon’s left*, *the car’s left*). Ageben builds both from the same arrow root, the word for a compass heading such as *west*. A bare arrow word is a compass point on a north-up map:

> `yol vowurol hewuhol.`
>
> y-command | v-walk | h-west
>
> "Walk west."

For a side of someone, write the same arrow root, then mid-word **`th`{data-form=form.wordMark.reachSeam}**, then the person or thing whose facing counts as north, then an ordinary [word ending](/word-endings). With Azozon after `th`{data-form=form.wordMark.reachSeam}, west is the side on Azozon's left hand:

> `yol vowurol hewuhothazozon.`
>
> y-command | v-walk | h-west-th-Azozon
>
> "Walk left." (Azozon’s left)

That's how you say *walk left* without meaning *walk west*. A compound built this way is called a viewpoint lateral. It is one word with one role letter, chosen as on any content word: `h`{data-form=form.roleLetter.adverb} for a path or manner, as in *walk left*, `g`{data-form=form.roleLetter.adjective} for a property, and `z`{data-form=form.roleLetter.subject}, `d`{data-form=form.roleLetter.object} or `b`{data-form=form.roleLetter.extraNoun} for the region on that side. On `g`{data-form=form.roleLetter.adjective}, the word says which side of the person something is on:

> `zanal gewuhothazozon.`
>
> z-book | g-west-th-Azozon
>
> "The book is on Azozon's left."

A person’s front is the direction they face. For an object, use the front its design or current use makes forward; if that doesn't settle a front, make it clear from context which front you mean.

For *my left* and *your left*, the facing person is one of the [special pronoun](/pronouns#special-pronouns) roots: `uwe` *I* (the speaker), `awa` *you* (the listener), or `aya` *we* (you and I). Here the listener's own facing counts:

> `yol vowurol zawan hewuhothawan.`
>
> y-command | v-walk | z-listener | h-west-th-listener
>
> "You, walk left." (your left)

Put the speaker after `th`{data-form=form.wordMark.reachSeam}, and the same command sends the listener toward the speaker's left:

> `yol vowurol hewuhothuwen.`
>
> y-command | v-walk | h-west-th-speaker
>
> "Walk left." (my left)

When the two of you face each other, those two commands point opposite ways. `hewuhothayan` is *our left*, for a facing you both share.

For *their left*, [resume](/pronouns#resume-r) the person after `th`{data-form=form.wordMark.reachSeam}. A resume points back to someone or something already named by writing its whole stem again with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, so `hewuhothazozor` is *on Azozon's left*, said of someone already named.

> `zazozon vowurol. zalazun vehohel hewuhothazozor.`
>
> z-Azozon | v-walk . z-Alazun | v-sit | h-west-th-←Azozon
>
> "Azozon walks. Alazun sits on their left." (Azozon's left)

A resumed common noun works the same way. Once a dog has been mentioned, `hewuhothodozer` is *on the dog's left*, and *the car's left* is built the same way.

The [sake](/sakes#sake-inventory) roots are never a direction: after one of them, `th`{data-form=form.wordMark.reachSeam} starts a sake word, even when a root-shaped piece follows ([*Six more urges*](feelings.md#emotion-compose)).

The table lists the parts of a viewpoint lateral in the order you write them. PoS is the role letter, DIR is the arrow root, and ANCHOR is the person or thing whose facing counts.

| Ageben | Use | English |
|--------|-----|---------|
| PoS | role as usual (`/ɡ/` property, `/h/` path / manner, `/z/` `/d/` `/b/` side-region) | same roles as other content |
| DIR | an arrow-rose root | *north* / *ahead*, … |
| **`th`{data-form=form.wordMark.reachSeam}** | joins DIR to the viewpoint | viewpoint after `th`{data-form=form.wordMark.reachSeam} (cue: `th`{data-form=form.wordMark.reachSeam} ≈ *think*, whose point of view) |
| ANCHOR | what sets the facing: [special](/pronouns#special-pronouns) `uwe` / `awa` / `aya`, a person’s name, or a content `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} of a person or oriented object | *Azozon’s left*, *your left*, *the car’s left*, *their left* |
| Ending | ordinary ending is written at the end of the whole compound; its reference is the viewpoint anchor, not the direction | viewpoint kind / hedge / name / resume |

**Compare with:** naming a doer from an event puts `w`{data-form=form.wordMark.roleMarker}, a reach vowel, and a part consonant before the stem ([role compounds](/roles#role-compounds): `zwuzuvuvul`). A viewpoint lateral has a direction root before `th`{data-form=form.wordMark.reachSeam} and a facing person after it.

### The eight arrow roots {#the-eight-arrow-roots}
<!-- Agent summary: eight arrow roots; bare = compass heading, with `th`{data-form=form.wordMark.reachSeam} + a facing person = that direction from the person's body: `onuhol` north / ahead, `azuhol` south / back, `ahol` east / right, `ewuhol` west / left, `unuhol` northeast / forward-right, `anuhol` northwest / forward-left, `ozuhol` southeast / back-right, `uzuhol` southwest / back-left. `yol vowurol honuhol.` = walk north; `yol vowurol honuhothawan.` = walk ahead (the listener's facing). Indoor headings → a local map may set them (building north); directions from a body → name the viewpoint (`hewuhothazozon`) or use the listener (`hewuhothawan`). -->

The examples above used *west* / *left*. The other seven arrow roots work the same way: alone, each is a compass heading; with `th`{data-form=form.wordMark.reachSeam} and a facing person, it is that direction from the person’s body. North is the way the person faces, so the root for *north* is also the root for *ahead*:

> `yol vowurol honuhol.`
>
> y-command | v-walk | h-north
>
> "Walk north."

> `yol vowurol honuhothawan.`
>
> y-command | v-walk | h-north-th-listener
>
> "Walk ahead." (the way you face)

<!-- cheat-sheet: roles -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`onuhol`** | compass heading, or ahead on a face | *north* / *ahead* | ⬆️ *up-arrow*: map north, or ahead if facing is north |
| **`azuhol`** | compass heading, or back on a face | *south* / *back* | ⬇️ *down-arrow*: map south, or back if facing is north |
| **`ahol`** | compass heading, or right on a face | *east* / *right* | ➡️ *right-arrow*: the sun’s path east, or right of facing |
| **`ewuhol`** | compass heading, or left on a face | *west* / *left* | ⬅️ *left-arrow*: opposite east, or left of facing |
| **`unuhol`** | compass heading, or forward-right on a face | *northeast* / *forward-right* | ↗️ *northeast-arrow*: between north and east |
| **`anuhol`** | compass heading, or forward-left on a face | *northwest* / *forward-left* | ↖️ *northwest-arrow*: between north and west |
| **`ozuhol`** | compass heading, or back-right on a face | *southeast* / *back-right* | ↘️ *southeast-arrow*: between south and east |
| **`uzuhol`** | compass heading, or back-left on a face | *southwest* / *back-left* | ↙️ *southwest-arrow*: between south and west |

Learn the four main roots first: `onuho` *north*, `azuho` *south*, `aho` *east* and `ewuho` *west*. As a memory aid for the four diagonals, look at the consonant in the middle of the root. The two forward ones, `unuho` and `anuho`, have the `n`{data-form=form.letter.alveolarNasal} of `onuho` *north*, and the two back ones, `ozuho` and `uzuho`, have the `z`{data-form=form.letter.alveolarFricative} of `azuho` *south*.

*Right* and *back* are *east* and *south* from the facing person:

> `yol vowurol hahothazozon.`
>
> y-command | v-walk | h-east-th-Azozon
>
> "Walk right." (Azozon's right)

> `yol vowurol hazuhothawan.`
>
> y-command | v-walk | h-south-th-listener
>
> "Walk back." (toward your back)

A diagonal takes `th`{data-form=form.wordMark.reachSeam} and a facing person in the same way. Bare `hunuhol` is *northeast*, and with the listener it's halfway between ahead and right:

> `yol vowurol hunuhothawan.`
>
> y-command | v-walk | h-northeast-th-listener
>
> "Walk forward-right." (your forward-right)

Indoors, a compass heading may follow a local map (building north). When you mean a direction from a person’s body, name that person after `th`{data-form=form.wordMark.reachSeam} or use the listener (`hewuhothazozon`, `hewuhothawan`).

### Gravity (`abuho` / `oduho`) {#gravity}
<!-- Agent summary: gravity *up* / *down* = `abuho` (skyward) / `oduho` (toward the pull), ordinary content words, usually with no `th`{data-form=form.wordMark.reachSeam} + facing person: up and down are the same for everyone. `yol vowurol habuhol.` = walk up; `yol vowurol hoduhol.` = walk down; `yabuhol.` = Up! Contrast `yol vowurol honuhothawan.` = walk ahead, which names whose facing. With `th`{data-form=form.wordMark.reachSeam} + a person, a gravity word is up / down from that person's body, *up* = the way the top of their head points (`yol vowurol habuhothazozon.` = walk up, Azozon's up). No reach vowel after `th`{data-form=form.wordMark.reachSeam} on a gravity word, not even `e`{data-form=form.vowelSeries.front}: `gabuhothul` is not a word. `evuhol` = the up–down axis only. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #gravity | rows a0a822f2fa10 | prose 71ecb11ab3a7 | confirmed by agent 2027-01-01, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
row labelReachGravity | word | open | rejects labelReachGravity
  slot: left abuho|oduho|evuho
  note: A reach vowel says how much of someone's scenes a label covers, and *up* in one episode names no side of anyone.
  advice: Name whose *up* it is (`habuhothazozon`), or leave `th` and the vowel out (`habuhol`).
  exception to: word.xFamily.scope
  accept: yol vowurol habuhothazozon.
  teach: yol vowurol habuhothazozon.
  reject: zalazun gabuhothul.
-->

English *up* / *down* usually follows the pull of gravity, not anyone’s facing. Up and down are the same for everyone, whichever way they face, so there is usually no facing person to name. Write **`abuho`** (skyward) or **`oduho`** (toward the pull) as an ordinary content word, with no `th`{data-form=form.wordMark.reachSeam} after it.

> `yol vowurol habuhol.`
>
> y-command | v-walk | h-up
>
> "Walk up."

> `yol vowurol hoduhol.`
>
> y-command | v-walk | h-down
>
> "Walk down."

Compare *ahead*, which changes with the person and so names one:

> `yol vowurol honuhothawan.`
>
> y-command | v-walk | h-north-th-listener
>
> "Walk ahead." (the way you face)

A gravity word takes `th`{data-form=form.wordMark.reachSeam} and a person too, as an arrow word does. It's then up or down from that person's body: *up* is the way the top of their head points. That is the shared *up* only while the person is upright, so name the person when they are lying down and you mean their own *up*:

> `yol vowurol habuhothazozon.`
>
> y-command | v-walk | h-up-th-Azozon
>
> "Walk up." (Azozon's up, the way Azozon's head points)

After `th`{data-form=form.wordMark.reachSeam}, a gravity word never takes a [reach vowel](/label-seams#reach-vowels), not even `e`{data-form=form.vowelSeries.front}. A reach vowel says how much of someone's scenes a label covers, and *up* labels no one, so `gabuhothul` isn't a word.

A gravity word can also be the whole sentence:

> `yabuhol.`
>
> y-up
>
> "Up!"

The third root in the table, `evuho`, is the up–down axis only: it names the vertical line and leaves out which way along it.

<!-- cheat-sheet: roles -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`abuhol`** | skyward, shared gravity frame | *up* | | ⏫: away from the pull |
| **`oduhol`** | toward the pull, shared gravity frame | *down* | | ⏬: toward the pull |
| **`evuhol`** | the vertical axis | *up–down axis* | | ↕️: the axis only |

### Viewpoint vs landmark
<!-- Agent summary: facing person after `th`{data-form=form.wordMark.reachSeam}, landmark (tree, door, wall) in `/b/`: `zanal gewuhothazozon bledalol.` = the book is left of the tree, from Azozon's view; the `/b/` word is the landmark, whose left comes from the word after `th`{data-form=form.wordMark.reachSeam}; with no `/b/` word the place is measured from the facing person (`zanal gewuhothazozon.` = the book is on Azozon's left). Bare compass word + `/b/` = the region on that side of the landmark: `zanal gewuhol bledalol.` = west of the tree. Gravity + `/b/`: bare `oduho` = under (`zodozel vezuvel hoduhol bledalol.`), bare `abuho` = above / over (`zebezel vehohel habuhol blodozel.`). *Up the hill*, a path on the slope and not the space above it → *along* with the hill as its landmark, then a bare gravity word with no `/b/` (`zazozon vowurol herahom blamahul habuhol.`, or `hoduhol` for *down*). Locative *at* / *on* / *inside* name how the figure sits relative to the landmark, no compass heading. -->

English *left of the tree, from Azozon’s view* needs both a facing person and a landmark. Put the facing person after `th`{data-form=form.wordMark.reachSeam}, and put the landmark (the tree, door, or wall) in a `/b/` word.

> `zanal gewuhothazozon bledalol.`
>
> z-book | [g-west-th-Azozon | bl-tree]
>
> "The book is left of the tree, from Azozon’s view."

The tree is what the book's place is measured from. Azozon's facing only settles which side of the tree counts as left. With no `/b/` word, the place is measured from the facing person: `zanal gewuhothazozon.` is *The book is on Azozon's left*.

Take `th`{data-form=form.wordMark.reachSeam} and the facing person away, and the `/b/` word still names the landmark. A bare compass word plus `/b/` is the region on that side of the landmark:

> `zanal gewuhol bledalol.`
>
> z-book | [g-west | bl-tree]
>
> "The book is west of the tree."

Gravity works the same way: bare `oduho` with a `/b/` word is *under* the landmark, and bare `abuho` with a `/b/` word is *above* / *over* it.

> `zodozel vezuvel hoduhol bledalol.`
>
> z-dog | v-sleep | [h-down | bl-tree]
>
> "The dog sleeps under the tree."

> `zebezel vehohel habuhol blodozel.`
>
> z-bird | v-sit | [h-up | bl-dog]
>
> "A bird sits above the dog."

English *up the hill* looks like this pattern and isn't. With the mountain as the `/b/` landmark of `abuho`, you get the space over it:

> `zebezel vehohel habuhol blamahul.`
>
> z-bird | v-sit | [h-up | bl-mountain]
>
> "A bird sits above the mountain."

*Up the hill* is a path on the slope, not the space above it. Use [*along*](locative-relations.md#path-and-far-side), the path word `herahom`, with the hill as its landmark, then a bare gravity word with no `/b/`:

> `zazozon vowurol herahom blamahul habuhol.`
>
> z-Azozon | v-walk | [h-along | bl-mountain] | h-up
>
> "Azozon walks up the mountain."

For *down the hill*, put `hoduhol` in place of the *up* word:

> `zazozon vowurol herahom blamahul hoduhol.`
>
> z-Azozon | v-walk | [h-along | bl-mountain] | h-down
>
> "Azozon walks down the mountain."

**Compare with:** *at* / *on* / *inside* say how a person or thing is placed relative to the landmark ([*Between, across, around*](locative-relations.md#locative-relations)). They give no compass heading.

The table sets the patterns side by side. Its third row, with `e`{data-form=form.vowelSeries.front} after `th`{data-form=form.wordMark.reachSeam}, is for the landmark's own front, which the next section teaches.

<!-- cheat-sheet: roles -->
| Ageben | Use | English |
|--------|-----|---------|
| Bare DIR | compass / gravity | `gewuhol` *west*; `gabuhol` *up* |
| **`DIR th ANCHOR`** | that point on ANCHOR’s facing rose | `gewuhothawan` *listener-left* |
| DIR + **`th`{data-form=form.wordMark.reachSeam}** + **`e`{data-form=form.vowelSeries.front}** + `/b/` | that point on the landmark’s own rose | `gazuhothel blohahal` *behind the house* |
| **complex `/ɡ/` + `/b/`** | region on a side of a landmark | `gewuhothazozon bledalol` *left of the tree, from Azozon’s view* |

### The landmark's own front {#landmark-facing}
<!-- Agent summary: landmark's own front = arrow root + `th`{data-form=form.wordMark.reachSeam} + `e`{data-form=form.vowelSeries.front} (in place of a facing person) + ending, landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it: `zodozel vehohel hazuhothel blohahal.` = the dog sits behind the house (the house's own back); `zazozon vowurol honuhothel blohel.` = Azozon walks in front of the door. Same house three ways: `zodozel vehohel hewuhothel blohahal.` = on the house's left; `zodozel vehohel hewuhothazozon blohahal.` = left of the house, from Azozon's view; `zodozel vehohel hewuhol blohahal.` = west of the house. `e`{data-form=form.vowelSeries.front} = label reach `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} on a direction: the direction relative to that landmark, the one `/b/` landmark being the one whose facing counts. Arrow roots take no other reach vowel. Landmark's front = where its design or current use faces. A DIR + `th`{data-form=form.wordMark.reachSeam} + `e`{data-form=form.vowelSeries.front} word always takes a `/b/` landmark. A time has no front → an offset from now (*later*, *three hours ago*) or a date in that `/b/` = not a sentence, on `/ɡ/` and `/h/` alike. Goes only on `/ɡ/` and `/h/`, whose words take a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after them (`zewuhothel` is not a word); a thing at that side = its noun + the `/ɡ/` word (`zodozel gewuhothel blohahal vehohel.` = a dog on the house's left sits). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #landmark-facing | rows 96bd18545b59 | prose aacaf71b88a9 | confirmed by agent 2027-01-02, prose changed
rows: 4 (src/grammar/roles/core.ts)
row labelReachArrow | word | allowed | rejects labelReachArrow
  slot: left onuho|unuho|aho|ozuho|azuho|uzuho|ewuho|anuho
  also cites: compound-families.md#which-family-is-this
  exception to: word.xFamily.scope
  accept: zodozel vehohel hewuhothel blohahal.
  teach: zodozel vehohel hewuhothel blohahal.
  reject: zodozel vehohel hewuhothul blohahal.
row landmarkLateralSlot | word | allowed | rejects landmarkLateralSlot
  slot: g|h
  accept: zodozel gewuhothel blohahal vehohel.
  teach: zodozel gewuhothel blohahal vehohel.
  reject: zewuhothel vehohel.
row reserved.landmarkLateralSlot | word | open | rejects landmarkLateralSlot
  slot: z|d|b|v|w|th|x|y
  note: No `bl-` word can follow these words, so nothing says whose facing counts.
  advice: Describe a noun with the `/ɡ/` word (`zodozel gewuhothel blohahal`).
  reject: zewuhothel vehohel.
row landmarkLateralBound | partner | allowed | rejects landmarkLateralBound
  slot: g|h landmark
  partner: after * [required, adjacent]
  its /b/: landmark
  accept: zazozon vowurol honuhothel blohel.
  teach: zazozon vowurol honuhothel blohel. ; zodozel vehohel hewuhothel blohahal.
  reject: zodozel vehohel hewuhothel.
-->

English *behind the house* means the house's own back, which is neither a compass heading nor the speaker's back. Here the landmark is also the one whose facing counts. Write the arrow root, then `th`{data-form=form.wordMark.reachSeam}, then **`e`{data-form=form.vowelSeries.front}** in place of a facing person, then the ending. Put the landmark in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it.

> `zodozel vehohel hazuhothel blohahal.`
>
> z-dog | v-sit | [h-south-th-landmark | bl-house]
>
> "The dog sits behind the house."

> `zazozon vowurol honuhothel blohel.`
>
> z-Azozon | v-walk | [h-north-th-landmark | bl-door]
>
> "Azozon walks in front of the door."

The landmark's front is where its design or current use faces (a house's front door, a car's windshield). *South* is the landmark's back and *north* is its front, as with a facing person.

What follows `th`{data-form=form.wordMark.reachSeam} says whose left you mean. Here is the same dog and the same house with `e`{data-form=form.vowelSeries.front}, with a facing person, and with the bare compass word:

> `zodozel vehohel hewuhothel blohahal.`
>
> z-dog | v-sit | [h-west-th-landmark | bl-house]
>
> "The dog sits on the house's left."

> `zodozel vehohel hewuhothazozon blohahal.`
>
> z-dog | v-sit | [h-west-th-Azozon | bl-house]
>
> "The dog sits left of the house, from Azozon's view."

> `zodozel vehohel hewuhol blohahal.`
>
> z-dog | v-sit | [h-west | bl-house]
>
> "The dog sits west of the house."

The `e`{data-form=form.vowelSeries.front} is a [reach vowel](/label-seams#reach-vowels). On a label such as *angry*, the vowel after mid-word `th`{data-form=form.wordMark.reachSeam} says how much of a person's scenes the label covers, and `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front} is the reach of one pair: true in one relationship. On a direction it's the same `the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}: the direction is relative to that one landmark, and the one `/b/` landmark is the one whose facing counts. Arrow roots take no other reach vowel.

A word built this way (an arrow root, `th`{data-form=form.wordMark.reachSeam}, then `e`{data-form=form.vowelSeries.front}) always takes a `/b/` landmark, because the landmark is where the facing comes from. So it goes only on `/ɡ/` and `/h/`, whose words take a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after them: `zewuhothel` and `dewuhothel` aren't words. A time doesn't have a front, so *later*, a time measure such as *three hours ago*, or a date isn't a sentence in that `/b/`, whether the word is on `/ɡ/` or on `/h/`. Name the thing with a noun, and say where it is with `/ɡ/`, as in `zodozel gewuhothel blohahal vehohel.` *A dog on the house's left is sitting.*

<!-- cheat-sheet: roles -->
| Ageben | English |
|--------|---------|
| `gazuhothel blohahal` | *behind the house* (its own back) |
| `gonuhothel blohahal` | *in front of the house* |
| `gewuhothel blohahal` | *on the house's left* |
| `gewuhothazozon blohahal` | *left of the house, from Azozon's view* |
| `gewuhol blohahal` | *west of the house* |

### Endings and resume
<!-- Agent summary: one ordinary ending, on the last root, as in any word of several roots (compounds.md#two-roots-one-word). In a viewpoint lateral it applies to the viewpoint anchor (the person or thing whose facing counts), not to the direction root: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} indefinite / kind anchor (`zalazun vehohel hewuhothodozel.` = Alazun sits on a dog's left), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract-sense anchor (`hewuhothodozem` on loyalty's left; rare, since an idea seldom has a facing), `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} named anchor (`hewuhothazozon`), `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the most recent matching anchor, inside an earlier lateral or alone, by ordinary pronoun rules (`zalazun vehohel hewuhothazozon. zahelan vehohel hahothazozor.` = Ahelan sits on Azozon's right). A bare direction word takes its ending on the direction itself: `gewuhol` west, `gabuhol` / `habuhol` up. Special pronoun anchors: `gewuhothuwen` my left, `gewuhothawan` your left, `gewuhothayan` our left. -->

As in [any word of several roots](/compounds#two-roots-one-word), the ordinary [word ending](/word-endings) goes on the last root. In a viewpoint lateral, that root is the viewpoint anchor (the person or thing whose facing counts), so the ending applies to the anchor, not to the direction root (DIR). Read it as you would on the anchor alone: with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the anchor is indefinite, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} it's the anchor's abstract sense, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names it, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes it. An idea rarely has a facing, so you will seldom need `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} here.

| Ageben | Use | English |
|--------|-----|---------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | indefinite / kind viewpoint anchor | left of a viewpoint |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | the anchor in its abstract sense | `hewuhothodozem` *on loyalty's left* |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | named viewpoint anchor | that named viewpoint’s left |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | resume the most recent matching viewpoint anchor in a `DIR th ANCHOR` compound, or the anchor alone when it is the latest match: ordinary [pronoun](/pronouns) rules | that viewpoint’s left |

With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the anchor is a named person, as in `hewuhothazozon`. With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} it's indefinite, any one of a kind, mentioned for the first time:

> `zalazun vehohel hewuhothodozel.`
>
> z-Alazun | v-sit | h-west-th-dog
>
> "Alazun sits on a dog's left."

Change the ending to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and `hewuhothodozer` is *on the dog's left*, the dog you already mentioned. The resume follows the ordinary [pronoun](/pronouns) rules: it points back to the most recent match. That match can be the person named alone, or the anchor inside an earlier viewpoint lateral, as here:

> `zalazun vehohel hewuhothazozon. zahelan vehohel hahothazozor.`
>
> z-Alazun | v-sit | h-west-th-Azozon . z-Ahelan | v-sit | h-east-th-←Azozon
>
> "Alazun sits on Azozon's left. Ahelan sits on their right." (Azozon's right)

A bare direction word has no anchor, so it still takes its ending on the direction itself: `gewuhol` *west*, `gabuhol` *up*. The next table sets those bare words beside a named anchor and the three special pronoun anchors.

<!-- cheat-sheet: roles -->
| Ageben | English |
|--------|---------|
| `gewuhol` | *west* (shared map) |
| `gewuhothazozon` | *Azozon’s left* |
| `gewuhothawan` | *your left* (listener facing) |
| `gewuhothuwen` | *my left* (speaker facing) |
| `gewuhothayan` | *our left* (shared facing) |
| `gabuhol` / `habuhol` | gravity *up* |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a harbor

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *boat* | `ubaval` | 🚤 |
| *island* | `alahel` | 🏝️ |
| *west* | `ewuhol` | ⬅️: west on the map, left on a face |
| *up* | `abuhol` | ⏫: away from the pull |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *down* | `oduhol` |
| *swim* | `vazuvol` |
| *walk* | `vowurol` |
| *run* | `veruvol` |
| *sit* | `vehohel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Ahelan, walk left.* (Azozon's left)

::: details Show answer
`yol vowurol zahelan hewuhothazozon.`

y-command | v-walk | z-Ahelan | h-west-th-Azozon
:::

**2.** *Azozon sits above the boat.*

::: details Show answer
`zazozon vehohel habuhol blubaval.`

z-Azozon | v-sit | [h-up | bl-boat]
:::

**3.** *Alazun sits west of the island.*

::: details Show answer
`zalazun vehohel hewuhol blalahel.`

z-Alazun | v-sit | [h-west | bl-island]
:::

**4.** *Ahelan runs. Azozon sits on Ahelan's left.*

::: details Show answer
`zahelan veruvol. zazozon vehohel hewuhothahelar.`

z-Ahelan | v-run . z-Azozon | v-sit | h-west-th-←Ahelan
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `yol vowurol zalazun hewuhol.`

::: details Show answer
y-command | v-walk | z-Alazun | h-west

*Alazun, walk west.*
:::

**2.** `zazozon vazuvol hoduhol blubaval.`

::: details Show answer
z-Azozon | v-swim | [h-down | bl-boat]

*Azozon swims under the boat.*
:::

**3.** `zazozon vehohel hewuhothalazur.`

::: details Show answer
z-Azozon | v-sit | h-west-th-←Alazun

*Azozon sits on Alazun's left.*
:::

**4.** `zalazun vazuvol hoduhol blalahel.`

::: details Show answer
z-Alazun | v-swim | [h-down | bl-island]

*Alazun swims under the island.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon sits on the boat's left.* `zazozon vehohel hewuhothel blubaval.` or `zazozon vehohel hewuhol blubaval.`

::: details Show answer
`zazozon vehohel hewuhothel blubaval.`

z-Azozon | v-sit | [h-west-th-landmark | bl-boat]

**`the`{data-form=form.wordMark.reachSeam+form.vowelSeries.front}** turns the arrow to the boat's own facing; bare `hewuhol` is *west of the boat*.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Alazun walks left.* (Alazun's own left) <!-- lint: error -->`zalazun vowurol hewuhol.`

::: details Show answer
`zalazun vowurol hewuhothalazur.`

z-Alazun | v-walk | h-west-th-←Alazun

A bare arrow word is the compass; for someone's left, add **`th`{data-form=form.wordMark.reachSeam}** and whose facing counts.
:::
