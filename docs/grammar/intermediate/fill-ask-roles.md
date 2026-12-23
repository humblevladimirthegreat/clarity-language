---
band: intermediate
checkpoint:
  path: 51
  status: exists
  setting: an information booth
  introduces: Fill-ask arity; a blank inside a dependent
  notes: >-
    Kind / when / where / whose / how / why are Beginner on `fill-ask-jobs.md`. Recycle = all Beginner +
    `polar-inventory.md` (polar, check-backs, `derl` / `darl`)
movedFrom:
  - from: /fill-ask-roles.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #who-which-and-any: 1 grammar row cite (src/grammar/)
- #fill-ask-arity: 6 grammar row cites (src/grammar/)
- #blank-in-dependent: 10 grammar row cites (src/grammar/)
- #intermediate-what-changes: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- fill-ask-roles.md
-->

# Who, which, and any {#who-which-and-any}

The fill-ask vowels and how many items you list before the blank complete the *who* / *what* map. A blank can also sit inside a dependent clause. How to ask for *yes* or *no*, and how to answer, is in [questions](/questions).

### Fill-ask vowels and how many items you list {#fill-ask-arity}
<!-- Agent summary: fill-ask blank = a join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; its vowel says what you ask, and the number of items listed before it (0, 1, 2+) is the same count as on single-item / standalone joins. `…ar`: 0 *who/what?*, 1 *what/which (unknown) X?*, 2+ *which of these?* `…er`: *anything?*, *any X?*, *any of these?* `…or`: *what's the priority?*, *which X is first?*, *which ranks highest?* `…ur`: *what else?*, *what else (besides X)?*, *what else?* / *other than these?* One item names the kind you ask within; several items are the ones you ask among. Contrast: `zazozon dodozel vayebel. yel dodozel dar.` (*Which dog?*), and the same with `der` (*Any dog?*), `dor` (*Which dog is first?*), `dur` (*What else besides the dog?*). Nothing listed: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the asked-about role = open *who* / *what*; bare `var` / `xar` = *what did they do?* / *what happened?*; bare `har` = *when?* -->

English asks a listener to fill a blank in many ways: *who?*, *anything?*, *which comes first?*, *which of these?* Beginner already used *who/what* (`…ar`) and *what else* (`…ur`). Two more vowels (`…er`, `…or`) and the number of items listed before the blank (none, one, or several) complete the map. The three counts are the ones you met on [single-item / standalone](/joins#single-item-phrase) joins, where a join closes a list of several items, of one, or of none. Pick the column for what you ask and the row for how many items you name.

<!-- cheat-sheet: talking -->
| Items listed | `…ar` | `…er` | `…or` | `…ur` |
|--------|---------|---------|---------|---------|
| 0 | *Who/what?* | *Anything?* | *What’s the priority?* | *What else?* |
| 1 | *What/which (unknown) X?* | *Any X?* | *Which X is first?* | *What else (besides X)?* |
| 2+ | *Which of these?* | *Any of these?* | *Which ranks highest?* | *What else?* / *Other than these?* |

The vowel means what it does on any join in `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `…ar` *something*, `…er` *anything*, `…or` *whatever ranks highest*, `…ur` *something else*. In a fill-ask, you ask the listener to name it: with `…ar` you want the one that's meant, and with `…er` any one that fits will do. Here are the four vowels after one item. Azozon sees a dog, and the listener asks about the dog:

> `zazozon dodozel vayebel. yel dodozel dar.`
>
> z-Azozon | d-dog | v-see . y-question | [d-dog | d-wh]
>
> "Azozon sees a dog." "Which dog?"

> `zazozon dodozel vayebel. yel dodozel der.`
>
> z-Azozon | d-dog | v-see . y-question | [d-dog | d-any]
>
> "Azozon sees a dog." "Any dog?"

> `zazozon dodozel vayebel. yel dodozel dor.`
>
> z-Azozon | d-dog | v-see . y-question | [d-dog | d-which-rank]
>
> "Azozon sees a dog." "Which dog is first?"

> `zazozon dodozel vayebel. yel dodozel dur.`
>
> z-Azozon | d-dog | v-see . y-question | [d-dog | d-wh-else]
>
> "Azozon sees a dog." "What else besides the dog?"

The rows count the items before the blank. One item names the kind you ask within, and several items are the ones you ask among. Here the vowel stays `a`{data-form=parser.JOIN_SERIES.and}, and the number of items goes from none to two:

> `yel dar zazozon vayebel.`
>
> y-question | d-wh | z-Azozon | v-see
>
> "What does Azozon see?"

> `yel dodozel dar zazozon vayebel.`
>
> y-question | [d-dog | d-wh] | z-Azozon | v-see
>
> "Which dog does Azozon see?"

> `yel dodozel dogozel dar zazozon vayebel.`
>
> y-question | [d-dog | d-cat | d-wh] | z-Azozon | v-see
>
> "Which of these does Azozon see, the dog or the cat?"

The other vowels take the same three counts. After two items, `…or` asks which of them ranks highest: `zazozon dodozel dogozel dal vayebel. yel dodozel dogozel dor.` is *Azozon sees a dog and a cat.* *Which ranks highest?* With nothing listed, `…er` is *anything?*:

> `yel der zazozon vayebel.`
>
> y-question | d-any | z-Azozon | v-see
>
> "What does Azozon see? Anything will do."

With nothing listed, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in the asked-about role is an open *who* / *what*. Bare `var` / `xar` is *what did they do?* / *what happened?*, and bare **`har`** is *when?*:

> `yel har zazozon vowurol.`
>
> y-question | h-when | z-Azozon | v-walk
>
> "When does Azozon walk?"

### A blank inside a dependent {#blank-in-dependent}
<!-- Agent summary: a blank inside a dependent clause stays in the inner clause (it never moves to the front of the outer sentence); the vowel of the stand-in says which question the blank belongs to. `derl` (*whether*) is question-like → the blank belongs to it and the outer `yel` is yes/no: `yel zawan vanam derl zar vowurol.` = Do you know who walks? `darl` (*that*) is statement-like, and you can't ask with it → the blank belongs to the outer `yel`: `yel zawan vevemel darl zar vowurol.` = Who do you think walks?; `yel zawan vanam darl zar vowurol.` = Who do you know walks? Outer sentence with a blank of its own → that blank is the main question and the inner one stays with `derl`: `yel zar vanam derl zar vowurol.` = Who knows who walks? Under a statement, `derl` + a blank = a reported question: `zazozon vanam derl zar vowurol.` = Azozon knows who walks; with `zer`, whether anyone walks; a digitless number word is such a blank too (`zalazun vanam derl dogozelx grar zazozon vayebel.` = Alazun knows how many cats Azozon sees). -->

English puts *who* in different places in *Do you know who walks?* and *Who do you think walks?* In the first, *who* is part of the inner clause, and you ask only whether the listener knows; in the second, you ask *who* with the main question. In Ageben the blank stays in the inner clause both times (it never moves to the front of the outer sentence), and the stand-in's vowel says which question it belongs to.

`derl` (*whether*) is itself question-like, so its blank belongs to it, and the outer `yel` is yes/no. `darl` (*that*) is statement-like, and you can't ask with it, so its blank belongs to the outer `yel`.

> `yel zawan vanam derl zar vowurol.`
>
> y-question | z-listener | v-knowledge | d-whether-clause | z-wh | v-walk
>
> "Do you know who walks?"

> `yel zawan vevemel darl zar vowurol.`
>
> y-question | z-listener | v-think | d-that-clause | z-wh | v-walk
>
> "Who do you think walks?"

Here's the first sentence again with `darl` in place of `derl`. Now the blank belongs to the outer question, and you ask *who*:

> `yel zawan vanam darl zar vowurol.`
>
> y-question | z-listener | v-knowledge | d-that-clause | z-wh | v-walk
>
> "Who do you know walks?"

If the outer sentence has a blank of its own, that blank is the main question and the inner one stays with `derl`: `yel zar vanam derl zar vowurol.` is *Who knows who walks?* Under a statement, `derl` plus a blank is a [reported question](/questions#embedded-whether): the whole sentence is a statement, with no `yel` at its start.

> `zazozon vanam derl zar vowurol.`
>
> z-Azozon | v-knowledge | d-whether-clause | z-wh | v-walk
>
> "Azozon knows who walks."

With `zer` in place of `zar`, `zazozon vanam derl zer vowurol.` is *Azozon knows whether anyone walks*.

A digitless number word such as `grar` stands for an unknown amount, so inside `derl` under a statement it is the reported question's blank too: `zalazun vanam derl dogozelx grar zazozon vayebel.` is *Alazun knows how many cats Azozon sees*.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** an information booth

**Review:**

| English | Ageben |
|---------|--------|
| *listener* | `awan` |
| *map* | `agol` |
| *find* | `vumewel` |
| *walk* | `vowurol` |
| *think* | `vevemel` |
| *knowledge* | `vanam` |
| *ticket* | `odenol` |
| *Azozon* | `azozon` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Who do you think walks?*

::: details Show answer
`yel zawan vevemel darl zar vowurol.`

y-question | z-listener | v-think | d-that-clause | z-wh | v-walk
:::

**2.** *Azozon finds a map. Which map?*

::: details Show answer
`zazozon dagol vumewel. yel dagol dar.`

z-Azozon | d-map | v-find . y-question | [d-map | d-wh]
:::

**3.** *Azozon finds a map and a ticket. Which of these?*

::: details Show answer
`zazozon dagol dodenol dal vumewel. yel dagol dodenol dar.`

z-Azozon | [d-map | d-ticket | d-and] | v-find . y-question | [d-map | d-ticket | d-wh]
:::

**4.** *Azozon knows who finds the ticket.*

::: details Show answer
`zazozon vanam derl zar dodenol vumewel.`

z-Azozon | v-knowledge | d-whether-clause | z-wh | d-ticket | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon dagol dodenol dal vumewel. yel dagol dodenol der.`

::: details Show answer
z-Azozon | [d-map | d-ticket | d-and] | v-find . y-question | [d-map | d-ticket | d-any]

*Azozon finds a map and a ticket. Any of these?* (the map or the ticket; any will do)
:::

**2.** `yel zawan vanam derl zar vowurol.`

::: details Show answer
y-question | z-listener | v-knowledge | d-whether-clause | z-wh | v-walk

*Do you know who walks?*
:::

**3.** `zazozon dagol vumewel. yel dagol dur.`

::: details Show answer
z-Azozon | d-map | v-find . y-question | [d-map | d-wh-else]

*Azozon finds the map. What else besides the map?*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon finds a map. Any map?* `zazozon dagol vumewel. yel dagol der.` or `zazozon dagol vumewel. yel dagol dar.`

::: details Show answer
`zazozon dagol vumewel. yel dagol der.`

z-Azozon | d-map | v-find . y-question | [d-map | d-any]

**`der`** asks *any map?*; **`dar`** asks *which map?*
:::

#### Fix it {#intermediate-fix-it}

**1.** *Do you know who finds the map?* <!-- lint: error -->`yol zawan vanam darl zar dagol vumewel.`

::: details Show answer
`yel zawan vanam derl zar dagol vumewel.`

y-question | z-listener | v-knowledge | d-whether-clause | z-wh | d-map | v-find

Under **`darl`** the blank belongs to the outer question (*who do you know finds the map?*); **`derl`** keeps it in the inner one.
:::

#### What changes {#intermediate-what-changes}

**1.** `zazozon vanam derl zar dagol vumewel.` / `zazozon vanam derl zer dagol vumewel.`

::: details Show answer
z-Azozon | v-knowledge | d-whether-clause | z-wh | d-map | v-find

z-Azozon | v-knowledge | d-whether-clause | z-any | d-map | v-find

With **`zar`**, Azozon knows *who* finds the map. With **`zer`**, Azozon knows only *whether anyone* finds it. Neither sentence asks you anything.
:::

## See also

- Asking and answering: [Questions](/questions)
- Join `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in a statement: [Unspecified member (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume})](/joins#unspecified-member-r-phrase)
