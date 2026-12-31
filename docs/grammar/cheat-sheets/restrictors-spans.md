---
pageClass: cheat-sheet
outline: false
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- tables: each table's rows hold code-span forms, italic English and section links, for the English helper's reference and the design search's cost (src/english-helper/load.ts)
Inbound links: npm run page-refs -- cheat-sheets/restrictors-spans.md
-->

<PrintButton />

# Restrictors and spans cheat sheet {#restrictors-spans-cheat-sheet}

This sheet summarizes [restrictors](/restrictors) and [spans](/spans). Nothing here is new: each row links to the section that teaches it. Stage: **B** Beginner, **I** Intermediate, **A** Advanced.

## When a claim counts {#restrictors}

List the **occasions** (times or cases) in the adverb role `/h/`, then end with a restrictor. The occasion words and the restrictor are one unit. Put the same restrictor on `/w/` right before an adjective to limit only that adjective; `/h/` limits the whole clause.

### The core words {#core}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Only when](/restrictors#only-when-never-hal) | `zazozon vowurol herulal hal.` | *Azozon walks only when it rains.* | B |
| [Never](/restrictors#only-when-never-hal): no occasion, closed | `zalazun vowurol hal.` | *Alazun never walks.* | B |
| [Always](/restrictors#always-hual) | `zahelan vozuyel hual.` | *Ahelan always sings.* | B |
| [Usually](/restrictors#always-hual): open | `zahelan vozuyel huam.` | *Ahelan usually sings.* | B |
| [Always except](/restrictors#always-hual) | `zazozon vowurol herulal hual.` | *Azozon always walks except when it rains.* | B |
| [Sometimes](/restrictors#sometimes-anytime-some-other-time) | `zalazun veruvol har.` | *Alazun runs sometimes.* | B |
| [Anytime](/restrictors#sometimes-anytime-some-other-time) | `zahelan vowurol her.` | *Ahelan walks anytime.* (whichever time you pick) | B |
| [Some other time](/restrictors#sometimes-anytime-some-other-time) | `zahelan vowurol hur.` | *Ahelan walks at some other time.* | B |
| [Every day](/restrictors#time-after-restrictor): a time after the restrictor | `zazozon vowurol hual blazurom.` | *Azozon walks every day.* (no day missed) | B |
| [Every day, as a rule](/restrictors#time-after-restrictor): open | `zazozon vowurol huam blazurom.` | *Azozon walks daily.* | B |
| [On some days](/restrictors#time-after-restrictor) | `har blazurom` | *on some days* | B |
| [On any day](/restrictors#time-after-restrictor) | `her blazurom` | *on any day* (whichever you pick) | B |
| [On some other day](/restrictors#time-after-restrictor) | `hur blazurom` | *on some other day* | B |
| [On no day](/restrictors#time-after-restrictor) | `hal blazurom` | *on no day* | B |
| [On which day?](/fill-ask-jobs#when) | `yel har blazurom zahelan vowurol.` | *On which day does Ahelan walk?* | B |
| [When and at other times too](/restrictors#listed-occasions-open): open | `zazozon vezuvel herulal hanurul ham.` | *Azozon sleeps when it rains and at night, among other times.* | B |
| [Only the adjective](/restrictors#on-the-following-adjective-w) | `zazozon wal guzemel.` | *Azozon is never sleepy.* | B |
| [Only the adjective, listed](/restrictors#on-the-following-adjective-w) | `zazozon werulal wal guzemel.` | *Azozon is sleepy only when it rains.* | B |
| [A habit, on an adjective](/restrictors#on-the-following-adjective-w) | `zalazun wual guzemel.` | *Alazun is always sleepy.* | B |

Two manner adverbs in a row, with no restrictor, both describe the walk: `zazozon vowurol hadurom halozum.` *quickly and quietly* ([only when / never](/restrictors#only-when-never-hal)).

<PageBreak />

### Which restrictor {#which}

The vowel picks the reading and the ending says how open the list is: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} closed, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} open, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} an unspecified member. The same map works on `/w/` (`wal`, `wam`, `wual`, and so on).

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English (with occasions) | English (bare) | Stage |
|--------|-----|--------------------------|----------------|-------|
| [`hal` / `ham`](/more-occasions#more-occasions) | listed times | *only when…* / *when…, among others* | *never* / *never, as far as I know* | B |
| [`hel` / `hem`](/more-occasions#more-occasions) | one exclusive menu | *either when A or when B (not both)* | | I |
| [`hael` / `haem`](/more-occasions#more-occasions) | any of the listed times | *when A and/or when B* | | I |
| [`hul` / `hum`](/more-occasions#more-occasions) | invert the list | *not when…* | | I |
| [`hual` / `huam`](/more-occasions#more-occasions) | every time minus the list | *always except when…* | *always* / *usually* | B |
| [`huel` / `huem`](/more-occasions#more-occasions) | any leftover time minus the list | *anytime except when…* | | I |

### Ranked {#ranked}

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`hol` / `hom`](/more-occasions#ranked-with-listed-occasions) | priority | *preferably when A ≻ when B* | I |
| [`haol` / `haom`](/more-occasions#ranked-with-listed-occasions) | in order | *first when A, then when B* | I |
| [`hoel` / `hoem`](/more-occasions#ranked-with-listed-occasions) | equal frequency | *equally when A and when B* | I |
| [`huol` / `huom`](/more-occasions#ranked-with-listed-occasions) | last-first | *as a last resort when A* | I |

With several occasions before `huol`, the last listed is the first choice.

<PageBreak />

### Some member, unlisted {#unspecified}

`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points at some time without saying which, so nothing needs to come before it.

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English (with occasions) | English (bare) | Stage |
|--------|-----|--------------------------|----------------|-------|
| [`har`](/more-occasions#more-occasions) | some member of the listed times | *sometimes among these* | *sometimes* | B |
| [`her`](/more-occasions#more-occasions) | some member of a one-choice menu | *anytime among these* | *anytime* | B |
| [`hur`](/more-occasions#more-occasions) | a leftover occasion | *some time other than these* | *some other time* | B |
| [`hor`](/more-occasions#unspecified-member-r) | the first-ranked occasion | *at whichever ranks first* | *at the preferred time* | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Either, not both](/more-occasions#more-occasions) | `zazozon vowurol herulal hanurul hel.` | *Azozon walks either when it rains or at night.* (not both) | I |
| [And/or](/more-occasions#more-occasions) | `zalazun vezuvel herulal hozulal hael.` | *Alazun sleeps when it rains and/or when it snows.* | I |
| [Preferably](/more-occasions#ranked-with-listed-occasions) | `zazozon vowurol heyaham hanurul hol.` | *preferably on weekends, or else at night* | I |
| [Last resort](/more-occasions#ranked-with-listed-occasions) | `zazozon vowurol herulal huol.` | *When it rains, Azozon walks only as a last resort.* | I |
| [When's best?](/more-occasions#unspecified-member-r) | `yel hor zayan vowurol.` | *When's best for us to walk?* | I |
| [On an adjective, one of two](/more-occasions#more-occasions) | `zazozon werulal wanurul wel guzemel.` | *sleepy either when it rains or at night* (not both) | I |
| [A whole clause as the occasion](/more-occasions#occasions-vs-a-dependent-when): `blarl` | `zahelan vozuyel thohem blarl zazozon vowurol.` | *Ahelan sings if Azozon walks.* | I |

Use a restrictor when each occasion is a word; use `blarl` when the occasion is a full clause. To ask *when?*, see [When?](/fill-ask-jobs#when).

<PageBreak />

## Setting a chunk apart {#spans}

A **span** is a role letter and a pair of brackets. The letter is the role of the whole chunk in the sentence. A span is written only: speech has no word for its edges.

### Which bracket {#brackets}

| Bracket | Inside is | Use | Example | Stage |
|---------|-----------|-----|---------|-------|
| [`[…]`](/spans#writing) | Ageben | cite: what someone said, a title | `zazozon d[azozon] vezuyol.` | B |
| [<code>&lt;…&gt;</code>](/spans#loans) | not Ageben | opaque: a foreign word, code, a name | <code>zazozon d&lt;kimchi&gt; vayebel.</code> | B |
| [`th(…)`](/spans#asides) | Ageben | aside: a side comment; `g(…)` on a noun, `w(…)` on the next word, `h(…)` on the action | `zazozon vowurol th(zemem gelazem).` | B |
| [`{ … }`](/scope-islands#scope-islands) | Ageben | scope island: a binder (a word like *possibly*, or a join) inside reaches only that chunk | `zazozon { hogugem dodozel gerulol } vayebel.` | I |

When the lexicon has a matching root, write the ordinary word, not a span. An aside takes its own act word (a statement when it has none) and never goes under `/y/`, `/z/`, `/d/`, `/b/`, or `/v/`.

### Marks before the bracket {#marks}

<!-- cheat-sheet: restrictors-spans -->
| Mark | Use | English | Example | Stage |
|------|-----|---------|---------|-------|
| [*(none)*](/spans#exact-approximate-proper) | exact | verbatim wording | `d[zazozon vozuyel]` | B |
| [`~`](/spans#exact-approximate-proper) | approximate | roughly the words | `d~[zazozon vozuyel]` | B |
| [`@`](/spans#exact-approximate-proper) | proper | a work known by that title | `d@[onuren alazun]` | B |
| [`~@`](/spans#exact-approximate-proper) | proper, loosely remembered | *something like that title* | `d~@[onuren alazun]` | B |
| [`^@`](/spans-as-words#one-of-a-title) | one thing under the name | *an iPhone* / *a copy of* | `d^@[onuren alazun]` | I |
| [`~^@`](/spans-as-words#one-of-a-title) | one copy, title roughly | *a copy of something like* | `d~^@[onuren alazun]` | I |

A one-word name is an ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word (`donuren`), not a span.

### Which role a span fills {#slot}

<!-- cheat-sheet: restrictors-spans -->
| Ageben | Use | English | Stage |
|--------|-----|---------|-------|
| [`/d/`](/spans#pos) | object | *said / wrote / saw “…”* | B |
| [`/z/`](/spans#pos) | subject | a foreign name as the subject | B |
| [`/b/`](/spans#pos) | extra party | a foreign name as the recipient | B |
| [`/v/`](/spans#pos) | verb | echo the act as wording; a loan verb | B |
| [`/ɡ/`](/spans#pos) | adjective | a loan adjective; an aside on the noun | B |
| [`/w/`](/spans#pos) | extra detail | a loan degree word; an aside on the next word | B |
| [`/h/`](/spans#pos) | adverb | a loan adverb; an aside on the action | B |
| [`/th/`](/spans#pos) | stance | an aside on the sentence | B |

<PageBreak />

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Quote a sentence](/spans#exact-approximate-proper) | `zalazun d~[zazozon vozuyel] varuyol.` | *Alazun wrote something like “Azozon sings.”* | B |
| [A title of several words](/spans#exact-approximate-proper) | `zahelan d@[onuren alazun] vozuyel.` | *Ahelan sang Onuren Alazun.* | B |
| [A cite as the verb](/spans#pos) | `yul zalazun v[vezohul].` | *Don't say “stop,” Alazun.* | B |
| [A loan verb](/spans#pos) | <code>zalazun dazozon v&lt;google&gt;.</code> | *Alazun googled Azozon.* | B |
| [A loan adjective](/spans#pos) | <code>zodozel g&lt;rouge&gt; vowurol.</code> | *A rouge dog walks.* | B |
| [A quoted question](/quote-contents#quote-acts) | `zazozon d[yel zalazun vowurol] vezuyol.` | *Azozon said, “Does Alazun walk?”* | I |
| [Point back at a quote](/spans-as-words#span-noun) | `zalazun d[azozon] vezuyol. zahelan dwuder varuyol.` | *Alazun said “Azozon.” Ahelan wrote that down.* | I |
| [Topic from a title](/quote-contents#topic-quotes) | `x@[onuren alazun] dalen vozuyel.` | *Now, about Onuren Alazun: it is sung.* | I |
| [An aside as a clause](/spans#asides) | `zazozon vowurol th(zalazun vezuvel).` | *Azozon walks (Alazun is asleep).* | B |
| [An aside on a noun](/spans#asides) | `zazozon g(zazozor vowurol) vozuyel.` | *Azozon, who walks, sings.* | B |
| [An aside on one word](/spans#asides) | `zodozel w(zazozon vezuyol) gerulol vowurol.` | *A (so Azozon says) red dog walks.* | B |
| [An aside before the noun](/spans-as-words#gl-spans) | `gl(gerulol) zodozel gamezem vowurol.` | *The small dog (it is red) walks.* | I |
| [A loan adjective before the noun](/spans-as-words#gl-spans) | <code>gl&lt;rouge&gt; zodozel vowurol.</code> | *A rouge dog walks.* | I |
| [A loan degree word](/spans#pos) | <code>zodozel w&lt;molto&gt; gobulol vowurol.</code> | *A molto blue dog walks.* | B |
| [Aside inside a cite](/span-nesting#nesting) | `zazozon d[ th(hugowul) azozon ] vezuyol.` | *Azozon said “(quietly) Azozon.”* | A |

### Calls and mentions {#calls-mentions}

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [Call a foreign name](/spans#y-spans) | <code>y@&lt;Sam&gt;</code> | *Sam!* | B |
| [Name of uncertain spelling](/spans#y-spans) | <code>y~@&lt;Sam&gt;</code> | *Sam?* (not sure of the name) | B |
| [Foreign interjection](/spans#y-spans) | <code>y&lt;Wow&gt;</code> | *Wow!* | B |
| [A word as spelling](/spans-as-words#mention): `glegol` | `glegol z[odoze] gamezem.` | *The word “odoze” is small.* | I |
| [A name as spelling](/spans-as-words#mention): `glegon` | `zazozon glegon d[onuren] vegugum.` | *Azozon dislikes the name “onuren.”* | I |

### Writing the close {#close}

| Writing | Use | English | Stage |
|---------|-----|---------|-------|
| [`d[…]`](/span-nesting#close-forms-complete-editorial-close-all) | close one span, whole | the matching closer | A |
| [`d[…#]`](/span-nesting#close-forms-complete-editorial-close-all) | editorial: cut off or faulty | *trailing off* | A |
| [`d[…\|]`](/span-nesting#close-forms-complete-editorial-close-all) | close every open cite and aside | sweep everything | A |

<PageBreak />

## Scope islands {#islands}

Braces `{ … }` group one chunk so a binder inside reaches only it. The edges are a short break in speech. A [tone mark](/tone-marks#showing-your-tone) right before the brace applies to the whole island.

| Rule | Detail | Stage |
|------|--------|-------|
| [Binder required](/scope-islands#scope-islands) | a scope-taking `/h/` or `/th/`, or a join, inside; a hook is never a binder | I |
| [At most one phrase](/scope-islands#scope-islands) | a noun phrase, verb phrase, or run of `/ɡ/` adjectives, with its own detail | I |
| [One island per clause](/scope-islands#scope-islands) | islands do not nest | I |
| [Hosts keep their `/b/`](/scope-islands#scope-islands) | host and hosted `/b/` are both inside or both outside | I |
| [No role letter](/scope-islands#scope-islands) | on the edges | I |
| [Empty `{ }`](/scope-islands#scope-islands) | has no reading | I |

| Placement | Reading | Stage |
|-----------|---------|-------|
| [`/h/` or `/th/` inside](/scope-islands#scope-islands) | applies to that chunk | I |
| [`/h/` or `/th/` outside](/scope-islands#scope-islands) | as usual: applies to the verb or clause | I |
| [Join inside](/scope-islands#scope-islands) | joins only the items inside | I |
| [Join outside](/scope-islands#scope-islands) | reaches back as usual; the edges do not limit it | I |

| Job | Example | English | Stage |
|-----|---------|---------|-------|
| [A possibility, on one chunk](/scope-islands#scope-islands) | `zazozon { hogugem dodozel gerulol } vayebel.` | *Azozon saw what was possibly a red dog.* | I |
| [A join, on one pair](/scope-islands#scope-islands) | `zazozon { zalazun zal } zam vowurol.` | *Azozon and (just Alazun) walk.* | I |
| [A recipient with the binder, in either order](/scope-islands#scope-islands) | `zazozon { hogugem balazun } vezuyol.` | *Azozon talks, possibly to Alazun.* | I |

## Don't mix up {#dont-mix-up}

| This | vs | That |
|------|----|------|
| `hal` *only when* ([a closed list](/restrictors#only-when-never-hal)) | | `ham` *among other times* ([an open list](/restrictors#listed-occasions-open)) |
| `hual` *always* ([every time](/restrictors#always-hual)) | | `har` *sometimes* ([some time](/restrictors#sometimes-anytime-some-other-time)) |
| `her` *anytime* ([any one will do](/restrictors#sometimes-anytime-some-other-time)) | | `hual` *always* ([at all times](/restrictors#always-hual)) |
| `hur` *some other time* ([a leftover occasion](/more-occasions#more-occasions)) | | `huel` *anytime except when…* ([leftover times in general](/more-occasions#more-occasions)) |
| `herulal hal` *only when it rains* ([a restrictor list](/more-occasions#occasions-vs-a-dependent-when)) | | `thohem blarl` *if a whole sentence* ([a dependent](/more-occasions#occasions-vs-a-dependent-when)) |
| `d[azozon]` *what was said* ([a cite](/spans#writing)) | | `donuren` *the one-word name* ([an ordinary `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} word](/spans#exact-approximate-proper)) |
| `d@[onuren alazun]` *the work* ([a proper span](/spans#exact-approximate-proper)) | | `glegon` *the name as spelling* ([a mention](/spans-as-words#mention)) |
| `th(…)` *an aside* ([a comment](/spans#asides)) | | `{ … }` *a scope island* ([a chunk for a binder](/scope-islands#scope-islands)) |
