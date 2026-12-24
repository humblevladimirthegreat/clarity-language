---
band: advanced
checkpoint:
  path: 109
  status: exists
  setting: a family reunion
  introduces: >-
    Ordinal generations: digitful exponent **`eK`** / **`e-K`** on **`#`** / **`#-`** counting on `/x/`; kin numbers, the
    digit as closeness, with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} anchor; the kin noun on `/z/` `/d/` `/b/` and its endings
  notes: Recycle end-relative **`#-`** from `stacked-markers.md` on `/x/` and ordinary ranks for birth order
movedFrom:
  - from: /generations.html#ordinal-generation
    to: generation-counting
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (2): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #generation-counting: 1 construction home, 13 grammar row cites (src/grammar/)
- #kin-generations: 1 construction home, 2 rejections, 22 grammar row cites (src/grammar/)
- #kin-nouns: 11 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- generations.md
-->

# Generations {#generations}

A rank number with an exponent says how many generations up or down something is from the one in focus. In an outline it finds a point on another level. In a family it names a relative: *parent*, *cousin* and *great-aunt* are one number word each, and that word can be the noun by itself.

### Counting inside one level {#generation-counting}
<!-- Agent summary: an exponent with digits on a rank number (`#` / `ro`{data-form=form.numberMarker.rank} from the start, `#-` / `ruo`{data-form=form.numberMarker.rankFromEnd} from the end) = a generation, not a power of ten (`g+3e2` = 300; `x#3e2` = 3rd point two levels deeper): how many generations from the outline point, version, or person in focus. `eK` = K steps deeper (nested deeper, descendants); `e-K` = K steps up (enclosing layer, ancestors). The role letter picks the mantissa's job: on `/x/` `/h/` `/v/` `/y/` it counts members of that generation; on `/ɡ/` `/z/` `/d/` `/b/`, and on `/y/` with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, it says how close the relative is (#kin-generations). Counting: mantissa = which member of that generation, from the start or the end; no mantissa = the generation as a whole (before a digitless exponent the mantissa picks the kind of value instead: special-values.md#infinity-zero-and-hyperbole). Spoken like any exponent: `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} + exponent digits, then `ya`{data-form=form.numberWord.exponentEnd} + mantissa (`x#3e2` = `xrowadoyagel`, `x#3e-2` = `xrowudoyagel`); no mantissa → no `ya`{data-form=form.numberWord.exponentEnd} (`xrowadol`). Exponent omitted = the focus's own level (`xrogel` 3rd point, `xruogel` 3rd from the end); `e0` names the current level outright: usually redundant (`x#3e0`), needed with no mantissa (`xrowamol` the point or points on the current level; a rank with no digits, `grol`, = only *some rank*). `/h/`, `/v/`, `/y/` the same when the series comes in levels; plain count of occasions → `h#N`. Comma vs exponent on a rank: a comma = an absolute address, a place within a place (`g#2,3` seat 2 in row 3; digitless-exponents.md#nested-rank); an exponent = steps from the point in focus. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #generation-counting | rows 44c584c34dda | prose 05857dd86906 | confirmed by agent 2026-12-24, prose changed
rows: 1 (src/grammar/numbers/generations.ts)
row number.generation | word | allowed
  slot: x|h|v family number body(markers ro, digits 0, special, exponent) ; x|h|v family number body(markers ro|ruo, tails none, digit 0.., exponent) ; y family number !-n body(markers ro, digits 0, special, exponent) ; y family number !-n body(markers ro|ruo, tails none, digit 0.., exponent)
  also cites: generations.md#generation-counting, generations.md#generation-counting
  accept: x#3e2 zalazun veruvol.
  teach: x#3e2 zalazun veruvol. ; x#3e-2 zalazun veruvol.
  reject: xrowamoyal zalazun veruvol.
-->

English counts inside one level of an outline: *the 3rd sub-sub-point*. In Ageben you say that with one rank number, counted from the start (`#` / `ro`{data-form=form.numberMarker.rank}) or from the end (`#-` / `ruo`{data-form=form.numberMarker.rankFromEnd}), and you give it an exponent with digits. On a rank number the exponent is not a power of ten. It says how many generations away the level is from the point, version, or person in focus, so the one number word says both which level you mean and which member of it.

Compare an amount with a rank. On an amount, `e2` multiplies by a hundred, so `g+3e2` is 300. On a rank, `x#3e2` is the third point two levels deeper.

The exponent's sign gives the direction. `eK` names the generation K steps deeper: points nested deeper in an outline, or descendants in a family. `e-K` names the generation K steps up: the enclosing layer, or ancestors. In this pair, watch the sign of the exponent:

> `x#3e2 zalazun veruvol.`
>
> 🔊 `xrowadoyagel zalazun veruvol.`
>
> x-#3e2 | z-Alazun | v-run
>
> "Third point, two levels down: Alazun runs."

> `x#3e-2 zalazun veruvol.`
>
> 🔊 `xrowudoyagel zalazun veruvol.`
>
> x-#3e-2 | z-Alazun | v-run
>
> "Third point, two levels up: Alazun runs."

You say the exponent the way you say [any exponent](/digitless-exponents#exponents), before the other digits: `wa`{data-form=form.numberWord.exponentUp} for a positive one or `wu`{data-form=form.numberWord.exponentDown} for a negative one, then the exponent's digits, then `ya`{data-form=form.numberWord.exponentEnd}, then the ordinary digits (the mantissa). That makes `xrowadoyagel` `x`{data-form=form.roleLetter.joiner} + `ro`{data-form=form.numberMarker.rank} + `wa`{data-form=form.numberWord.exponentUp} `do`{data-form=form.digit.two} + `ya`{data-form=form.numberWord.exponentEnd} + `ge`{data-form=form.digit.three} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. With no mantissa there's no `ya`{data-form=form.numberWord.exponentEnd} either, as in `xrowadol`.

The mantissa does one of two jobs, and which one depends on the role letter. On a letter that names or describes a person or a thing, it says how close a relative is, and on every other letter it counts:

| Role letter | What the mantissa says |
|-------------|------------------------|
| `/x/`, `/h/`, `/v/`, `/y/` | which member of that generation, counted from the start or the end (*the 3rd sub-sub-point*) |
| `/ɡ/`, `/z/`, `/d/`, `/b/`, and `/y/` with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | how close the relative is (*a parent*, *an aunt or uncle*) |

These are the counting forms. The first four rows stay on the focus's own level, and the others go to another one.

<!-- cheat-sheet: numbers -->
| Form | Reading |
|------|---------|
| **`x#3`** | 3rd point of the current level, from the start |
| **`x#-3`** | 3rd point of the current level, from the end |
| **`x#3e0`** | 3rd point of the current level, with the exponent written out (generation 0) |
| **`x#e0`** | the point or points on the current level, as a whole |
| **`x#3e2`** | 3rd point two levels deeper (a sub-sub-point) |
| **`x#3e-2`** | 3rd point two levels up |
| **`x#-1e2`** | last point two levels deeper, counted from the end |
| **`x#e2`** | the points two levels deeper, as a whole |

Leave the exponent off for the focus's own level: `xrogel` is the 3rd point on it, and `xruogel` the 3rd from the end. Writing `e0` says *current level* outright. On `x#3e0` that's usually redundant, but with no mantissa the exponent is the only thing the number states, so there you write it: `xrowamol` is the current level, where a rank with no digits at all, such as `grol`, is only *some rank*.

On `/h/`, `/v/`, and `/y/`, generations work the same way when the series comes in levels (*for the 3rd time at level +2*, *place 3rd at level +2*, …). For a plain count of occasions, use `h#N`.

A comma in a rank does a different job. `g#2,3` is [a place within a place](/digitless-exponents#nested-rank), seat 2 in row 3, and it names that seat wherever the focus is. An exponent counts steps from the point in focus instead: `x#3e2` is two levels below the current point, and `xrowamol` is the current level itself.

### Kin {#kin-generations}
<!-- Agent summary: kin number = one number word for any blood relative: exponent = generation, mantissa = closeness, counted outward from the closest of that generation; no mantissa = 1 = the closest (`growubayabal` = `growubal`). Closest: `growudol` grandparent, `growubal` parent, `growamol` sibling, `growabal` child, `growadol` grandchild; 2: `growudoyadol` great-aunt / great-uncle, `growubayadol` aunt / uncle, `growamoyadol` first cousin, `growabayadol` niece / nephew, `growadoyadol` sibling's grandchild; 3: `growudoyagel` grandparent's first cousin, `growubayagel` parent's first cousin, `growamoyagel` second cousin, `growabayagel` first cousin's child, `growadoyagel` first cousin's grandchild. Closeness rule: go up from the person to the ancestor shared with the relative, then down to the relative; the smaller step count plus one = closeness (aunt: 2 up, 1 down → 2). In the person's own generation the two counts are equal and nothing is added (sibling 1, first cousin 2). It goes on past 3. Whose relative → that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number: `zalazun growamol blazozon vowurol.`; `zeyelx growubal blalazun vehohel.` parents / `zeyelx growabal blalazun vehohel.` children. Cue: the number says how far away in the family; `/b/` says from whom. No `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject → each member is that relative of the others: `zazozon zalazun zal growamol.` Birth order → ordinary rank right before the kin number, counted among those relatives (`zohoyol grodol growabal blazozon` 2nd child; `grobal` eldest, `gruobal` youngest). No reading for a count from the end (`#-` / `ruo`{data-form=form.numberMarker.rankFromEnd}) or a digit `0` on a kin number: no relative is the farthest, none closer than the closest. In-law → through the spouse: `growubal blovobuyel gohuyam blazozon`. Anything whose generations branch reads the same way (versions of a document: `growubal` the version this one was made from). Friends, bosses and other non-kin relations → not these forms, since they are not generations. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #kin-generations | rows a24d93e395ce | prose ecbe1c921f4c | first stamp by agent 2026-12-24
rows: 3 (src/grammar/numbers/generations.ts)
row number.kin | word | allowed
  slot: g|z|d|b family number body(markers ro, digits 0, special, exponent) ; g|z|d|b family number body(markers ro, tails none, digit 1.., exponent) ; y family number -n body(markers ro, digits 0, special, exponent) ; y family number -n body(markers ro, tails none, digit 1.., exponent)
  also cites: generations.md#kin-generations, generations.md#kin-generations, generations.md#kin-nouns, generations.md#kin-nouns
  accept: zalazun growamol blazozon vowurol.
  teach: zalazun growamol blazozon vowurol. ; zalazun g#2e-1 blazozon vowurol. ; zazozon zalazun zal growamol. ; zohoyol grodol growabal blazozon vowurol. ; growubayabal ; zrowubal vowurol. ; zeyel growubal blazozon vowurol. ; zalazun growamom blazozon. ; zrowuban vowurol. ; yrowuban ; zalazun g@#2e-1 vowurol. ; zrowubal vowurol. zrowubar vehohel.
  reject: zalazun growamoyal vowurol.
row number.reserved.kinFromEnd | word | open | rejects kinFromEnd
  slot: g|z|d|b family number body(markers ruo, tails none, digit 0.., exponent) ; y family number -n body(markers ruo, tails none, digit 0.., exponent)
  note: The digit of a kin number is a closeness, and there is no farthest relative to count back from.
  advice: For birth order, put an ordinary rank before the kin number (`zohoyol gruobal growabal blazozon`, the youngest child). On `/x/`, `/h/` and `/v/` the count from the end stays (`x#-1e2`).
  accept: x#-1e2 zalazun veruvol.
  reject: zalazun g#-1e0 blazozon vowurol.
row number.reserved.kinZero | word | open | rejects kinZero
  slot: g|z|d|b family number body(markers ro, digit 0, exponent) ; y family number -n body(markers ro, digit 0, exponent)
  note: The digit of a kin number is a closeness, and none is closer than 1.
  advice: Leave the digit out for the closest relative (`growamol`, a sibling). On `/x/`, `/h/` and `/v/` the zeroth member stays (`x#0e0`).
  also cites: special-values.md#zero-exponent
  accept: x#0e0 zalazun veruvol.
  reject: zalazun g#0e0 blazozon vowurol.
-->

English has a separate word for each relative: *parent*, *cousin*, *great-aunt*. In Ageben a **kin number** names any blood relative by two things, the generation and how close the relative is. That lets you name a relative that English needs a whole phrase for, such as a grandparent's first cousin, with the same two counts.

The exponent is the generation, one step up for parents and one step down for children. The other digit, the mantissa, is the closeness, counted outward from the closest relatives of that generation. With no digit, the number names the closest.

<!-- cheat-sheet: numbers -->
| Generation | Closest (no digit) | 2 | 3 |
|------------|--------------------|---|---|
| two up | `growudol` grandparent | `growudoyadol` great-aunt or great-uncle | `growudoyagel` grandparent's first cousin |
| one up | `growubal` parent | `growubayadol` aunt or uncle | `growubayagel` parent's first cousin |
| the same | `growamol` sibling | `growamoyadol` first cousin | `growamoyagel` second cousin |
| one down | `growabal` child | `growabayadol` niece or nephew | `growabayagel` first cousin's child |
| two down | `growadol` grandchild | `growadoyadol` sibling's grandchild | `growadoyagel` first cousin's grandchild |

To say whose relative it is, put that person in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after the number. (cue: the number says how far away in the family; `/b/` says from whom)

> `zalazun growamol blazozon vowurol.`
>
> [z-Alazun | [g-#-e0 | bl-Azozon]] | v-walk
>
> "Alazun, Azozon's sibling, walks."

The next two sentences name different generations of one family. Watch the syllable after `ro`{data-form=form.numberMarker.rank}: `wu`{data-form=form.numberWord.exponentDown} starts a negative [exponent](/digitless-exponents#exponents), one step up, and `wa`{data-form=form.numberWord.exponentUp} a positive one, one step down.

> `zeyelx growubal blalazun vehohel.`
>
> [z-person-x | [g-#-e-1 | bl-Alazun]] | v-sit
>
> "Alazun's parents sit."

> `zeyelx growabal blalazun vehohel.`
>
> [z-person-x | [g-#-e1 | bl-Alazun]] | v-sit
>
> "Alazun's children sit."

Add a digit and you go outward in the same generation. The parents are the closest one step up, and the next ones out are the parents' siblings:

> `zalazun g#2e-1 blazozon vowurol.`
>
> 🔊 `zalazun growubayadol blazozon vowurol.`
>
> [z-Alazun | [g-#2e-1 | bl-Azozon]] | v-walk
>
> "Alazun, Azozon's aunt or uncle, walks."

One rule gives every cell of the table, and it goes on past 3. Go up from the person to the ancestor they share with the relative, then down to the relative, and take the smaller of the two step counts, plus one. For an aunt you go two steps up, to the grandparent, and one step down, so the smaller count is one and the closeness is 2.

In the person's own generation the two counts are the same and you add nothing, because nobody is their own relative and the count starts at siblings. A sibling is one step up and one down, which makes the closeness 1, and a first cousin is two up and two down, which makes it 2.

A closeness of 1 may be written out, and it changes nothing: `growubayabal` is a parent, as `growubal` is.

With no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word after a joined subject, each member is that relative of the others.

> `zazozon zalazun zal growamol.`
>
> [z-Azozon | z-Alazun | z-and | g-#-e0]
>
> "Azozon and Alazun are siblings."

A kin number also names other things whose generations branch, such as the versions of a document: `growubal` is the version this one was made from, and `growubayadol` is another version made from the one that version was made from.

For birth order, put an ordinary rank right before the kin number. It counts only the relatives that number names, so `grobal` in that place is the eldest and `gruobal` the youngest.

> `zohoyol grodol growabal blazozon vowurol.`
>
> [z-child | g-2nd | [g-#-e1 | bl-Azozon]] | v-walk
>
> "Azozon's second child walks."

A kin number has no count from the end, because there is no farthest relative to count back from, and no digit `0`, because nobody is closer than the closest.

An in-law is a relative of the spouse, so the spouse goes in the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word: `zalazun growubal blovobuyel gohuyam blazozon.` is *Alazun is the parent of Azozon's spouse.*

**Compare with:** friends, bosses, and other non-kin relations are not generations, so these forms do not name them.

### A relative as the noun {#kin-nouns}
<!-- Agent summary: kin number on `/z/` `/d/` `/b/` = the relative as the noun (`zrowubal vowurol.` a parent walks); a plain number there stays an amount (`zragel vezuvel.`). Whose stays unsaid, never the speaker's by default; whose → a noun or name first, kin number on `/ɡ/` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zeyel growubal blazozon`): a kin noun hosts no `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. No `-x`{data-form=form.pluralMark.plural}: several = `zeyelx growubal blalazun`. Endings: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} that relative as the family counts it, adoption included; `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} someone in that place who isn't strictly that relative (step-parent, *like a sibling*: `zalazun growamom blazozon.`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the name you call them by (`zrowuban` Mom / Dad), a title after a name (`zalazun growubayadon` Aunt / Uncle Alazun), the call on `/y/` (`yrowuban`; on `/y/` with any other ending the number is a shouted place); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the relative already mentioned (`zrowubar`). -->

English says *a parent walks* with a noun of its own. A kin number does that on `/z/`, `/d/`, or `/b/`, with no *person* word in front:

> `zrowubal vowurol.`
>
> z-#-e-1 | v-walk
>
> "A parent walks."

A plain number in the same place is still an amount: `zragel vezuvel.` is *Three are sleeping.* The exponent is what makes the word a relative.

The sentence leaves open whose parent it is, and the listener does not take it as yours. To say whose, put a noun or a name first, then the kin number on `/ɡ/` with its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word. A noun never takes a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of its own, and a kin number on `/z/` is a noun.

> `zeyel growubal blazozon vowurol.`
>
> [z-person | [g-#-e-1 | bl-Azozon]] | v-walk
>
> "Azozon's parent walks."

A kin number takes no `-x`{data-form=form.pluralMark.plural}, as no number does. For several relatives, put the plural on the noun: `zeyelx growubal blalazun`.

The four endings do what they do on [every number](/number-markers#number-endings):

| Ending | On a kin number | Example |
|--------|-----------------|---------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | that relative, as the family counts it, adoption included | `growubal` *parent* |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | someone in that place who isn't strictly that relative | `growubam` *step-parent*, *foster parent* |
| `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | the name you call that relative by | `zrowuban` *Mom*, *Dad* |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | the relative you already mentioned | `zrowubar` *that parent* |

On an amount, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} says *about*. On a kin number it says that someone is about that relative to you, such as a friend who is like a sibling:

> `zalazun growamom blazozon.`
>
> z-Alazun | [g-#-e0.about | bl-Azozon]
>
> "Alazun is like a sibling to Azozon."

With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the number is a name, and it's the same name for *Mom* and for *Dad*:

> `zrowuban vowurol.`
>
> z-#-e-1.named | v-walk
>
> "Mom walks." / "Dad walks."

To call that person, put the name on `/y/`: `yrowuban` is *Mom!* or *Dad!* On `/y/` only `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is a relative, and with another ending the number is a place you call out, as `yrodol` is. After someone's name, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes a title, as `grodon` does in *Alazun the Second*:

> `zalazun g@#2e-1 vowurol.`
>
> 🔊 `zalazun growubayadon vowurol.`
>
> [z-Alazun | g-#2e-1.named] | v-walk
>
> "Aunt Alazun walks." / "Uncle Alazun walks."

And `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points back:

> `zrowubal vowurol. zrowubar vehohel.`
>
> z-#-e-1 | v-walk . z-←#-e-1 | v-sit
>
> "A parent walks. That parent sits."

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a family reunion

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *child* | `ohoyol` | 🧒 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *cake* | `egodel` |
| *dance* | `vudurol` |
| *doughnut* | `ededel` |
| *eat* | `vozedal` |
| *hug* | `vahuyal` |
| *laugh* | `valamal` |
| *person* | `eyel` |
| *sing* | `vozuyel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *A grandparent sings.*

::: details Show answer
`zrowudol vozuyel.`

z-#-e-2 | v-sing
:::

**2.** *Alazun hugs Ahelan's aunt or uncle.*

::: details Show answer
`zalazun deyel g#2e-1 blahelan vahuyal.`

🔊 `zalazun deyel growubayadol blahelan vahuyal.`

z-Alazun | [d-person | [g-#2e-1 | bl-Ahelan]] | v-hug
:::

**3.** *Ahelan's youngest child eats the cake.*

::: details Show answer
`zohoyol gruobal growabal blahelan degodel vozedal.`

[z-child | g-1st-from-end | [g-#-e1 | bl-Ahelan]] | d-cake | v-eat
:::

**4.** *Azozon is like a parent to Ahelan.*

::: details Show answer
`zazozon growubam blahelan.`

z-Azozon | [g-#-e-1.about | bl-Ahelan]
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zeyelx g#2e0 blazozon vudurol.`

::: details Show answer
🔊 `zeyelx growamoyadol blazozon vudurol.`

[z-person-x | [g-#2e0 | bl-Azozon]] | v-dance

*Azozon's first cousins dance.*
:::

**2.** `zrowadol dededelx vozedal.`

::: details Show answer
z-#-e2 | d-doughnut-x | v-eat

*A grandchild eats doughnuts.*
:::

**3.** `zazozon zalazun zal g#3e0.`

::: details Show answer
🔊 `zazozon zalazun zal growamoyagel.`

[z-Azozon | z-Alazun | z-and | g-#3e0]

*Azozon and Alazun are second cousins.*
:::

**4.** `x#-1e1 zahelan vozuyel.`

::: details Show answer
🔊 `xruowabayabal zahelan vozuyel.`

x-#-1e1 | z-Ahelan | v-sing

*Last point, one level down: Ahelan sings.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Alazun's sibling laughs.* `zeyel growamol blalazun valamal.` or `zeyel g#2e0 blalazun valamal.`

::: details Show answer
`zeyel growamol blalazun valamal.`

[z-person | [g-#-e0 | bl-Alazun]] | v-laugh

Leave the digit out for a sibling. **`2`** goes one step further out, to a first cousin.
:::

#### Fix it {#advanced-fix-it}

**1.** *Ahelan's parent dances.* <!-- lint: error -->`zrowubal blahelan vudurol.`

::: details Show answer
`zeyel growubal blahelan vudurol.`

[z-person | [g-#-e-1 | bl-Ahelan]] | v-dance

To say whose parent it is, start with the noun **`zeyel`** and put the kin number on `/ɡ/`, right before **`blahelan`**.
:::
