---
band: advanced
checkpoint:
  path: 118
  status: exists
  setting: a code review
  introduces: Close forms (editorial `#]` / close-all `\
  notes: "]`); nesting"
movedFrom:
  - from: /spans.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #closing-and-nesting-spans: 1 grammar row cite (src/grammar/)
- #close-forms-complete-editorial-close-all: 3 rejections, 68 grammar row cites (src/grammar/)
- #nesting: 8 grammar row cites (src/grammar/)
- #advanced-english-to-ageben: 1 grammar row cite (src/grammar/)
- #advanced-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- span-nesting.md
-->

# Closing and nesting spans {#closing-and-nesting-spans}

Two marks written just inside the closing bracket of a [cite](/spans#writing) or an [aside](/spans#asides-th) change how it closes: one keeps faulty wording as said, and one closes every open cite and aside at once. Spans can also sit inside one another, each closed by its own bracket.

### Editorial close and close-all {#close-forms-complete-editorial-close-all}
<!-- Agent summary: a closing bracket normally ends one span, wording complete (`d[…]`). Two written marks go just inside the closing bracket. `#` = editorial: the wording is kept as written but is cut off, trails off or is faulty (`zazozon d[abezum#] vezuyol.` = Azozon said "flaw…"). `|` = closes every cite and aside still open around it at once, and any island in them, no closing bracket for each (`d[…|]`). Both: `#` first, then `|` (`d[…#|]`). `#` is how faulty wording goes into a cite: without it, a cite's words must be Ageben. An island opened in a cite must also close in it, unless the cite ends with `#` or `|`. Each mark once, just inside the bracket: a doubled `#` or a stray `|` among the words of a cite or an aside is refused, with `#` or without. Neither mark closes an opaque `<…>`: it keeps its text as spelled, `#` and `|` included, and closes only at its own `>`. An editorial span still counts as quoted: a role pointer can reach it as it reaches any cite. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #close-forms-complete-editorial-close-all | rows dc9e79b7fc60 | prose 5849893cd635 | confirmed by agent 2026-12-30, prose changed
rows: 4 (src/grammar/spans/core.ts)
row closedSpanBracket | predicate | allowed | rejects closedSpanBracket
  predicate: enforceSpanClosers (kept as code)
  also cites: span-nesting.md#closing-and-nesting-spans, span-nesting.md#nesting
  accept: zazozon d[azozon th(hugowul |] vezuyol.
  teach: zazozon d[abezum#|] vezuyol. ; zazozon d[abezum#] vezuyol. ; zazozon d[ th(hugowul) azozon ] vezuyol. ; zazozon d[ azozon th(hugowul |] vezuyol.
  reject: zazozon d[azozon th(hugowul |]) vezuyol.
row closeMarkOrder | predicate | allowed | rejects closeMarkOrder
  predicate: enforceSpanClosers (kept as code)
  accept: zazozon d[abezum#|] vezuyol.
  teach: zazozon d[abezum#|] vezuyol.
  reject: zazozon d[abezum|#] vezuyol.
row closeMarkStray | predicate | closed | rejects closeMarkStray
  predicate: enforceCiteInsides (kept as code)
  decision: design-decisions.md#cite-wording
  advice: Write each close mark once, just inside the closing bracket (`d[abezum#]`), and quote a foreign word in `<…>`.
  accept: zazozon d[abezum#] vezuyol.
  teach: zazozon d[abezum#] vezuyol.
  reject: zazozon d[abezum##] vezuyol.
row citeNotAgeben | predicate | closed | rejects citeNotAgeben
  predicate: enforceCiteInsides (kept as code)
  decision: design-decisions.md#cite-wording
  advice: Mark faulty or cut-off wording `#` (`d[tree#]`), or quote a foreign word in `<…>` (`d<tree>`).
  also cites: spans.md#y-spans
  exception to: spans.md#writing
  accept: zazozon d[tree#] vezuyol.
  reject: zazozon d[tree] vezuyol.
-->

When you quote someone whose words were cut off or faulty, as in *Azozon said “flaw…”*, you want to keep the words as said and show that they are flawed. A closing bracket normally ends one span, with its wording complete. The mark **`#`**, written just inside the closing bracket, keeps the wording as written but shows that it is cut off, trails off, or is faulty. Watch the closing bracket in this pair:

> `zazozon d[abezum] vezuyol.`
>
> z-Azozon | d-CITE[flaw] | v-tell
>
> "Azozon said “flaw.”"

> `zazozon d[abezum#] vezuyol.`
>
> z-Azozon | d-CITE[flaw]# | v-tell
>
> "Azozon said “flaw…”"

A second mark goes in the same place. **`|`** closes every cite and aside still open around it at once, and any [island](/scope-islands#scope-islands) `{ … }` in them, so you don't have to write one closing bracket for each. To use both marks, write `#` first, then `|`:

> `zazozon d[abezum#|] vezuyol.`
>
> z-Azozon | d-CITE[flaw]#| | v-tell
>
> "Azozon said “flaw…”"

The quote trails off as before. Only one span is open here, so that one is what `|` closes.

| Writing | Use | English | Cue |
|---------|-----|---------|-----|
| `d[…]` | close one span, whole | the matching closer | the bracket closes it |
| `d[…#]` | **editorial**: wording kept as written, cut off or defective | trailing off | `#` a note on the text |
| `d[…|]` | close every open cite and aside | sweep everything | `\|` one bar through every bracket |
| `d[…#|]` | editorial, then close all | | write `#` first, then `\|` |

`#` is how faulty wording goes into a cite: without it, a cite's words must be Ageben. An island opened in a cite must also close in it, unless the cite ends with `#` or `|`. Each mark is written once, just inside the closing bracket, so a doubled `#` or a stray `|` among the words of a cite or an aside is refused, with `#` or without.

Neither mark closes an [opaque span](/spans#loans): its <code>&lt;…&gt;</code> keeps its text as spelled, `#` and `|` included, and closes only at its own <code>&gt;</code>. In this sentence `#` belongs to the name of a programming language:

> <code>zazozon d&lt;C#&gt; varuyol.</code>
>
> z-Azozon | d-OPAQUE["C#"] | v-write
>
> "Azozon writes C#."

An editorial span still counts as quoted: a [role pointer](/pronouns#role-pointers), which points back by naming a part played in an earlier event, can reach it as it reaches any cite.

### Nesting {#nesting}
<!-- Agent summary: spans nest when one sits inside another (a quote that contains a parenthetical, a cite wrapping an opaque span); each one closes with its own bracket (`zazozon d[ th(hugowul) azozon ] vezuyol.`: `)` closes the aside, `]` the cite). A cite wraps an opaque span the same way (the quoted sentence's object a file name in `<…>`); the same nest works under `~`. Each span keeps its own box (word-reach#boxes) when nested; an aside inside a cite is part of the quoted words, the quoted speaker's remark, and nothing from your sentence reaches it (the cite is closed). With `|` just inside the outer bracket, the inner bracket can be left out: `zazozon d[ azozon th(hugowul |] vezuyol.` (`|` closes the aside and the cite). -->

One span can sit inside another: a quote that contains a parenthetical, or a cite wrapping an opaque span. The spans nest, and each one closes with its own bracket. Here an [aside](/spans#asides-th) sits inside a cite, so `)` closes the aside and `]` closes the cite:

> `zazozon d[ th(hugowul) azozon ] vezuyol.`
>
> z-Azozon | d-CITE[th-ASIDE[h-quiet] | Azozon] | v-tell
>
> "Azozon said “(quietly) Azozon.”" (hello)

A cite wraps an [opaque span](/spans#loans), the angle brackets around a spelling that is not Ageben, in the same way. Here the quoted sentence has a file name as its object:

> <code>zazozon d[ zalazun d&lt;README&gt; varuyol ] vezuyol.</code>
>
> z-Azozon | d-CITE[z-Alazun | d-OPAQUE["README"] | v-write] | v-tell
>
> "Azozon said, “Alazun writes README.”"

The same nest works with the opaque span as the subject, <code>d[ z&lt;…&gt; ]</code>, or inside a cite of wording you recall only roughly, <code>d~[ d&lt;…&gt; ]</code>.

Each span keeps its own [box](word-reach.md#boxes) when it nests, and the outer box holds the inner one. An aside inside a cite is part of the quoted words: it is the quoted speaker's remark, and because the cite is closed, nothing from your sentence reaches it.

With `|` you can leave out the inner bracket. Here the aside is still open when the cite ends, and `|` closes both:

> `zazozon d[ azozon th(hugowul |] vezuyol.`
>
> z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet]]| | v-tell
>
> "Azozon said “Azozon (quietly).”"


### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**.

**Setting:** a code review

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *flaw* | `abezum` | 🐛 from *bug* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *page* | `obonol` |
| *tell* | `vezuyol` |
| *write* | `varuyol` |
| *see* | `vayebel` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Alazun said “flaw…”* (the quote trails off)

::: details Show answer
`zalazun d[abezum#] vezuyol.`

z-Alazun | d-CITE[flaw]# | v-tell
:::

**2.** *Azozon wrote “(quietly) flaw.”*

::: details Show answer
`zazozon d[ th(hugowul) abezum ] varuyol.`

z-Azozon | d-CITE[th-ASIDE[h-quiet] | flaw] | v-write
:::

**3.** *Ahelan said “flaw…”* (the quote trails off; close every open bracket at once)

::: details Show answer
`zahelan d[abezum#|] vezuyol.`

z-Ahelan | d-CITE[flaw]#| | v-tell
:::

**4.** *Azozon sees “flaw…” on the page.*

::: details Show answer
`zazozon d[abezum#] vayebel ael blobonol.`

z-Azozon | d-CITE[flaw]# | v-see | [on | bl-page]
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zahelan d[abezum] varuyol.`

::: details Show answer
z-Ahelan | d-CITE[flaw] | v-write

*Ahelan wrote “flaw.”*
:::

**2.** `zalazun d[ th(hugowul) zazozon varuyol ] vezuyol.`

::: details Show answer
z-Alazun | d-CITE[th-ASIDE[h-quiet] | z-Azozon | v-write] | v-tell

*Alazun said, “(quietly) Azozon writes.”*
:::

**3.** `zazozon d[zalazun varuyol#] vezuyol.`

::: details Show answer
z-Azozon | d-CITE[z-Alazun | v-write]# | v-tell

*Azozon said “Alazun writes…”*
:::

**4.** `zalazun d[abezum#] vezuyol. zahelan dwuder varuyol.`

::: details Show answer
z-Alazun | d-CITE[flaw]# | v-tell . z-Ahelan | d-←episode-patient.same | v-write

*Alazun said “flaw…” Ahelan wrote that down.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Ahelan said “flaw…”* (the quote trails off) `zahelan d[abezum#] vezuyol.` or `zahelan d[abezum] vezuyol.`

::: details Show answer
`zahelan d[abezum#] vezuyol.`

z-Ahelan | d-CITE[flaw]# | v-tell

**`#`** inside the closer keeps the wording but marks it cut off; a plain closer says it is complete.
:::

#### What changes {#advanced-what-changes}

**1.** `zazozon d[abezum#] vezuyol.` / `zazozon d[abezum#|] vezuyol.`

::: details Show answer
z-Azozon | d-CITE[flaw]# | v-tell

z-Azozon | d-CITE[flaw]#| | v-tell

Both quotes trail off; with **`|`**, the closer also shuts every cite and aside still open.
:::
