---
band: advanced
checkpoint:
  path: 107
  status: exists
  setting: a city hall
  introduces: >-
    Initials: first consonant of each root of a hyphenated title as a **`@_`** code; spoken letter names; resume
    **`=_`**
  notes: >-
    Recycle letter codes from `number-markers.md` and hyphenated names from `proper-names.md`
movedFrom:
  - from: /measures-and-percent.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #initials: 8 grammar row cites (src/grammar/)
- #advanced-pick-one: 1 grammar row cite (src/grammar/)
- #advanced-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- initials.md
-->

# Initials {#initials-page}

### Initials {#initials}
<!-- Agent summary: initials of a long hyphenated name = each root's first consonant, in order, as a letter code with `@` (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, an official designation): `zanaxalazun` (`ana` × `alazu`) → `z@_nl`, spoken `zrenulan`. First consonant, not first letter: every root starts with a vowel. `z=_nl` (`zrenular`) resumes; without `@`, `z_nl` is only a code. One syllable per initial → same first consonant twice = a doubled letter (`zanaxanomun` → `z@_nn`, `zrenunun`); any length gives one letter per root. Initials can be shared, context sorts it out; a name nobody else has = one published root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. Rule usable mid-sentence: say each root's first consonant by its letter name. -->

English shortens a long title to its initials (*FBI*). Ageben does too: take each root of a long [hyphenated name](/proper-names#multipart-names), in order, and write its first consonant as a [letter code](/number-markers#letter-codes) with `@` (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, an official designation). You take the first consonant and not the first letter because every root starts with a vowel, so first letters would leave only four choices. The short form lets you name a long-titled office in one short word.

Take an office whose full title is *Book-Courage*. The title is one word, `zanaxalazun`, with the roots `ana` and `alazu` joined by `x`{data-form=form.roleLetter.joiner}. A sentence with the full title reads:

> `zanaxalazun vezuyol.`
>
> z-Ana-x-Alazun | v-tell
>
> "Book-Courage announces."

The first consonant of `ana` is `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} and the first consonant of `alazu` is `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, so the initials are `nl`{data-form=none}, written `z@_nl`. In a sentence, the initials go where the full title would go:

> `z@_nl vezuyol.`
>
> 🔊 `zrenulan vezuyol.`
>
> z-_nl.named | v-tell
>
> "The NL announces." (the office whose full title is *Book-Courage*)

You say the initials as you say any letter code: the marker `re`{data-form=form.numberMarker.label}, then each consonant by its letter name, `nu`{data-form=form.letterName.alveolarNasal} for *n* and `la`{data-form=form.letterName.lateral} for *l*, then the ending. That gives `z`{data-form=form.roleLetter.subject} + `re`{data-form=form.numberMarker.label} + `nu`{data-form=form.letterName.alveolarNasal} + `la`{data-form=form.letterName.lateral} + `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}.

| Ageben | Use | English |
|--------|-----|---------|
| `zanaxalazun` | long title (`ana` × `alazu`) | *Book-Courage* |
| `z@_nl` (🔊 `zrenulan`) | initials: `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} from `ana`, `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} from `alazu` | *the NL*, the same office |
| `z=_nl` (🔊 `zrenular`) | resume | *that office again* |

The last letter of a code is one of its characters, so the ending is written as a mark before the code: `@` for `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, and `=` for the resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, which you use once the office has been named. Initials are the office's official designation, so they take the `@`; without it, `z_nl` is only a code.

The rule works for any title. Each initial is its own syllable, so two roots with the same first consonant give a doubled letter (`zanaxanomun` becomes `z@_nn`, 🔊 `zrenunun`), and a title of any length gives one letter per root.

Two offices can have the same initials, as in English, and context shows which office is meant. When you need a name nobody else has, give the office a [proper name](/proper-names#proper-name--n) of its own instead: one published root plus `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}.

The whole rule is *say each root's first consonant by its letter name*, so you can make the initials while you talk, in the middle of a sentence.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a city hall

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *see* | `vayebel` |
| *tell* | `vezuyol` |
| *write* | `varuyol` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *The DH announces.* (the Train-Bridge office)

::: details Show answer
`z@_dh vezuyol.`

🔊 `zredehan vezuyol.`

z-_dh.named | v-tell
:::

**2.** *The VZ sees Ahelan.* (the Family-School office)

::: details Show answer
`z@_vz dahelan vayebel.`

🔊 `zrevezun dahelan vayebel.`

z-_vz.named | d-Ahelan | v-see
:::

**3.** *The GG writes.* (the Guard-Grain office)

::: details Show answer
`z@_gg varuyol.`

🔊 `zregogon varuyol.`

z-_gg.named | v-write
:::

**4.** *Alazun sees the HZ.* (the Bridge-School office)

::: details Show answer
`zalazun d@_hz vayebel.`

🔊 `zalazun drehazun vayebel.`

z-Alazun | d-_hz.named | v-see
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zrebugon dazozon vayebel.`

::: details Show answer
z-_bg.named.spelled | d-Azozon | v-see

*The BG sees Azozon.*
:::

**2.** `z@_wh vezuyol.`

::: details Show answer
🔊 `zrewahan vezuyol.`

z-_wh.named | v-tell

*The WH announces.*
:::

**3.** `zahelan d@_wd vayebel.`

::: details Show answer
🔊 `zahelan drewaden vayebel.`

z-Ahelan | d-_wd.named | v-see

*Ahelan sees the WD.*
:::

#### Pick one {#advanced-pick-one}

**1.** *The DH sees Azozon.* (the Train-Bridge office) `z@_dh dazozon vayebel.` or `z@_eo dazozon vayebel.`

::: details Show answer
`z@_dh dazozon vayebel.`

🔊 `zredehan dazozon vayebel.`

z-_dh.named | d-Azozon | v-see

Initials take each root's first **consonant** (*d* in *train*, *h* in *bridge*). Every root starts with a vowel, so first letters (`eo`{data-form=none}) would tell almost nothing.
:::

#### Fix it {#advanced-fix-it}

**1.** *The VZ writes.* (the Family-School office) <!-- lint: error -->`z_vz varuyol.`

::: details Show answer
`z@_vz varuyol.`

🔊 `zrevezun varuyol.`

z-_vz.named | v-write

Initials are the office's official designation, so they take **-n** (`@`); without it, `_vz` is only a code.
:::
