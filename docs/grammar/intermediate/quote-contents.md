---
band: intermediate
checkpoint:
  path: 73
  status: exists
  setting: a hair salon
  introduces: >-
    Act words in a quote (`d[yel …]`); topics in a quote (a cite starts with no topic; a span as an `/x/` topic word,
    `x@[…]`, `glegol x[…]`)
  notes: >-
    Split off `spans-as-words.md`: pick a new setting. Its courtroom items (*Does Alazun lie?*, *about the word
    “alede”*, `x@[onuren alazun]`, the act-word Fix it) were dropped with the split. Recycle `spans-as-words.md`
    (mention marker, `@`) and `topic.md`
movedFrom:
  - from: /spans-as-words.html#quote-acts
    to: quote-acts
  - from: /spans-as-words.html#topic-quotes
    to: topic-quotes
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #quote-acts: 3 boundary cells, 5 grammar row cites (src/grammar/)
- #topic-quotes: 1 rejection, 1 boundary cell, 1 discourse slot cell, 13 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- quote-contents.md
-->

# Inside a quote {#inside-a-quote}

A cite holds someone else's words, with their own act word and their own topic. Your sentence around it keeps its own.

### Act words in a quote {#quote-acts}
<!-- Agent summary: a quoted question or command keeps its own act word inside the cite (as it keeps a tone mark); the outer sentence is still your claim. `zazozon d[yel zalazun vowurol] vezuyol.` = Azozon said, "Does Alazun walk?"; `zalazun d[yol vowurol] vezuyol.` = Alazun said, "Walk!"; `yel zazozon d[zalazun vowurol] vezuyol.` = you ask whether Azozon said it. The cite is a closed box (spans#writing), a speech act of its own; the rest of your sentence stays outside: your act word and stance words are about your claim that the words were said, never about the words themselves (`thevemem zazozon d[zalazun vowurol] vezuyol.` = you doubt the saying, not the walking; `zazozon d[thevemem zalazun vowurol] vezuyol.` = the doubt is in Azozon's words); the reach of an *every* phrase stops at the cite. -->

A cite is a [closed box](/spans#writing), and a speech act of its own. So a quoted question or command keeps its own [act word](/speech-moves#speech-act-statement-question-command) inside the cite, `yel` for a question or `yol` for a command, the same way it keeps a tone mark. The outer sentence is still your claim (*said*), and the act word belongs to the quoted talk.

> `zazozon d[yel zalazun vowurol] vezuyol.`
>
> z-Azozon | d-CITE[y-question | z-Alazun | v-walk] | v-tell
>
> "Azozon said, “Does Alazun walk?”"

> `zalazun d[yol vowurol] vezuyol.`
>
> z-Alazun | d-CITE[y-command | v-walk] | v-tell
>
> "Alazun said, “Walk!”"

Where `yel` stands says whose question it is. In front of the whole sentence it is yours, and you are asking whether Azozon said the words:

> `yel zazozon d[zalazun vowurol] vezuyol.`
>
> y-question | z-Azozon | d-CITE[z-Alazun | v-walk] | v-tell
>
> "Did Azozon say, “Alazun walks”?"

The rest of your sentence stays outside the box. Your act word and your stance words are about your claim that the words were said, never about the words themselves, and the reach of an [*every*](/joins#everything-ua) phrase stops at the cite. With `thevemem` in front, the doubt is yours:

> `thevemem zazozon d[zalazun vowurol] vezuyol.`
>
> th-doubt | z-Azozon | d-CITE[z-Alazun | v-walk] | v-tell
>
> "I doubt Azozon said, “Alazun walks.”" (you doubt the saying, not the walking)

Inside the cite, the same word is part of what Azozon said: `zazozon d[thevemem zalazun vowurol] vezuyol.` is *Azozon said, “I doubt Alazun walks.”*

### Topics in a quote {#topic-quotes}
<!-- Agent summary: a cite is a closed box, so a topic never carries into it or out of it. Inside a cite: no topic at the start, no tags, its own targets for role pointers; it may open with a topic word of its own (`zalazun d[xodozel zalen gamezem] vezuyol.` = Alazun said, "Now, about the dog: it is small."); a `zalen` in a cite with no `/x/` word = the quoted speaker's unshown topic (`zalazun d[zalen gamezem] vezuyol.` = Alazun said, "It is small.", never your topic); an `/x/` word in front of your sentence does not set the quoted topic. When the cite ends, your own topic and tags are as they were. A `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} inside a cite cannot point back to a word outside it. Aside: starts with your topic, no topic words inside. A cite or opaque span can itself be a topic word under `/x/`: a titled work (`x@[onuren alazun] dalen vozuyel.`), a word as spelling with the mention marker before it (`glegol x[odoze] zalen gamezem.`), or a foreign name. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #topic-quotes | rows 487ad47abd3b | prose ce43656628dc | first stamp by agent 2026-12-16
rows: 1 (src/grammar/spans/words.ts)
row asideTopic | predicate | allowed | rejects asideTopic
  predicate: enforceAsideTopics (kept as code)
  also cites: topic.md#topic, topic.md#topic, topic.md#topic-dependents, topic.md#topic-dependents, quote-contents.md#topic-quotes
  accept: xodozel zazozon vowurol th(zalen gamezem).
  teach: zalazun d[xodozel zalen gamezem] vezuyol.
  reject: zazozon vowurol th(xodozel zalen gamezem).
-->

A [topic](topic.md#topic) is set by an `/x/` word at the start of a sentence. A cite is a closed box, so a topic never carries into it or out of it. The inside of a cite starts with no topic, no [tags](tag-pronouns.md#naming-with-a-tag), and its own targets for [role pointers](/pronouns#role-pointers), and may open with a topic word of its own:

> `zalazun d[xodozel zalen gamezem] vezuyol.`
>
> z-Alazun | d-CITE[x-dog | z-TOPIC | g-small] | v-tell
>
> "Alazun said, “Now, about the dog: it is small.”"

A cite can also start partway through someone's talk. A `zalen` in it, with no `/x/` word inside the brackets, is then that speaker's topic, which the cite doesn't show. It is never your topic:

> `zalazun d[zalen gamezem] vezuyol.`
>
> z-Alazun | d-CITE[z-TOPIC | g-small] | v-tell
>
> "Alazun said, “It is small.”" (whatever Alazun's topic was)

When the cite ends, your own topic and tags are as they were. An `/x/` word in front of your own sentence sets your topic and leaves the quote without one, so to say what the quoted topic is, put its `/x/` word inside the brackets. A `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} inside a cite can't point back to a word outside it, because the quoted words were said before the surrounding sentence existed.

An aside works differently. It starts with your topic, and a topic word is not allowed inside it.

| Span | Topic at the start | Topic words inside | Leaks out? |
|------|--------------------|--------------------|------------|
| Cite | none of yours; the quoted speaker's own, if the cite has a topic pronoun and no `/x/` word | allowed; the cite's own `/x/` word sets its topic | no |
| Aside | yours | not allowed | n/a |

A cite or opaque span can also be a topic word itself, under `/x/`: a titled work, a word as spelling (with the mention marker before it), or a foreign name. The `/x/` is then on the span, in front of your own sentence, and the topic it sets is yours.

> `x@[onuren alazun] dalen vozuyel.`
>
> x-NAME.CITE[Onuren | Alazun] | d-TOPIC | v-sing
>
> "Now, about Onuren Alazun: it is sung."

> <code>x@&lt;Sam&gt; zalen vowurol.</code>
>
> x-NAME.OPAQUE["Sam"] | z-TOPIC | v-walk
>
> "Now, about Sam: Sam walks."

A word as spelling takes the mention marker first: `glegol x[odoze] zalen gamezem.` is *Now, about the word “odoze”: it is small.*

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a hair salon

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *comb* | `ogebol` | 🪮 |
| *scissors* | `ozewul` | ✂️: scissors cut apart |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *Onuren* | `onuren` |
| *topic* | `alen` |
| *letters* | `glegol` |
| *tell* | `vezuyol` |
| *sing* | `vozuyel` |
| *write* | `varuyol` |
| *small* | `gamezem` |
| *jar* | `adal` |
| *window* | `uwohel` |
| *open* | `vohel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon said, “Is the comb small?”*

::: details Show answer
`zazozon d[yel zogebol gamezem] vezuyol.`

z-Azozon | d-CITE[y-question | z-comb | g-small] | v-tell
:::

**2.** *Ahelan said, “Open the window!”*

::: details Show answer
`zahelan d[yol duwohel vohel] vezuyol.`

z-Ahelan | d-CITE[y-command | d-window | v-open] | v-tell
:::

**3.** *About Onuren Alazun: Azozon sings it.* (the song)

::: details Show answer
`x@[onuren alazun] zazozon dalen vozuyel.`

x-NAME.CITE[Onuren | Alazun] | z-Azozon | d-TOPIC | v-sing
:::

**4.** *Alazun said, “About the scissors: they are small.”*

::: details Show answer
`zalazun d[xozewul zalen gamezem] vezuyol.`

z-Alazun | d-CITE[x-scissors | z-TOPIC | g-small] | v-tell
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon d[yel zahelan dadal vohel] vezuyol.`

::: details Show answer
z-Azozon | d-CITE[y-question | z-Ahelan | d-jar | v-open] | v-tell

*Azozon said, “Does Ahelan open the jar?”*
:::

**2.** <code>x@&lt;Lola&gt; zalen dadal vohel.</code>

::: details Show answer
x-NAME.OPAQUE["Lola"] | z-TOPIC | d-jar | v-open

*Now, about Lola: Lola opens the jar.*
:::

**3.** `glegol x[ozewu] zalazun dalen varuyol.`

::: details Show answer
[gl-MENTION | x-CITE["ozewu"]] | z-Alazun | d-TOPIC | v-write

*About the word “ozewu”: Alazun writes it down.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Ahelan said, “Does Azozon sing?”* `zahelan d[yel zazozon vozuyel] vezuyol.` or `yel zahelan d[zazozon vozuyel] vezuyol.`

::: details Show answer
`zahelan d[yel zazozon vozuyel] vezuyol.`

z-Ahelan | d-CITE[y-question | z-Azozon | v-sing] | v-tell

The question is Ahelan's, so `yel` goes inside the cite; in front it asks whether Ahelan said it.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Ahelan said, “About the jar: Alazun opens it.”* <!-- lint: error -->`xadal zahelan d[zalazun dalen vohel] vezuyol.`

::: details Show answer
`zahelan d[xadal zalazun dalen vohel] vezuyol.`

z-Ahelan | d-CITE[x-jar | z-Alazun | d-TOPIC | v-open] | v-tell

Your `xadal` sets your topic, not the quoted one, so `dalen` inside the cite is whatever Ahelan's topic was. For *about the jar* inside the quote, the `/x/` word goes inside the brackets.
:::
