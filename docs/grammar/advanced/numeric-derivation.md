---
band: advanced
checkpoint:
  path: 110
  status: exists
  setting: a foundry
  introduces: >-
    `NUM x ROOT`, any free number body before `x`{data-form=form.wordMark.compoundSeam}: the limit bodies (grain, final form), `+N` and the privative `-N`,
    quasi, the wipe, `#N`, and the folded bodies (several digits, an exponent, bare `+eN`, percent `yo`{data-form=form.numberWord.percent}, `ruo`{data-form=form.numberMarker.rankFromEnd} from
    the end, `rue`{data-form=form.numberMarker.negativeLabel} below zero) — only assigned readings
  notes: >-
    No `+e0`; no unassigned cells from [unassigned-reserved.md](../unassigned-reserved.md)
movedFrom:
  - from: /more-numeric-prefixes.html
    note: Public URL after merging more-numeric-prefixes.md into numeric-derivation.md.
  - from: /numeric-derivation.html#advanced
  - from: /more-numeric-prefixes.html#longer-part-count
    to: longer-part-count
  - from: /more-numeric-prefixes.html#part-count-with-exponent
    to: part-count-with-exponent
  - from: /more-numeric-prefixes.html#thousands-of-a-kind
    to: thousands-of-a-kind
  - from: /more-numeric-prefixes.html#portion-of-a-kind
    to: portion-of-a-kind
  - from: /more-numeric-prefixes.html#rank-from-the-end
    to: rank-from-the-end
  - from: /more-numeric-prefixes.html#label-below-zero
    to: label-below-zero
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (8): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- (page): 1 interpreter class
- #numeric-derivation-page: 1 grammar row cite (src/grammar/)
- #numeric-derivation: 1 construction home, 18 grammar row cites (src/grammar/)
- #limit-polarity-stage: 25 grammar row cites (src/grammar/)
- #quasi-the-shape-of-a-kind: 12 grammar row cites (src/grammar/)
- #quasi-n: 1 grammar row cite (src/grammar/)
- #quasi-with-a-number-of-parts: 3 grammar row cites (src/grammar/)
- #scalar-digit-morphs-n-n: 9 grammar row cites (src/grammar/)
- #null-anti-null-by-pos-0-0: 4 grammar row cites (src/grammar/)
- #longer-part-count: 14 grammar row cites (src/grammar/)
- #part-count-with-exponent: 9 grammar row cites (src/grammar/)
- #thousands-of-a-kind: 10 grammar row cites (src/grammar/)
- #portion-of-a-kind: 8 grammar row cites (src/grammar/)
- #a-kind-wiped-out-or-left-as-a-residue: 15 grammar row cites (src/grammar/)
- #zero-exponent-derivation: 1 grammar row cite (src/grammar/)
- #zero-exp-prefix-by-pos: 1 grammar row cite (src/grammar/)
- #rank-annihilated-morph-0e: 1 grammar row cite (src/grammar/)
- #ordinal-digit-morphs-n: 12 grammar row cites (src/grammar/)
- #rank-from-the-end: 5 grammar row cites (src/grammar/)
- #label-code-sense: 13 grammar row cites (src/grammar/)
- #label-below-zero: 6 grammar row cites (src/grammar/)
- #hyperbole-sense: 15 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- numeric-derivation.md
-->

# Numeric prefixes {#numeric-derivation-page}

To name a kind of thing by a number idea, put a [number](/numbers) body in front of a content root, joined by `x`{data-form=form.wordMark.compoundSeam}, the way English puts *quasi-*, *proto-*, *multi-*, or *tri-* in front of a noun. The body is the number word without its role letter and its ending. The number then says something about the kind itself (its essence, its parts, its rank, its catalog code) instead of counting anything in the sentence. The root comes last, as in every `x`{data-form=form.wordMark.compoundSeam} compound, so the word is a kind of the root. (cue: number, then `x`{data-form=form.wordMark.compoundSeam}, then the root)

The first section gives the rule and the word shape. The digitless bodies come next: they say what the kind is at a limit, such as its essence, its grain, or its first or final form, and one of them gives *quasi-*. A count body says how many parts the kind has, and a zero body with an exponent says the kind is wiped out or leaves a residue. A rank body says which rank the kind holds, a label body makes a code part of the kind, and a comic body exaggerates it.

### Numeric prefixes (number + `x`{data-form=form.wordMark.compoundSeam} + `ROOT`) {#numeric-derivation}
<!-- Agent summary: Rule: any free number body may precede `x`{data-form=form.wordMark.compoundSeam}; the word = the kind ROOT names, at that value of its structure; a `-` body is privative (lacks or undoes that structure). Shape: PoS + number body + `x`{data-form=form.wordMark.compoundSeam} + ROOT + ending. Body = a free number minus its role letter and ending (`grawal` → `rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp}); one role letter and one ending for the whole word; usable in any role. Says what kind, not how many: `zazozon dezuyolx gragel vayebel.` three dialogues / `zazozon dragexezuyol vayebel.` a three-part dialogue. Seam: `x`{data-form=form.wordMark.compoundSeam} exact, `mx`{data-form=form.wordMark.approximateSeam} approximate (`dragemxezuyol`). Always spelled out; shorthand (`+exROOT`) is for tables. Own tables only where the sense does not follow: limit bodies, quasi-, privative `-N`, wiped rank `#0e`; other bodies = the rule applied. Role letter may be `/th/`: `thragexezuyol` = a stance word with the three-part kind as its root. Ending as on any `x`{data-form=form.wordMark.compoundSeam} compound: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract sense, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume. Plural `-x`{data-form=form.pluralMark.plural} last (`zragexezuyolx`); stress on the first syllable; hosted `blragexezuyol` has syllabic `l`{data-form=form.wordMark.hosted}. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #numeric-derivation | rows dfe9e4a0a0dc | prose 35a06d0609ef | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/numeric-prefixes.ts)
row word.xFamily.numeric | word | allowed
  slot: z|d|b|v|g|w|h|th|y|x
  template: [word] PoS:z|d|b|v|g|w|h|th|y|x NUM:body(markers ra|ru|ro|re|rue|ruo, digits 0.., tails mowa|mowu|bawa|bawu|wa|wu) seam:x|mx ((ROOT:root x:x))* ROOT:root ending:l|m|n|r plural:x?
  reads: label | key xFamily:numeric
  solve: fn prefixedKind
  also cites: numeric-derivation.md#numeric-derivation, numeric-derivation.md#numeric-derivation, numeric-derivation.md#numeric-derivation, numeric-derivation.md#numeric-derivation
  accept: zrawaxolamal vayebel.
  teach: zazozon dragemxezuyol vayebel.
  reject: zragexal vayebel.
row numeric.approx | word | allowed
  slot: +mx
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#numeric-derivation, numeric-derivation.md#numeric-derivation
  accept: zazozon dragemxezuyol vayebel.
  teach: zazozon dragemxezuyol vayebel.
  reject: zragelxezuyel vayebel.
-->

**The rule.** Any free [number](/numbers) body may precede `x`{data-form=form.wordMark.compoundSeam}. As a body, the number gives a value of the kind's own structure, such as how many parts the kind has or which rank it holds. The word is then the kind the root names, at that value of its structure, and a `-` body is privative: the kind lacks or undoes that structure.

English often names a *kind of thing* with a number idea built in (*essence of love*, *a three-part dialogue*, *a quasi-friend*, *sample #1*). In Ageben you write the role letter, a number body, **`x`{data-form=form.wordMark.compoundSeam}**, then the content root and its ending. The number body has no role letter and no ending of its own: the role letter and one [word ending](/word-endings) belong to the whole word, and you can use that word in any role. (cue: the hyphen in *tri-dialogue*)

> `zrawaxolamal vuzuvem.`
>
> z-infinity-x-love | v-exist
>
> "There is an essence of love."

Here `rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp} is the body of the free number `grawal` with its `g`{data-form=form.roleLetter.adjective} and its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} taken off, and `olama` is the root for *love*.

```text
PoS + NUM + {x|mx} + ROOT + {-l|-m|-n|-r}
```

| Piece | Use | Cue |
|-------|-----|-----|
| **PoS** | The role letter of the whole word | |
| **NUM** | Number body: a free number without its role letter and its ending (`grawal` → **`rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp}**), written in tables in [shorthand](/number-markers#writing-preferred-shorthand) (`+e`, `_12`, `+1e`, …) | it starts with `r`{data-form=form.letter.approximant}, like every spoken number |
| **seam** | The letters between number and root: `x`{data-form=form.wordMark.compoundSeam} the number is exact; `mx`{data-form=form.wordMark.approximateSeam} approximately that number | the same `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} as `gragem` *about three* |
| **ROOT** | Any content root (`V(CV)+`), or an ordinary [`x`{data-form=form.wordMark.compoundSeam} compound](/compound-families#ordinary-compound-order), whose last root is the kind | |
| **Ending** | The root's sense, as on any `x`{data-form=form.wordMark.compoundSeam} compound: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} its everyday sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} its abstract sense; or `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} a resume | `zrawaxolamam` is the essence of love in its abstract sense, *cherished* |

The tables on this page write the number body in shorthand (`+exROOT`), but a real word is always spelled out (`zrawaxolamal`): shorthand is for free numbers only.

**Compare with:** a free [number](/numbers) word counts, ranks, or labels something in the sentence, and a numeric prefix says what kind the thing is. In this pair the *three* is first its own word after the noun, and then a prefix inside the noun:

> `zazozon dezuyolx gragel vayebel.`
>
> z-Azozon | [d-speech-x | g-three] | v-see
>
> "Azozon sees three dialogues."

> `zazozon dragexezuyol vayebel.`
>
> z-Azozon | d-three-x-speech | v-see
>
> "Azozon sees a three-part dialogue."

The letters between the number and the root are the seam. A plain `x`{data-form=form.wordMark.compoundSeam} means the number is exact. An `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before the `x`{data-form=form.wordMark.compoundSeam} makes the number approximate, as the ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} does on a free number:

> `zazozon dragemxezuyol vayebel.`
>
> z-Azozon | d-three.about-x-speech | v-see
>
> "Azozon sees a roughly three-part dialogue."

The finished word behaves as a content word. A numeric-prefix noun takes plural `-x`{data-form=form.pluralMark.plural} at the end as usual: `zragexezuyolx` ([plurality](/plurality)). Stress falls on its first syllable (*zra* in `zragexezuyol`), where on a free number it falls on the last digit. In a hosted `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word the `l`{data-form=form.wordMark.hosted} is syllabic before `r`{data-form=form.letter.approximant}, as on a hosted number: `blragexezuyol`.

The role letter may be `/th/` too. `thragexezuyol` is a stance word, a word that says how you stand toward the whole claim. Read it as you read a stance word built on a plain root ([speech manner](/tone-marks#speech-manner)), with the three-part kind in the place of that root.

The sections below take the bodies in turn. A few get a table of their own, because their sense does not follow from the free number alone: the limit bodies (essence, grain, void, first and final form), *quasi-*, the privative `-N`, and the wiped rank `#0e`. The other bodies are the rule applied, shown with examples.

### A kind at its limit: essence, grain, first or final form {#limit-polarity-stage}
<!-- Agent summary: Digitless body + `x`{data-form=form.wordMark.compoundSeam} + ROOT (the rule applied to a special value or a bare marker) = what the kind is at a limit, not how many. `+exROOT` essence (`zrawaxolamal`), `+e-xROOT` grain (`zrawuxolamal`), `-exROOT` void of (`zruwaxevemul`), `-e-xROOT` quasi- (`zruwuxahuyayel`), `#e-xROOT` first form (`zrowuxolamal`), `#exROOT` final form (`zrowaxonom`), `+xROOT` multi- (`zraxehaham`), `-xROOT` de- / un- (`vruxonom`). Spelled: marker `ra`{data-form=form.numberMarker.plus} / `ru`{data-form=form.numberMarker.minus} / `ro`{data-form=form.numberMarker.rank} + `wa`{data-form=form.numberWord.exponentUp} (far end) or `wu`{data-form=form.numberWord.exponentDown} (near end), as on a special value; marker alone: `ra`{data-form=form.numberMarker.plus} multi-, `ru`{data-form=form.numberMarker.minus} de-. Pairs: `zazozon drawaxolamal vayebel.` / `zazozon drawuxolamal vayebel.`; `zalazun drowuxonom varuyol.` / `zalazun drowaxonom varuyol.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #limit-polarity-stage | rows 91784fc15f5b | prose 9d4227c38678 | confirmed by agent 2026-12-18, prose unchanged
rows: 8 (src/grammar/numeric-prefixes.ts)
row numeric.body.infinity | word | allowed
  slot: family x body(markers ra, digits 0, tails wa)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#hyperbole-sense
  accept: zrawaxolamal vayebel.
  teach: zazozon drawaxolamal vayebel. ; zazozon drawaxazulam vayebel.
row numeric.body.grain | word | allowed
  slot: family x body(markers ra, digits 0, tails wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage
  accept: zrawuxolamal vayebel.
  teach: zazozon drawuxolamal vayebel.
row numeric.body.void | word | allowed
  slot: family x body(markers ru, digits 0, tails wa)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage
  accept: zruwaxevemul vayebel.
  teach: zruwaxevemul
row numeric.body.quasi | word | allowed
  slot: family x body(markers ru, digits 0, tails wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#quasi-the-shape-of-a-kind, numeric-derivation.md#quasi-the-shape-of-a-kind, numeric-derivation.md#quasi-the-shape-of-a-kind, numeric-derivation.md#quasi-the-shape-of-a-kind
  accept: zruwuxahuyayel vayebel.
  teach: zruwuxahuyayel ; zahelan gruwuxahuyayel.
row numeric.body.origin | word | allowed
  slot: family x body(markers ro, digits 0, tails wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage
  accept: zrowuxolamal vayebel.
  teach: zalazun drowuxonom varuyol.
row numeric.body.telos | word | allowed
  slot: family x body(markers ro, digits 0, tails wa)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage
  accept: zrowaxonom vayebel.
  teach: zalazun drowaxonom varuyol.
  reject: zrowoxolamal vayebel.
row numeric.body.poly | word | allowed
  slot: family x body(markers ra, digits 0, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage
  accept: zraxehaham vayebel.
  teach: zraxehaham
row numeric.body.de | word | allowed
  slot: family x body(markers ru, digits 0, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#limit-polarity-stage
  accept: zazozon vruxonom.
  teach: vruxonom
-->

English names a kind at a limit: its essence, its smallest grain, its absence, its first or final form, many of it, or its undoing (*essence of love*, *multi-faith*). In Ageben the digitless bodies do this, by [the rule](#numeric-derivation): each is a [special value](special-values.md#special-values) or a bare marker, read as the kind at that limit. Before a root, they say what the kind is, not how many there are.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`+exROOT`** | essence / absolute / pure type of ROOT | `zrawaxolamal`: *essence of love* | `+e` = plus with no cap: nothing left to add |
| **`+e-xROOT`** | grain / seed / infinitesimal of ROOT | `zrawuxolamal`: *grain of love* | `+e-` = that same plus, at the tiny end: a speck |
| **`-exROOT`** | void of / absolute anti-ROOT | `zruwaxevemul`: *void of fear* | `-e`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentUp} = minus with no floor: none of the kind |
| **`-e-xROOT`** | **quasi-ROOT**: the shape of ROOT without treating it as fully real (English **`quasi-`**); **`-e-1xROOT`** / **`-e-2xROOT`** = quasi-N | `zruwuxahuyayel`: *quasi-friend*; `zruwudoxewum`: *quasi-pair* | `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown} = imaginary amount: the outline, not the ledger |
| **`#e-xROOT`** | origin / prototype / onset-form of ROOT | `zrowuxolamal`: *love in its beginning form* | `#e-` = start-place: the first rung |
| **`#exROOT`** | telos / culmination / final form of ROOT | `zrowaxonom`: *story’s final form* | `#e` = last place: where the kind finishes |
| **`+xROOT`** | poly- / multi-ROOT (unspecified >1) | `zraxehaham`: *multi-faith* | `+` = more than one, how many unnamed |
| **`-xROOT`** | de- / un- / deficit-ROOT | `vruxonom`: *to de-tale* | `-` = take that structure away |

The eight bodies are easier to learn spelled out, as four pairs. In three of the pairs a marker is followed by `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}: `rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp} is the essence and `rawu`{data-form=form.numberMarker.plus+form.numberWord.exponentDown} the grain, `ruwa`{data-form=form.numberMarker.minus+form.numberWord.exponentUp} is the void and `ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown} is *quasi-*, `rowu`{data-form=form.numberMarker.rank+form.numberWord.exponentDown} is the first form and `rowa`{data-form=form.numberMarker.rank+form.numberWord.exponentUp} the final form. In the fourth pair the marker stands alone before the `x`{data-form=form.wordMark.compoundSeam}: `ra`{data-form=form.numberMarker.plus} for *multi-* and `ru`{data-form=form.numberMarker.minus} for *de-*.

The two halves of a pair differ in one syllable, `wa`{data-form=form.numberWord.exponentUp} toward the far end and `wu`{data-form=form.numberWord.exponentDown} toward the near end, as on a [special value](special-values.md#special-values). With the plus marker `ra`{data-form=form.numberMarker.plus}, `wa`{data-form=form.numberWord.exponentUp} gives the essence and `wu`{data-form=form.numberWord.exponentDown} gives the grain:

> `zazozon drawaxolamal vayebel.`
>
> z-Azozon | d-infinity-x-love | v-see
>
> "Azozon sees an essence of love."

> `zazozon drawuxolamal vayebel.`
>
> z-Azozon | d-grain-x-love | v-see
>
> "Azozon sees a grain of love."

With the rank marker `ro`{data-form=form.numberMarker.rank}, `wu`{data-form=form.numberWord.exponentDown} gives the kind's first form and `wa`{data-form=form.numberWord.exponentUp} its final form:

> `zalazun drowuxonom varuyol.`
>
> z-Alazun | d-origin-x-tale | v-write
>
> "Alazun writes a story in its beginning form."

> `zalazun drowaxonom varuyol.`
>
> z-Alazun | d-telos-x-tale | v-write
>
> "Alazun writes a story in its final form."

The last pair has no `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}. `ra`{data-form=form.numberMarker.plus} alone is *more than one* with the number unnamed, which gives `zraxehaham`, *multi-faith*. `ru`{data-form=form.numberMarker.minus} alone takes the structure away, which gives `vruxonom`, *to de-tale*. The minus pair with `wa`{data-form=form.numberWord.exponentUp} and `wu`{data-form=form.numberWord.exponentDown} is `zruwaxevemul`, *void of fear*, and `zruwuxahuyayel`, *quasi-friend*, and the next section takes up *quasi-* on its own.

### Quasi-: the shape of a kind
<a id="quasi"></a>
<a id="quasi-root"></a>
<a id="quasi-n"></a>
<!-- Agent summary: `-e-xROOT` (spelled `ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown} + `x`{data-form=form.wordMark.compoundSeam}) = quasi-ROOT: the kind's shape without a full claim that the thing is that kind. `zahelan gahuyayel.` is a friend / `zahelan gruwuxahuyayel.` is a quasi-friend. Any role letter: `zruwuxahuyayel` noun, `vruwuxahuyayel` verb, `gruwuxezazem` adjective, `glruwuxezazem zahuyayel` adjective before its noun (a quasi-official friend), `hruwuxezazem` adverb, `wruwuxubemum gubemum` extra detail, `yruwuxahuyayel` interjection, `xruwuxahuyayel` topic (now, about a quasi-friend). No root → a number: `gruwul` just short. Quasi-N: `-e-1xROOT` as-if one (`zruwubaxadowem`), `-e-2xROOT` as-if a pair (`zruwudoxewum`, `druwudoxabewom`); N = the digit `+N` uses; spoken `ru`{data-form=form.numberMarker.minus} + `wu`{data-form=form.numberWord.exponentDown} + digit, a bare order of magnitude. Contrast: `dradoxabewom` real mutual, `drudoxabewom` one-sided (privative), `druwudoxabewom` quasi-mutual, `druwuxabewom` quasi, N unnamed; no root → `gruwubal` / `gruwudol` real negative amounts. Zero-shaped quasi → `-0xROOT` or `-0e-xROOT`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #quasi-n | rows 522d416aac6e | prose 18f0e8933ce1 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.quasiN | word | allowed
  slot: family x body(markers ru, groups ..0, exponent sign - value 1..2)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#quasi-with-a-number-of-parts, numeric-derivation.md#quasi-the-shape-of-a-kind, numeric-derivation.md#quasi-the-shape-of-a-kind, numeric-derivation.md#quasi-the-shape-of-a-kind
  accept: zruwudoxewum vayebel.
  teach: zazozon druwudoxabewom vayebel.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #quasi-the-shape-of-a-kind | rows afb9b57530b2 | prose 18f0e8933ce1 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.reserved.quasiZero | word | open
  slot: family x body(markers ru, tails wu)
  shape: [word] PoS:z|d|b|v|g|w|h|th|x|y NUM:body(markers ru, groups ..0, exponent sign - value ..0) seam:x|mx ((ROOT:root x:x))* ROOT:root ending:l|m|n|r plural:x?
  note: Two guesses compete: anti-null (`-0xROOT`) and micro-residue (`-0e-xROOT`)
  also cites: numeric-derivation.md#quasi-the-shape-of-a-kind
  accept: zrumoxaram vayebel.
  reject: zruwumoxaram vayebel.
-->

English *quasi-* says something has the shape or role of a kind without counting as the real thing (*quasi-friend*, *quasi-official*). Spell that as `-e-xROOT`, which is `ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown} and then `x`{data-form=form.wordMark.compoundSeam} before the root. The word gives the kind's shape without fully claiming that the thing is that kind.

Compare a plain claim with the quasi one. The role letter, the root and the ending are the same, and `ruwux`{data-form=form.numberMarker.minus+form.numberWord.exponentDown+form.wordMark.compoundSeam} goes in front of the root:

> `zahelan gahuyayel.`
>
> z-Ahelan | g-friend
>
> "Ahelan is a friend."

> `zahelan gruwuxahuyayel.`
>
> z-Ahelan | g-quasi-x-friend
>
> "Ahelan is a quasi-friend."

Change only the role letter to use it as a noun, verb, adjective, and so on.

| PoS | `-e-x…` | Examples |
|-----|---------|----------|
| **`/z/` `/d/` `/b/`** (noun) | a quasi-entity | `zruwuxahuyayel`: *a quasi-friend*; `druwuxubemum`: *a quasi-melancholy* |
| **`/v/`** (verb) | to treat as quasi- / as-if that kind | `vruwuxahuyayel`: *to quasi-befriend* / treat as friend-shaped |
| **`/ɡ/`** (adjective) | *quasi-* (ascribed) | `gruwuxezazem`: *quasi-official* |
| **`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}** (adjective before its noun) | *quasi-* (ascribed to the next noun) | `glruwuxezazem zahuyayel`: *a quasi-official friend* |
| **`/h/`** (adverb) | under quasi- framing | `hruwuxezazem`: *quasi-officially* |
| **`/w/`** (extra detail) | host graded as quasi- | `wruwuxubemum gubemum`: *quasi-melancholy* |
| **`/y/`** (interjection) | *Quasi-!* / *As if that kind!* | `yruwuxahuyayel` |
| **`/x/`** (topic) | the quasi kind as the topic | `xruwuxahuyayel`: *now, about a quasi-friend* |

**Compare with:** with no root, `gruwul` is the [just short](special-values.md#just-short) amount, and `vruwul` / `thruwul` / `yruwul` / `xruwul` are that number as a verb, stance, interjection, or discourse word. Before a root, `-e-xROOT` gives a *quasi-* version of that kind.

#### Quasi- with a number of parts

For *quasi-* with a number of parts (*as if one*, *as if a pair*), write **`-e-N`**, where N is the digit that `+N` uses for that many parts. Spoken, the body is `ru`{data-form=form.numberMarker.minus} + `wu`{data-form=form.numberWord.exponentDown} + the digit N, a [bare order of magnitude](/digitless-exponents#bare-oom). The word says the kind is as if it had that many parts, without claiming it really has them.

With `do`{data-form=form.digit.two}, the digit two, after `ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown}, the commitment is only as if mutual:

> `zazozon druwudoxabewom vayebel.`
>
> z-Azozon | d-quasi-two-x-commitment | v-see
>
> "Azozon sees quasi-mutual commitment."

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`-e-1xROOT`** | quasi-unit / as-if singleton: unit-shaped without being a real one (twin **`+1xROOT`**) | `zruwubaxadowem`: *a quasi-single voice* / as-if primary voice | `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown} outline + `1` = as-if one |
| **`-e-2xROOT`** | quasi-dual / imaginary duality: pair/mutual *as if*, not real reciprocity (twin **`+2xROOT`**) | `gruwudoxabewom`: *quasi-mutual commitment*; `zruwudoxewum`: *quasi-pair / as-if partnership* | `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown} outline + `2` = as-if a pair |

Each of the two has a twin with a plus body, `+1xROOT` or `+2xROOT`, which says the kind really has that many parts. Here is the as-if pair beside that twin and the other minus bodies, each on the root for *commitment*:

- `dradoxabewom` (`+2xROOT`): real mutual commitment
- `drudoxabewom` (`-2xROOT`, the privative): one-sided commitment
- `druwudoxabewom` (`-e-2xROOT`): quasi-mutual commitment, mutual *as if*
- `druwuxabewom` (`-e-xROOT`): quasi-commitment, its number of parts unnamed

**Compare with:** with no root, `gruwubal` / `gruwudol` are real negative amounts in the order-of-magnitude bands −1 / −2.

For a zero-shaped quasi, use `-0xROOT` (anti-null, a kind that will not zero) or `-0e-xROOT` (micro-residue, a residue at the tiny end). The role letters work as in the quasi table above.

### How many parts the kind has (`+N` / `-N`) {#scalar-digit-morphs-n-n}
<a id="scalar-digit-morphs"></a>
<!-- Agent summary: A one-digit plus body `+N` before `x`{data-form=form.wordMark.compoundSeam} (spoken `ra`{data-form=form.numberMarker.plus} + digit) = how many parts the kind has, not how many things: `+N` reads *has N parts*; a minus body `-N` (`ru`{data-form=form.numberMarker.minus} + digit) = privative: the kind lacks or undoes that N-part structure. `zazozon dradoxabewom vayebel.` mutual / `zazozon drudoxabewom vayebel.` one-sided. No per-digit sense: a coined word may settle on a narrower sense of its count (`zrahuxuhuyom` a framed judgment), which belongs to that word; a newly coined `+N` word = the plain count. `#N` is a different job (which order). `+0xROOT` emptied or resettable (`dramoxaram` a wiped debt), `-0` won't zero (`drumoxaram`); any role letter. `-exROOT` void of the kind ≠ `+0xROOT` a resettable instance: `gruwaxeguyom` void of hope / `grumoxeguyom` hope that won't go to zero. Seam `mx`{data-form=form.wordMark.approximateSeam} → nearly wiped (`dramomxaram`). Stronger wipe → `+0exROOT`; with no root, `vramowal` annihilate. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #scalar-digit-morphs-n-n | rows 3ff360fe97e6 | prose b1134fe66d12 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.parts | word | allowed
  slot: family x body(markers ra|ru, digits 1, tails none, plain)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#null-anti-null-by-pos-0-0, numeric-derivation.md#null-anti-null-by-pos-0-0, numeric-derivation.md#scalar-digit-morphs-n-n, numeric-derivation.md#scalar-digit-morphs-n-n, numeric-derivation.md#scalar-digit-morphs-n-n, numeric-derivation.md#scalar-digit-morphs-n-n, numeric-derivation.md#scalar-digit-morphs-n-n
  accept: zragexezuyol vayebel.
  teach: zazozon dramoxaram vayebel. ; zazozon dradoxabewom vayebel. ; zazozon drumoxaram vayebel.
-->

English *a pair of…*, *three-part…*, *primary…* can say how many parts the kind has, not how many things the sentence is about. Write a one-digit plus body `+N` before the `x`{data-form=form.wordMark.compoundSeam}: spoken, the marker then the digit (`ra`{data-form=form.numberMarker.plus} + `ba`{data-form=form.digit.one} for `+1`, spelled as in `zrabaxadowem`). By [the rule](#numeric-derivation), `+N` reads *has N parts*. A minus body `-N` (including `-0`, spoken `ru`{data-form=form.numberMarker.minus} + digit) is the **privative**: the kind lacks that N-part structure, or undoes it (*one-sided* instead of *mutual*).

In this pair the marker vowel is the difference. `ra`{data-form=form.numberMarker.plus} gives the kind with two sides, and `ru`{data-form=form.numberMarker.minus} the kind that lacks them:

> `zazozon dradoxabewom vayebel.`
>
> z-Azozon | d-two-x-commitment | v-see
>
> "Azozon sees mutual commitment."

> `zazozon drudoxabewom vayebel.`
>
> z-Azozon | d-minus-two-x-commitment | v-see
>
> "Azozon sees one-sided commitment."

| Ageben | Coined word | `-N` | Privative English |
|--------|-------------|------|-------------------|
| **`+1xROOT`** | `zrabaxadowem`: *a single / primary voice*; SI measure nouns use published unit metaphors instead ([measure phrases](/measures-and-percent#measure-phrases)) | `zrubaxadowem` | *an indistinct / non-singular voice* |
| **`+2xROOT`** | `gradoxabewom`: *mutual commitment* | `grudoxabewom` | *one-sided commitment* |
| **`+3xROOT`** | `zragexezuyol`: *a three-part dialogue* | `zrugexogahom` | *non-tripartite institution* |
| **`+4xROOT`** | `zrahuxuhuyom`: *a four-part / framed judgment* | `zruhuxemunam` | *an unframed message* |
| **`+5xROOT`** | `zrazaxuwal`: *a handy / five-fold toolkit* | `zruzaxagom` | *a plan without practical grasp* |
| **`+6xROOT`** | `zravoxuvahal`: *a hexagonal / six-part factory* | `zruvoxuhunam` | *an unpacked team* |
| **`+7xROOT`** | `zrarexorudam`: *a seven-fold / week-cycle ritual* | `zrurexorudam` | *a broken-cycle ritual* |
| **`+8xROOT`** | `zraluxugohum`: *an octet / eight-part blockage* | `zruluxugohum` | *a non-octet blockage* |
| **`+9xROOT`** | `zranaxonurel`: *a nine-part / near-full note* | `zrunaxonurel` | *a far-from-full note* |
| **`+0xROOT`** | `vramoxodoram`: *to zero-score / null the score* | `grumoxodoram` | *a score that won’t null* / *stubborn residual score* (**anti-null**) |

Each coined word above has its own English gloss. A coined word may settle on a narrower sense of its count (a *framed* judgment, a *handy* toolkit), and that sense belongs to the word. A new `+N` word that you coin reads as the plain count, *has N parts*.

**Not the same job as:** a rank body `#N`, which says which order. `+N` says how many parts.

#### Wiped clean or left over, by role letter (`+0` / `-0`) {#null-anti-null-by-pos-0-0}
<a id="null-anti-null"></a>

English can call a thing wiped clean (*a wiped debt*) or stubbornly left over (*a debt that won’t zero*). A `+0` body treats ROOT as resettable or emptied, and a `-0` body treats ROOT as resisting emptying, an insistent residue. The marker vowel is again the difference:

> `zazozon dramoxaram vayebel.`
>
> z-Azozon | d-zero-x-debt | v-see
>
> "Azozon sees a wiped debt."

> `zazozon drumoxaram vayebel.`
>
> z-Azozon | d-minus-zero-x-debt | v-see
>
> "Azozon sees a debt that won’t zero."

The role letter says *what kind of thing* is emptied or resists, as on any word, and in each pair the `-0` word is the privative:

- `zramoxaram`: *a wiped debt*; `zrumoxaram`: *a debt that won’t zero*
- `vramoxodoram`: *to null the score*; `vrumoxodoram`: *to refuse to zero the score*
- `gramoxodoram`: *null, reset*; `grumoxodoram`: *residual, won’t null*
- `hramoxuzubam`: *with effort zeroed*; `hrumoxuzubam`: *with irreducible effort*
- `yramoxodoram`: *Zero it!*; `yrumoxodoram`: *Won’t zero!*

Keep `+0` apart from the void body `-e`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentUp}. `-exROOT` is *void of ROOT*, which means there is no such kind, and `+0xROOT` is a resettable instance of that kind. That is why `gruwaxeguyom` is *void of hope*, while `grumoxeguyom` is *hope that won’t go to zero*.

With an `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before the `x`{data-form=form.wordMark.compoundSeam}, the approximate seam, the wipe is only approximate: nearly emptied.

> `zazozon dramomxaram vayebel.`
>
> z-Azozon | d-zero.about-x-debt | v-see
>
> "Azozon sees a nearly wiped debt."

**Related form:** a stronger wipe of the kind is total null `+0exROOT`. *Annihilate* with no root is the free number verb `vramowal`.

#### A longer count of parts {#longer-part-count}
<!-- Agent summary: Example of the prefix rule: any free number body may stand before `x`{data-form=form.wordMark.compoundSeam}, however many digits; for a count the word = the kind with that many parts, not a count of things. Several digits: `+12xROOT` = `ra`{data-form=form.numberMarker.plus} + `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two} (`zrabadoxezuyol` a twelve-part dialogue). Decimal point `ye`{data-form=form.numberWord.decimalPoint} after the digits to its left: `+2.5xROOT` (`zradoyezaxonom` a story in two and a half parts). A thousand or more: groups with `the`{data-form=form.numberWord.groupSeparator} where English writes the comma, each group after the first three digits: `+3,000xROOT` (`zragethemomomoxobeval` a 3,000-piece puzzle). Always spelled out. Pair: `zazozon dezuyolx grabadol vayebel.` twelve dialogues / `zazozon drabadoxezuyol vayebel.` a twelve-part dialogue. Minus = still the privative, with several digits, a decimal or groups: `-12xROOT` (`zazozon drubadoxezuyol vayebel.` a dialogue without a twelve-part structure); free `-12` after a noun is a fraction. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #longer-part-count | rows 4f8f5bdb4ddc | prose 956faa0486ca | confirmed by agent 2026-12-17, prose unchanged
rows: 4 (src/grammar/numeric-prefixes.ts)
row numeric.body.partsLong | word | allowed
  slot: family x body(markers ra, digits 2.., tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#longer-part-count, numeric-derivation.md#longer-part-count, numeric-derivation.md#longer-part-count
  accept: zragegexezuyol vayebel.
  teach: zazozon drabadoxezuyol vayebel.
row numeric.body.decimal | word | allowed
  slot: family x body(markers ra, decimal)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#longer-part-count
  accept: zrabayebaxezuyol vayebel.
  teach: zalazun dradoyezaxonom varuyol.
row numeric.body.groups | word | allowed
  slot: family x body(groups)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#longer-part-count
  accept: zragethemomomoxezuyol vayebel.
  teach: zalazun dragethemomomoxobeval vayebel.
  reject: zragethegexezuyol vayebel. (thousandsGroup)
row numeric.body.privativeLong | word | allowed
  slot: family x body(markers ru, digits 2.., tails none) ; family x body(markers ru, digit 1.., exponent value 1..)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#longer-part-count, numeric-derivation.md#part-count-with-exponent, numeric-derivation.md#longer-part-count, numeric-derivation.md#part-count-with-exponent
  accept: zrudodoxezuyol vayebel.
  teach: zazozon drubadoxezuyol vayebel. ; zruwageyagexobeval
-->

English can give a kind a part count of any size (*a twelve-part dialogue*, *a 3,000-piece puzzle*). Any free [number](/numbers) can be the body of a [numeric prefix](#numeric-derivation), and for a count the word names the kind with that many parts. A number body before the `x`{data-form=form.wordMark.compoundSeam} takes as many digits as a free number does.

In this pair the *twelve* is first a free number after the noun, and then a prefix inside the noun:

> `zazozon dezuyolx g+12 vayebel.`
>
> 🔊 `zazozon dezuyolx grabadol vayebel.`
>
> z-Azozon | [d-speech-x | g-twelve] | v-see
>
> "Azozon sees twelve dialogues."

> `zazozon drabadoxezuyol vayebel.`
>
> z-Azozon | d-twelve-x-speech | v-see
>
> "Azozon sees a twelve-part dialogue."

The prefix is spelled out, as every numeric prefix is: the marker `ra`{data-form=form.numberMarker.plus}, the digits `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two}, then `x`{data-form=form.wordMark.compoundSeam}.

A decimal point in the body is `ye`{data-form=form.numberWord.decimalPoint} after the digits to its left, as [in a free number](/digitless-exponents#exponents). So `+2.5` is `ra`{data-form=form.numberMarker.plus} `do`{data-form=form.digit.two} `ye`{data-form=form.numberWord.decimalPoint} `za`{data-form=form.digit.five}:

> `zalazun dradoyezaxonom varuyol.`
>
> z-Alazun | d-2.5-x-tale | v-write
>
> "Alazun writes a story in two and a half parts."

A body of a thousand or more is said in groups, with `the`{data-form=form.numberWord.groupSeparator} where English writes the comma, and each group after the first has three digits. This is the [group separator](/digitless-exponents#group-separator) of a free number. So `+3,000` is `ra`{data-form=form.numberMarker.plus} `ge`{data-form=form.digit.three}, then `the`{data-form=form.numberWord.groupSeparator}, then `mo`{data-form=form.digit.zero} `mo`{data-form=form.digit.zero} `mo`{data-form=form.digit.zero}:

> `zalazun dragethemomomoxobeval vayebel.`
>
> z-Alazun | d-3,000-x-puzzle | v-see
>
> "Alazun sees a 3,000-piece puzzle."

> `zalazun drobathemomomoxobeval vayebel.`
>
> z-Alazun | d-#1,000-x-puzzle | v-see
>
> "Alazun sees a thousandth puzzle."

A minus body stays the [privative](#scalar-digit-morphs-n-n) with a longer count: the kind lacks a structure of that many parts. Its count is written as a plus body's count is, with several digits, a decimal point or groups. So `-12` is `ru`{data-form=form.numberMarker.minus} `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two}:

> `zazozon drubadoxezuyol vayebel.`
>
> z-Azozon | d-minus-twelve-x-speech | v-see
>
> "Azozon sees a dialogue without a twelve-part structure."

As a free number after a noun, `-12` is a [fraction](/measures-and-percent#fractions), *a twelfth of*. Before a root it is the privative, as the one-digit `-2` is.

| Ageben | Use | English |
|--------|-----|---------|
| **`+12xROOT`** | a part count with several digits | `zrabadoxezuyol`: *a twelve-part dialogue* |
| **`+2.5xROOT`** | a part count with a decimal point | `zradoyezaxonom`: *a story in two and a half parts* |
| **`+3,000xROOT`** | a part count in groups of three digits | `zragethemomomoxobeval`: *a 3,000-piece puzzle* |
| **`-12xROOT`** | the privative of a longer count | `zrubadoxezuyol`: *a dialogue without a twelve-part structure* |

#### A part count with an exponent {#part-count-with-exponent}
<!-- Agent summary: Example of the prefix rule: a free number with an exponent is a body too; before `x`{data-form=form.wordMark.compoundSeam} = the same part count its plain digits give, spelled as on a free number: `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} + exponent digits, `ya`{data-form=form.numberWord.exponentEnd}, then the count's digits. The body `+3e3`: `zalazun drawageyagexobeval vayebel.` a 3,000-piece puzzle. Negative exponent as on a free number: `+25e-1` = 2.5 (`zrawubayadozaxonom` = `zradoyezaxonom`). A minus body takes the exponent spelling too, still the privative: `-3e3` (`zruwageyagexobeval`). Pick the exponent for a count you would write that way as a free number; plain digits otherwise. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #part-count-with-exponent | rows e090fd3e991e | prose becd2990966a | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.partsExponent | word | allowed
  slot: family x body(markers ra, digit 1.., exponent value 1..)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#part-count-with-exponent, numeric-derivation.md#part-count-with-exponent, numeric-derivation.md#part-count-with-exponent, numeric-derivation.md#part-count-with-exponent, numeric-derivation.md#part-count-with-exponent
  accept: zrawubayazaxaram vayebel.
  teach: zalazun drawageyagexobeval vayebel.
-->

A free number [with an exponent](/digitless-exponents#exponents), such as `g+3e3` for 3000, can be the body of a [numeric prefix](#numeric-derivation) as well. The word then names the same kind as the word with that count in plain digits. Put the exponent in the body the way [a free number](/digitless-exponents#exponents) does: `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}, the exponent's digits, `ya`{data-form=form.numberWord.exponentEnd}, and then the digits of the count.

The body `+3e3` gives the puzzle of the last section again:

> `zalazun drawageyagexobeval vayebel.`
>
> z-Alazun | d-three-e-three-x-puzzle | v-see
>
> "Alazun sees a 3,000-piece puzzle."

A negative exponent works as it does on a free number: `zrawubayadozaxonom`, with `+25e-1`, is the story in two and a half parts, the kind that `zradoyezaxonom` names. A minus body takes the exponent spelling too: `zruwageyagexobeval`, with `-3e3`, is the privative of that puzzle, one without a 3,000-piece structure.

Pick the exponent for a count you would write that way as a free number, such as a very large one. For other counts, plain digits are shorter.

#### Thousands of a kind (`+eN`) {#thousands-of-a-kind}
<!-- Agent summary: Example of the prefix rule: a free bare order of magnitude (exponent digits, no count digit) is a body too; before `x`{data-form=form.wordMark.compoundSeam} = the kind at that size, no count (`+e3xROOT` thousands of the kind), spoken `ra`{data-form=form.numberMarker.plus} + `wa`{data-form=form.numberWord.exponentUp} + exponent digit, no `ya`{data-form=form.numberWord.exponentEnd}. Each exponent digit gives its free size: `+e1` tens (`zrawabaxadowem`), `+e2` hundreds (`zrawadoxadowem`), `zrawagexadowem` thousands, `+e6` millions (`zrawavoxadowem`). Pair: `zazozon dadowemx grawagel vebal.` thousands of voices (a count band) / `zazozon drawagexadowem vebal.` a voice of thousands (one thing, that kind). Exponent 1 or more: a kind has no ones band, `+e0` is not a word before a root. By what follows `wa`{data-form=form.numberWord.exponentUp}: nothing = essence (`zrawaxolamal`); a digit = that size band; a digit + `ya`{data-form=form.numberWord.exponentEnd} + count digits = an exact count (`+3e3`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #thousands-of-a-kind | rows fb2c2e727aea | prose dcc17c583215 | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.magnitude | word | allowed
  slot: family x body(markers ra, groups ..0, exponent sign + value 1..)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind, numeric-derivation.md#thousands-of-a-kind
  accept: zrawagexolamal vayebel.
  teach: zazozon drawagexadowem vebal.
  reject: zrawamoxolamal vayebel.
-->

English *thousands of* gives a size and no count. A free number does that with a bare order of magnitude, an exponent with no other digits: `grawagel` is *thousands*. Any free number can be the body of a [numeric prefix](#numeric-derivation), and that includes the [bare order of magnitude](/digitless-exponents#bare-oom). Before a root, a bare order of magnitude says the kind is that size: `+e3xROOT` is *thousands of* the kind, taken as one thing. In speech the body is `ra`{data-form=form.numberMarker.plus}, then `wa`{data-form=form.numberWord.exponentUp}, then the exponent digit, with no `ya`{data-form=form.numberWord.exponentEnd}.

As a free number after the noun, the thousands give a band, a range of sizes, for how many voices there are: `zazozon dadowemx grawagel vebal.` is *Azozon hears thousands of voices*. As a prefix they are part of the kind. Azozon then hears one thing, and its kind is voices by the thousand:

> `zazozon drawagexadowem vebal.`
>
> z-Azozon | d-magnitude-three-x-voice | v-hear
>
> "Azozon hears a voice of thousands."

The second word is built like `zrabaxadowem`, *a single voice*, with a size where that word has the digit one. Each exponent digit gives the size it gives a free number: `zrawabaxadowem`, with `+e1`, is *a voice of tens*, `zrawadoxadowem` (`+e2`) *a voice of hundreds*, and `zrawavoxadowem` (`+e6`) *a voice of millions*.

The exponent is 1 or more. A kind has no ones band, so `+e0` is not a word before a root.

Three bodies start `ra`{data-form=form.numberMarker.plus} `wa`{data-form=form.numberWord.exponentUp}, and what follows the `wa`{data-form=form.numberWord.exponentUp} tells them apart. With nothing after the `wa`{data-form=form.numberWord.exponentUp}, the body is the [essence](#limit-polarity-stage), as `rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp} in `zrawaxolamal`. With one exponent digit it is a size, as in `zrawagexadowem`. With an exponent digit, then `ya`{data-form=form.numberWord.exponentEnd} and a count, it is an exact count, as `+3e3` is in the last section.

#### A portion of the kind (percent) {#portion-of-a-kind}
<!-- Agent summary: Example of the prefix rule: a free percent (a count closed by `yo`{data-form=form.numberWord.percent}) is a body too; before `x`{data-form=form.wordMark.compoundSeam} = a portion of the kind: the thing is that kind to that percent, not fully. `yo`{data-form=form.numberWord.percent} is last in the body, right before `x`{data-form=form.wordMark.compoundSeam}: `+50%` = `ra`{data-form=form.numberMarker.plus} `za`{data-form=form.digit.five} `mo`{data-form=form.digit.zero} `yo`{data-form=form.numberWord.percent} (`grazamoyoxunugem` a half-truth), `+25%` (`zradozayoxunugem` a quarter-truth). Pair: `zemunam gunugem.` a fact / `zemunam grazamoyoxunugem.` a half-truth. Free percent after a noun = a share of the things, each a whole one: `zazozon dunugemx g+50% vayebel.` half of the facts. Quasi- (`ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown}) = the kind's shape, no amount; a percent body = how much. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #portion-of-a-kind | rows 86cc65d5e5db | prose 510070d9068a | confirmed by agent 2026-12-18, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.percent | word | allowed
  slot: family x body(markers ra, percent)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#portion-of-a-kind, numeric-derivation.md#portion-of-a-kind, numeric-derivation.md#portion-of-a-kind, numeric-derivation.md#portion-of-a-kind
  accept: zrageyoxezuyol vayebel.
  teach: zemunam grazamoyoxunugem.
  reject: zrazayomoxunugem vayebel.
-->

English *half-truth* names something that is a kind only in part. A free [percent](/measures-and-percent#percent-and-percentage-points), a count number closed by `yo`{data-form=form.numberWord.percent}, can be the body of a [numeric prefix](#numeric-derivation) too. Before a root, a body closed by `yo`{data-form=form.numberWord.percent} gives a portion of the kind: the thing is that kind to that percent, and not fully. The `yo`{data-form=form.numberWord.percent} comes last in the body, right before the `x`{data-form=form.wordMark.compoundSeam}, so `+50%` is `ra`{data-form=form.numberMarker.plus} `za`{data-form=form.digit.five} `mo`{data-form=form.digit.zero} `yo`{data-form=form.numberWord.percent}.

Compare a plain claim with the half one. The role letter, the root and the ending are the same:

> `zemunam gunugem.`
>
> z-message | g-fact
>
> "The message is a fact."

> `zemunam grazamoyoxunugem.`
>
> z-message | g-50-percent-x-fact
>
> "The message is a half-truth."

Other digits work the same way: `zradozayoxunugem`, with `+25%`, is *a quarter-truth*.

A free percent after a noun takes a share of the things instead. `zazozon dunugemx g+50% vayebel.` is *Azozon sees half of the facts*, and each fact in that half is a whole fact.

**Compare with:** [quasi-](#quasi) (`ruwu`{data-form=form.numberMarker.minus+form.numberWord.exponentDown}), which gives the shape of a kind and no amount: `zruwuxahuyayel` is *a quasi-friend*. Use a percent body when you say how much of the kind is there.

### A kind wiped out, or left as a residue
<a id="zero-exponent-derivation"></a>
<a id="total-null"></a>
<!-- Agent summary: Zero × exponent body + `x`{data-form=form.wordMark.compoundSeam} + ROOT = the kind wiped out, or left as a residue, not an amount. Digitless bodies, marker `+0` wipe / `-0` residue, with scale `e`{data-form=form.writtenExponent.exponentUp} total, `e-`{data-form=form.writtenExponent.exponentDown} tiny end: `+0exROOT` total null (`vramowaxodoram`, `zramowaxaram`), `+0e-xROOT` sterile (`zramowuxeguyom`), `-0exROOT` absolute residue (`zrumowaxaram`), `-0e-xROOT` micro-residue (`zrumowuxevum`). Exponent with digits, any K but `0`: `+0eKxROOT` = the kind measured as zero at the 10ᴷ place (`zrawubayamoxobevam` K = −1, `zrawadoyamoxaram` K = 2); `-0eKxROOT` = a residue of the kind too small for the 10ᴷ place to show (`zruwubayamoxaram`). `zazozon dramowaxaram vayebel.` totally wiped / `zazozon drumowaxaram vayebel.` absolute residue. Emptiness chain: `-exROOT` void (`gruwaxeguyom`), `+0xROOT` resettable null (`dramoxaram`), `+0exROOT` total null, `+0e-xROOT` sterile grain, `+0eKxROOT` zero at the 10ᴷ place. Spelling: digitless `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} closes the body after the zero (`ra`{data-form=form.numberMarker.plus} `mo`{data-form=form.digit.zero} `wa`{data-form=form.numberWord.exponentUp}); an exponent with digits is said first (`wu`{data-form=form.numberWord.exponentDown} `ba`{data-form=form.digit.one}, `ya`{data-form=form.numberWord.exponentEnd}, then `mo`{data-form=form.digit.zero}). Free `grawamol` (`mo`{data-form=form.digit.zero} = the exponent's own digit, no mantissa) = order of magnitude 0, not a wipe. Any role letter (`gramowaxeguyom`, `hramowaxuzubam`, `yramowaxodoram`); with no root, `vramowal` annihilate, `gramowal` absolute zero. `#0exROOT` = disqualified kind (`zromowaxamahum`); `#0` = zeroth-order rung; `+0e` = kind wipe; free `#e0` = current generation. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #zero-exponent-derivation | rows e1e223ee3ce9 | prose e480367b63de | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.zeroExponent | word | allowed
  slot: family x body(markers ra|ru, !plain, digit ..0)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue
  accept: zazozon vramowaxodoram.
  teach: zazozon dramowaxaram vayebel.
  reject: zrumowadoxaram vayebel.
-->

English can say a kind is wiped out entirely (*annihilate the score*) or leaves only a trace (*sterile hope*). In Ageben the [zero × exponent](special-values.md#zero-exponent) bodies from free numbers do this before a root: they say the kind is wiped out, or leaves a residue, instead of naming an amount. Free `vramowal` is *annihilate* with no kind attached, and `vramowaxodoram` is *annihilate the score*.

Start from `dramoxaram`, the wiped debt of the last section, and add the exponent `wa`{data-form=form.numberWord.exponentUp} after the zero. The wipe is now total:

> `zazozon dramowaxaram vayebel.`
>
> z-Azozon | d-total-null-x-debt | v-see
>
> "Azozon sees a totally wiped debt-kind."

With the marker `ru`{data-form=form.numberMarker.minus} in place of `ra`{data-form=form.numberMarker.plus}, the same body is a residue that will not go:

> `zazozon drumowaxaram vayebel.`
>
> z-Azozon | d-absolute-residue-x-debt | v-see
>
> "Azozon sees debt as absolute residue."

There are four digitless bodies: two markers, each at two scales. The marker is `+0` for a wipe or `-0` for a residue. The scale is `e`{data-form=form.writtenExponent.exponentUp} for total or absolute, and `e-`{data-form=form.writtenExponent.exponentDown} for the tiny end, where a seed or a grain would be:

- `+0exROOT`, total null, an absolute wipe of the kind: `vramowaxodoram` is *annihilate the score* (as a kind), and `zramowaxaram` is *a totally wiped debt-kind*.
- `+0e-xROOT`, sterile, a null grain of the kind: `zramowuxeguyom` is *sterile hope*, and `zramowuxarunul` is *a seedless registration*.
- `-0exROOT`, absolute residue of the kind: `zrumowaxaram` is *debt as absolute residue*, and `vrumowaxuzubam` is *leave effort as absolute residue*.
- `-0e-xROOT`, micro-residue of the kind: `zrumowuxevum` is *memory as micro-residue*.

An exponent with digits, any exponent but `0`, names a place instead of a scale. `+0eKxROOT` is the kind measured as zero at the 10ᴷ place, and `-0eKxROOT` is a residue of the kind, too small for the 10ᴷ place to show:

- `+0e-1xROOT`: `zrawubayamoxobevam` is *a problem measured as zero to the tenths*, and `vrawubayamoxodoram` is *bring the score to zero, to the tenths*.
- `+0e2xROOT`: `zrawadoyamoxaram` is *debt measured as zero to the hundreds*.
- `-0e-1xROOT`: `zruwubayamoxaram` is *debt as a residue below the tenths*.
- `-0e-2xROOT`: `zruwudoyamoxaram` is *debt as a residue below the hundredths*.

These bodies are spelled in another order, because their exponent has digits. A digitless `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown} closes the body, after the zero: `ra`{data-form=form.numberMarker.plus} `mo`{data-form=form.digit.zero} `wa`{data-form=form.numberWord.exponentUp}. An exponent with digits is said first, as on [any exponent](/digitless-exponents#exponents): `wu`{data-form=form.numberWord.exponentDown} `ba`{data-form=form.digit.one}, then `ya`{data-form=form.numberWord.exponentEnd}, then the zero. So `zrawubayamoxobevam` is `z`{data-form=form.roleLetter.subject} + `ra`{data-form=form.numberMarker.plus} + `wu`{data-form=form.numberWord.exponentDown} `ba`{data-form=form.digit.one} + `ya`{data-form=form.numberWord.exponentEnd} + `mo`{data-form=form.digit.zero} + `x`{data-form=form.wordMark.compoundSeam} + `obevam`, and `zrawadoyamoxaram` is `z`{data-form=form.roleLetter.subject} + `ra`{data-form=form.numberMarker.plus} + `wa`{data-form=form.numberWord.exponentUp} `do`{data-form=form.digit.two} + `ya`{data-form=form.numberWord.exponentEnd} + `mo`{data-form=form.digit.zero} + `x`{data-form=form.wordMark.compoundSeam} + `aram`.

The ending on the whole word works as on any numeric prefix: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the root's abstract sense, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} for a name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for a resume.

**Emptiness chain (kinds):** the bodies that empty a kind, side by side, each with a word from this page:

- `-exROOT`, void of the kind: `gruwaxeguyom`, *void of hope*
- `+0xROOT`, resettable null: `dramoxaram`, *a wiped debt*
- `+0exROOT`, total null: `zramowaxaram`, *a totally wiped debt-kind*
- `+0e-xROOT`, sterile grain: `zramowuxeguyom`, *sterile hope*
- `+0eKxROOT`, zero at the 10ᴷ place: `zrawubayamoxobevam`, *a problem measured as zero to the tenths*

Keep the total wipe `ramowa`{data-form=form.numberMarker.plus+form.digit.zero+form.numberWord.exponentUp} apart from the free number `grawamol`. In `ramowa`{data-form=form.numberMarker.plus+form.digit.zero+form.numberWord.exponentUp} the zero comes first and a bare `wa`{data-form=form.numberWord.exponentUp} follows it. In `grawamol` the `mo`{data-form=form.digit.zero} is the exponent's own digit, right after `wa`{data-form=form.numberWord.exponentUp}, and there is no mantissa. `grawamol` (`g+e0`) is instead [a bare order of magnitude](/digitless-exponents#bare-oom-bands): a band of sizes from 1 up to, but not including, 10, not a wipe.

On a free number, `+0e-1` is zero measured to the tenths. Before a root, such a body measures the kind as zero, or leaves a residue of it, at that place.

#### Wiped out entirely, by role letter {#zero-exp-prefix-by-pos}

The role letter says what the total wipe applies to, as it does for `+0`:

- `zramowaxaram`: *a totally wiped, annihilated kind* (and so with `/d/` and `/b/`)
- `vramowaxodoram`: *to annihilate that kind*
- `gramowaxeguyom`: ascribed total null
- `hramowaxuzubam`: the clause framed as a total wipe
- `wramowaxaram garam`: the host graded toward total null
- `yramowaxodoram`: *Annihilate that kind!*

`-0e` / `-0e-` / `±0eK` take the role letters the same way, for the absolute residue, the micro-residue, and the kind measured as zero, or left as a residue, at the 10ᴷ place. With no root, the same bodies are free numbers ([Zero × exponent](special-values.md#zero-exponent)): `vramowal` is *annihilate*, `gramowal` is the absolute-zero amount, and `g+0e-1` / `g-0e-1` are zero measured to the tenths and a residue below the tenths.

#### A wiped rank: a disqualified kind (`#0e`) {#rank-annihilated-morph-0e}
<a id="rank-annihilated-morph"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #rank-annihilated-morph-0e | rows ca856cce9acc | prose 883ec659af43 | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.rankWiped | word | allowed
  slot: family x body(markers ro, tails mowa)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue, numeric-derivation.md#a-kind-wiped-out-or-left-as-a-residue
  accept: zromowaxamahum vayebel.
  teach: zromowaxamahum
-->

A rank body can be wiped too, which makes a disqualified kind.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`#0exROOT`** | rank-annihilated / disqualified form of ROOT: place wiped as a kind property | `zromowaxamahum`: *a disqualified challenge (as type)*; `vromowaxamahum`: *to disqualify that challenge-kind*. Free **`g#0e`** is *disqualified place in this series*. | `#` is place; `0e` wipes that place |

Three bodies are close to this one. `#0`, without the `e`{data-form=form.writtenExponent.exponentUp}, is the zeroth-order rung, where `#0e` is an annihilated place. `+0e` is the total null of the kind, where `#0e` wipes its rank. Free `#e0`, with the `0` after the `e`{data-form=form.writtenExponent.exponentUp}, is the [current generation](generations.md#generation-counting).

The role letters work as on the other rank prefixes: `/z/` is a disqualified kind, `/v/` is to disqualify as a kind, and `/y/` is *Disqualified!*

### Which rank the kind holds (`#N`) {#ordinal-digit-morphs-n}
<a id="ordinal-digit-morphs"></a>
<!-- Agent summary: `#NxROOT` (spoken `ro`{data-form=form.numberMarker.rank} + digit) = which rank the kind holds, not which item is Nth; the body reads as a free rank, with the kind in the place of the item. `zalazun drobaxobewom varuyol.` a first draft (kind) / `zalazun dobewom grobal varuyol.` the first draft in the series (free `g#N` after the noun) / `zalazun drabaxobewom varuyol.` a single draft (`+1` = parts). `#1` first-class, `#2` secondary, `#3` tertiary, `#4` to `#9` Nth-order, `#0` zeroth-order. A rank past the ninth takes more digits, same Nth-order sense: `#12` = `zrobadoxobewom` a twelfth draft. A stage between `#e-` first form and `#e` final form; `#0e` = rank annihilated. Lacks N parts → `-N`. Digits that are a code, not a rank → the label marker `_`. Any role letter, as on a free rank (free `v#1` take 1st place, `y#1` First!): `zrodoxobewom`, `vrobaxamahum`, `grodoxumunom`, `hromoxaborom`, `wrogexezuyol gezuyol`, `yrobaxobewom`. `_N` = which code. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ordinal-digit-morphs-n | rows 74eb724f0575 | prose dd597f07d606 | confirmed by agent 2026-12-17, prose unchanged
rows: 3 (src/grammar/numeric-prefixes.ts)
row numeric.body.rank | word | allowed
  slot: family x body(markers ro, digits 1, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#ordinal-digit-morphs-n, numeric-derivation.md#ordinal-digit-morphs-n, numeric-derivation.md#ordinal-digit-morphs-n, numeric-derivation.md#ordinal-digit-morphs-n
  accept: zazozon drobaxobewom vayebel.
  teach: zalazun drobaxobewom varuyol.
row numeric.body.rankLong | word | allowed
  slot: family x body(markers ro, digits 2.., tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#ordinal-digit-morphs-n
  accept: zrobadoxobewom vayebel.
  teach: zrobadoxobewom
row numeric.body.rankGroups | word | allowed
  slot: family x body(markers ro, groups)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#longer-part-count
  accept: zrobathemomomoxobewom vayebel.
  teach: zalazun drobathemomomoxobewom varuyol. ; zalazun drobathemomomoxobeval vayebel.
-->

English *first draft*, *secondary adventure*, *third-order problem* can name which rank the kind holds, not which item is Nth in a list. Write a one-digit rank body before the `x`{data-form=form.wordMark.compoundSeam}: shorthand **`#NxROOT`**, spoken `ro`{data-form=form.numberMarker.rank} + digit, spelled as in `drobaxobewom`.

> `zalazun drobaxobewom varuyol.`
>
> z-Alazun | d-1st-x-draft | v-write
>
> "Alazun writes a first draft."

A free `g#N` after a noun picks the Nth item in a series instead. Here the rank is its own word, and the draft is the first one in this stack:

> `zalazun dobewom grobal varuyol.`
>
> z-Alazun | [d-draft | g-1st] | v-write
>
> "Alazun writes the first draft."

The plus body `+1` is a third thing. `ra`{data-form=form.numberMarker.plus} with one says how many parts the kind has, which gives the single or primary kind:

> `zalazun drabaxobewom varuyol.`
>
> z-Alazun | d-one-x-draft | v-write
>
> "Alazun writes a single draft."

`#N` names a stage between the digitless ends `#e-` (first form) and `#e` (final form); `#0e` is [rank annihilated](#rank-annihilated-morph), the wiped rank of a disqualified kind. For *lacks N parts*, use the minus body `-N`. When the digits are a code and not a rank, use the label marker `_`.

The body reads as a free [rank](/numbers#ordinals) does, first, second, third, with the kind in the place of the item. The list starts with the first three ranks, which have English words of their own:

- `#1xROOT`, first-class, premiere, first-order: `drobaxobewom` is *a first draft* (as a kind), where `dobewom g#1` is *the first draft in this stack*.
- `#2xROOT`, secondary, second-order, backup: `grodoxumunom` is *a secondary adventure*.
- `#3xROOT`, tertiary, third-order: `zrogexobevam` is *a third-order problem*.
- `#4xROOT` to `#9xROOT`, *Nth-order* with that digit: `zrozaxoharem` is *fifth-order harmony* (as a kind).
- `#0xROOT`, zeroth-order, the rung before ranking starts: `zromoxaborom` is *a zeroth-order calculation*.

A rank past the ninth takes more digits, said one after another as in a free rank, and has the same *Nth-order* sense: `zrobadoxobewom`, with `#12`, is *a twelfth draft*.

> `zalazun drobathemomomoxobewom varuyol.`
>
> z-Alazun | d-#1,000-x-draft | v-write
>
> "Alazun writes a thousandth draft."

**Not the same job as:** `+1` / `+2` (singleton / dual), which say how many parts. `#0` is a zeroth rung, and `#0e` is rank annihilated / disqualified.

#### Rank prefixes by role letter {#ordinal-morph-by-pos}

The role letter works as on a free [rank](/numbers#ordinals), where `v#1` is *take 1st place* and `y#1` is the place cheer *First!* Before a root it applies to the rank-N kind:

- `zrodoxobewom`: *a second draft* (as a type); `drobaxobewom`: *a first draft*
- `vrobaxamahum`: *to first-class, premiere a challenge*: treat it as that order
- `grodoxumunom`: *secondary* (ascribed)
- `hromoxaborom`: *zeroth-order*, framing the clause
- `wrogexezuyol gezuyol`: *third-order*, the host `/ɡ/` graded
- `yrobaxobewom`: *First-draft!*, a cheer for the kind

**Related form:** `_N` says which code, and free `g#N` says which item in the current series.

#### Rank from the end (`#-N`) {#rank-from-the-end}
<!-- Agent summary: Example of the prefix rule: a free rank from the end (`#-N`, stacked marker `ruo`{data-form=form.numberMarker.rankFromEnd}) is a body too; before `x`{data-form=form.wordMark.compoundSeam} = which rank the kind holds, counted back from the end: `#-1xROOT` the last of its kind (`druobaxobewom` a last draft), `#-2` second to last (`druodoxobewom`). `ro`{data-form=form.numberMarker.rank} counts from the start (`drobaxobewom` a first draft). Pair: `zalazun druobaxobewom varuyol.` a last draft (kind) / `zalazun dobewom gruobal varuyol.` the last draft in this stack (free `g#-1` after the noun). Digitless `#e` = the kind's final form, what it is when finished (`drowaxonom`); `#-1` = a place in a run. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #rank-from-the-end | rows 01378dca8d6f | prose ef7b0493491e | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.rankFromEnd | word | allowed
  slot: family x body(markers ruo, digits 1.., tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#rank-from-the-end, numeric-derivation.md#rank-from-the-end
  accept: zruobaxezuyol vayebel.
  teach: zalazun druobaxobewom varuyol.
-->

A free rank [from the end](/stacked-markers#from-the-end-end-relative-ordinal-marker-uo), `#-N` with the stacked marker `ruo`{data-form=form.numberMarker.rankFromEnd}, can be the body of a [numeric prefix](#numeric-derivation) too. Before a root, the word says which rank the kind holds, counted back from the last one, so `#-1xROOT` is the last of its kind, as in English *a last draft*. The `ruo`{data-form=form.numberMarker.rankFromEnd} stands where a rank counted from the start has `ro`{data-form=form.numberMarker.rank}: `drobaxobewom` is [*a first draft*](#ordinal-digit-morphs-n).

> `zalazun druobaxobewom varuyol.`
>
> z-Alazun | d-1st-from-end-x-draft | v-write
>
> "Alazun writes a last draft."

A free `g#-1` after the noun picks an item instead. Here the rank is its own word, and the draft is the last one in this stack:

> `zalazun dobewom gruobal varuyol.`
>
> z-Alazun | [d-draft | g-1st-from-end] | v-write
>
> "Alazun writes the last draft."

A larger digit counts further back: `druodoxobewom`, with `#-2`, is *a second-to-last draft*.

**Compare with:** the digitless `#e`, which names the kind's [final form](#limit-polarity-stage), what it is when it is finished: `drowaxonom` is *a story in its final form*. `#-1` gives a place in a run, counted from the end.

### Label / code sense (`_`) {#label-code-sense}
<!-- Agent summary: `_NxROOT` = item #N: the body reads as a free label (digits = a name, not a count), and the code is part of the kind (a catalog ID, not a count or a rank): `zrebaxubewal` sample #1, `zrebadoxurahal` room-12. `_xROOT` = bears a code, code unnamed (`zrexubewal`). A code may hold letters, each said as its letter name, as in a free letter code: `_b12` = `re`{data-form=form.numberMarker.label} `bu`{data-form=form.letterName.labialStop} `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two} (`zrebubadoxurahal` room-B12). Fields with `the`{data-form=form.numberWord.groupSeparator} as in a free code, of any length (body `_12,3`, `zrebadothegexohahal` house 12-3), or a decimal point `ye`{data-form=form.numberWord.decimalPoint} (body `_101.9`, `zrebamobayenaxarowel` station 101.9). Number only an argument of an ordinary noun → ordinary syntax, a free label after the noun: `zazozon durahal g_12 vayebel.` the room numbered 12 / `zazozon drebadoxurahal vayebel.` room-12 as a coded kind. Cite a numbered point → free `x_…`; dial or enter a code → free `v_…`. Digitless `+` / `-` / `#` = what the kind is; digitless `_` = how the catalog names it. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #label-code-sense | rows 405ec12df3b1 | prose c206056794f2 | confirmed by agent 2026-12-17, prose unchanged
rows: 2 (src/grammar/numeric-prefixes.ts)
row numeric.body.code | word | allowed
  slot: family x body(markers re, digits 0..)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense, numeric-derivation.md#label-code-sense
  accept: zrexubewal vayebel.
  teach: zazozon drebaxubewal vayebel.
row numeric.body.codeLetters | word | allowed
  slot: family x body(markers re)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#label-code-sense
  accept: zrebawaxazulam vayebel.
  teach: zrebubadoxurahal
-->

When English makes a code part of what a thing is (*sample #1*, *room 12* as a kind of room), the digits are a **catalog ID**, not a count or a rank. Put the digit-string marker `_` before the `x`{data-form=form.wordMark.compoundSeam}; its digits are the code.

> `zazozon drebaxubewal vayebel.`
>
> z-Azozon | d-_1-x-petri-dish | v-see
>
> "Azozon sees sample #1."

The body reads as a free [label](/digit-strings#digit-strings) does: its digits are a name. What the prefix adds is that the name is part of the kind, so `_NxROOT` is *item #N* of that kind:

- `zrebaxubewal`: *sample #1*
- `zrebadoxurahal`: *room-12* as a coded kind; `brebadoxurahal` is the same word as `/b/`

Use `_NxROOT` when the code is part of the concept (specimen ID, SKU, protocol code). When the number is only an argument of an ordinary noun, prefer ordinary syntax, with the label as a free number after the noun. Here is room 12 both ways, first as a coded kind and then as a room with a number:

> `zazozon drebadoxurahal vayebel.`
>
> z-Azozon | d-_12-x-room | v-see
>
> "Azozon sees room-12."

> `zazozon durahal g_12 vayebel.`
>
> 🔊 `zazozon durahal grebadol vayebel.`
>
> z-Azozon | [d-room | g-_12] | v-see
>
> "Azozon sees the room numbered 12."

With no digits after the marker, `_xROOT` is a thing that bears a code, with the code unnamed: `zrexubewal` is *a coded sample*, a sample as an ID. To cite a numbered point in the conversation, use free `x_…`. To dial or enter a code, use free `v_…`.

The code may hold letters as well as digits, spelled as in a free [letter code](/number-markers#letter-codes): each letter is said as its letter name. So `_b12` is `re`{data-form=form.numberMarker.label} `bu`{data-form=form.letterName.labialStop} `ba`{data-form=form.digit.one} `do`{data-form=form.digit.two}, and `zrebubadoxurahal` is *room-B12*.

A label body may have fields, with `the`{data-form=form.numberWord.groupSeparator} between them as in a free [code](/digit-strings#code-fields): `zrebadothegexohahal`, with the body `_12,3`, is *house 12-3* as a coded kind. A code's fields are not a count's groups, so a field after the first may have fewer than three digits. The code may also have a decimal point, said `ye`{data-form=form.numberWord.decimalPoint} as [in a free code](/digitless-exponents#exponents): `zrebamobayenaxarowel`, with `_101.9`, is *station 101.9*, a station named by its frequency.

Digitless `+` / `-` / `#` on ROOT say *what the kind is*, and digitless `_` says *how the catalog names it*.

#### A label below zero (`_-N`) {#label-below-zero}
<!-- Agent summary: Example of the prefix rule: a free label below zero (`_-N`, stacked marker `rue`{data-form=form.numberMarker.negativeLabel}) is a body too; before `x`{data-form=form.wordMark.compoundSeam} = item −N, the code below zero part of the kind (`druebaxurahal` room −1, `zruebaxubewal` sample −1). `re`{data-form=form.numberMarker.label} is the plain label (`drebadoxurahal` room-12). Pair: `zazozon druebaxurahal vayebel.` room −1 as a coded kind / `zazozon durahal gruebal vayebel.` the room numbered −1 (free label after the noun). Prefix when the code is part of what the thing is; free label when the number is only an argument of an ordinary noun. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #label-below-zero | rows 4cb19ff2a6c0 | prose 9ace6c9877fc | confirmed by agent 2026-12-17, prose unchanged
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.codeBelowZero | word | allowed
  slot: family x body(markers rue, digits 1.., tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#label-below-zero, numeric-derivation.md#label-below-zero
  accept: zruebaxezuyol vayebel.
  teach: zazozon druebaxurahal vayebel.
-->

A free [label below zero](/stacked-markers#stacked-markers), `_-N` with the stacked marker `rue`{data-form=form.numberMarker.negativeLabel}, can be the body of a [numeric prefix](#numeric-derivation) too. As with a plain label, the code is [part of the kind](#label-code-sense), and the word names the kind by that code below zero (*item −1*, *room −1*). The `rue`{data-form=form.numberMarker.negativeLabel} stands where a plain label has `re`{data-form=form.numberMarker.label}: `drebadoxurahal` is *room-12*.

> `zazozon druebaxurahal vayebel.`
>
> z-Azozon | d-negative-label-1-x-room | v-see
>
> "Azozon sees room −1."

The free label after the noun gives a room and then its number:

> `zazozon durahal gruebal vayebel.`
>
> z-Azozon | [d-room | g-negative-label-1] | v-see
>
> "Azozon sees the room numbered −1."

Choose between the two as you do for a plain label. Use the prefix when the code is part of what the thing is, as in `zruebaxubewal`, *sample −1*. When the number is only an argument of an ordinary noun, prefer the free label after the noun.

### Hyperbole sense (`+1e` / `#1e`) {#hyperbole-sense}
<!-- Agent summary: Mantissa + digitless exponent before `x`{data-form=form.wordMark.compoundSeam} + ROOT = comic exaggeration of the kind; each body reads as in free hyperbole, with the kind in the place of the amount; mantissa `1` unless the joke needs another digit. `+1exROOT` gazillion- (`zrabawaxazulam`), `+1e-xROOT` gazillionth- (`zrabawuxadevem`), `#1exROOT` umpteenth- (`zrobawaxoguvol`). Other signs as in free hyperbole: `-1exROOT` minus-gazillion-, a comic deficit (`zrubawaxazulam`), `-1e-xROOT` minus-gazillionth- (`zrubawuxazulam`), `#1e-xROOT` umpteenth-first, a comic early rank (`zrobawuxazulam`). Mantissa of several digits or a decimal, on any of its markers: body `+12e` (`zrabadowaxazulam` a twelve-gazillion mess). Not hyperbole: exponent digits after `wa`{data-form=form.numberWord.exponentUp} / `wu`{data-form=form.numberWord.exponentDown} = a part count (`+3e3`); `+0e-1` = the kind measured as zero to the tenths (`zrawubayamoxobevam`). Without the mantissa the body is a limit body: `zazozon drawaxazulam vayebel.` an essence of mess / `zazozon drabawaxazulam vayebel.` a gazillion-mess. Free `hrobawal` = for the gazillionth time (clause adverb); prefix `zrobawaxayam` = an umpteenth co-participation (noun kind). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hyperbole-sense | rows 0a46e987bd9d | prose d0d439a5b498 | confirmed by agent 2026-12-17, prose unchanged
rows: 2 (src/grammar/numeric-prefixes.ts)
row numeric.body.hyperbole | word | allowed
  slot: family x body(markers ra|ro, tails bawa|bawu) ; family x body(markers ra|ro, digits 1.., tails wa|wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense
  accept: zrabawaxazulam vayebel.
  teach: zazozon drabawaxazulam vayebel.
row numeric.body.hyperboleMinus | word | allowed
  slot: family x body(markers ru, tails bawa|bawu) ; family x body(markers ru, digits 1.., tails wa|wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#hyperbole-sense, numeric-derivation.md#hyperbole-sense
  accept: zrubawaxazulam vayebel.
  teach: zrubawaxazulam
-->

To exaggerate a kind for comic effect (*a gazillion-mess*, *an umpteenth climb*), put a mantissa (the digits in front, here a single digit) before a digitless exponent, as in free [hyperbole](special-values.md#hyperbole). Use `1` as the mantissa unless the joke needs another digit.

The mantissa is what tells a comic body from a limit body. `rawa`{data-form=form.numberMarker.plus+form.numberWord.exponentUp} alone, with no mantissa, is the essence:

> `zazozon drawaxazulam vayebel.`
>
> z-Azozon | d-infinity-x-disorder | v-see
>
> "Azozon sees an essence of mess."

With `ba`{data-form=form.digit.one}, the digit one, before the `wa`{data-form=form.numberWord.exponentUp}, the body is the comic huge amount:

> `zazozon drabawaxazulam vayebel.`
>
> z-Azozon | d-gazillion-x-disorder | v-see
>
> "Azozon sees a gazillion-mess."

Each body reads as it does in free [hyperbole](special-values.md#hyperbole), with the kind in the place of the amount:

- `+1exROOT`, *gazillion-ROOT*, comic huge: `zrabawaxazulam` is *a gazillion-mess*.
- `+1e-xROOT`, *gazillionth-ROOT*, comic tiny: `zrabawuxadevem` is *a gazillionth-of-a-chance*.
- `#1exROOT`, *umpteenth-ROOT*, a comic late rank: `zrobawaxoguvol` is *an umpteenth climb* (as a kind).
- `-1exROOT`, *minus-gazillion-ROOT*, a comic deficit: `zrubawaxazulam` is *a minus-gazillion mess*.
- `-1e-xROOT`, *minus-gazillionth-ROOT*, a comic tiny deficit: `zrubawuxazulam` is *a minus-gazillionth of a mess*.
- `#1e-xROOT`, *umpteenth-first ROOT*, a comic early rank: `zrobawuxazulam` is *an umpteenth-first mess*.

The last three use the other signs, as free hyperbole does. A minus body is a comic deficit, huge with `wa`{data-form=form.numberWord.exponentUp} and tiny with `wu`{data-form=form.numberWord.exponentDown}. On a rank body, `wu`{data-form=form.numberWord.exponentDown} gives a comically early place where `wa`{data-form=form.numberWord.exponentUp} gives a late one.

The mantissa of a hyperbole body may have several digits or a decimal point, on any of its markers. So `zrabadowaxazulam`, with the body `+12e`, is *a twelve-gazillion mess*.

A way to remember them: each is a [limit body](#limit-polarity-stage) with the mantissa added. `+1e` sits beside `+e`, `+1e-` beside `+e-`, and `#1e` beside `#e`.

**Compare with:** a [part count with an exponent](#part-count-with-exponent), such as `+3e3`, has exponent digits after its `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}. A digit before a bare `wa`{data-form=form.numberWord.exponentUp} or `wu`{data-form=form.numberWord.exponentDown}, with no exponent digits, is the comic body of hyperbole: `zrabawaxazulam` is *a gazillion-mess*. And `+0e-1`, with zero as the digit, [measures the kind as zero](#zero-exponent-derivation) to the tenths: `zrawubayamoxobevam` is *a problem measured as zero to the tenths*.

With no root, the same bodies are free numbers: `hrobawal` is the clause adverb *for the gazillionth time*. As a prefix, `zrobawaxayam` is a noun kind, *an umpteenth co-participation*.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a foundry

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *gold* | `ugulol` | 🥇 |
| *fire* | `avulul` | 🔥 |
| *factory* | `uvahal` | 🏭 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *hammer* | `vohowel` |
| *pour* | `vobuvul` |
| *see* | `vayebel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Azozon hammers a grain of gold.*

::: details Show answer
`zazozon drawuxugulol vohowel.`

z-Azozon | d-grain-x-gold | v-hammer
:::

**2.** *Ahelan sees a twelve-part factory.*

::: details Show answer
`zahelan drabadoxuvahal vayebel.`

z-Ahelan | d-twelve-x-factory | v-see
:::

**3.** *Azozon pours a quasi-gold.*

::: details Show answer
`zazozon druwuxugulol vobuvul.`

z-Azozon | d-quasi-x-gold | v-pour
:::

**4.** *Alazun annihilates the gold-kind.*

::: details Show answer
`zalazun vramowaxugulol.`

z-Alazun | v-total-null-x-gold
:::

**5.** *Azozon pours a half-gold.*

::: details Show answer
`zazozon drazamoyoxugulol vobuvul.`

z-Azozon | d-50-percent-x-gold | v-pour
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zalazun drawageyagexuvahal vayebel.`

::: details Show answer
z-Alazun | d-three-e-three-x-factory | v-see

*Alazun sees a 3,000-part factory.*

The body `+3e3` names the kind that `dragethemomomoxuvahal` (`+3,000`) names.
:::

**2.** `zazozon drawagexavulul vayebel.`

::: details Show answer
z-Azozon | d-magnitude-three-x-fire | v-see

*Azozon sees a fire of thousands.*
:::

**3.** `zalazun dragexuvahal vayebel.`

::: details Show answer
z-Alazun | d-three-x-factory | v-see

*Alazun sees a three-part factory.*
:::

**4.** `zalazun vrumoxavulul.`

::: details Show answer
z-Alazun | v-minus-zero-x-burn

*Alazun refuses to let the fire go to zero.*
:::

**5.** `zazozon druebaxuvahal vayebel.`

::: details Show answer
z-Azozon | d-negative-label-1-x-factory | v-see

*Azozon sees factory −1.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Alazun pours a first-class gold.* `zalazun drobaxugulol vobuvul.` or `zalazun drabaxugulol vobuvul.`

::: details Show answer
`zalazun drobaxugulol vobuvul.`

z-Alazun | d-1st-x-gold | v-pour

First-class is a rank, marker **`ro`{data-form=form.numberMarker.rank}**; **`ra`{data-form=form.numberMarker.plus}** with one is the primary kind.
:::

#### What changes {#advanced-what-changes}

**1.** `zahelan drowaxavulul vayebel.` / `zahelan druobaxavulul vayebel.`

::: details Show answer
z-Ahelan | d-telos-x-fire | v-see

z-Ahelan | d-1st-from-end-x-fire | v-see

Digitless **`rowa`{data-form=form.numberMarker.rank+form.numberWord.exponentUp}** gives fire in its final form, what it is when it is finished; **`ruo`{data-form=form.numberMarker.rankFromEnd}** with one gives a last fire, a place in a run counted from the end.
:::

## See also

- Free counts / ranks / number as verb / adverb / interjection / discourse: [Numbers](/numbers)
- Measures and percent: [Measures and percent](/measures-and-percent), and its [percent section](/measures-and-percent#percent-and-percentage-points)
- The root last, as in every `x`{data-form=form.wordMark.compoundSeam} compound: [Adding another piece](/compound-families#ordinary-compound-order)
- Exponents, sizes without a count, and the group separator: [How many and how big](/digitless-exponents)
- The stacked markers `ruo`{data-form=form.numberMarker.rankFromEnd} and `rue`{data-form=form.numberMarker.negativeLabel}: [Stacked markers, from the end first](/stacked-markers)
