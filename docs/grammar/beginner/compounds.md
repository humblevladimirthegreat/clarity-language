---
band: beginner
checkpoint:
  path: 32
  status: exists
  setting: a hardware store
  introduces: >-
    Productive **`x`{data-form=form.wordMark.compoundSeam}** vs two words vs dictionary compound; look up listed stems (`ebaheha` / `ohelebora`); do not
    coin them. Live **`x`{data-form=form.wordMark.compoundSeam}** from parts (not a pre-joined bank row)
  notes: >-
    Not parser-family inventory as drills; not coining new dictionary compounds. Greeting bid is Intermediate
movedFrom:
  - from: /x-compounds.html
    note: Public URL after renaming x-compounds.md to compounds.md.
  - from: /compounds.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #compounds: 1 grammar row cite (src/grammar/)
- #two-roots-one-word: 2 construction homes, 2 interpreter classes, 11 grammar row cites (src/grammar/)
- #words-you-look-up-not-build: 11 grammar row cites (src/grammar/)
- #one-thing-or-two: 8 grammar row cites (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- compounds.md
-->

# Compounds
<a id="x-compounds"></a>
<a id="compound-parser"></a>

English names many things by putting two words together (*peanut butter*, *doorbell*). Ageben can put two roots in one word too: the word has one role letter in front, and its last letter (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) is the ending of the whole word. If the dictionary lists the word, you look it up, and it has no `x`{data-form=form.wordMark.compoundSeam}; if it doesn't, you can build the word yourself by putting `x`{data-form=form.wordMark.compoundSeam} between the two roots. When you mean two things, you write two words.


### Two roots, one word
<!-- Agent summary: two roots in one word with `x`{data-form=form.wordMark.compoundSeam} between them = one thing: one role letter in front, one ending for the whole word, on the last root, as in any word of several roots; no ending on the root before `x`{data-form=form.wordMark.compoundSeam} (`uwedal` + `ubudal` → `zuwedaxubudal` = peanut butter). The last root = the kind of thing; the root before `x`{data-form=form.wordMark.compoundSeam} specifies it (its field, an extra label): `zodozexohahal` = a dog house, `zohahaxodozel` = a house dog. The word fills one role under any role letter: `zazozon dodozexohahal vayebel.` = Azozon sees a dog house; `gagamaxolamal` = in love (the crush kind). Two names join the same way: `zazozoxalazun` = one person. Not this: a role compound (`zwuzeduyol`: opens with `w`{data-form=form.wordMark.roleMarker}, a reach vowel and a part consonant; only a noun inside its stem takes `x`{data-form=form.wordMark.compoundSeam}, before the event: `zwuzodozexowurol veruvol.` = someone who walks dogs runs, `zwozodozexowurol` = a dog walker; the noun's part in the event is open, exact part → a hook or a second sentence); a word that starts with `x`{data-form=form.roleLetter.joiner} (continues the speech move); mid-word `th`{data-form=form.wordMark.reachSeam} (the second piece is your view: `guwathal`). Cue: `x`{data-form=form.wordMark.compoundSeam} ≈ plus. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #two-roots-one-word | rows 4441dc050cd6 | prose 15f051d71c42 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/compounds.ts)
row word.family.x | word | allowed
  slot: *
  reads: structure | key wordFamily:x
  accept: zazozon dodozexohahal vayebel.
  teach: zazozon dodozexohahal vayebel. ; gagamaxolamal
row word.xFamily.compound | word | allowed
  template: [word] PoS:z|d|b|v|g|w|h|th|y|x? ROOT:root x:x ROOT:root ((x:x ROOT:root))* ending:l|m|n|r|ln plural:x?
  reads: label | key xFamily:compound
  solve: fn Translator.finish
  also cites: compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#two-roots-one-word, compounds.md#one-thing-or-two, compounds.md#one-thing-or-two, proper-names.md#multipart-names, compound-families.md#families-by-shape, compound-families.md#families-by-shape, compound-families.md#ordinary-compound-order, compound-families.md#ordinary-compound-order, compound-families.md#ordinary-compound-order, compound-families.md#which-family-is-this, compounds.md#one-thing-or-two, proper-names.md#multipart-names, compound-families.md#families-by-shape, compound-families.md#ordinary-compound-order, compound-families.md#which-family-is-this
  accept: zazozon dodozexohahal vayebel.
  teach: zazozon dodozexohahal vayebel. ; zazozon duwedaxubudal vumewel. ; gagamaxolamal ; zaloxolowon vowurol. ; zuwedaxubudal ; yazozoxalazun. ; zahelan duwedaxubudaxagedel vayebel. ; zogudaxedudaxowulan
  reject: zuwedalxubudal
-->

English often names one thing with two words (*peanut butter*), or joins two names with a hyphen. In Ageben you write both roots in one word and put `x`{data-form=form.wordMark.compoundSeam} between them. The word still has one [role letter](clause.md) at the front, for its part in the sentence, and one [ending](word-endings.md) for the whole word: **the ending goes on the last root**, as on any word with more than one root. The root before `x`{data-form=form.wordMark.compoundSeam} is written without an ending: `uwedal` *peanut* and `ubudal` *butter* make `uwedaxubudal`. (cue: `x`{data-form=form.wordMark.compoundSeam} ≈ plus: two pieces make one word)

> `zuwedaxubudal`
>
> z-peanut-x-butter
>
> "peanut butter"

The last root is the kind of thing, and the root before `x`{data-form=form.wordMark.compoundSeam} specifies it, by its field or by an extra label. Peanut butter is a butter. English orders *dog house* and *house dog* the same way, and swapping the roots changes which thing you mean:

> `zodozexohahal`
>
> z-dog-x-house
>
> "a dog house"

> `zohahaxodozel`
>
> z-house-x-dog
>
> "a house dog"

The whole word fills one role in the sentence, like any other word. Here the dog house is the direct object, so the word starts with `d`{data-form=form.roleLetter.object}:

> `zazozon dodozexohahal vayebel.`
>
> z-Azozon | d-dog-x-house | v-see
>
> "Azozon sees a dog house."

The roots don't have to name objects. Under `/ɡ/`, the adjective letter, two feelings make one describing word, love of the crush kind:

> `gagamaxolamal`
>
> g-crush-x-love
>
> "in love" (the crush kind)

Two names join the same way: `zazozoxalazun` is one person, *Azozon-Alazun*.

A [role compound](roles.md#role-compounds) is not built with `x`{data-form=form.wordMark.compoundSeam}, but a noun that specifies its event goes inside the stem, before the event and joined to it with `x`{data-form=form.wordMark.compoundSeam}: `zwuzodozexowurol` is *someone who walks dogs* (the doer of *dog-walking*), and with the reach vowel `o`{data-form=form.vowelSeries.back}, `zwozodozexowurol` is *a dog walker*. The noun's part in the event is as open as in English (*dog walker*, *coffee maker*). For an exact part, use a [hook](hooks.md#extra-noun), the short word before a `/b/` noun that does the job of an English preposition, or a second sentence.

> `zwuzodozexowurol veruvol.`
>
> z-episode-agent-dog-x-walk | v-run
>
> "Someone who walks dogs runs."

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| full root `x`{data-form=form.wordMark.compoundSeam} full root | two roots, one word | `zuwedaxubudal` *peanut butter* | `x`{data-form=form.wordMark.compoundSeam} ≈ plus |

**Not the same job as:**

| Form | What it does instead |
|------|----------------------|
| a [role compound](roles.md#role-compounds) (`zwuzeduyol` *someone who teaches*) | names someone from an event. It opens with `w`{data-form=form.wordMark.roleMarker}, a reach vowel, and a part consonant; only a noun inside its stem takes `x`{data-form=form.wordMark.compoundSeam} (`zwuzodozexowurol` *someone who walks dogs*, above) |
| a word that *starts* with `x`{data-form=form.roleLetter.joiner} | [keeps the same speech move going](speech-moves.md#continue-x), as `xahom` *therefore* does in `zodozel vowurol. xahom zogozel veruvol.`; that `x`{data-form=form.roleLetter.joiner} is the word's first letter, and it joins no roots |
| mid-word `th`{data-form=form.wordMark.reachSeam} | the [stance](clause.md#stance-th) letter joins two pieces when the second is *your view* of the first and not more of the same thing, such as a sake and how something stands toward it ([sakes](sakes.md): `guwathal`). `x`{data-form=form.wordMark.compoundSeam} adds a root, and `th`{data-form=form.wordMark.reachSeam} adds how you see it (cue: `th`{data-form=form.wordMark.reachSeam} ≈ *think*) |

### Words you look up, not build
<a id="dictionary-compounds"></a>
<!-- Agent summary: dictionary word = a word of two full roots listed as one entry: look it up; role letter + the entry's ending, as on any word (`zoheleboral` = a doorbell). Inside, the left root keeps its own ending, and that ending is the join: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense (`ohel` + `eboral` → `oheleboral`; `anal` + `ayebel` → `analayebel` = read), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense (`anam` + `urewel` → `anamurewel` = technology). Last letter = ending of the whole entry. Right root = the kind of thing, so the word keeps that root's tail (`eboral`, `oheleboral`: `ra`{data-form=form.letter.approximant+form.letter.openVowel}). A few entries end in a bare tail in place of a second root and have no join letter (`zebahehal` = bedroom: `ebahe` *bed* + `ha`{data-form=form.letter.glottalFricative+form.letter.openVowel}). A dictionary word exists → prefer it: the entry names the familiar kind; a hand-built `x`{data-form=form.wordMark.compoundSeam} word is correct too and says only the literal pairing (`zohexeboral` = a bell on a door); pairing not in the dictionary → join with `x`{data-form=form.wordMark.compoundSeam} or use two words. Dictionary words (join letter, bare tail) are looked up, never built: `x`{data-form=form.wordMark.compoundSeam} is the one way to build a compound. Cue: `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ meaning. -->

English *doorbell*, *raincoat* and *textbook* are each one word made from two. Ageben has each of them as a **dictionary word**, a word of two full roots that the dictionary lists as one entry. You look the word up rather than making it on the spot by putting `x`{data-form=form.wordMark.compoundSeam} between *door* and *bell*. In a sentence you add a role letter in front and keep the entry's ending, the same way you do for *dog* or *hammer*.

> `zoheleboral`
>
> z-doorbell
>
> "a doorbell"

Inside the spelling you can still see both roots: `ohel` *door* and `eboral` *bell* make `oheleboral`. The left root keeps its own [word ending](word-endings.md), and that ending joins it to the right root, where a word you build has `x`{data-form=form.wordMark.compoundSeam}. The last letter is still the ending of the whole entry.

From the join letter you can read which sense of the left root the word uses. It's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for the everyday sense, as with the door, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the abstract sense. The root `ana` has both, `anal` *book* and `anam` *knowledge*, and each is the left piece of a dictionary word: `analayebel` *read* is `anal` and `ayebel` *eye*, and `anamurewel` *technology* is `anam` and `urewel` *wrench*.

The right root names what kind of thing the word is (a doorbell is a bell), so the word keeps that root's [tail](/root-tails#root-tails), the two letters before the ending that hint at its kind and job. `eboral` and `oheleboral` both have `ra`{data-form=form.numberMarker.plus} there.

A few dictionary words end in a bare tail in place of a second root, and those have no join letter. `zebahehal` *bedroom* is the root `ebahe` (`ebahel` *bed*), then the tail `ha`{data-form=form.letterName.glottalFricative}, then the ending. You look these up like any other dictionary word.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `zoheleboral` | door `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} bell | doorbell | left piece everyday |
| `zuzahalanal` | school `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} book | textbook | left piece everyday |
| `zerulalogobal` | rain `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} coat | raincoat | left piece everyday |
| `…m…` | left root in its [abstract](word-endings.md#abstract-m) sense | same two roots, join `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ meaning |

When the dictionary has the word, prefer it. The entry names the familiar kind, while a word you build with `x`{data-form=form.wordMark.compoundSeam} says only the literal pairing: `zohexeboral` is *a bell on a door*, any bell that happens to hang there. That word is correct too, and it's the one to use when the literal pairing is what you mean. If the pairing is not in the dictionary, either join the roots with `x`{data-form=form.wordMark.compoundSeam} (`zuwedaxubudal` *peanut butter*) or use two words.

A dictionary word is looked up, never built. Its join letter and its bare tail come with the entry, and you can't use them to make a word of your own, so `x`{data-form=form.wordMark.compoundSeam} is the one way to build a compound yourself.

### One thing or two?
<a id="compound-vs-separate"></a>
<!-- Agent summary: count the things you mean. Two things → two words; *and* between them → a join closing the list (`zohowel zurewel zam` = a hammer and a wrench); one thing → one word with `x`{data-form=form.wordMark.compoundSeam} (`zuwedaxubudal`); one familiar kind already in the dictionary → that entry, no `x`{data-form=form.wordMark.compoundSeam} (`zerulalogobal` = raincoat, `zoheleboral` = doorbell). Contrast: `zazozon duwedaxubudal vumewel.` = Azozon finds peanut butter vs `zazozon duwedal dubudal dal vumewel.` = Azozon finds a peanut and butter; `zazozoxalazun vowurol.` = one person walks vs `zazozon zalazun zal vowurol.` = two people walk. A property is an adjective after the noun, not a second root (`zodozel gobulol` = a blue dog). Someone named from an event (*someone who teaches*) → a role compound. -->

Ask how many things you mean. *A hammer and a wrench* is two tools, so it's two Ageben words, and *and* is a [join](joins.md) after them, the word after a list that says how its items combine. *Peanut butter* is one food, so it's one word. The same two roots can go either way:

> `zazozon duwedaxubudal vumewel.`
>
> z-Azozon | d-peanut-x-butter | v-find
>
> "Azozon finds peanut butter."

> `zazozon duwedal dubudal dal vumewel.`
>
> z-Azozon | [d-peanut | d-butter | d-and] | v-find
>
> "Azozon finds a peanut and butter."

Two names work the same way. Joined with `x`{data-form=form.wordMark.compoundSeam} they name one person, and as two words with a join they name two people: `zazozoxalazun vowurol.` is *Azozon-Alazun walks*, and `zazozon zalazun zal vowurol.` is *Azozon and Alazun walk*.

One thing doesn't always take an `x`{data-form=form.wordMark.compoundSeam}. *A raincoat* is one thing, but that word is already in the dictionary, so you use the entry: `zerulalogobal`. *A blue dog* is one thing with a property, and a property is an adjective after the noun: `zodozel gobulol`.

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| two words | two things, or a property already marked another way | `zohowel zurewel zam` *a hammer and a wrench*; `zodozel gobulol` *a blue dog* (`/ɡ/`) | |
| `x`{data-form=form.wordMark.compoundSeam} in the middle | one thing; you can still hear both roots | `gagamaxolamal` *in love* (the crush kind); `zuwedaxubudal` *peanut butter*; `zazozoxalazun` (one person) | `x`{data-form=form.wordMark.compoundSeam} ≈ plus |
| dictionary word | one familiar kind, listed as a single entry | `zerulalogobal` *raincoat*; `zoheleboral` *doorbell* | in the dictionary, no `x`{data-form=form.wordMark.compoundSeam} |

**Related form:** to name someone from an event (*someone who teaches*, or with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} *the one teaching*), use a [role compound](roles.md#role-compounds).

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a hardware store

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *doorbell* | `oheleboral` | 🚪🔔 door **-l** bell |
| *raincoat* | `erulalogobal` | 🌧️🧥 rain **-l** coat |
| *wrench* | `urewel` | 🔧 |
| *saw* | `ozowul` | 🪚 |
| *wood* | `ulol` | 🪵 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *hammer* | `ohowel` |
| *bell* | `eboral` |
| *door* | `ohel` |
| *find* | `vumewel` |
| *see* | `vayebel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *a bell and a doorbell*

::: details Show answer
`zeboral zoheleboral zal`

[z-bell | z-doorbell | z-and]
:::

**2.** *a hammer and a wrench* (and possibly more)

::: details Show answer
`zohowel zurewel zam`

[z-hammer | z-wrench | z-and.open]
:::

**3.** *Alazun finds a raincoat and a doorbell.*

::: details Show answer
`zalazun derulalogobal doheleboral dal vumewel.`

z-Alazun | [d-raincoat | d-doorbell | d-and] | v-find
:::

**4.** *Ahelan finds a raincoat.*

::: details Show answer
`zahelan derulalogobal vumewel.`

z-Ahelan | d-raincoat | v-find
:::

**5.** *Azozon-Alazun* (one person)

::: details Show answer
`zazozoxalazun`

z-Azozon-x-Alazun
:::

**6.** *Alazun sees wood.*

::: details Show answer
`zalazun dulol vayebel.`

z-Alazun | d-wood | v-see
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun doheleboral vumewel.`

::: details Show answer
z-Alazun | d-doorbell | v-find

*Alazun finds a doorbell.*
:::

**2.** `zulol zozowul zal`

::: details Show answer
[z-wood | z-saw | z-and]

*wood and a saw* (two things)
:::

**3.** `zahelan duloxozowul vayebel.`

::: details Show answer
z-Ahelan | d-wood-x-saw | v-see

*Ahelan sees a wood saw.*
:::

**4.** `zurewel zeboral zam`

::: details Show answer
[z-wrench | z-bell | z-and.open]

*a wrench and a bell* (and possibly more)
:::

**5.** `zazozon dohexeboral vayebel.`

::: details Show answer
z-Azozon | d-door-x-bell | v-see

*Azozon sees a bell on a door.* (any bell hanging there, not a doorbell)
:::

**6.** `zahelan dohowexurewel vumewel.`

::: details Show answer
z-Ahelan | d-hammer-x-wrench | v-find

*Ahelan finds a hammer-wrench.* (one tool)
:::

#### Pick one {#beginner-pick-one}

**1.** *a wood saw* `zuloxozowul` or `zozowuxulol`

::: details Show answer
`zuloxozowul`

z-wood-x-saw

The last root is the kind of thing (a saw); the root before **`x`{data-form=form.wordMark.compoundSeam}** says which kind.
:::

#### Fix it {#beginner-fix-it}

**1.** *a doorbell* <!-- lint: error -->`zohexeboral`

::: details Show answer
`zoheleboral`

z-doorbell

`zohexeboral` is a correct word, but it says only the literal pairing, *a bell on a door*. *Doorbell* is a dictionary word that names the familiar kind, so prefer it here.
:::
## See also

- `x`{data-form=form.roleLetter.joiner} at the start of a word (keep going): [Continue (`/x/`): keep the same speech move](speech-moves.md#continue-x)
- How `x`{data-form=form.wordMark.compoundSeam} sits in the word shape: [Phonotactics (word shape)](/phonotactics#phonotactics)
- [Ability and incapability](can-and-cant.md#ability) / [Sakes](sakes.md) / [Role compounds](roles.md) / [Numeric prefixes](/numeric-derivation)
- Conversation length: [saying how long you can talk](/conversation-length#conversation-length); bare hello: [Greeting](word-endings.md#greeting)
- Extra-noun fuse on a citation: [Hook compounds (cite + extra-noun hook)](/hook-compounds#hook-compounds)
