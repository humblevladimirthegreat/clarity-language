---
band: beginner
checkpoint:
  path: 12
  status: exists
  setting: a depot yard
  introduces: "**`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}** adjective before the noun"
  notes: >-
    Recycle = all earlier Beginner. Not chaining / degree / missing subject
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #left-bound-adjectives: 2 construction homes, 2 rejections, 19 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- left-bound-adjectives.md
-->

# Adjectives first {#adjectives-before-the-noun}

### Adjectives before the noun (`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}) {#left-bound-adjectives}
<!-- Agent summary: `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective = `/ɡ/` + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + root + ending; it describes the next noun, not the one before, and means the same as the plain `/ɡ/` word after the noun (`glonumul zodozel` = `zodozel gonumul` = an angry dog). The plain `/ɡ/` word after the noun is the usual form; use `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} for meter or emphasis, or to free the spot after the noun for another adjective (`glonumul zodozel gelazem`). Several `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} words can stand before one noun, each describing it (`glonumul glelazem zodozel` = `zodozel gonumul gelazem`). Between two nouns the `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} decides which noun is described: `zodozel gonumul dogozel vayebel.` = an angry dog sees a cat; `zodozel glonumul dogozel vayebel.` = a dog sees an angry cat. Near miss: in a sentence with a verb, a plain `/ɡ/` word before every noun has no reading; put the adjective first with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`glonumul zodozel vowurol.`). Attachment (clause.md#role-letters): plain `/ɡ/` binds left, `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} binds right, to the next noun; its `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = bound by position, like `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}'s but toward the next word. A `/w/` word still goes immediately before it (`welazem glonumul zodozel`); a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word it hosts still follows it. A noun must follow: with none, use a plain `/ɡ/` word after the noun. The noun may be a call (`glonumul yalazun.`). On `/b/`, `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} is a different job, not a different order. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #left-bound-adjectives | rows 89f01d8908b8 | prose 1c23b30d276d | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/clause/modifiers.ts)
row word.gl | word | allowed
  slot: g
  reads: detail:adjective | key slot:adj
  also cites: left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, spans-as-words.md#gl-spans, spans-as-words.md#gl-spans, spans-as-words.md#gl-spans, singability.md#word-shapes-that-are-easy-to-sing
  accept: glonumul zodozel vowurol.
  teach: glonumul zodozel vowurol. ; glonumul zodozel gelazem vowurol. ; zodozel glonumul dogozel vayebel. ; glonumul glelazem zodozel vowurol. ; gl<rouge> zodozel vowurol. ; gl(gerulol) zodozel gamezem vowurol. ; glonumul zodozel
row predicateBeforeNoun | placement | open | rejects predicateBeforeNoun
  slot: unit predicate !hosts
  at: clauseStart (when after unit vp [required, not adjacent]; skip unit h|hook|linker|writingSpan|island|clauseCoord|gCoord)
  note: A plain `/ɡ/` ahead of every noun in a clause with a verb: a plain `/ɡ/` describes the noun before it, and the `gl-` word puts an adjective first.
  advice: To put the adjective first, use `gl-` (`glonumul zodozel vowurol.`).
  also cites: clause.md#role-letters, clause.md#role-letters, clause.md#role-letters, clause.md#role-letters, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives
  accept: glonumul zodozel vowurol.
  teach: glonumul zodozel vowurol.
  reject: gonumul zodozel vowurol.
row glNoNoun | predicate | open | rejects glNoNoun
  slot: g
  predicate: diagnoseParseError (kept as code)
  note: A `gl-` adjective with no noun after it: it describes the next noun, and there is none.
  advice: An adjective on the noun before it is a plain `/ɡ/` word (`zodozel gonumul`).
  also cites: left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, left-bound-adjectives.md#left-bound-adjectives, spans-as-words.md#gl-spans
  accept: glonumul yodozel.
  teach: glonumul zodozel vowurol.
  reject: zazozon globulol.
-->

English puts the adjective before the noun (*an angry dog*). You can do that in Ageben too: add `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} as the second letter (`/ɡ/` + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + root + ending), and the adjective describes the *next* noun instead of the one before it. The extra `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} only moves the adjective, so the phrase below means the same as `zodozel gonumul`. (cue: `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ lean: the word leans toward the noun ahead.)

> `glonumul zodozel`
>
> [gl-angry | z-dog]
>
> "an angry dog"

Since both orders mean the same, the plain `/ɡ/` word after the noun is the usual form, and you choose `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} for meter or emphasis. Putting one adjective first also frees the spot after the noun for another:

> `glonumul zodozel gelazem vowurol.`
>
> [gl-angry | z-dog | g-big] | v-walk
>
> "A big angry dog walks."

You can also put more than one `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word before a noun. Each one describes that noun, so the sentence below means the same as `zodozel gonumul gelazem vowurol.`:

> `glonumul glelazem zodozel vowurol.`
>
> [gl-angry | gl-big | z-dog] | v-walk
>
> "A big angry dog walks."

Between two nouns, the `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is what says which one the adjective describes. Without it, the adjective describes the noun before it:

> `zodozel gonumul dogozel vayebel.`
>
> [z-dog | g-angry] | d-cat | v-see
>
> "An angry dog sees a cat."

> `zodozel glonumul dogozel vayebel.`
>
> z-dog | [gl-angry | d-cat] | v-see
>
> "A dog sees an angry cat."

A plain `/ɡ/` word describes the noun before it, so in a sentence with a verb it can't come before every noun: `gonumul` can't start `zodozel vowurol.` To put the adjective first, add the `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}:

> `glonumul zodozel vowurol.`
>
> [gl-angry | z-dog] | v-walk
>
> "An angry dog walks."

In the terms of the [attachment table](clause.md#role-letters), a plain `/ɡ/` word binds left and a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word binds right, to the noun after it. Its `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} marks a word bound by position, as the `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} of `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} does, but toward the next word.

The words that go with an adjective keep their places around a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word. A `/w/` word still goes immediately before it (`welazem glonumul zodozel`, *a very angry dog*), and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word that completes the adjective still follows it.

A noun must come after a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word. With no noun after it, write a plain `/ɡ/` adjective after the noun instead (`zodozel gonumul`).

That noun can also be a [call](speech-moves.md#vocative), the word you address someone with:

> `glonumul yalazun.`
>
> [gl-angry | y-Alazun]
>
> "Angry Alazun!" (calling)

**Compare with:** on `/b/`, a second-letter `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a different job, not a different order. [`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}](clause.md#extra-nouns) marks the second person or thing of a relation word and goes right after that word.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a depot yard

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *train* | `edavol` | 🚆 |
| *blue* | `obulol` | 🔵 |
| *sleepy* | `uzemel` | 😪 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *police* | `ebayol` |
| *very* | `welazem` |
| *sit* | `vehohel` |
| *see* | `vayebel` |
| *stand* | `vuzuvel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *A sleepy Alazun stands.* (*sleepy* first)

::: details Show answer
`gluzemel zalazun vuzuvel.`

[gl-sleepy | z-Alazun] | v-stand
:::

**2.** *Ahelan sees a blue train.* (*blue* first)

::: details Show answer
`zahelan globulol dedavol vayebel.`

z-Ahelan | [gl-blue | d-train] | v-see
:::

**3.** *A sleepy police officer sits.* (*sleepy* first)

::: details Show answer
`gluzemel zebayol vehohel.`

[gl-sleepy | z-police] | v-sit
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `welazem gluzemel zebayol vehohel.`

::: details Show answer
[[w-very | gl-sleepy] | z-police] | v-sit

*A very sleepy police officer sits.*
:::

**2.** `welazem globulol zedavol vuzuvel.`

::: details Show answer
[[w-very | gl-blue] | z-train] | v-stand

*A very blue train stands.*
:::

**3.** `gluzemel zahelan vuzuvel.`

::: details Show answer
[gl-sleepy | z-Ahelan] | v-stand

*A sleepy Ahelan stands.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon sees a sleepy Ahelan.* `zazozon gluzemel dahelan vayebel.` or `zazozon guzemel dahelan vayebel.`

::: details Show answer
`zazozon gluzemel dahelan vayebel.`

z-Azozon | [gl-sleepy | d-Ahelan] | v-see

**`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}** leans on the noun after it, Ahelan; a plain `/ɡ/` word in that spot would describe Azozon, the noun before it.
:::

#### Fix it {#beginner-fix-it}

**1.** *A blue train stands.* (*blue* first) <!-- lint: error -->`gobulol zedavol vuzuvel.`

::: details Show answer
`globulol zedavol vuzuvel.`

[gl-blue | z-train] | v-stand

An adjective before its noun takes **`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}**; a plain `/ɡ/` word describes the noun before it.
:::
