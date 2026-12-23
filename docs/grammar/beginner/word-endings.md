---
band: beginner
checkpoint:
  path: 2
  status: exists
  setting: a classroom
  introduces: >-
    Choose **-l** vs **-m** vs **-n** on a **citation** (prefix-less); named person vs kind vs metaphor; **greeting**
    named citation with period (`azozon.`)
  notes: >-
    No sentences with role letters. No **-r**. Pointers to **-x** / **`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}**: do **not** make those the item. No
    vocative `/y/`
movedFrom:
  - from: /word-endings.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #word-endings: 3 grammar row cites (src/grammar/)
- #concrete-l: 4 grammar row cites (src/grammar/)
- #abstract-m: 1 construction home, 1 interpreter class, 9 grammar row cites (src/grammar/)
- #named-n: 2 grammar row cites (src/grammar/)
- #named-n-beginner: 7 grammar row cites (src/grammar/)
- #greeting: 11 construction homes, 3 interpreter classes, 2 frame keys, 22 grammar row cites (src/grammar/)
- #citation-forms: 10 grammar row cites (src/grammar/)
- #beginner-practice: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- word-endings.md
-->

# Word endings
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #word-endings | rows 1131cfb8f922 | prose 94f4ad1ae122 | confirmed by agent 2026-12-21, prose unchanged
rows: 2 (src/grammar/endings.ts)
row word.family.content | word | allowed
  slot: -l|m|n|ln|r|rl|rm|rn
  reads: structure | key wordFamily:content
  also cites: phonology.md#word-edges, word-endings.md#named-n-beginner, word-endings.md#named-n-beginner, knowing.md#ending-traits, phonotactics.md#phonotactics, phonotactics.md#phonotactics, phonotactics.md#phonotactics, phonotactics.md#phonotactics, proper-names.md#countries-traditions, proper-names.md#countries-traditions, place-name-roots.md#place-name-roots, singability.md#word-shapes-that-are-easy-to-sing, knowing.md#ending-traits, phonology.md#word-edges, word-endings.md#named-n-beginner, phonotactics.md#phonotactics, proper-names.md#countries-traditions, place-name-roots.md#place-name-roots, singability.md#word-shapes-that-are-easy-to-sing
  accept: azozol
  teach: azozol ; azozom ; azozon ; zazozon ; zazozon dazabanal vayebel. ; zazozon gavranzam.
  reject: zazozob vowurol.
row word.reading.ordinary | word | allowed
  slot: *
  accept: azozol
  teach: azozol ; azozom ; azozon
-->

A content word’s last letter tells the listener how to take its meaning: a new ordinary kind, the root’s abstract sense, or a name. That last letter is the **word ending**.

Outside a sentence (a list, a heading, a dictionary line) you write root + ending, with no first letter for the word’s role in a sentence. That spelling is a **citation**.


### First mention, concrete (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) {#concrete-l}
<a id="literal-l"></a>
<!-- Agent summary: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = first mention of a kind in the root's everyday concrete meaning (a scene you could point at); the listener takes a new, ordinary instance of the kind. Citation = root + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `azozo` → `azozol` *swan*. Cue: `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ look. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #concrete-l | rows b86f60408a28 | prose aaa4ca84e53c | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/endings.ts)
row word.ending.concrete | word | allowed
  slot: -l
  reads: label | key ending:concrete
  also cites: word-endings.md#concrete-l, word-endings.md#concrete-l
  accept: azozol
  teach: azozol
-->

A root's everyday meaning is **concrete**: a thing or a scene you could point at. To mention that kind of thing for the first time, end the citation with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. The word then means a new, ordinary one of its kind, so the root `azozo` with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a swan. (cue: think of `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} as *look*: a concrete thing is one you could look at)

> `azozol`
>
> "swan"

### First mention, abstract (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) {#abstract-m}
<a id="metaphor-m"></a>
<!-- Agent summary: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = first mention of the root's abstract sense: an idea you can't point at, grown out of the concrete picture. Many roots have one; the lexicon lists it as the root's published abstract. A root with no published abstract has no `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word (`ovemel` *face*, nothing on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}). Same root, last letter picks the sense: `azozol` *swan* vs `azozom` *grace*; `anal` *book* vs `anam` *knowledge*. Memory aid: the picture behind the abstract (the glide of a swan; a book holds knowledge). Cue: `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ meaning. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #abstract-m | rows f4f89951c6ec | prose 9fd70640ff25 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/endings.ts)
row word.ending.abstract | word | allowed
  slot: -m
  reads: label | key ending:abstract
  also cites: word-endings.md#abstract-m, word-endings.md#abstract-m, word-endings.md#abstract-m, word-endings.md#abstract-m, word-endings.md#abstract-m, word-endings.md#abstract-m, predication.md#property-is-adj, proper-names.md#countries-traditions, proper-names.md#countries-traditions, predication.md#property-is-adj, proper-names.md#countries-traditions
  accept: azozom
  teach: azozom ; anam ; zazozon gazabanam.
  reject: ovemem
-->

Many roots also have one **abstract** sense: an idea you can't point at, which comes from the concrete picture. The lexicon lists it as the root's **published** abstract, and for `azozo`, the swan root, it's *grace*. When you introduce that sense for the first time, end the citation with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, and the word means the idea instead of the picture. (cue: think of `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} as *meaning*: an idea, where `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} is a thing you could look at)

> `azozom`
>
> "grace"

The root is the one in `azozol` *swan*, and the last letter says which of its two senses you mean. The abstract comes from the picture, so the picture helps you remember it. (cue: from *swan*: the glide of *grace*)

The root `ana` gives the same kind of pair: a book with `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, and its published abstract, *knowledge*, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. To remember this one, think of a book as holding knowledge.

> `anal`
>
> "book"

> `anam`
>
> "knowledge"

A root with no published abstract has no `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word at all. `oveme`, the face root, gives `ovemel` *face* and nothing on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}: that form is no more a word than one built on a root the lexicon doesn't have.

### Named (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named})
<a id="named-n-beginner"></a>
<!-- Agent summary: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the word is a name for one particular person or place, not an instance of a kind. Citation = root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `azozon` *Azozon*; English keeps the name, not the root's meaning. Three endings, one root: `azozol` *swan*, `azozom` *grace*, `azozon` *Azozon*. Content scale = these three endings on a content word: the ending picks the lexicon reading (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} published abstract, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name). Most roots can be a name, including the reader's own (name helper or lexicon). Cue: `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} ≈ name. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #named-n-beginner | rows 7de141c9b4b2 | prose a0742e88ee69 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/endings.ts)
row word.ending.named | word | allowed
  slot: -n
  also cites: word-endings.md#named-n-beginner, word-endings.md#named-n-beginner, pronouns.md#special-pronouns, proper-names.md#proper-name--n, proper-names.md#proper-name--n, proper-names.md#titled-phrases, proper-names.md#multipart-names, pronouns.md#special-pronouns, proper-names.md#multipart-names, proper-names.md#proper-name--n
  accept: azozon
  teach: azozon ; zahelan vozuyen. ; zuwen vowurol. ; zalon golowon vowurol.
-->

A **name** is for one particular person or place, where a word like `azozol` is for a kind of thing. To make a name from a root, end the citation with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}. The word is then the name of one person or place. (cue: think of `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} as *name*)

> `azozon`
>
> "Azozon"

The English for a name is the name, not the root's meaning. One root now gives you three words: `azozol` is a swan, `azozom` is grace, and `azozon` is someone called Azozon.

These three endings together are the **content scale**. On a content word the ending picks which reading of the root the lexicon gives: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the concrete sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} the published abstract sense, and `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name.

Most roots can be a name this way, and one of them can be yours. Pick a root here or from the [lexicon](./lexicon.md), and examples where you are the speaker will show your name.

<NameHelper />

### Greeting {#greeting}
<!-- Agent summary: greeting / simple goodbye = the speaker's own named citation + period, no first letter: `SELFn.`. Said on arriving = hello; on leaving = goodbye. In a text, a name's first greeting = its hello, the same name's greeting again = its goodbye, and what follows starts a new conversation. It names the speaker, not the person greeted: `azozon.` = Azozon saying hello, not hello to Azozon. Same form to a stranger or a group (`SELFn.` to a group = *hi, all*). No period (list, heading) → plain citation, not a greeting or goodbye. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #greeting | rows 20c3c90da724 | prose c25c9e068822 | confirmed by agent 2026-12-22, prose unchanged
rows: 12 (src/grammar/endings.ts)
row sentence.document.sentence | placement | allowed
  template: [sentence] sentence:…+
  accept: zazozon vowurol.
  teach: azozon.
row sentence.document.Period | placement | allowed
  template: [sentence] sentence:…+
  accept: zazozon vowurol. zalazun vayebel.
  teach: azozon.
row sentence.document.EOF | placement | allowed
  template: [sentence] sentence:…+
  accept: zazozon vowurol.
  teach: azozon.
row sentence.sentence.bodyClause | placement | allowed
  template: [sentence] body:…+
  accept: zazozon vowurol.
row sentence.sentence.fragment | placement | allowed
  template: [sentence] (citation:* | details:w+)
  reads: structure | key body:fragment
  also cites: proper-names.md#multipart-names, proper-names.md#multipart-names
  accept: azozon.
  teach: azozon. ; alon golowon. ; alon golowon
row sentence.bodyClause.clause | placement | allowed
  template: [clause] clause:…+
  accept: zazozon vowurol.
row sentence.clause.clauseItem | placement | allowed
  template: [clause] item:…+
  accept: zazozon vowurol.
row sentence.clauseItem.unit | placement | allowed
  template: [clause] unit:…+
  accept: zazozon vowurol.
row sentence.unit.subjectCoord | placement | allowed
  slot: z
  template: [clause] subject:z+
  prefer: slot before
  accept: zazozon vowurol.
row sentence.npPackage.Citation | placement | allowed
  template: [sentence] citation:* describer:g*
  reads: label | key ending:named
  also cites: word-endings.md#word-endings, word-endings.md#citation-forms, word-endings.md#named-n-beginner
  accept: azozon.
  teach: azozon. ; azozon
row reading.greeting | predicate | allowed
  reads: frame:force | reach clause | key reading:greeting
  prefer: realizer isGreeting
  predicate: greetingHead (kept as code)
  also cites: word-endings.md#greeting, word-endings.md#greeting, word-endings.md#greeting, word-endings.md#greeting, word-endings.md#greeting, word-endings.md#citation-forms, word-endings.md#citation-forms
  accept: azozon.
  teach: azozon.
  reject: zazozon.
row word.reading.greeting | word | allowed
  slot: -n
  reads: frame:force | key lexReading:greeting
  also cites: conversation-length.md#conversation-length, conversation-length.md#conversation-length
  accept: azozon.
  teach: azozon. ; aloxon golowon.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: the whole sentence · Order: the earlier covers the later · Makes the sentence a statement, a question or another act · Yours in any view*
<!-- /trait-badge -->

To say hello or a simple goodbye, say your own name: your named citation, followed by a period. When you arrive, it's a greeting, and when you leave, it's a goodbye. Write it exactly as the citation, with no first letter added.

> `SELFn.`
>
> SELF
>
> "Hello." / "Goodbye." (said by you)

An English greeting often names the other person (*Hello, Azozon*). This one names the speaker, so the next line is Azozon saying hello, and it isn't how you say hello to Azozon:

> `azozon.`
>
> Azozon
>
> "Hello." / "Goodbye." (said by Azozon)

Since the greeting doesn't name the other person, it works the same for a stranger whose name you don't know and for a whole room: `SELFn.` said to a group is *hi, all*.

In a written text, the first time a name greets is its hello. When the same name greets again, that is its goodbye, and whatever follows starts a new conversation.

**Compare with:** in a list or a heading, the same citation has no period, and there it isn't a greeting or a goodbye.

### Writing {#citation-forms}
<a id="prefix-less-citation"></a>
<!-- Agent summary: citation = lowercase root + ending, no first letter: `azozol`, `azozom`, `azozon` (a name is lowercase too). English for a citation = the bare sense, no article: *swan*, *grace*, *Azozon*. In a sentence, a first letter for the word's role is added. Greeting = named citation + period (`SELFn.`). Table: the three endings on `azozo`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #citation-forms | rows 372a18eaef9b | prose b72e8d8ca8b0 | first stamp by agent 2026-12-12
rows: 1 (src/grammar/endings.ts)
row token.citationFallback | word | allowed
  slot: *
  also cites: word-endings.md#citation-forms
  accept: azozol
  teach: azozol ; azozom ; azozon.
-->

Write a citation in lowercase, a name included: the root, then the ending (`azozol`, `azozom`, `azozon`). Its English is the bare sense, with no *a* or *the* in front: *swan*, *grace*, *Azozon*.

A citation has no first letter, and in a sentence you add one for the word’s role. A [greeting](#greeting), your own name said as a hello or a goodbye, is the named citation followed by a period (`SELFn.`).

The three endings of the [content scale](#named-n-beginner) on the same root `azozo`:

<!-- cheat-sheet: word-shape-clause -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `azozol` | first mention, everyday kind | *swan* | `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ concrete |
| `azozom` | first mention, published abstract | *grace* | `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} ≈ abstract |
| `azozon` | this person or place as a name | *Azozon* | `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} ≈ name |

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**. Choose **-l** (new concrete), **-m** (new abstract), or **-n** (named). Every answer is a citation (no first letter). For a name, the English prompt gives the root's **meaning** (*courage*), not the name as English spells it (*Alazun*), except in the greeting items.

**Setting:** a classroom

The word bank lists the roots this checkpoint introduces. **English** is what you produce; **Ageben** is its citation; **Cue** is a memory aid, and names the root's other sense when it has one. Later checkpoints add a **Review** table of words met earlier.

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *school* | `uzahal` | 🏫: a school teaches, so its abstract is *education* |
| *book* | `anal` | 📖: a book holds *knowledge* |
| *eraser* | `erewul` | 🪌: an eraser rubs out a mistake, so its abstract is *correction* |
| *bell* | `eboral` | 🔔: a bell rings to warn, so its abstract is *alert* |
| *magnify* | `umewel` | 🔍: close looking, so its abstract is *scrutiny* |
| *Azozon* | `azozon` | 🦢 *swan*, abstract *grace* |
| *Alazun* | `alazun` | 🦁 *lion*, abstract *courage* |
| *Ahelan* | `ahelan` | 🌺 *hibiscus*, abstract *beauty* |
| *your name* | `SELFn` | from the name helper above |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *school*

::: details Show answer
`uzahal`

school
:::

**2.** *knowledge*

::: details Show answer
`anam`

knowledge
:::

**3.** *alert*

::: details Show answer
`eboram`

alert
:::

**4.** *courage* (as a name)

::: details Show answer
`alazun`

Alazun
:::

**5.** *Hello.* (said by Azozon)

::: details Show answer
`azozon.`

Azozon
:::

**6.** *Hello.* (said by you)

::: details Show answer
`SELFn.`

SELF
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `uzaham`

::: details Show answer

education

*education*
:::

**2.** `erewul`

::: details Show answer

eraser

*eraser*
:::

**3.** `umewel`

::: details Show answer

magnify

*magnify*
:::

**4.** `eboral`

::: details Show answer

bell

*bell*
:::

**5.** `ahelam`

::: details Show answer

beauty

*beauty*
:::

**6.** `ahelan.`

::: details Show answer

Ahelan

*Hello.* / *Goodbye.* (said by Ahelan)
:::

#### Pick one {#beginner-pick-one}

**1.** *scrutiny* `umewel` or `umewem`

::: details Show answer
`umewem`

scrutiny

*Scrutiny* is the abstract sense of the root, so it takes **-m**; `umewel` is *magnify*.
:::

**2.** *Azozon* (in a list of names) `azozol` or `azozon`

::: details Show answer
`azozon`

Azozon

A name for one person takes **-n**; `azozol` is a *swan*.
:::

#### Fix it {#beginner-fix-it}

**1.** *correction* <!-- lint: error -->`erewul`

::: details Show answer
`erewum`

correction

*Correction* is the abstract sense, so it takes **-m**, not **-l**; `erewul` is the *eraser* itself.
:::
## See also

- [Pronouns](pronouns.md): resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; special `uwe` / `awa` / `aya`
- [Plurality](plurality.md): `-x`{data-form=form.pluralMark.plural} after the ending
- [The clause](clause.md): role letters; adding a first letter to a citation
- [Opaque and loan words](spans.md#loans): mention / opaque when the form or a foreign acronym is the point
- Titled phrases: [Exact, approximate, proper](spans.md#when-required)
