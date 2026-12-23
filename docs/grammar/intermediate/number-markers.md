---
band: intermediate
checkpoint:
  path: 75
  status: exists
  setting: a sports stadium
  introduces: >-
    PoS on numbers; markers; endings; letter codes (`_` with letters); **one of** measure / range / percent / time if
    you can keep the item to that decision (ranges live on **`ranges.md`**, clock / calendar time on Beginner
    **`digit-strings.md`**, measures and percent on **`measures-and-percent.md`**)
  notes: >-
    Do not dump the whole Intermediate. Digitless, exponents, bare OoM, and the spoken comma live on
    **`digitless-exponents.md`**
movedFrom:
  - from: /numbers.html#intermediate
  - from: /proper-names.html#number-word-exception
    to: number-endings
  - from: /measures-and-percent.html#letter-codes
    to: letter-codes
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (6): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (3): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #word-shape: 16 grammar row cites (src/grammar/)
- #parts-of-speech-on-numbers: 4 grammar row cites (src/grammar/)
- #marker-vowel-referential-identity: 1 construction home, 13 grammar row cites (src/grammar/)
- #sign: 1 grammar row cite (src/grammar/)
- #number-endings: 4 construction homes, 1 rejection, 17 grammar row cites (src/grammar/)
- #writing-preferred-shorthand: 19 grammar row cites (src/grammar/)
- #ending-marks-second-slot-after-pos: 3 grammar row cites (src/grammar/)
- #marker-not-written-as-r-v: 3 grammar row cites (src/grammar/)
- #body: 3 grammar row cites (src/grammar/)
- #starter-examples: 1 grammar row cite (src/grammar/)
- #writing-style: 1 grammar row cite (src/grammar/)
- #letter-codes: 1 construction home, 20 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- number-markers.md
-->

# Number markers and endings {#number-markers-and-endings}

English numbers do more than count a noun: *three* on its own, *minus three*, *about twenty*, *the Second …* in a title, a code such as *room 12* or *B12*. In Ageben each of these is still one number word, and you get it by changing the word's role letter, its marker vowel, or its ending. This page also teaches the short way to write a number word.

### Word shape
<!-- Agent summary: free number (a number word on its own, not built onto a content root) = PoS + `r`{data-form=form.letter.approximant} + V + digit groups + ending: `gradomol` = `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + `do`{data-form=form.digit.two} `mo`{data-form=form.digit.zero} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. Marker = `r`{data-form=form.letter.approximant} + one vowel, straight after the role letter (`grorel` *the seventh*: marker `ro`{data-form=form.numberMarker.rank}, digit `re`{data-form=form.digit.seven}); role letter + `r`{data-form=form.letter.approximant} is a number-only cluster. Group = optional exponent + optional mantissa digits, at least one of the two; no `x`{data-form=form.wordMark.compoundSeam} between digits; each group after the first opens with `the`{data-form=form.numberWord.groupSeparator} (`hrebazathegemol`); one sign for the whole word. No groups → digitless: kind of number, no value (`gral`). Ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. Speech = always spelled; writing has a shorthand for an amount or rank with two or more digits (`g+12`) and for a code (`d_7`); an amount or rank with one digit or none stays spelled (`gragel`, `gral`). A group of people or things → `-x`{data-form=form.pluralMark.plural} on an ordinary noun. -->

In Beginner you built a number as one word: role letter, marker, digit syllables, ending. Every **free number** has those same four slots. A free number is a number word on its own, not built onto a content root.

```text
[PoS] + r + V + ( group ( the + group )* )? + [ending]
group = [exponent?] [mantissa digits?]
```

Taken apart, `gradomol` *twenty* is `g`{data-form=form.roleLetter.adjective} + `ra`{data-form=form.numberMarker.plus} + `do`{data-form=form.digit.two} `mo`{data-form=form.digit.zero} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The parts, in order:

1. **PoS:** the role letter (part of speech), as on any other word.
2. **Number marker:** the consonant `r`{data-form=form.letter.approximant} plus a vowel, written **V** in the pattern above. V is a single vowel at this stage. The cluster of role letter plus `r`{data-form=form.letter.approximant} is a [number-only letter-cluster exception](phonotactics.md#phonotactics). The marker always comes straight after the role letter, so in `grorel` *the seventh* the marker is `ro`{data-form=form.numberMarker.rank}, and the `re`{data-form=form.digit.seven} after it is the digit 7.
3. **Zero or more digit groups:** each group is an optional exponent (the *order of magnitude* piece) and optional mantissa digits (the ordinary digits). A group always has at least one of those two pieces. Digits sit next to each other with no `x`{data-form=form.wordMark.compoundSeam} between them. A sign, when there is one, applies once to the whole word. With no groups, the word is digitless: it says what kind of number it is, but not its value, like `gral` *more than one*.
4. **Group separator:** each group after the first opens with `the`{data-form=form.numberWord.groupSeparator}. You have said it in a clock time: `hrebazathegemol` *at 15:30* is `h`{data-form=form.roleLetter.adverb} + `re`{data-form=form.numberMarker.label} + `ba`{data-form=form.digit.one} `za`{data-form=form.digit.five} + `the`{data-form=form.numberWord.groupSeparator} + `ge`{data-form=form.digit.three} `mo`{data-form=form.digit.zero} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}.
5. **Ending:** `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

Speech always uses the fully spelled form. Writing also has a shorthand, for an amount or a rank with two or more digits (`g+12`) and for a code (`d_7`); an amount or a rank with one digit or none stays spelled (`gragel`, `gral`).

**Related form:** naming a group of people or things uses [`-x`{data-form=form.pluralMark.plural}](/plurality) on an ordinary noun.

### Parts of speech on numbers {#parts-of-speech-on-numbers}
<!-- Agent summary: a free number takes another role by changing only its first letter; marker and digits stay, and on `/ɡ/` `/z/` `/d/` `/b/` it still means a plain amount, rank, or code. `/ɡ/` modifier after the noun (`zogozelx gragel vezuvel.`); `/z/` subject (`zragel vezuvel.`): names an amount and nothing else = three of something the context supplies, or the value three itself; it does not point back to a noun, so *three of them* resumes the noun and counts it (`zogozelx vehohel. zogozerx gragel veruvol.`); `/d/` direct object (`zahelan dragel vayebel.`); `/b/` extra noun under a host (`zazozon ul bl_9 oel bl_17 vowurol.`). -->

In Beginner the number came after a noun, on `/ɡ/` (*three cats*). The same number word also works on its own in another role: as the subject, as the object, or as the extra noun under a host.

To move it, change only the first letter. The marker and digits stay the same, and on these four role letters the number still means a plain amount, rank, or code. In this pair the number is first a `/ɡ/` word after the noun it counts, and then the subject itself:

> `zogozelx gragel vezuvel.`
>
> [z-cat-x | g-three] | v-sleep
>
> "Three cats are sleeping."

> `zragel vezuvel.`
> z-three | v-sleep
>
> "Three are sleeping."

A number on `/z/` names an amount and nothing else. The listener takes it as three of something the context supplies, or as the value three itself. It does not point back to a noun: for *three of them*, resume the noun and count it, as in `zogozelx vehohel. zogozerx gragel veruvol.` (*The cats sit. Three of them run.*)

As the object it takes `d`{data-form=form.roleLetter.object}:

> `zahelan dragel vayebel.`
>
> z-Ahelan | d-three | v-see
>
> "Ahelan sees three."

As an extra noun it takes `b`{data-form=form.roleLetter.extraNoun}. The Beginner clock times after the hooks `ul` *from* and `oel` *toward* were already number words on `/b/`:

> `zazozon ul bl_9 oel bl_17 vowurol.`
>
> 🔊 `zazozon ul blrenal oel blrebarel vowurol.`
>
> z-Azozon | [from | bl-_9 | toward | bl-_17] | v-walk
>
> "Azozon walks from 9:00 to 17:00."

<!-- cheat-sheet: numbers -->
| Prefix | Use | English |
|--------|-----|---------|
| `/ɡ/` | modifier after the noun | *three cats*, *the second page*, *room 12* |
| `/z/` | subject | the value, code, or rank as subject |
| `/d/` | direct object | a code being dialed or a value being stated |
| `/b/` | extra noun | *of size 12*; host *on* + a label |

### Count, rank, or label: the marker vowel {#marker-vowel-referential-identity}
<!-- Agent summary: marker vowel V = the kind of number. `a`{data-form=form.vowelSeries.open} (`+`) positive scalar, a count or measure amount (`gragel`); `u`{data-form=form.vowelSeries.close} (`-`) negative scalar (`drugel` −3); `o`{data-form=form.vowelSeries.back} (`#`) ordinal, rank from the start (`grogel`); `e`{data-form=form.vowelSeries.front} (`_`) digit-string, a label read digit by digit (`g_3`, spoken `gregel`). Contrast: `dodoralx gragel` three trophies / `dodoral grogel` the third trophy / `dodoral g_3` trophy 3. One marker per word → one kind of number. Digitless: `gral` more than one, `zrul` some negative amount, `grol` some rank, `drel` some code. Sign: on a scalar V is the sign, one sign for the whole word, multi-group words too; ordinal `o`{data-form=form.vowelSeries.back} = direction from the start; a label is unsigned. Cues: `a`{data-form=form.vowelSeries.open} ≈ add, `u`{data-form=form.vowelSeries.close} ≈ undo, `o`{data-form=form.vowelSeries.back} ≈ rank, `e`{data-form=form.vowelSeries.front} ≈ choice (one string). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #marker-vowel-referential-identity | rows 8e2203ebd104 | prose f0058a3702eb | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numbers/markers.ts)
form marker.scalarNeg | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.marker.scalarNeg | word | allowed
  slot: root marker.scalarNeg {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-markers.md#marker-vowel-referential-identity, number-markers.md#marker-vowel-referential-identity
  accept: zalazun drugel vayebel.
  teach: zahelan drugel vayebel.
-->

English uses different words for a count (*three*), a rank (*third*), and a code you read digit by digit (*room 12*). In Ageben you make that choice with the vowel of the number marker, the marker vowel V. You know three of them from Beginner: `ra`{data-form=form.numberMarker.plus} for a count (*how many*), `ro`{data-form=form.numberMarker.rank} for a rank (*which place from the start*), and `re`{data-form=form.numberMarker.label} for a code. The fourth is `ru`{data-form=form.numberMarker.minus}, a negative amount: on an amount, the vowel also gives the sign of the whole number.

Watch the vowel after `r`{data-form=form.letter.approximant} in the number word. The digit is 3 each time, and the noun takes `-x`{data-form=form.pluralMark.plural} in the first sentence, where there are several trophies. The third sentence has a code, which is written in shorthand, so the line under it gives the spoken word:

> `zazozon dodoralx gragel vayebel.`
>
> z-Azozon | [d-trophy-x | g-three] | v-see
>
> "Azozon sees three trophies."

> `zazozon dodoral grogel vayebel.`
>
> z-Azozon | [d-trophy | g-3rd] | v-see
>
> "Azozon sees the third trophy."

> `zazozon dodoral g_3 vayebel.`
>
> 🔊 `zazozon dodoral gregel vayebel.`
>
> z-Azozon | [d-trophy | g-_3] | v-see
>
> "Azozon sees trophy 3."

Change `ra`{data-form=form.numberMarker.plus} to `ru`{data-form=form.numberMarker.minus} in *Ahelan sees three* (`zahelan dragel vayebel.`) and the amount is negative:

> `zahelan drugel vayebel.`
>
> z-Ahelan | d-minus-three | v-see
>
> "Ahelan sees −3."

Each marker also works with no digits. The word then says what kind of number it is and leaves the value open: `gral` *more than one*, `zrul` *some negative amount*, `grol` *some rank*, `drel` *some code*.

The table shows each marker's shorthand symbol in parentheses. The `o`{data-form=form.vowelSeries.back} of the rank marker is the same vowel as in the [rank join](rank-joins.md#rank-joins) `zol`, which ranks the first name higher.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English | Cue |
|---|---------|---------|-----|
| `a`{data-form=form.vowelSeries.open} (`+`) | positive **scalar** (count or measure amount) | `g+3` *three cats*; `g+` *plural / more than one*; `z+3` *three* (subj); `b+12` *of size 12* | `a`{data-form=form.vowelSeries.open} ≈ add |
| `u`{data-form=form.vowelSeries.close} (`-`) | negative scalar | `d-3` *−3* (obj); `z-`{data-form=form.roleLetter.subject+form.writtenMarker.minus} *some negative amount*; `g-2` signed measure *−2* | `u`{data-form=form.vowelSeries.close} ≈ undo |
| `o`{data-form=form.vowelSeries.back} (`#`) | **ordinal** / rank from the start | `g#2` *the second page*; `g#` *some rank*; `z#2` *second* (rank as subject) | `o`{data-form=form.vowelSeries.back} ≈ rank |
| `e`{data-form=form.vowelSeries.front} (`_`) | **digit-string** / label (phones, IDs, “read the digits”) | `d_5551234`; `d_` *some code*; `g_12` *room 12*-style; `b_…` under a host relation | `e`{data-form=form.vowelSeries.front} ≈ choice (one string) |

Each number word is one kind of number, set by its marker.

#### Sign {#sign}

On an amount the marker vowel is the sign, and one sign covers the whole word, however many digit groups it has.

| Identity | How sign works |
|----------|----------------|
| Scalar (`a`{data-form=form.vowelSeries.open} / `u`{data-form=form.vowelSeries.close}, written `+` / `-`) | The vowel V is the sign. Multi-group scalars share one sign for the whole word (e.g. −1 000 265 004 is one `ru`{data-form=form.numberMarker.minus} word). |
| Forward ordinal (`o`{data-form=form.vowelSeries.back}, written `#`) | Direction *from the start* |
| Digit-string (`e`{data-form=form.vowelSeries.front}, written `_`) | Labels are unsigned. |

### Number endings {#number-endings}
<!-- Agent summary: a number word takes the four ending letters with the four traits (knowing#ending-traits), each with one use on a number. Pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: exact, newly stated: the default, written with no mark (`gragel`, `g+3`). Open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: approximate / not literal, *about N* (`gragem`, `g~+3`); unsure whether a figure is exact → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} claims the exact number, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} only that it is near). Designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: a title or official label (`grodon`, `g@#2`). Displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: resume of a number, code, or rank already stated (`grager`, `g=+3`): needs at least one digit, and the same marker and the same digits as the number repeated (`zalazun dragel vayebel. zazozon drager vayebel.`; `zazozon d_7 vayebel. zalazun d=_7 vayebel.`; after `gragel`, `grager` points back and `grahur` does not); with no earlier number to match, a number in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not a word. Digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`grar`) ≠ resume: like a standalone join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, *some number* in a statement, *which number?* in a question (`zalazun drar vayebel.`). Speech keeps the ending letter; shorthand shows it as a mark right after the role letter, the same marks as on spans. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #number-endings | rows 3d6dcf931e3f | prose 5412647dbf56 | confirmed by agent 2026-12-18, prose unchanged
rows: 4 (src/grammar/numbers/markers.ts)
form writingMark.~ / writingMark.@ / writingMark.= | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.writingMark.~ | word | allowed
  slot: root writingMark.~ {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-markers.md#writing-preferred-shorthand, number-markers.md#number-endings, number-markers.md#writing-preferred-shorthand, number-markers.md#writing-preferred-shorthand
  accept: zalazun d~+3 vayebel.
  teach: zahelan dodoralx g~+12 vayebel. ; g~+3
row number.writingMark.@ | word | allowed
  slot: root writingMark.@ {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-markers.md#number-endings, number-markers.md#number-endings
  accept: zazozon d@_7 vayebel.
  teach: g@#2
row number.writingMark.= | word | allowed
  slot: root writingMark.= {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-markers.md#ending-marks-second-slot-after-pos, number-markers.md#writing-preferred-shorthand, number-markers.md#writing-preferred-shorthand
  accept: zazozon d_7 vayebel. zalazun d=_7 vayebel.
  teach: zazozon d_7 vayebel. zalazun d=_7 vayebel. ; g=+
row numberResumeUnbound | predicate | allowed | rejects numberResumeUnbound
  bind: number unbound
  also cites: number-markers.md#number-endings, number-markers.md#number-endings, number-markers.md#number-endings, number-markers.md#number-endings, number-markers.md#number-endings, digitless-exponents.md#a-number-with-no-digits, special-values.md#special-values, digitless-exponents.md#a-number-with-no-digits, special-values.md#special-values
  accept: zalazun dragel vayebel. zazozon drager vayebel.
  teach: zalazun dragel vayebel. zazozon drager vayebel. ; zazozon d_7 vayebel. zalazun d=_7 vayebel. ; yrawal. yrawar.
  reject: zalazun d=_7 vayebel.
-->

A number word takes the same four ending letters as any other word, with the four traits you already know: pinned `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, open `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, designated `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} and displaced `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. On a number each trait has one use. Beginner already used `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: the number is exact, and you are stating it for the first time. That is the default. The other three let you give a rough count (*about three*), use a number as a title (*the Second …*), or point back to a number you already gave without saying it fresh.

Speech keeps the ending letter. Shorthand writing shows the ending as a mark right after the role letter (the same marks as on [spans](/spans)).

<!-- cheat-sheet: numbers -->
| Written | Spoken | Use | Cue |
|---------|--------|-----|-----|
| *(none)*: `g+3`, `g+` | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | exact, newly stated (default) | pinned: fixed and exact |
| `~` after PoS: `g~+3`, `g~+` | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | approximate or not literal (*about N*) | open: loose, near |
| `@` after PoS: `g@#2` | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | a title or official label (*the Second …*) | designated: one fixed individual |
| `=` after PoS: `g=+3`, `g=#2`, `d=_12` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | resume of a number, code, or rank already stated (needs a digit) | displaced: said earlier, not in this word |

Use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} when the number is rough or not meant literally. When you are not sure a figure is exact, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} claims the exact number, and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} claims only that it is near. Watch the last letter of the number word:

> `zahelan dodoralx gragel vayebel.`
>
> z-Ahelan | [d-trophy-x | g-three] | v-see
>
> "Ahelan sees three trophies."

> `zahelan dodoralx gragem vayebel.`
>
> z-Ahelan | [d-trophy-x | g-three.about] | v-see
>
> "Ahelan sees about three trophies."

With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the number is a named designation: a title or an official label.

> `zalazun grodon vezuvel.`
>
> [z-Alazun | g-2nd.named] | v-sleep
>
> "Alazun the Second is sleeping."

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is a resume: it points back to a number, code, or rank you already stated. A resume needs at least one digit: `grager` is *that three again*, and `grodor` is *that second one again*. Use the same marker and the same digits as the number you repeat: after `gragel`, `grager` points back to it, and `grahur` does not. A number in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} with no earlier number to match is not a word.

> `zalazun dragel vayebel. zazozon drager vayebel.`
> z-Alazun | d-three | v-see . z-Azozon | d-←three | v-see
>
> "Alazun sees three. Azozon sees those three too."

A code resumes the same way, with the digit-string marker kept:

> `zazozon d_7 vayebel. zalazun d=_7 vayebel.`
>
> z-Azozon | d-_7 | v-see . z-Alazun | d-←_7 | v-see
>
> "Azozon sees code 7. Alazun sees that same code."

With no digits, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} is not a resume. Digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} (`grar`) is like a standalone join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: it is *some number* in a statement and *which number?* in a question. Here it is in a statement:

> `zalazun drar vayebel.`
>
> z-Alazun | d-some-amount | v-see
>
> "Alazun sees some number of them."

### Writing (preferred shorthand) {#writing-preferred-shorthand}
<!-- Agent summary: shorthand = PoS + ending mark (`~` = `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `@` = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `=` = `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; none = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) + marker symbol (`+` = `ra`{data-form=form.numberMarker.plus}, `-` = `ru`{data-form=form.numberMarker.minus}, `#` = `ro`{data-form=form.numberMarker.rank}, `_` = `re`{data-form=form.numberMarker.label}) + Arabic digits: `g+3` = `gragel`, `g+20` = `gradomol`, `g~+12` = `grabadom`. Both writings name the same word; speech is always spelled. Marks as on spans; hedged named number → `@` only; `=` never with another mark; `=` with a digit = resume (`g=+3`), with none = blank (`g=+`). Marker symbol right after the mark (or the role letter), before the digits, or last when there are none (`g=+`, `d=_`); a `_` label takes no sign. Citation: no role letter, any ending (`+12`, `#2`, `=+3`, `=+`); it keeps a digit or the `=`, so a lone `+` is a symbol. No digits → empty after the marker (`g+`, `d_`), with no ending letter: the mark alone shows the ending (`g~+`). Long values: one run of digits (`g+5860`) or split into groups of at most three mantissa digits, each group after the first with exactly three (`g+5,860`), one word, one marker; speech stresses the last digit of each group. Style: free number with two or more digits, exponent digits counted → shorthand (`g+12`); one digit or none → spelled (`gragel`, `gral`, `drar`); `_` label or code → shorthand (`d_5`); numeric prefix → spelled, required; inventory tables → shorthand; number words next to each other share one writing, shorthand if any needs it (`z+3 z+12 zal`); drills that teach the shorthand still show one-digit shorthand. A number built onto a content root is always spelled and never takes `~` / `@` / `=`. -->

English writes a number as a word (*three*) or in digits (*3*), and Ageben has the same two writings. Beginner spelled counts and ranks out (`gragel`, `gradomol`) and wrote codes and clock times with `_` (`d_7`, `h_15,30`). That `_` is one piece of a **shorthand** that covers the ending, marker, and digits of any free number: `g+3` for `gragel`, `g+20` for `gradomol`. Both writings name the same word, so the choice changes only how the page looks, never what you say aloud. The style table at the end of this section says which writing to use.

```text
[PoS] + [~|@|=]? + [marker] + [body?]
```

Read it left to right: the role letter, an ending mark when the ending is not `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, the marker symbol, then the digits.

#### Ending marks (second slot, after the role letter) {#ending-marks-second-slot-after-pos}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ending-marks-second-slot-after-pos | rows bbeb7e244574 | prose caa647f9983f | confirmed by agent 2026-12-19, prose unchanged
rows: 2 (src/grammar/numbers/markers.ts)
row number.writingMarkOne | word | allowed
  slot: family number body
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? marks:@~|~@ marker:+|-|#|_|_-|+-|#-|_# body:…*
  also cites: number-markers.md#writing-preferred-shorthand, number-markers.md#writing-preferred-shorthand
  accept: zalazun d@+3 vayebel.
  reject: zalazun d@~+3 vayebel.
row number.resumeMarkAlone | word | allowed
  slot: family number body
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? ((resume:= mark:~|@+) | (mark:~|@+ resume:=)) marker:+|-|#|_|_-|+-|#-|_# body:…*
  also cites: number-markers.md#writing-preferred-shorthand, number-markers.md#writing-preferred-shorthand
  accept: zazozon d_7 vayebel. zalazun d=_7 vayebel.
  reject: zazozon d_7 vayebel. zalazun d=~_7 vayebel.
-->

`~` and `@` are the marks from [spans](/spans#writing), with the same meanings: `~` approximate, `@` proper (a name). A number adds a third mark, `=`, for a resume.

<!-- cheat-sheet: numbers -->
| Mark | Speech ending | Job | Examples |
|------|---------------|-----|----------|
| *(none)* | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | exact (default) | `g+3`, `g+`, `g#2`, `d_12` |
| `~` | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | approximate / soft | `g~+3`, `g~+`, `g~+12`, `g~#2` |
| `@` | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} | named | `g@#2`, `g@_12` |
| `=` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | resume (digit) / blank | `g=+3`, `g=#2`, `g=+` |

The mark stands for the last letter of the spoken word. `g~+12` is `grabadom`, so the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} you say last is the `~` you write second:

> `zahelan dodoralx g~+12 vayebel.`
>
> 🔊 `zahelan dodoralx grabadom vayebel.`
>
> z-Ahelan | [d-trophy-x | g-twelve.about] | v-see
>
> "Ahelan sees about twelve trophies."

In the `=` row, a word with a digit is a resume (`g=+3` *that three again*), and a word with none is the digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} blank (`g=+` *some amount*). A hedged named number (both `@` and `~`) is written with `@` only, as on spans. `=` is never combined with another mark. A spelled word shows its ending as the last letter (`gragel`, `gram`) instead of a mark.

The marks go on a code or a clock time the same way. In Beginner you spelled out a code or a time whose ending was not `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`dreren`, `hrebazathegemom`); in shorthand the mark comes right after the role letter:

> `zazozon d@_7 vayebel.`
>
> z-Azozon | d-_7.named | v-see
>
> "Azozon sees Code 7." (its official designation)

> `h~_15,30 zazozon vowurol.`
>
> h-_15,30.about | z-Azozon | v-walk
>
> "Around 15:30 Azozon walks."

#### Marker (not written as `r`{data-form=form.letter.approximant} + a vowel) {#marker-not-written-as-r-v}
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #marker-not-written-as-r-v | rows 2e46414f0ab6 | prose 53b96bbdb144 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/numbers/markers.ts)
row number.labelUnsigned | word | allowed
  slot: family number body(markers re)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? mark:~|@|=? signed label:-_|_+|+_ body:…*
  also cites: number-markers.md#sign, number-markers.md#marker-vowel-referential-identity, number-markers.md#marker-vowel-referential-identity
  accept: zazozon debebul g_3 vozedal.
  teach: zazozon dodoral g_3 vayebel.
  reject: zazozon debebul g_+3 vozedal.
-->

In shorthand you write one symbol where speech has `r`{data-form=form.letter.approximant} and the marker vowel.

| Symbol | Speech | Meaning |
|--------|--------|---------|
| `+` | `ra`{data-form=form.numberMarker.plus} | Positive scalar |
| `-` | `ru`{data-form=form.numberMarker.minus} | Negative scalar |
| `#` | `ro`{data-form=form.numberMarker.rank} | Ordinal (from the start) |
| `_` | `re`{data-form=form.numberMarker.label} | Digit-string |

Put the marker symbol right after the ending mark (or right after the role letter when there is no mark), before the digits (or last, when there are no digits): `g+3`, `g~+3`, `g=+`, `d_12`, `d=_`, `g@#2`. A `_` label never takes a sign ([Sign](#sign)).

A [citation](/word-endings#citation-forms), the word written with no first letter, has no role letter in shorthand either, and takes any ending: `+12` (`rabadol`) *twelve*, `#2` (`rodol`) *second*, `=+3` (`rager`) *those three again*, `=+` (`rar`) *some number*. A written citation keeps a digit or the `=`, so a lone `+` stays a symbol.

#### Body
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #body | rows d5c70036a2a3 | prose e7e6039bee2d | confirmed by agent 2026-12-19, prose changed
rows: 1 (src/grammar/numbers/markers.ts)
row number.bareMarkerEnding | word | allowed
  slot: family number body
  shape: [word] (((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl) mark:~|@|=?) | resume:=) marker:+|-|#|_-|+-|#-|_# ending:l|m|n|r|rl|rm|rn plural:x?
  also cites: number-markers.md#body, number-markers.md#writing-preferred-shorthand, number-markers.md#writing-preferred-shorthand
  accept: zalazun g+ vayebel.
  teach: g~+
  reject: zalazun g+l vayebel.
-->

After the marker symbol, write each digit syllable as its Arabic digit: the `do`{data-form=form.digit.two} `mo`{data-form=form.digit.zero} of `gradomol` is the `20` of `g+20`. A word with no digits stops at the marker symbol. It takes no ending letter after the symbol: the mark alone shows its ending, as in `g~+`.

| Speech | Preferred writing |
|--------|-------------------|
| *(no digit groups)* | *(empty after marker)* `g+`, `g~-`, `g=#`, `d_` |
| Digit syllables (`ba`{data-form=form.digit.one}…`mo`{data-form=form.digit.zero}) | Arabic `0`–`9` |

A long value may be written as one run of digits (`g+5860`), or split into groups of at most three mantissa digits, where English writes its commas (`g+5,860`): each group after the first has exactly three. All the groups stay in one word, after a single marker. In speech, a number word stresses the last digit of each group, as a one-group number does ([counts](/numbers#counts)).

#### Starter examples {#starter-examples}

These are common values in shorthand, as tables write them. The first five rows have no ending mark, so each ends in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} when you say it: `g+3` is `gragel`. The next three carry a mark, and the last row is a code.

<!-- cheat-sheet: numbers -->
| Value | Writing | Reading |
|-------|---------|--------|
| plural / more than one | `g+` | *more than one* (digitless `ra`{data-form=form.numberMarker.plus}) |
| three (modifier) | `g+3` | *three* (on a noun) |
| three (subject) | `z+3` | *three* |
| −3 (object) | `d-3` | *−3* |
| second (modifier) | `g#2` | *the second* |
| about 3 | `g~+3` | approximate (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) |
| how many? / some amount | `g=+` | digitless `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} blank |
| that three again | `g=+3` | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (needs a digit) |
| room 12 | `g_12` | digit-string label |

#### Style (numeric vs spelled) {#writing-style}
<a id="writing-style-numeric-vs-spelled"></a>

Which writing to use depends on the kind of word. For an amount or a rank, count the digits, exponent digits included: with two or more, write shorthand, and with one or none, spell the word out. A label or code with `_` is in shorthand even with one digit (`d_5`).

| Word | Prefer | Why |
|------|--------|-----|
| Free number with two or more digits | shorthand | `g+12`, `g#12`: a value to scan and compare |
| Free number with one digit or none | spelled | `gragel` *three*, `grodol` *second*, `gramol` *zero*, `gral` *more than one*, `drar` *how many*; reads as a word, as English writes *three* |
| Digit-string label or code (`_`) | shorthand | `d_5`, `d_12`: a code, not an amount (English *Room 5*) |
| Numeric prefix | spelled (required) | shorthand before `x`{data-form=form.wordMark.compoundSeam} and a root does not form a word |
| Inventory tables | shorthand | patterns are easy to scan |

Number words next to each other (a list of values) share one writing. If any of them needs shorthand, write them all in shorthand: `z+3 z+12 zal`, not `zragel z+12 zal`.

Speech and writing drills that teach the shorthand itself still show one-digit shorthand.

A numeric prefix, a number built onto a content root, is always spelled out and never takes the marks `~` / `@` / `=`.

### Letter codes {#letter-codes}
<!-- Agent summary: a `_` code may hold letters: lowercase, in shorthand like the digits (`g_b12`; `zazozon debebul g_b12 vozedal.`). Spoken: `re`{data-form=form.numberMarker.label}, then one syllable per character. Digit = its digit syllable (`ba`{data-form=form.digit.one} … `mo`{data-form=form.digit.zero}); consonant = its letter name (`bu`{data-form=form.letterName.labialStop} … `me`{data-form=form.letterName.labialNasal}, `tho`{data-form=form.letterName.dentalFricative}, `wa`{data-form=form.letterName.labialGlide}, `yu`{data-form=form.letterName.palatalGlide}), which has the opposite vowel to a digit (`bu`{data-form=form.letterName.labialStop} *b* / `ba`{data-form=form.digit.one} *1*); vowel = its own sound after a short break, spelled `'` (`zrevebu'al`, `zre'ebal`). `grebubadol` = `g`{data-form=form.roleLetter.adjective} + `re`{data-form=form.numberMarker.label} + `bu`{data-form=form.letterName.labialStop} + `ba`{data-form=form.digit.one} + `do`{data-form=form.digit.two} + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. `th`{data-form=form.letter.dentalFricative} is one letter (`z_thw`). Rules: no comma between a letter and a digit, in either order (`z_b12`); `x`{data-form=form.letter.postalveolarFricative} is never a character → a code before `x`{data-form=form.wordMark.compoundSeam} = numeric prefix or plural `-x`{data-form=form.pluralMark.plural} (`z_b0x` = B0 to B9); only `_` takes letters (no count, rank, sign, or date); in a code `e`{data-form=form.letter.frontVowel} = the vowel letter, never an exponent (`z_1e` = *1E*, `z_5e3` = *5E3*); a final letter is a character, so the ending shows as a mark, and no mark = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`z_nl` = `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `z@_nl` = `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `z=_nl` = `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}). A foreign code keeps each letter that has an Ageben letter; English *p*, *t*, *k*, *s*, *f* → `b`{data-form=form.letter.labialStop}, `d`{data-form=form.letter.alveolarStop}, `g`{data-form=form.letter.velarStop}, `z`{data-form=form.letter.alveolarFricative}, `v`{data-form=form.letter.labiodentalFricative} (*F-16* = `z_v16`, *P2* = `z_b2`); a code with a letter that has no Ageben sound (*c*, *i*, *j*, *q*, *x*) stays a span (*FBI*). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #letter-codes | rows e621913b9256 | prose 5d9f544da196 | confirmed by agent 2026-12-19, prose unchanged
rows: 5 (src/grammar/numbers/markers.ts)
form code | set parser.NUMBER_FEATURE_CONSTRUCTIONS
row number.code | word | allowed
  slot: root code {parser.NUMBER_FEATURE_CONSTRUCTIONS}
  also cites: number-markers.md#letter-codes, number-markers.md#letter-codes, phonotactics.md#number-word-exception, letter-names.md#letter-names, number-markers.md#letter-codes, number-markers.md#letter-codes, number-markers.md#letter-codes, number-markers.md#letter-codes, number-markers.md#letter-codes, number-markers.md#letter-codes, initials.md#initials, initials.md#initials, initials.md#initials, initials.md#initials, phonotactics.md#number-word-exception, letter-names.md#letter-names
  accept: zrenulan vezuyol.
  teach: zazozon debebul g_b12 vozedal. ; zazozon debebul grebubadol vozedal. ; zre'ebal ; zre'e'el ; zrethowal ; z@_nl vezuyol.
  reject: zreebal vowurol.
row number.reserved.codeX | word | closed
  slot: family number body(markers re)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? mark:~|@|=? marker:_ (code:(a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th | 0|1|2|3|4|5|6|7|8|9 | ,|.))+ x:x (code:(a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th | 0|1|2|3|4|5|6|7|8|9 | ,|.))+
  decision: D-60
  advice: Write the code without `x`; `x` after a code is plural `-x` or a numeric prefix.
  also cites: number-markers.md#letter-codes
  accept: zazozon debebul g_b12 vozedal.
  teach: zazozon debebul g_b12 vozedal.
  reject: zazozon debebul g_1xzy vozedal.
row number.codeComma | word | allowed
  slot: family number body(markers re)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? ((mark:~|@|=? marker:_ (code:(a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th | 0|1|2|3|4|5|6|7|8|9 | ,|.))* ((letter:a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th comma:, digit:0|1|2|3|4|5|6|7|8|9) | (digit:0|1|2|3|4|5|6|7|8|9 comma:, letter:a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th)) rest:…*) | (marker:re (character:(mo|ba|do|ge|hu|za|vo|re|lu|na | wa|ye|yu|the | bu|de|go|ha|zu|ve|ro|la|nu|me|tho | 'u|'a|'o|'e))* ((letter:(bu|de|go|ha|zu|ve|ro|la|nu|me|tho|wa|yu | 'u|'a|'o|'e) comma:the digit:mo|ba|do|ge|hu|za|vo|re|lu|na) | (digit:mo|ba|do|ge|hu|za|vo|re|lu|na comma:the letter:(bu|de|go|ha|zu|ve|ro|la|nu|me|tho|wa|yu | 'u|'a|'o|'e))) (character:(mo|ba|do|ge|hu|za|vo|re|lu|na | wa|ye|yu|the | bu|de|go|ha|zu|ve|ro|la|nu|me|tho | 'u|'a|'o|'e))* ending:l|m|n|r|rl|rm|rn plural:x?))
  also cites: number-markers.md#letter-codes
  accept: zazozon debebul g_b12 vozedal.
  teach: zazozon debebul g_b12 vozedal.
  reject: zazozon debebul g_b,12 vozedal.
row number.reserved.codeExponent | word | closed
  slot: family number body(markers re)
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? mark:~|@|=? marker:_ (code:(a|e|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th | 0|1|2|3|4|5|6|7|8|9 | ,|.))* exponent or percent:e-|%|%* rest:…*
  decision: D-61
  advice: A code takes no exponent and no percent: write the amount with `+` (`g+5%`).
  also cites: digit-strings.md#digit-strings, digit-strings.md#digit-strings, number-markers.md#letter-codes
  accept: zazozon debebul g+5% vozedal.
  reject: zazozon debebul g_e- vozedal.
row number.reserved.letterMarker | word | closed
  slot: family number body
  shape: [word] ((PoS:z|d|b|v|g|w|h|th|x|y | PoS:bl))? ((mark:~|@|=? marker:+|-|#|_-|+-|#-|_# (((digits:(0|1|2|3|4|5|6|7|8|9 | ,|.))+ letter:a|o|u|h|w|d|y|b|g|z|m|n|v|l|r|th) | letter:a|o|u|h|w|d|y|b|g|z|v|th | (letter:m|n|l|r character:(a|e|o|u|h|w|d|y|b|g|z|v|th | 0|1|2|3|4|5|6|7|8|9 | ,|.))) rest:…*) | (marker:ra|ru|ro|ruo|roe|rue|rua (character:(mo|ba|do|ge|hu|za|vo|re|lu|na | ye|the | bu|de|go|ha|zu|ve|ro|la|nu|me|tho | 'u|'a|'o|'e))* letter:(bu|de|go|ha|zu|ve|ro|la|nu|me|tho | 'u|'a|'o|'e) (character:(mo|ba|do|ge|hu|za|vo|re|lu|na | ye|the | bu|de|go|ha|zu|ve|ro|la|nu|me|tho | 'u|'a|'o|'e))* ending:l|m|n|r|rl|rm|rn plural:x?))
  decision: D-62
  advice: Only `_` takes letters: write the code with `_` (`g_b12`).
  also cites: number-markers.md#letter-codes
  accept: zazozon debebul g_b12 vozedal.
  teach: zazozon debebul g_b12 vozedal.
  reject: zazozon debebul g+b12 vozedal.
-->

English names many things with letters as well as digits: a vitamin (*B12*), a flat (*4B*), a jet (*F-16*). A `_` code may hold letters too, so you can write and say names like these in Ageben. Write each letter in lowercase, in shorthand, as you write the digits: `g_b12`.

> `zazozon debebul g_b12 vozedal.`
>
> 🔊 `zazozon debebul grebubadol vozedal.`
>
> z-Azozon | [d-pill | g-_b12] | v-eat
>
> "Azozon takes a B12 pill."

Say each character as one syllable, after the marker `re`{data-form=form.numberMarker.label}:

- A digit is its digit syllable (`ba`{data-form=form.digit.one} … `mo`{data-form=form.digit.zero}).
- A consonant is its [letter name](letter-names.md#letter-names) (`bu`{data-form=form.letterName.labialStop} … `me`{data-form=form.letterName.labialNasal}, `tho`{data-form=form.letterName.dentalFricative}, `wa`{data-form=form.letterName.labialGlide}, `yu`{data-form=form.letterName.palatalGlide}). A letter name never sounds like a digit, because it takes the [opposite vowel](/phonology#opposite-vowels): `bu`{data-form=form.letterName.labialStop} is *b*, `ba`{data-form=form.digit.one} is *1*.
- A vowel is its own sound after a short break, the catch in English *uh-oh*. The spelled form writes the break as `'`. Without it, `bu`{data-form=form.letterName.labialStop} + `u`{data-form=form.letter.closeVowel} would be heard as one long vowel, and `re`{data-form=form.numberMarker.label} + `o`{data-form=form.letter.backVowel} would sound like another marker.

That gives `grebubadol` for `g_b12` above: `g`{data-form=form.roleLetter.adjective} + `re`{data-form=form.numberMarker.label} + `bu`{data-form=form.letterName.labialStop} (*b*) + `ba`{data-form=form.digit.one} (*1*) + `do`{data-form=form.digit.two} (*2*) + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The table adds the other cases: a digit before a letter, a vowel after a consonant and at the start of the code, `th`{data-form=form.letter.dentalFricative}, and a comma between two fields.

<!-- cheat-sheet: numbers -->
| Ageben | Use | English |
|--------|-----|---------|
| `z_b12` (🔊 `zrebubadol`) | letter, then digits | *B12* |
| `z_4b` (🔊 `zrehubul`) | digit, then letter | *4B* |
| `z_vba` (🔊 `zrevebu'al`) | vowel after a break | *VBA* |
| `z_e1` (🔊 `zre'ebal`) | code that starts with a vowel | *E1* |
| `z_thw` (🔊 `zrethowal`) | `th`{data-form=form.letter.dentalFricative} is one letter | *THW* |
| `z_2,1` (🔊 `zredothebal`) | two fields | *version 2.1* |

Rules for letters in a code:

- No comma between a letter and a digit, in either order: the switch is audible, so *B12* is `z_b12`.
- `x`{data-form=form.letter.postalveolarFricative} is never a character, so a code before `x`{data-form=form.wordMark.compoundSeam} is always a numeric prefix or plural `-x`{data-form=form.pluralMark.plural} (`z_b0x` covers B0 to B9, as in [plural labels](/digit-strings#plural-labels)).
- Only the `_` marker takes letters: a count, a rank, a sign, or a date has none.
- In a code, `e`{data-form=form.letter.frontVowel} is always the vowel letter, never an exponent. So `z_1e` is the code *1E*, and `z_5e3` is the code *5E3*.
- A letter at the end of a code is a character, not the ending. A code with a letter always shows its ending by a mark, and no mark is `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `z_nl` is `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `z@_nl` is `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `z=_nl` is `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}.

A foreign code keeps its letters when each one has an Ageben letter. English *p*, *t*, *k*, *s*, and *f* are made like `b`{data-form=form.letter.labialStop}, `d`{data-form=form.letter.alveolarStop}, `g`{data-form=form.letter.velarStop}, `z`{data-form=form.letter.alveolarFricative}, and `v`{data-form=form.letter.labiodentalFricative} but without the buzz from the throat (they are voiceless), so they take those letters: *F-16* is `z_v16`, and *P2* is `z_b2`. A code with a letter that has no Ageben sound (*c*, *i*, *j*, *q*, *x*) stays a [span](/spans#loans): *FBI* is <code>z@&lt;FBI&gt;</code>.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**. Use shorthand for two or more digits (`g+12`, `g#12`); spell zero, one digit, or none (`gragem`, `grodol`, `gral`).

**Setting:** a sports stadium

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *seat* | `uzohel` | 💺 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *trophy* | `odoral` |
| *see* | `vayebel` |
| *croissant* | `agedel` |
| *presence* | `vuzuvem` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *There are about three seats.*

::: details Show answer
`zuzohelx gragem vuzuvem.`

[z-seat-x | g-three.about] | v-exist
:::

**2.** *Alazun sees twelve seats.*

::: details Show answer
`zalazun duzohelx g+12 vayebel.`

z-Alazun | [d-seat-x | g-twelve] | v-see
:::

**3.** *Alazun sees three seats, and Azozon sees those three.*

::: details Show answer
`zalazun duzohelx gragel vayebel xal zazozon drager vayebel.`

[z-Alazun | [d-seat-x | g-three] | v-see | x-and | z-Azozon | d-←three | v-see]
:::

**4.** *Ahelan sees seat 4B.*

::: details Show answer
`zahelan duzohel g_4b vayebel.`

🔊 `zahelan duzohel grehubul vayebel.`

z-Ahelan | [d-seat | g-_4b] | v-see
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zrodol dodoral vayebel.`

::: details Show answer
z-2nd | d-trophy | v-see

*The second one sees the trophy.*
:::

**2.** `zahelan duzohelx g~+30 vayebel.`

::: details Show answer
🔊 `zahelan duzohelx gragemom vayebel.`

z-Ahelan | [d-seat-x | g-30.about] | v-see

*Ahelan sees about thirty seats.*
:::

**3.** `zazozon dodoral grodol vayebel.`

::: details Show answer
z-Azozon | [d-trophy | g-2nd] | v-see

*Azozon sees the second trophy.*
:::

**4.** `zalazun drugel vayebel.`

::: details Show answer
z-Alazun | d-minus-three | v-see

*Alazun sees −3.* (on the scoreboard)
:::

**5.** `zahelan dagedelx g+12 vayebel.`

::: details Show answer
z-Ahelan | [d-croissant-x | g-twelve] | v-see

*Ahelan sees twelve croissants.* (at the snack stand)
:::

**6.** `zalazun duzohel g_e1 vayebel.`

::: details Show answer
🔊 `zalazun duzohel gre'ebal vayebel.`

z-Alazun | [d-seat | g-_e1] | v-see

*Alazun sees seat E1.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Alazun sees about four seats.* `zalazun duzohelx grahum vayebel.` or `zalazun duzohelx grahul vayebel.`

::: details Show answer
`zalazun duzohelx grahum vayebel.`

z-Alazun | [d-seat-x | g-four.about] | v-see

**-m** makes the number approximate; **-l** is exact.
:::

**2.** *Ahelan sees seat 5.* (its label) `zahelan duzohel grezal vayebel.` or `zahelan duzohel grazal vayebel.`

::: details Show answer
`zahelan duzohel grezal vayebel.`

z-Ahelan | [d-seat | g-_5.spelled] | v-see

A label is a digit string, marker **`re`{data-form=form.numberMarker.label}**; **`ra`{data-form=form.numberMarker.plus}** would count five.
:::

#### Fix it {#intermediate-fix-it}

**1.** *There is a fifth seat.* <!-- lint: error -->`zuzohel grazal vuzuvem.`

::: details Show answer
`zuzohel grozal vuzuvem.`

[z-seat | g-5th] | v-exist

A place in a series is a rank, marker **`ro`{data-form=form.numberMarker.rank}**; **`ra`{data-form=form.numberMarker.plus}** counts.
:::
