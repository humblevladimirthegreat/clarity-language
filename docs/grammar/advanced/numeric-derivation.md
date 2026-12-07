---
band: advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Sections named by data:
- (page): 1 interpreter class
- #numeric-derivation-page: 1 grammar row cite (src/grammar/)
- #numeric-derivation: 1 construction home, 7 grammar row cites (src/grammar/)
- #limit-polarity-stage: 11 grammar row cites (src/grammar/)
- #quasi-the-shape-of-a-kind: 2 grammar row cites (src/grammar/)
- #quasi-n: 1 grammar row cite (src/grammar/)
- #quasi-with-a-number-of-parts: 3 grammar row cites (src/grammar/)
- #scalar-digit-morphs-n-n: 2 grammar row cites (src/grammar/)
- #null-anti-null-by-pos-0-0: 4 grammar row cites (src/grammar/)
- #a-kind-wiped-out-or-left-as-a-residue: 3 grammar row cites (src/grammar/)
- #zero-exponent-derivation: 1 grammar row cite (src/grammar/)
- #zero-exp-prefix-by-pos: 1 grammar row cite (src/grammar/)
- #rank-annihilated-morph-0e: 1 grammar row cite (src/grammar/)
- #ordinal-digit-morphs-n: 3 grammar row cites (src/grammar/)
- #label-code-sense: 4 grammar row cites (src/grammar/)
- #hyperbole-sense: 5 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- numeric-derivation.md
-->

# Numeric prefixes {#numeric-derivation-page}

To name a kind of thing by a number idea, put a [number](/numbers) body in front of a content root, joined by `x`, the way English puts *quasi-*, *proto-*, *multi-*, or *tri-* in front of a noun. The body is the number word without its role letter and its ending. The number then says something about the kind itself (its essence, its parts, its rank, its catalog code) instead of counting anything in the sentence. The root comes last, as in every `x` compound, so the word is a kind of the root. (cue: number, then `x`, then the root)

The first section gives the word shape. The digitless bodies come next: they say what the kind is at a limit, such as its essence, its grain, or its first or final form, and one of them gives *quasi-*. A one-digit body says how many parts the kind has, and a zero body with an exponent says the kind is wiped out or leaves a residue. A rank body says which rank the kind holds, a label body makes a code part of the kind, and a comic body exaggerates it.

### Numeric prefixes (number + `x` + `ROOT`) {#numeric-derivation}
<!-- Agent summary: Numeric prefix = PoS + number body + `x` + ROOT + ending. Body = a free number minus its role letter and ending (`grawal` → `rawa`); one role letter and one ending for the whole word; usable in any role. Says what kind, not how many: `zazozon dezuyolx gragel vayebel.` three dialogues / `zazozon dragexezuyol vayebel.` a three-part dialogue. Seam: `x` exact, `mx` approximate (`dragemxezuyol`). Always spelled out; shorthand (`+exROOT`) is for tables. Count body `+N` / `-N` = how many parts, rank body `#N` = which rank; the count bodies on this page have one digit; a label body has as many digits as the code (`zrebadoxurahal` room-12); marker `ra` for `+`, `ru` for `-`, `ro` for `#`, `re` for a label. Role letter may be `/th/`: `thragexezuyol` = a stance word with the three-part kind as its root. Ending as on any `x` compound: `-l` everyday sense, `-m` abstract sense, `-n` name, `-r` resume. Plural `-x` last (`zragexezuyolx`); stress on the first syllable; hosted `blragexezuyol` has syllabic `l`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/numeric-prefixes.ts)
row word.xFamily.numeric | word | allowed
  slot: z|d|b|v|g|w|h|th|y|x
  template: [word] PoS:z|d|b|v|g|w|h|th|y|x NUM:body(markers ra|ru|ro|re|rue|ruo, digits 0.., tails mowa|mowu|bawa|bawu|wa|wu, decimal, percent, groups) seam:x|mx ((ROOT:root x:x))* ROOT:root ending:l|m|n|r plural:x?
  reads: label | key xFamily:numeric
  solve: fn prefixedKind
  accept: zrawaxolamal vayebel.
  reject: zragexal vayebel.
row numeric.approx | word | allowed
  slot: +mx
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#numeric-derivation
  accept: zazozon dragemxezuyol vayebel.
  reject: zragelxezuyel vayebel.
-->

English often names a *kind of thing* with a number idea built in (*essence of love*, *a three-part dialogue*, *a quasi-friend*, *sample #1*). In Ageben you write the role letter, a number body, **`x`**, then the content root and its ending. The number body has no role letter and no ending of its own: the role letter and one [word ending](/word-endings) belong to the whole word, and you can use that word in any role. (cue: the hyphen in *tri-dialogue*)

> `zrawaxolamal vuzuvem.`
>
> z-infinity-x-love | v-exist
>
> "There is an essence of love."

Here `rawa` is the body of the free number `grawal` with its `g` and its `-l` taken off, and `olama` is the root for *love*.

```text
PoS + NUM + {x|mx} + ROOT + {-l|-m|-n|-r}
```

| Piece | Use | Cue |
|-------|-----|-----|
| **PoS** | The role letter of the whole word | |
| **NUM** | Number body: the same marker vowel and digit or digitless exponent as a free [number](/numbers), without the role letter and the ending (`grawal` → **`rawa`**). Tables below use [shorthand](/number-markers#writing-preferred-shorthand) (`+e`, `_12`, `+1e`, …), but real words are always spelled out (`rawa`, `rebado`, `rabawa`, …): [writing style](/number-markers#writing-style-numeric-vs-spelled) | it starts with `r`, like every spoken number |
| **seam** | The letters between number and root: `x` the number is exact; `mx` approximately that number | the same `m` as `gragem` *about three* |
| **ROOT** | Any content root (`V(CV)+`), or an ordinary [`x` compound](/compound-families#ordinary-compound-order), whose last root is the kind | |
| **Ending** | The root's sense, as on any `x` compound: `-l` its everyday sense, `-m` its abstract sense; or `-n` a name, `-r` a resume | `zrawaxolamam` is the essence of love in its abstract sense, *cherished* |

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

The letters between the number and the root are the seam. A plain `x` means the number is exact. An `m` before the `x` makes the number approximate, as the ending `-m` does on a free number:

> `zazozon dragemxezuyol vayebel.`
>
> z-Azozon | d-three.about-x-speech | v-see
>
> "Azozon sees a roughly three-part dialogue."

A count body `+N` / `-N` says how many parts the kind has, and a rank body `#N` says which rank it holds. The count bodies on this page have one digit. A label body has as many digits as the code (`zrebadoxurahal` *room-12*). The marker gives the spoken vowel, as on a free number: `ra` for `+`, `ru` for `-`, `ro` for `#`, and `re` for a label.

The finished word behaves as a content word. A numeric-prefix noun takes plural `-x` at the end as usual: `zragexezuyolx` ([plurality](/plurality)). Stress falls on its first syllable (*zra* in `zragexezuyol`), where on a free number it falls on the last digit. In a hosted `bl-` word the `l` is syllabic before `r`, as on a hosted number: `blragexezuyol`.

The role letter may be `/th/` too. `thragexezuyol` is a stance word, a word that says how you stand toward the whole claim. Read it as you read a stance word built on a plain root ([speech manner](/speech-manner#speech-manner)), with the three-part kind in the place of that root.

### A kind at its limit: essence, grain, first or final form {#limit-polarity-stage}
<!-- Agent summary: Digitless body + `x` + ROOT = what the kind is at a limit, not how many. `+exROOT` essence (`zrawaxolamal`), `+e-xROOT` grain (`zrawuxolamal`), `-exROOT` void of (`zruwaxevemul`), `-e-xROOT` quasi- (`zruwuxahuyayel`), `#e-xROOT` first form (`zrowuxolamal`), `#exROOT` final form (`zrowaxonom`), `+xROOT` multi- (`zraxehaham`), `-xROOT` de- / un- (`vruxonom`). Spelled: marker `ra` / `ru` / `ro` + `wa` or `wu`; marker alone: `ra` multi-, `ru` de-. Pairs: `zazozon drawaxolamal vayebel.` / `zazozon drawuxolamal vayebel.`; `zalazun drowuxonom varuyol.` / `zalazun drowaxonom varuyol.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 8 (src/grammar/numeric-prefixes.ts)
row numeric.body.infinity | word | allowed
  slot: body(markers ra, digits 0, tails wa)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage, numeric-derivation.md#hyperbole-sense
  accept: zrawaxolamal vayebel.
row numeric.body.grain | word | allowed
  slot: body(markers ra, digits 0, tails wu)
  reads: label | key xFamily:numeric
  accept: zrawuxolamal vayebel.
row numeric.body.void | word | allowed
  slot: body(markers ru, digits 0, tails wa)
  reads: label | key xFamily:numeric
  accept: zruwaxevemul vayebel.
row numeric.body.quasi | word | allowed
  slot: body(markers ru, digits 0, tails wu)
  reads: label | key xFamily:numeric
  accept: zruwuxahuyayel vayebel.
row numeric.body.origin | word | allowed
  slot: body(markers ro, digits 0, tails wu)
  reads: label | key xFamily:numeric
  accept: zrowuxolamal vayebel.
row numeric.body.telos | word | allowed
  slot: body(markers ro, digits 0, tails wa)
  reads: label | key xFamily:numeric
  accept: zrowaxonom vayebel.
  reject: zrowoxolamal vayebel.
row numeric.body.poly | word | allowed
  slot: body(markers ra, digits 0, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage
  accept: zraxehaham vayebel.
row numeric.body.de | word | allowed
  slot: body(markers ru, digits 0, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#limit-polarity-stage
  accept: zazozon vruxonom.
-->

English names a kind at a limit: its essence, its smallest grain, its absence, its first or final form, many of it, or its undoing (*essence of love*, *multi-faith*). In Ageben the digitless number words (plus or minus infinity, first or last place, *more than one*) do this as prefixes. Before a root, they say what the kind is, not how many there are.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`+exROOT`** | essence / absolute / pure type of ROOT | `zrawaxolamal`: *essence of love* | `+e` = plus with no cap: nothing left to add |
| **`+e-xROOT`** | grain / seed / infinitesimal of ROOT | `zrawuxolamal`: *grain of love* | `+e-` = that same plus, at the tiny end: a speck |
| **`-exROOT`** | void of / absolute anti-ROOT | `zruwaxevemul`: *void of fear* | `-e` = minus with no floor: none of the kind |
| **`-e-xROOT`** | **quasi-ROOT**: the shape of ROOT without treating it as fully real (English **`quasi-`**); **`-e-1xROOT`** / **`-e-2xROOT`** = quasi-N | `zruwuxahuyayel`: *quasi-friend*; `zruwudoxewum`: *quasi-pair* | `-e-` = imaginary amount: the outline, not the ledger |
| **`#e-xROOT`** | origin / prototype / onset-form of ROOT | `zrowuxolamal`: *love in its beginning form* | `#e-` = start-place: the first rung |
| **`#exROOT`** | telos / culmination / final form of ROOT | `zrowaxonom`: *story’s final form* | `#e` = last place: where the kind finishes |
| **`+xROOT`** | poly- / multi-ROOT (unspecified >1) | `zraxehaham`: *multi-faith* | `+` = more than one, how many unnamed |
| **`-xROOT`** | de- / un- / deficit-ROOT | `vruxonom`: *to de-tale* | `-` = take that structure away |

The eight bodies are easier to learn spelled out, as four pairs. In three of the pairs a marker is followed by `wa` or `wu`: `rawa` is the essence and `rawu` the grain, `ruwa` is the void and `ruwu` is *quasi-*, `rowu` is the first form and `rowa` the final form. In the fourth pair the marker stands alone before the `x`: `ra` for *multi-* and `ru` for *de-*.

The two halves of a pair differ in one syllable. With the plus marker `ra`, `wa` gives the essence and `wu` gives the grain:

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

With the rank marker `ro`, `wu` is the start-place and `wa` is the last place, so the kind is in its first form or its final form:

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

The last pair has no `wa` or `wu`. `ra` alone is *more than one* with the number unnamed, which gives `zraxehaham`, *multi-faith*. `ru` alone takes the structure away, which gives `vruxonom`, *to de-tale*. The minus pair with `wa` and `wu` is `zruwaxevemul`, *void of fear*, and `zruwuxahuyayel`, *quasi-friend*, and the next section takes up *quasi-* on its own.

### Quasi-: the shape of a kind
<a id="quasi"></a>
<a id="quasi-root"></a>
<a id="quasi-n"></a>
<!-- Agent summary: `-e-xROOT` (spelled `ruwu` + `x`) = quasi-ROOT: the kind's shape without a full claim that the thing is that kind. `zahelan gahuyayel.` is a friend / `zahelan gruwuxahuyayel.` is a quasi-friend. Any role letter: `zruwuxahuyayel` noun, `vruwuxahuyayel` verb, `gruwuxezazem` adjective, `glruwuxezazem zahuyayel` adjective before its noun (a quasi-official friend), `hruwuxezazem` adverb, `wruwuxubemum gubemum` extra detail, `yruwuxahuyayel` interjection, `xruwuxahuyayel` topic (now, about a quasi-friend). No root → a number: `gruwul` just short. Quasi-N: `-e-1xROOT` as-if one (`zruwubaxadowem`), `-e-2xROOT` as-if a pair (`zruwudoxewum`, `druwudoxabewom`); N = the digit `+N` uses; no root → `gruwubal` / `gruwudol` real negative amounts. Zero-shaped quasi → `-0xROOT` or `-0e-xROOT`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.quasiN | word | allowed
  slot: body(markers ru, digits 1, tails wu)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#quasi-with-a-number-of-parts
  accept: zruwudoxewum vayebel.
-->

English *quasi-* says something has the shape or role of a kind without counting as the real thing (*quasi-friend*, *quasi-official*). Spell that as `-e-xROOT`, which is `ruwu` and then `x` before the root. The word gives the kind's shape without fully claiming that the thing is that kind.

Compare a plain claim with the quasi one. The role letter, the root and the ending are the same, and `ruwux` goes in front of the root:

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
| **`gl-`** (adjective before its noun) | *quasi-* (ascribed to the next noun) | `glruwuxezazem zahuyayel`: *a quasi-official friend* |
| **`/h/`** (adverb) | under quasi- framing | `hruwuxezazem`: *quasi-officially* |
| **`/w/`** (extra detail) | host graded as quasi- | `wruwuxubemum gubemum`: *quasi-melancholy* |
| **`/y/`** (interjection) | *Quasi-!* / *As if that kind!* | `yruwuxahuyayel` |
| **`/x/`** (topic) | the quasi kind as the topic | `xruwuxahuyayel`: *now, about a quasi-friend* |

**Compare with:** with no root, `gruwul` is the [just short](special-values.md#just-short) amount, and `vruwul` / `thruwul` / `yruwul` / `xruwul` are that number as a verb, stance, interjection, or discourse word. Before a root, `-e-xROOT` gives a *quasi-* version of that kind.

#### Quasi- with a number of parts

For *quasi-* with a number of parts (*as if one*, *as if a pair*), write **`-e-N`**, where N is the digit that `+N` uses for that many parts. Spoken, the body is `ru` + `wu` + the digit N: a bare order of magnitude, with no digit before the exponent. The word says the kind is as if it had that many parts, without claiming it really has them.

With `do`, the digit two, after `ruwu`, the commitment is only as if mutual: `zazozon druwudoxabewom vayebel.` is *Azozon sees quasi-mutual commitment*.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`-e-1xROOT`** | quasi-unit / as-if singleton: unit-shaped without being a real one (twin **`+1xROOT`**) | `zruwubaxadowem`: *a quasi-single voice* / as-if primary voice | `-e-` outline + `1` = as-if one |
| **`-e-2xROOT`** | quasi-dual / imaginary duality: pair/mutual *as if*, not real reciprocity (twin **`+2xROOT`**) | `gruwudoxabewom`: *quasi-mutual commitment*; `zruwudoxewum`: *quasi-pair / as-if partnership* | `-e-` outline + `2` = as-if a pair |

Each of the two has a twin with a plus body, `+1xROOT` or `+2xROOT`, which says the kind really has that many parts. The next table sets `-e-2` beside that twin and beside the other bodies you could confuse it with.

| Ageben | Use |
|--------|-----|
| **`+2xROOT`** | real dual / mutual structure |
| **`-2xROOT`** | privative: non-reciprocal / one-sided |
| **`-e-2xROOT`** | quasi-dual: mutuality *as if* / imaginary duality |
| **`-e-xROOT`** | general quasi (N unnamed) |
| **`g-e-2`** | free real negative amount, in the order-of-magnitude band −2 |

**Compare with:** with no root, `gruwubal` / `gruwudol` are real negative amounts in the order-of-magnitude bands −1 / −2. That is the last row of the table, in shorthand.

For a zero-shaped quasi, use `-0xROOT` (anti-null, a kind that will not zero) or `-0e-xROOT` (micro-residue, a residue at the tiny end). The role letters work as in the quasi table above.

### How many parts the kind has (`+N` / `-N`) {#scalar-digit-morphs-n-n}
<a id="scalar-digit-morphs"></a>
<!-- Agent summary: A one-digit plus body `+N` before `x` (spoken `ra` + digit) = how many parts the kind has, not how many things; a minus body `-N` (`ru` + digit) = privative: the kind lacks or undoes that structure. `zazozon dradoxabewom vayebel.` mutual / `zazozon drudoxabewom vayebel.` one-sided. Digits: `+1` unit, `+2` dual, `+3` triad, `+4` frame, `+5` hand, `+6` honeycomb, `+7` week cycle, `+8` octet, `+9` near-full, `+0` null. `#N` is a different job (which order). `+0xROOT` emptied or resettable (`dramoxaram` a wiped debt), `-0` won't zero (`drumoxaram`); any role letter. `-exROOT` void of the kind ≠ `+0xROOT` a resettable instance: `gruwaxeguyom` void of hope / `grumoxeguyom` hope that won't go to zero. Seam `mx` → nearly wiped (`dramomxaram`). Stronger wipe → `+0exROOT`; with no root, `vramowal` annihilate. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.parts | word | allowed
  slot: body(markers ra|ru, digits 1, tails none)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#null-anti-null-by-pos-0-0, numeric-derivation.md#null-anti-null-by-pos-0-0
  accept: zragexezuyol vayebel.
-->

English *a pair of…*, *three-part…*, *primary…* can say how many parts the kind has, not how many things the sentence is about. Write a one-digit plus body `+N` before the `x`: spoken, the marker then the digit (`ra` + `ba` for `+1`, spelled as in `zrabaxadowem`). A minus body `-N` (including `-0`, spoken `ru` + digit) is the **privative**: the kind lacks or undoes the `+N` structure (*one-sided* instead of *mutual*).

In this pair the marker vowel is the difference. `ra` gives the kind with two sides, and `ru` the kind that lacks them:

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

| Ageben | Use | English | `-N` | Privative English | Cue |
|--------|-----|---------|------|-------------------|-----|
| **`+1xROOT`** | unit / primary / singleton | `zrabaxadowem`: *a single / primary voice*; SI measure nouns use published unit metaphors instead ([measure phrases](/measures-and-percent#measure-phrases)) | `zrubaxadowem` | *an indistinct / non-singular voice* | `1` = one piece |
| **`+2xROOT`** | dual / mutual / reciprocal / pair | `gradoxabewom`: *mutual commitment* | `grudoxabewom` | *one-sided commitment* | `2` = two sides |
| **`+3xROOT`** | triad / triplet / 3-part / ternary | `zragexezuyol`: *a three-part dialogue* | `zrugexogahom` | *non-tripartite institution* | `3` = three parts |
| **`+4xROOT`** | quad / 4-part / square / frame | `zrahuxuhuyom`: *a four-part / framed judgment* | `zruhuxemunam` | *an unframed message* | `4` = four sides of a frame |
| **`+5xROOT`** | hand / pentad / agency-set | `zrazaxuwal`: *a handy / five-fold toolkit* | `zruzaxagom` | *a plan without practical grasp* | `5` = fingers of a hand |
| **`+6xROOT`** | hex / 6-part / honeycomb / pack | `zravoxuvahal`: *a hexagonal / six-part factory* | `zruvoxuhunam` | *an unpacked team* | `6` = honeycomb / six-pack |
| **`+7xROOT`** | heptad / week-cycle / complete series | `zrarexorudam`: *a seven-fold / week-cycle ritual* | `zrurexorudam` | *a broken-cycle ritual* | `7` = days that close a week |
| **`+8xROOT`** | octet / 8-part / doubled-quad | `zraluxugohum`: *an octet / eight-part blockage* | `zruluxugohum` | *a non-octet blockage* | `8` = two frames (4+4) |
| **`+9xROOT`** | ennead / near-full / almost-ten | `zranaxonurel`: *a nine-part / near-full note* | `zrunaxonurel` | *a far-from-full note* | `9` = one short of ten |
| **`+0xROOT`** | null / reset / emptied | `vramoxodoram`: *to zero-score / null the score* | `grumoxodoram` | *a score that won’t null* / *stubborn residual score* (**anti-null**) | `0` = empty count |

The Cue column gives each digit a picture to remember its sense by. For 1, 2 and 3 the picture is the count itself: one piece, two sides, three parts. From 4 to 8 it is a thing with that many parts: a frame, a hand, a honeycomb or six-pack, a week, and two frames. 9 is one short of ten, and 0 is the empty count. The privative words use the same pictures: `zrurexorudam` is a ritual with a broken cycle, and `zruhuxemunam` is a message with no frame.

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

The role letter says *what kind of thing* is emptied or resists.

| PoS | `+0x…` | `-0x…` | Examples |
|-----|--------|--------|----------|
| **`/z/` `/d/` `/b/`** (noun) | emptied / wiped instance | entity that won’t zero / stubborn residue | `zramoxaram`: *a wiped debt*; `zrumoxaram`: *a debt that won’t zero*; `drumoxevum`: *that memory that won’t blank*; `brumoxodoram`: non-null residue as argument |
| **`/v/`** (verb) | act of nulling / resetting | act that refuses null / keeps residual | `vramoxodoram`: *to null the score*; `vrumoxodoram`: *to anti-null / refuse to zero the score*; `vramoxuzubam`: *to zero effort*; `vrumoxuzubam`: *to leave effort unzeroable* |
| **`/ɡ/`** (adjective) | null / reset (ascribed) | non-emptyable / residual (ascribed) | `gramoxodoram`: *null / reset*; `grumoxodoram`: *won’t-null / residual*; `grumoxeguyom`: *hope that won’t go to zero* (vs `gruwaxeguyom` *void of hope*) |
| **`/h/`** (adverb) | clause framed as reset / zeroed | clause framed as irreducible residue | `hramoxuzubam`: *with effort zeroed*; `hrumoxuzubam`: *with irreducible effort* / *despite any zeroing* |
| **`/w/`** (extra detail) | host `/ɡ/` graded toward null | host `/ɡ/` graded toward anti-null | `wramoxaram garam`: *debt (ascribed) zeroed*; `wrumoxaram garam`: *debt whose balance is anti-null* |
| **`/y/`** (interjection) | discourse *Zero it!* / *Null!* | discourse *Won’t zero!* / *Residue stands!* | `yramoxodoram`; `yrumoxodoram` |

Keep `+0` apart from the void body `-e`. `-exROOT` is *void of ROOT*, which means there is no such kind, and `+0xROOT` is a resettable instance of that kind. That is why `gruwaxeguyom` is *void of hope*, while `grumoxeguyom` is *hope that won’t go to zero*.

With an `m` before the `x`, the approximate seam, the wipe is only approximate: nearly emptied.

> `zazozon dramomxaram vayebel.`
>
> z-Azozon | d-zero.about-x-debt | v-see
>
> "Azozon sees a nearly wiped debt."

**Related form:** a stronger wipe of the kind is total null `+0exROOT`. *Annihilate* with no root is the free number verb `vramowal`.

### A kind wiped out, or left as a residue
<a id="zero-exponent-derivation"></a>
<a id="total-null"></a>
<a id="engineering-null-morph"></a>
<!-- Agent summary: Zero × exponent body + `x` + ROOT = the kind wiped out, or left as a residue, not an amount. Marker `+0` wipe / `-0` residue, with scale `e` total, `e-` tiny end, `e-1` tenths band: `+0exROOT` total null (`vramowaxodoram`, `zramowaxaram`), `+0e-xROOT` sterile (`zramowuxeguyom`), `+0e-1xROOT` engineering null (`zrawubayamoxobevam`), `-0exROOT` absolute residue (`zrumowaxaram`), `-0e-xROOT` micro-residue (`zrumowuxevum`), `-0e-1xROOT` engineering residue (`zruwubayamoxaram`). `zazozon dramowaxaram vayebel.` totally wiped / `zazozon drumowaxaram vayebel.` absolute residue. Emptiness chain: `-exROOT` void, `+0xROOT` resettable null, `+0exROOT` total null, `+0e-xROOT` sterile grain, `+0e-1xROOT` null at 10⁻¹. Spelling: digitless `wa` / `wu` closes the body after the zero (`ra` `mo` `wa`); an exponent with a digit is said first (`wu` `ba`, `ya`, then `mo`). Free `grawamol` (`mo` = the exponent's own digit, no mantissa) = order of magnitude 0, not a wipe. Any role letter (`gramowaxeguyom`, `hramowaxuzubam`, `yramowaxodoram`); with no root, `vramowal` annihilate, `gramowal` absolute zero. `#0exROOT` = disqualified kind (`zromowaxamahum`); `#0` = zeroth-order rung; `+0e` = kind wipe; free `#e0` = current generation. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.zeroExponent | word | allowed
  slot: body(markers ra|ru, digits 1, tails wa|wu)
  reads: label | key xFamily:numeric
  accept: zazozon vramowaxodoram.
  reject: zrumowadoxaram vayebel.
-->

English can say a kind is wiped out entirely (*annihilate the score*) or leaves only a trace (*sterile hope*). In Ageben the [zero × exponent](special-values.md#zero-exponent) bodies from free numbers do this before a root: they say the kind is wiped out, or leaves a residue, instead of naming an amount. Free `vramowal` is *annihilate* with no kind attached, and `vramowaxodoram` is *annihilate the score*.

Start from `dramoxaram`, the wiped debt of the last section, and add the exponent `wa` after the zero. The wipe is now total: `zazozon dramowaxaram vayebel.` is *Azozon sees a totally wiped debt-kind*.

With the marker `ru` in place of `ra`, the same body is a residue that will not go: `zazozon drumowaxaram vayebel.` is *Azozon sees debt as absolute residue*.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`+0exROOT`** | total null / absolute wipe of the kind | `vramowaxodoram`: *annihilate the score* (kind); `zramowaxaram`: *a totally wiped debt-kind* | `0` empty × `e` unbounded = wipe with no leftover scale |
| **`+0e-xROOT`** | sterile / null grain of ROOT | `zramowuxeguyom`: *sterile hope*; `zramowuxarunul`: *registration with no seed* | `0e-` = empty at the tiny end: no seed |
| **`+0e-1xROOT`** | engineering null at order of magnitude −1 of ROOT: kind wiped at scale 10⁻¹ | `zrawubayamoxobevam`: *deci-null problem*; `vrawubayamoxodoram`: *null the score at deci scale* | `0e-1` = empty at the tenths band |
| **`-0exROOT`** | absolute residue of ROOT | `zrumowaxaram`: *debt as absolute residue*; `vrumowaxuzubam`: *leave effort as absolute residue* | `-0e` = the minus of total wipe: residue that will not go |
| **`-0e-xROOT`** | micro-residue of ROOT | `zrumowuxevum`: *memory as micro-residue* | `-0e-` = residue at the tiny end |
| **`-0e-1xROOT`** | engineering residue at order of magnitude −1 of ROOT | `zruwubayamoxaram`: *debt as deci-scale residue* | `-0e-1` = residue at the tenths band |

Read the six rows as two markers, each at three scales. The marker is `+0` for a wipe or `-0` for a residue. The scale is `e` for total or absolute, `e-` for the tiny end, where a seed or a grain would be, and `e-1` for the tenths band, 10⁻¹.

The `e-1` rows are spelled in another order, because their exponent has a digit. A digitless `wa` or `wu` closes the body, after the zero: `ra` `mo` `wa`. An exponent with a digit is said first, as on [any exponent](/digitless-exponents#exponents): `wu` `ba`, then `ya`, then the zero. So `zrawubayamoxobevam` is `z` + `ra` + `wu` `ba` + `ya` + `mo` + `x` + `obevam`.

The ending on the whole word works as on any numeric prefix: `-m` for the root's abstract sense, `-n` for a name, `-r` for a resume.

**Emptiness chain (kinds):** the bodies that empty a kind, side by side.

| Ageben | Use |
|--------|-----|
| `-exROOT` | void of kind |
| `+0xROOT` | resettable null |
| `+0exROOT` | total null |
| `+0e-xROOT` | sterile grain |
| `+0e-1xROOT` | engineering null at 10⁻¹ |

Keep the total wipe `ramowa` apart from the free number `grawamol`. In `ramowa` the zero comes first and a bare `wa` follows it. In `grawamol` the `mo` is the exponent's own digit, right after `wa`, and there is no mantissa. Bare `grawamol` / `Ne0` instead [asserts order of magnitude 0](/digitless-exponents#bare-oom-bands): a band of sizes from 1 up to, but not including, 10, not a wipe.

On a free number, `±0e-1` is an amount. Before a root, the same bodies wipe the kind, or leave a residue of it, at that scale.

#### Wiped out entirely, by role letter {#zero-exp-prefix-by-pos}

The role letter says what the total wipe applies to, as it does for `+0`.

| PoS | `+0ex…` | Examples |
|-----|---------|----------|
| **`/z/` `/d/` `/b/`** | totally wiped / annihilated kind | `zramowaxaram` |
| **`/v/`** | annihilate that kind | `vramowaxodoram` |
| **`/ɡ/`** | ascribed total-null | `gramowaxeguyom` |
| **`/h/`** | clause framed as total wipe | `hramowaxuzubam` |
| **`/w/`** | host graded toward total null | `wramowaxaram garam` |
| **`/y/`** | *Annihilate that kind!* | `yramowaxodoram` |

`-0e` / `-0e-` / `±0e-1` take the role letters the same way, for the absolute residue, the micro-residue, and the engineering null or residue at order of magnitude −1. With no root, the same bodies are free numbers ([Zero × exponent](special-values.md#zero-exponent)): `vramowal` is *annihilate*, `gramowal` is the absolute-zero amount, and `g+0e-1` / `g-0e-1` are the engineering null and the engineering residue.

#### A wiped rank: a disqualified kind (`#0e`) {#rank-annihilated-morph-0e}
<a id="rank-annihilated-morph"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 1 (src/grammar/numeric-prefixes.ts)
row numeric.body.rankWiped | word | allowed
  slot: body(markers ro, digits 1, tails wa)
  reads: label | key xFamily:numeric
  accept: zromowaxamahum vayebel.
-->

A rank body can be wiped too, which makes a disqualified kind.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`#0exROOT`** | rank-annihilated / disqualified form of ROOT: place wiped as a kind property | `zromowaxamahum`: *a disqualified challenge (as type)*; `vromowaxamahum`: *to disqualify that challenge-kind*. Free **`g#0e`** is *disqualified place in this series*. | `#` is place; `0e` wipes that place |

Three bodies are close to this one. `#0`, without the `e`, is the zeroth-order rung, where `#0e` is an annihilated place. `+0e` is the total null of the kind, where `#0e` wipes its rank. Free `#e0`, with the `0` after the `e`, is the [current generation](generations.md#generation-counting).

The role letters work as on the other rank prefixes: `/z/` is a disqualified kind, `/v/` is to disqualify as a kind, and `/y/` is *Disqualified!*

### Which rank the kind holds (`#N`) {#ordinal-digit-morphs-n}
<a id="ordinal-digit-morphs"></a>
<!-- Agent summary: `#NxROOT` (spoken `ro` + digit) = which rank the kind holds, not which item is Nth. `zalazun drobaxobewom varuyol.` a first draft (kind) / `zalazun dobewom grobal varuyol.` the first draft in the series (free `g#N` after the noun) / `zalazun drabaxobewom varuyol.` a single draft (`+1` = parts). `#1` first-class, `#2` secondary, `#3` tertiary, `#4` to `#9` Nth-order, `#0` zeroth-order. A rank past the ninth takes more digits, same Nth-order sense: `#12` = `zrobadoxobewom` a twelfth draft. A stage between `#e-` first form and `#e` final form; `#0e` = rank annihilated. Lacks N parts → `-N`. Digits that are a code, not a rank → the label marker `_`. Any role letter: `zrodoxobewom`, `vrobaxamahum`, `grodoxumunom`, `hromoxaborom`, `wrogexezuyol gezuyol`, `yrobaxobewom`. `_N` = which code. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 3 (src/grammar/numeric-prefixes.ts)
row numeric.body.rank | word | allowed
  slot: body(markers ro, digits 1, tails none)
  reads: label | key xFamily:numeric
  accept: zazozon drobaxobewom vayebel.
row numeric.body.rankLong | word | allowed
  slot: body(markers ro, digits 2.., tails none)
  reads: label | key xFamily:numeric
  accept: zrobadoxobewom vayebel.
row numeric.body.rankGroups | word | allowed
  slot: body(markers ro, groups)
  reads: label | key xFamily:numeric
  also cites: more-numeric-prefixes.md#longer-part-count
  accept: zrobathemomomoxobewom vayebel.
-->

English *first draft*, *secondary adventure*, *third-order problem* can name which rank the kind holds, not which item is Nth in a list. Write a one-digit rank body before the `x`: shorthand **`#NxROOT`**, spoken `ro` + digit, spelled as in `drobaxobewom`.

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

The plus body `+1` is a third thing. `ra` with one says how many parts the kind has, which gives the single or primary kind:

> `zalazun drabaxobewom varuyol.`
>
> z-Alazun | d-one-x-draft | v-write
>
> "Alazun writes a single draft."

`#N` names a stage between the digitless ends `#e-` (first form) and `#e` (final form); `#0e` is [rank annihilated](#rank-annihilated-morph), the wiped rank of a disqualified kind. For *lacks N parts*, use the minus body `-N`. When the digits are a code and not a rank, use the label marker `_`.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`#1xROOT`** | first-class / premiere / first-order | `drobaxobewom`: *a first-draft* (kind); `dobewom g#1` *the first draft (in this stack)* | `#1` = first place, not “one piece” |
| **`#2xROOT`** | secondary / second-order / backup | `grodoxumunom`: *a secondary adventure* | `#2` = the next slot after first |
| **`#3xROOT`** | tertiary / third-order | `zrogexobevam`: *a third-order problem* | `#3` = third rung |
| **`#4xROOT`** … **`#9`** | Nth-order / Nth-place form | `zrozaxoharem`: *fifth-order harmony* (as a kind) | `#N` = Nth place on the kind |
| **`#0xROOT`** | zeroth-order / pre-rank / unranked form | `zromoxaborom`: *a zeroth-order calculation* | `#0` = the rung before ranking starts |

The first three ranks have English words of their own: *first-class*, *secondary*, *tertiary*. From `#4` to `#9` the sense is *Nth-order* with that digit, as in `zrozaxoharem`, *fifth-order harmony*. A rank past the ninth takes more digits, said one after another as in a free rank, and has the same *Nth-order* sense: `zrobadoxobewom`, with `#12`, is *a twelfth draft*. `#0` is the rung before ranking starts.

**Not the same job as:** `+1` / `+2` (singleton / dual). `#1` is premiere-place, and `#2` is secondary. `#0` is a zeroth rung, and `#0e` is rank annihilated / disqualified.

#### Rank prefixes by role letter {#ordinal-morph-by-pos}

The role letter works as on the other prefixes. Two rows also give the free number for comparison: free `v#1` is *take 1st place*, and free `y#1` is the place cheer *First!*

| PoS | `#Nx…` | Examples |
|-----|--------|----------|
| **`/z/` `/d/` `/b/`** (noun) | a rank-N kind | `zrodoxobewom`: *a second-draft (as type)*; `drobaxobewom`: *a first-draft* |
| **`/v/`** (verb) | treat as / assign that order (kind-act) | `vrobaxamahum`: *to first-class / premiere a challenge* (free `v#1` *take 1st place*) |
| **`/ɡ/`** (adjective) | *Nth-order* (ascribed) | `grodoxumunom`: *secondary* |
| **`/h/`** (adverb) | *at Nth-order framing* | `hromoxaborom`: *zeroth-order* |
| **`/w/`** (extra detail) | host `/ɡ/` graded as Nth-order | `wrogexezuyol gezuyol`: *third-order (dialogue)* |
| **`/y/`** (interjection) | discourse call of that order-kind | `yrobaxobewom`: *First-draft!* (kind cheer; free `y#1` *First!* place cheer) |

**Related form:** `_N` says which code, and free `g#N` says which item in the current series.

### Label / code sense (`_`) {#label-code-sense}
<!-- Agent summary: `_NxROOT` = item #N: the code is part of the kind (a catalog ID, not a count or a rank): `zrebaxubewal` sample #1, `zrebadoxurahal` room-12. `_xROOT` = bears a code, code unnamed (`zrexubewal`). A code may hold letters, each said as its letter name, as in a free letter code: `_b12xROOT` = `re` `bu` `ba` `do` (`zrebubadoxurahal` room-B12). Number only an argument of an ordinary noun → ordinary syntax, a free label after the noun: `zazozon durahal g_12 vayebel.` the room numbered 12 / `zazozon drebadoxurahal vayebel.` room-12 as a coded kind. Cite a numbered point → free `x_…`; dial or enter a code → free `v_…`. Digitless `+` / `-` / `#` = what the kind is; digitless `_` = how the catalog names it. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/numeric-prefixes.ts)
row numeric.body.code | word | allowed
  slot: body(markers re, digits 0.., decimal, groups)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#label-code-sense, more-numeric-prefixes.md#longer-part-count, more-numeric-prefixes.md#longer-part-count
  accept: zrexubewal vayebel.
row numeric.body.codeLetters | word | allowed
  slot: body(markers re)
  reads: label | key xFamily:numeric
  accept: zrebawaxazulam vayebel.
-->

When English makes a code part of what a thing is (*sample #1*, *room 12* as a kind of room), the digits are a **catalog ID**, not a count or a rank. Put the digit-string marker `_` before the `x`; its digits are the code.

> `zazozon drebaxubewal vayebel.`
>
> z-Azozon | d-_1-x-petri-dish | v-see
>
> "Azozon sees sample #1."

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`_xROOT`** | ROOT as something that **bears a code** (taggable unit; code unnamed) | `zrexubewal`: *a coded sample* / *a sample-as-ID* | **`_`** = catalog stamp, digits not yet filled |
| **`_NxROOT`** | **sample / item #N**: the code is part of the kind | `zrebaxubewal`: *sample #1*; `zrebadoxurahal`: *room-12* as a coded kind; `brebadoxurahal`: *room-12* as `/b/` | the digits are the name, not a count |
| **`_b12xROOT`** | a code with a letter in it | `zrebubadoxurahal`: *room-B12* as a coded kind | a letter is said as its letter name |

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

With no digits after the marker, `_xROOT` is a thing that bears a code, with the code unnamed: `zrexubewal` is *a coded sample*. To cite a numbered point in the conversation, use free `x_…`. To dial or enter a code, use free `v_…`.

The code may hold letters as well as digits, spelled as in a free [letter code](/number-markers#letter-codes): each letter is said as its letter name. So `_b12` is `re` `bu` `ba` `do`, and `zrebubadoxurahal` is *room-B12*.

Digitless `+` / `-` / `#` on ROOT say *what the kind is*, and digitless `_` says *how the catalog names it*.

### Hyperbole sense (`+1e` / `#1e`) {#hyperbole-sense}
<!-- Agent summary: Mantissa + digitless exponent before `x` + ROOT = comic exaggeration of the kind; mantissa `1` unless the joke needs another digit. `+1exROOT` gazillion- (`zrabawaxazulam`), `+1e-xROOT` gazillionth- (`zrabawuxadevem`), `#1exROOT` umpteenth- (`zrobawaxoguvol`). Other signs as in free hyperbole: `-1exROOT` minus-gazillion-, a comic deficit (`zrubawaxazulam`), `-1e-xROOT` minus-gazillionth- (`zrubawuxazulam`), `#1e-xROOT` umpteenth-first, a comic early rank (`zrobawuxazulam`). Without the mantissa the body is a limit body: `zazozon drawaxazulam vayebel.` an essence of mess / `zazozon drabawaxazulam vayebel.` a gazillion-mess. Free `hrobawal` = for the gazillionth time (clause adverb); prefix `zrobawaxayam` = an umpteenth co-participation (noun kind). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
rows: 2 (src/grammar/numeric-prefixes.ts)
row numeric.body.hyperbole | word | allowed
  slot: body(markers ra|ro, digits 1.., tails wa|wu, decimal)
  reads: label | key xFamily:numeric
  also cites: numeric-derivation.md#hyperbole-sense, more-numeric-prefixes.md#part-count-with-exponent, more-numeric-prefixes.md#longer-part-count
  accept: zrabawaxazulam vayebel.
row numeric.body.hyperboleMinus | word | allowed
  slot: body(markers ru, digits 1.., tails wa|wu, decimal)
  reads: label | key xFamily:numeric
  also cites: more-numeric-prefixes.md#longer-part-count
  accept: zrubawaxazulam vayebel.
-->

To exaggerate a kind for comic effect (*a gazillion-mess*, *an umpteenth climb*), put a mantissa (the digits in front, here a single digit) before a digitless exponent, as in free [hyperbole](special-values.md#hyperbole). Use `1` as the mantissa unless the joke needs another digit.

The mantissa is what tells a comic body from a limit body. `rawa` alone, with no mantissa, is the essence:

> `zazozon drawaxazulam vayebel.`
>
> z-Azozon | d-infinity-x-disorder | v-see
>
> "Azozon sees an essence of mess."

With `ba`, the digit one, before the `wa`, the body is the comic huge amount: `zazozon drabawaxazulam vayebel.` is *Azozon sees a gazillion-mess*.

| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| **`+1exROOT`** | *gazillion-ROOT* (comic huge) | `zrabawaxazulam`: *a gazillion-mess* | `1e` = one × unbounded: comic huge |
| **`+1e-xROOT`** | *gazillionth-ROOT* (comic tiny) | `zrabawuxadevem`: *a gazillionth-of-a-chance* | `1e-` = one × unbounded tiny |
| **`#1exROOT`** | *umpteenth-ROOT* (comic late rank) | `zrobawaxoguvol`: *an umpteenth climb* (as a kind) | `#1e` = unbounded place: “umpteenth” |
| **`-1exROOT`** | *minus-gazillion-ROOT* (comic deficit) | `zrubawaxazulam`: *a minus-gazillion mess* | `-1e` = the comic huge amount, below zero |
| **`-1e-xROOT`** | *minus-gazillionth-ROOT* (comic tiny deficit) | `zrubawuxazulam`: *a minus-gazillionth of a mess* | `-1e-` = the comic tiny amount, below zero |
| **`#1e-xROOT`** | *umpteenth-first ROOT* (comic early rank) | `zrobawuxazulam`: *an umpteenth-first mess* | `#1e-` = a place comically near the start |

The last three rows use the other signs, as free hyperbole does. A minus body is a comic deficit, huge with `wa` and tiny with `wu`. On a rank body, `wu` gives a comically early place where `wa` gives a late one.

A way to remember the rows: each is a limit body with the mantissa added. `+1e` sits beside `+e`, `+1e-` beside `+e-`, and `#1e` beside `#e`.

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

**2.** *Ahelan sees a primary factory.*

::: details Show answer
`zahelan drabaxuvahal vayebel.`

z-Ahelan | d-one-x-factory | v-see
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

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zahelan drawaxugulol vayebel.`

::: details Show answer
z-Ahelan | d-infinity-x-gold | v-see

*Ahelan sees the essence of gold.*
:::

**2.** `zazozon drowuxavulul vayebel.`

::: details Show answer
z-Azozon | d-origin-x-fire | v-see

*Azozon sees fire in its beginning form.*
:::

**3.** `zalazun dragexuvahal vayebel.`

::: details Show answer
z-Alazun | d-three-x-factory | v-see

*Alazun sees a three-part factory.*
:::

**4.** `zalazun vrumoxavulul.`

::: details Show answer
z-Alazun | v-minus-zero-x-fire

*Alazun refuses to let the fire go to zero.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Alazun pours a first-class gold.* `zalazun drobaxugulol vobuvul.` or `zalazun drabaxugulol vobuvul.`

::: details Show answer
`zalazun drobaxugulol vobuvul.`

z-Alazun | d-1st-x-gold | v-pour

First-class is a rank, marker **`ro`**; **`ra`** with one is the primary kind.
:::

#### What changes {#advanced-what-changes}

**1.** `zahelan drowuxavulul vayebel.` / `zahelan drowaxavulul vayebel.`

::: details Show answer
z-Ahelan | d-origin-x-fire | v-see

z-Ahelan | d-telos-x-fire | v-see

**`wu`** gives fire in its beginning form; **`wa`** gives fire in its final form.
:::

## See also

- Free counts / ranks / number as verb / adverb / interjection / discourse: [Numbers](/numbers)
- Measures and percent: [Measures and percent](/measures-and-percent)
- The root last, as in every `x` compound: [Adding another piece](/compound-families#ordinary-compound-order)
