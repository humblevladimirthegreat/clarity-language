---
band: intermediate
checkpoint:
  path: 72
  status: exists
  setting: a courtroom
  introduces: >-
    Written spans; mention marker **`glegol`** / **`glegon`**; a span as a noun (`dwuder` points back at it); spans
    before the noun (`gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted}); one of a title **`^@`**
  notes: >-
    Top up the existing checkpoint: its quoted-question, topic-span, and act-word Fix it items moved off with their
    H3s to `quote-contents.md` and were dropped, so it is one decision item short, and Review *topic*, *lie*, and
    *walk* are unused. Scope islands are Intermediate on `scope-islands.md`
movedFrom:
  - from: /span-mention.html
    note: Public URL after renaming span-mention.md to spans-as-words.md.
  - from: /spans.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- generated tables (1): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (scripts/cheat-sheet-blocks.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #spans-as-words: 1 grammar row cite (src/grammar/)
- #written-only: 6 grammar row cites (src/grammar/)
- #mention: 1 construction home, 2 overlay rows, 3 interpreter classes, 27 grammar row cites (src/grammar/)
- #span-noun: 17 grammar row cites (src/grammar/)
- #gl-spans: 7 grammar row cites (src/grammar/)
- #one-of-a-title: 1 construction home, 8 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- spans-as-words.md
-->

# Spans as words {#spans-as-words}

A span is written only, with no spoken form of its own. In a sentence it can stand like a word: a word as spelling, a noun, an adjective before the noun, or one thing a title names.

### Written only {#written-only}
<!-- Agent summary: a span is written only: no word for its open or close, no spoken resume; aloud, say the words inside it and say its marks as words. Cite `[…]` and opaque (angle brackets) work the same apart from what is inside: same role letters in the same places, same `~` / `@` marks, same topic and `/y/` rules. Only difference: inside read as Ageben (cite) or not (opaque: foreign, code, a name not to be read as Ageben). -->

When you read a sentence aloud, a span has no spoken form of its own: there is no word for its open or close, and no spoken resume for it. You say the words inside it, and you say its marks as words.

The two kinds of bracket work the same way. `[…]` and <code>&lt;…&gt;</code> take the same role letters in the same places, the same `~` / `@` marks, and the same topic and `/y/` rules. The one difference is whether the inside is read as Ageben. Use `[…]` when it is:

> `zalazun d[odoze] varuyol.`
>
> z-Alazun | d-CITE["odoze"] | v-write
>
> "Alazun writes “odoze.”"

Use <code>&lt;…&gt;</code> when the inside is foreign, code, or a name you do not want read as Ageben:

> <code>zalazun d&lt;kimchi&gt; varuyol.</code>
>
> z-Alazun | d-OPAQUE["kimchi"] | v-write
>
> "Alazun writes “kimchi.”"

### Mention {#mention}
<!-- Agent summary: mention marker (the *letters* root `ego` as a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective) directly before a span = the word or phrase as spelling: about the letters, not their meaning, not a quote. `glegol` = word or phrase as spelling; `glegon` = a name as spelling. Span = cite when the spelling is Ageben, opaque when not; marker + span fills a role like a noun: `glegol z[odoze] gamezem.` = the word "odoze" is small, `zodozel gamezem.` = a dog is small. English: *the word …* / *the phrase …*, keep the Ageben spelling. `glegon d[onuren]` = only the name, even a one-word name; `donuren` = Onuren (the work or person); `d@[onuren alazun]` = the work, a span for a title of several words. Marker only directly before a span, because the root is *letters*: a span is already letters, so *lettered* on it can only pick out its spelling; before any other noun the same spelling = ordinary adjective *lettered* (`glegol zodozel vowurol.` = a dog with letters on it); `glegon` the same for a name's spelling. No marker under `/y/`; a `/w/` word is never a marker. Before a topic span it works the same: `glegol x[odoze] zalen gamezem.` -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #mention | rows cd8089fe5b02 | prose 4f19ad6678ba | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/spans/words.ts)
form gegol = MENTION | job mention | set overlay.mention
form gegon = NAME.MENTION | job nameMention | set overlay.mention
row overlay.mention.adjective | word | allowed
  slot: g root mention {overlay.mention}
  reads: structure | edge lexReading:mention | key overlay:mention:adjective
  predicate: markMentions (kept as code)
  also cites: spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention
  accept: glegol z[odoze] gamezem.
  teach: glegol z[odoze] gamezem. ; glegol z[zazozon vozuyel] gamezem. ; glegol z<kimchi> gamezem.
  reject: wegol z[odoze] gamezem.
row overlay.nameMention.adjective | word | allowed
  slot: g root nameMention {overlay.mention}
  reads: structure | edge lexReading:mention | key overlay:mention:adjective
  predicate: markMentions (kept as code)
  also cites: spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention, spans-as-words.md#mention
  accept: zazozon glegon d[onuren] vegugum.
  teach: zazozon glegon d[onuren] vegugum.
row word.reading.mention | word | allowed
  slot: g {overlay.mention}
  reads: structure | key lexReading:mention
  prefer: realizer literalRoleWord
  predicate: markMentions (kept as code)
  also cites: spans-as-words.md#mention
  accept: glegol z[odoze] gamezem.
  teach: glegol z[odoze] gamezem. ; zazozon glegon d[onuren] vegugum. ; glegol z[zazozon vozuyel] gamezem.
row sentence.bodyClause.topicMarker | placement | allowed
  template: [sentence] topicMarker:(g {overlay.mention})? linker:linker body:…*
  at: sentenceStart
  reads: link | key body:topicMarker
  prefer: slot linker
  also cites: spans-as-words.md#mention, quote-contents.md#topic-quotes
  accept: glegol x[odoze] zalen gamezem.
  teach: glegol x[odoze] zalen gamezem.
-->

To talk about a word or phrase itself, as a spelling (*the word “odoze” is small*), put the **mention marker** before a span. That is a **mention**, and it is about the letters rather than what they mean. It isn't a quote of what someone said either; for that, use a [cite](/spans#writing) with no marker. The marker is a [left-bound adjective](/left-bound-adjectives#left-bound-adjectives), a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word that describes the next noun, so a listener hears *this is a word as spelling* before the span arrives.

The marker is the *letters* root `ego` as a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective, on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`glegol`) or `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`glegon`). (cue: same root as `egol` *letters*: a word is its letters)

<!-- generated: overlays kind=mention columns=Ageben|English -->
| Ageben | English |
|--------|---------|
| `glegol` | mention marker (the span is a word or phrase as spelling) |
| `glegon` | name-string mention marker (the span is a name as spelling) |
<!-- /generated -->

Use `glegol` for an ordinary word or phrase. The span after it is a [cite](/spans#writing) `[…]` when the spelling is Ageben, and an [opaque](/spans#loans) <code>&lt;…&gt;</code> when it is not. Either way, the marker plus the span fills a role like any noun. The first sentence below is about a dog, and the second is about the word:

> `zodozel gamezem.`
>
> z-dog | g-small
>
> "A dog is small."

> `glegol z[odoze] gamezem.`
>
> [gl-MENTION | z-CITE["odoze"]] | g-small
>
> "The word “odoze” is small."

In English, write *the word …* or *the phrase …* and keep the Ageben spelling (`odoze`, not *dog*). A phrase goes into the cite whole, with its role letters:

> `glegol z[zazozon vozuyel] gamezem.`
>
> [gl-MENTION | z-CITE[z-Azozon | v-sing]] | g-small
>
> "The phrase “zazozon vozuyel” is small."

A foreign word goes into an opaque span:

> <code>glegol z&lt;kimchi&gt; gamezem.</code>
>
> [gl-MENTION | z-OPAQUE["kimchi"]] | g-small
>
> "The word “kimchi” is small." (a foreign word)

Use `glegon` when the spelling is a name. The mention is then a name as spelling (the title, which could be changed), even when the name is one word. On its own, `donuren` is *Onuren*, the work or person:

> `zazozon donuren vegugum.`
>
> z-Azozon | d-Onuren | v-rejection
>
> "Azozon dislikes Onuren."

`glegon d[onuren]` is only the name:

> `zazozon glegon d[onuren] vegugum.`
>
> z-Azozon | [gl-NAME.MENTION | d-CITE[Onuren]] | v-rejection
>
> "Azozon dislikes the name “onuren.”" (not the work)

A cite with `@` is the work itself, and that span is for a title of several words (`d@[onuren alazun]`). The one-word *Onuren* as the work is the ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word `donuren` you saw above.

> `zazozon d@[onuren alazun] vegugum.`
>
> z-Azozon | d-NAME.CITE[Onuren | Alazun] | v-rejection
>
> "Azozon dislikes Onuren Alazun." (the work)

The marker is read as a marker only when it stands directly before a span. The reason is its root: `ego` is *letters*, and a span is already a string of letters, so *lettered* on a span can only pick out its spelling. Before any other noun the same spelling is the ordinary adjective *lettered*: in `glegol zodozel vowurol.` it describes a dog with letters on it. `glegon` works the same way for a name: on a span it can only pick out the name's spelling.

A mention marker does not go under `/y/`, because a call or a reaction is not about a spelling. A `/w/` word is never a marker either, because `/w/` grades a `/ɡ/`, `/h/`, or `/th/` word, never a noun.

A marker before a topic span works the same way:

> `glegol x[odoze] zalen gamezem.`
>
> [gl-MENTION | x-CITE["odoze"]] | z-TOPIC | g-small
>
> "Now, about the word “odoze”: it is small."

### A span is an ordinary noun {#span-noun}
<!-- Agent summary: a span fills a role like any noun → a role pointer for that role can point back to it: `zalazun d[azozon] vezuyol. zahelan dwuder varuyol.` = Ahelan wrote that (the quote) down. Same for a loan word or any other span. Pointer on `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} (`dwudel`) = another one of what the span holds: <code>zazozon d&lt;kimchi&gt; vayebel. zalazun dwudel vayebel.</code> = Azozon saw kimchi; Alazun saw some too (different kimchi). An aside gives role pointers nothing to point back to. A tag assigned inside a cite or an aside does not hold outside it; a pointer outside never reaches a word inside one. A pointer reaches the span as a whole, never a word inside (a span is a closed box); an aside fills no role, so it gives role pointers nothing to point back to. A span on `/v/` (`v[vezohul]`) has no resume pronoun. As a noun, a span with `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = any item (first, middle or last) of a hosted list after a relation word or of a hook's landmark list: <code>zazozon hewem blodozel bl@&lt;Ann&gt; bal vezuvel.</code> = Azozon sleeps like the dog and Ann; a plain `b`{data-form=form.roleLetter.extraNoun} span there is an error, as a plain `/b/` noun is. -->

A span fills a role like any noun, so a [role pointer](/pronouns#role-pointers) for that role can point back to it, as it would to a person. After a cite, `dwuder` is *that quote*: the latest thing done to.

> `zalazun d[azozon] vezuyol. zahelan dwuder varuyol.`
>
> z-Alazun | d-CITE[Azozon] | v-tell . z-Ahelan | d-←episode-patient.same | v-write
>
> "Alazun said “Azozon.” Ahelan wrote that down."

The same holds for a loan word or any other span. In <code>zazozon d&lt;kimchi&gt; vayebel. zalazun dwuder vayebel.</code> (*Azozon saw kimchi. Alazun saw it.*), `dwuder` is the kimchi.

With `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} in place of `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `dwudel` is [another one](/pronouns#a-new-one) of what the span holds: a new thing of that kind, where `dwuder` is the same one again. Here `dwudel` is different kimchi:

> <code>zazozon d&lt;kimchi&gt; vayebel. zalazun dwudel vayebel.</code>
>
> z-Azozon | d-OPAQUE["kimchi"] | v-see . z-Alazun | d-←episode-patient.same.new | v-see
>
> "Azozon saw kimchi. Alazun saw some too."

A pointer applies to the span as a whole, as any word in your sentence does, because a span is a [closed box](/spans#writing). An aside gives role pointers nothing to point back to, because it isn't in any role of the sentence. A [tag](tag-pronouns.md#naming-with-a-tag), the label you choose for a person or thing, does not hold outside a cite or an aside it was assigned in, and a pointer outside never reaches a word inside one.

A span on `/v/` (`v[vezohul]`) has no resume pronoun.

As a noun, a span can also be any item of a list in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}: the [hosted list](join-relations.md#join-relations) after a relation word, or the landmark list after a [hook](/hooks#extra-noun). Write `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} before its bracket, since every item of that list takes `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, and put it first, in the middle or last:

> <code>zazozon hewem blodozel bl@&lt;Ann&gt; bal vezuvel.</code>
>
> z-Azozon | [h-like | [bl-dog | bl-NAME.OPAQUE["Ann"] | b-and]] | v-sleep
>
> "Azozon sleeps like the dog and Ann."

A span with plain `b`{data-form=form.roleLetter.extraNoun} there is an error, as a plain `/b/` noun is: <code>bl@&lt;Sam&gt;</code> and <code>b@&lt;Ann&gt;</code> make no list.

### Spans before the noun (`gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted}) {#gl-spans}
<!-- Agent summary: a span on `/ɡ/` can come before its noun, the way a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective does: write `gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted} before the bracket. It describes the next noun, so a noun must follow it. Works for a loan adjective, a cite and a noun aside. Aside before the noun keeps the spot after the noun free for a plain adjective that picks out which one: `gl(gerulol) zodozel gamezem vowurol.` = the small dog (it is red) walks. Not the mention marker: that is a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word before a span (`glegol z[odoze]`), not `gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted} on the span itself. -->

A span on `/ɡ/` follows its noun, like any adjective. It can also come before its noun, the way a [`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} adjective](/left-bound-adjectives#left-bound-adjectives) does: write **`gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted}** before the bracket. It then describes the next noun, so a noun must follow it. Both sentences below describe the dog with the same loan adjective, after the noun and then before it:

> <code>zodozel g&lt;rouge&gt; vowurol.</code>
>
> [z-dog | g-OPAQUE["rouge"]] | v-walk
>
> "A rouge dog walks."

> <code>gl&lt;rouge&gt; zodozel vowurol.</code>
>
> [gl-OPAQUE["rouge"] | z-dog] | v-walk
>
> "A rouge dog walks."

A cite goes before the noun the same way, and so does a noun aside (`gl(…)`). An aside there keeps the spot after the noun free for a plain adjective that picks out which one:

> `gl(gerulol) zodozel gamezem vowurol.`
>
> [gl-ASIDE[g-red] | z-dog | g-small] | v-walk
>
> "The small dog (it is red) walks."

**Compare with:** the [mention](#mention) marker is a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word before a span (`glegol z[odoze]`), not `gl`{data-form=form.roleLetter.adjective+form.wordMark.hosted} on the span itself.

### One of a title (`^@`) {#one-of-a-title}
<!-- Agent summary: a span with `@` = the work or product itself; `^@` in place of `@` = one thing that name applies to (one phone, one copy of a book, one performance of a song). The span's form of the `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} ending; like `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} it brings a new thing into the conversation. Two-row table: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`dazozon`) ↔ `@`, `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} (`dazozoln`) ↔ `^@`. Cue: `^` points up to the name the thing falls under. `d@[onuren alazun]` = the named work; `d^@[onuren alazun]` = one copy or performance of it; `d~^@[onuren alazun]` = one copy of a work titled roughly that. Same marks on an opaque span: the iPhone → an iPhone. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #one-of-a-title | rows e842b3cec578 | prose bef500cfd659 | first stamp by agent 2026-12-12
rows: 1 (src/grammar/spans/words.ts)
row span.mark.^@ | word | allowed
  also cites: spans-as-words.md#one-of-a-title, proper-names.md#name-instance--ln, spans-as-words.md#one-of-a-title, spans-as-words.md#one-of-a-title, spans-as-words.md#one-of-a-title, spans-as-words.md#one-of-a-title, spans-as-words.md#one-of-a-title, proper-names.md#name-instance--ln
  accept: zalazun d^@<iPhone> vayebel.
  teach: zalazun d^@<iPhone> vayebel.
-->

A span with `@` names the work or product itself: <code>d@&lt;iPhone&gt;</code> is the iPhone as a product. For one thing that name applies to (one phone, one copy of a book, one performance of a song), write **`^@`** where the `@` goes instead. It is the span's form of the [`-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}](proper-names.md#name-instance--ln) ending, which makes a name mean one thing the name applies to, and like `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} it brings a new thing into the conversation. (cue: `^` points up to the name the thing falls under)

So `@` and `^@` on a span do what `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} and `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} do on a word:

| Means | On a word | On a span |
|-------|-----------|-----------|
| the named thing itself | `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `dazozon` | `@`: <code>d@&lt;iPhone&gt;</code> |
| one thing the name applies to | `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}: `dazozoln` | `^@`: <code>d^@&lt;iPhone&gt;</code> |

With `@` the sentence is about the product, and with `^@` it is about one phone:

> <code>zalazun d@&lt;iPhone&gt; vayebel.</code>
>
> z-Alazun | d-NAME.OPAQUE["iPhone"] | v-see
>
> "Alazun sees the iPhone."

> <code>zalazun d^@&lt;iPhone&gt; vayebel.</code>
>
> z-Alazun | d-NAME.OPAQUE.instance["iPhone"] | v-see
>
> "Alazun sees an iPhone."

A cite takes `^@` the same way, for one copy or one performance of a titled work. `~`, the mark for wording you recall only roughly, can go before `^@`, as in the last row:

| Ageben | Use | English |
|--------|-----|---------|
| <code>d@&lt;iPhone&gt;</code> | the named product | *the iPhone* |
| <code>d^@&lt;iPhone&gt;</code> | one unit of it | *an iPhone* |
| `d@[onuren alazun]` | the named work | *Onuren Alazun* |
| `d^@[onuren alazun]` | one copy or performance of it | *a copy of Onuren Alazun* |
| `d~^@[onuren alazun]` | one copy of a work titled roughly that | *a copy of something like Onuren Alazun* |

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a courtroom

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *Onuren* | `onuren` | 🎵 from *note*: a song's name |
| *rejection* | `vegugum` | ❌ from *cross* |
| *letters* | `glegol` | 🔤: a word is its letters |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *topic* | `alen` |
| *attest* | `vugel` |
| *misstate* | `venumul` |
| *small* | `gamezem` |
| *tell* | `vezuyol` |
| *write* | `varuyol` |
| *see* | `vayebel` |
| *punch* | `vabuvul` |
| *walk* | `vowurol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun said “Azozon attests.”*

::: details Show answer
`zalazun d[zazozon vugel] vezuyol.`

z-Alazun | d-CITE[z-Azozon | v-attest] | v-tell
:::

**2.** *Alazun said “Azozon.” Ahelan wrote that down.* (*that* is the quote)

::: details Show answer
`zalazun d[azozon] vezuyol. zahelan dwuder varuyol.`

z-Alazun | d-CITE[Azozon] | v-tell . z-Ahelan | d-←episode-patient.same | v-write
:::

**3.** *Ahelan sees a copy of Onuren Alazun.*

::: details Show answer
`zahelan d^@[onuren alazun] vayebel.`

z-Ahelan | d-NAME.CITE.instance[Onuren | Alazun] | v-see
:::

**4.** *About the word “vowurol”: Ahelan writes it down.*

::: details Show answer
`glegol x[vowurol] zahelan dalen varuyol.`

[gl-MENTION | x-CITE[v-walk]] | z-Ahelan | d-TOPIC | v-write
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon glegon d[onuren] vegugum.`

::: details Show answer
z-Azozon | [gl-NAME.MENTION | d-CITE[Onuren]] | v-rejection

*Azozon dislikes the name “onuren.”* (not the work)
:::

**2.** `zahelan d~[zazozon vugel] vezuyol.`

::: details Show answer
z-Ahelan | d-CITE.about[z-Azozon | v-attest] | v-tell

*Ahelan said something like “Azozon attests.”*
:::

**3.** `gl(gamezem) zalazun dazozon vabuvul.`

::: details Show answer
[gl-ASIDE[g-small] | z-Alazun] | d-Azozon | v-punch

*Alazun, who is small, punches Azozon.*
:::

**4.** `zazozon d[zalazun venumul] vugel.`

::: details Show answer
z-Azozon | d-CITE[z-Alazun | v-misstate] | v-attest

*Azozon attests, “Alazun says something untrue.”*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon dislikes Onuren Alazun.* (the work) `zazozon d@[onuren alazun] vegugum.` or `zazozon d[onuren alazun] vegugum.`

::: details Show answer
`zazozon d@[onuren alazun] vegugum.`

z-Azozon | d-NAME.CITE[Onuren | Alazun] | v-rejection

**`@`** makes the span the work; bare brackets quote the words.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan dislikes the name “alazun.”* <!-- lint: error -->`zahelan glegol d[alazun] vegugum.`

::: details Show answer
`zahelan glegon d[alazun] vegugum.`

z-Ahelan | [gl-NAME.MENTION | d-CITE[Alazun]] | v-rejection

A name as spelling takes the **-n** marker `glegon`; `glegol` is a word as spelling.
:::
