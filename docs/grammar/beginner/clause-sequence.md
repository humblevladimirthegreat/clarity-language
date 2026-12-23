---
band: beginner
checkpoint:
  path: 15
  status: exists
  setting: a stairwell
  introduces: Clause sequence **`xan`** / **`xen`** / **`xun`**
  notes: >-
    Recycle = all earlier Beginner. Not VP / stance / list verb; rank **`xuon`** stays Intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #clause-sequence: 1 rejection, 14 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- clause-sequence.md
-->

# Clause sequence {#clause-sequence-sitting}

### Sequence (`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, clause only) {#clause-sequence}
<a id="sequence"></a>
<!-- Agent summary: events told in time order (*and then*) = ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a clause join (`/x/`): `xan`, placed between the clauses like every clause join (`zazozon vehohel xan zazozor vowurol.`); repeat `xan` for each further step. Contrast: `xam` adds a clause without saying which came first (`zazozon vehohel xam zalazun vowurol.`); `xan` says the clauses happened in the order told (`zazozon vehohel xan zalazun vowurol.`). Table: `xan` *and then* (`a`{data-form=parser.JOIN_SERIES.and} ≈ add), `xen` *failing that* / *otherwise* (`e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice; `zazozon vowurol xen zazozor veruvol.`; the later clause comes into play only if the one before it fails, so exactly one holds, and the first is the preferred one), `xun` *and then not* (`u`{data-form=parser.JOIN_SERIES.not} ≈ undo; `zazozon vehohel xun zazozor vowurol.` = A, and after it B does not happen). A clause denied with `vul` did not happen → `xan` before or after it puts nothing in order, it adds the denial (`zazozon vehohel vul xan zalazun vowurol.`). Only these three one-vowel joins (and two two-vowel ones later) take sequence `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}; `xon` / `xuan` between clauses have no reading (`sequenceSeries`). On a join, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes one fixed unit (joins#join-endings); on a clause join that unit is the sequence, not a name. All the clauses share one speech act: an act word on `/y/` goes before the first clause only (`yol vehohel xan vowurol.`). Near miss: on a clause join `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} orders the clauses and does not mark a name. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #clause-sequence | rows 87ae6694d3f7 | prose 59e3fd66f10e | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/joins/clauses.ts)
form o / ua / ue / ao / oe | set parser.JOIN_SERIES
row sequenceSeries | word | open | rejects sequenceSeries
  slot: x root rankMore {parser.JOIN_SERIES} -n ; x root everythingBut {parser.JOIN_SERIES} -n ; x root anythingBut {parser.JOIN_SERIES} -n ; x root inOrder {parser.JOIN_SERIES} -n ; x root equalRank {parser.JOIN_SERIES} -n
  note: No reading is guessable: `xon` and `xaon` put rank or order into a sequence that is already ordered, `xoen` could be *at the same time* or *in either order*, and `xuan` / `xuen` (*everything but* / *anything but*) have no clause job. `xon` is also a departure mark after a name.
  advice: For *and then*, use `xan`.
  also cites: clause-sequence.md#clause-sequence, clause-sequence.md#clause-sequence, list-verbs.md#list-verbs, list-verbs.md#list-verbs
  accept: zazozon vehohel xan zazozor vowurol.
  teach: zazozon vehohel xan zazozor vowurol. ; zazozon vowurol xen zazozor veruvol. ; zazozon vehohel xun zazozor vowurol.
  reject: zazozon vehohel xon zazozor vowurol.
-->

When you tell events in the order they happened, English says *and then*. In Ageben, put the ending `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on a clause join, the join that starts with `x`{data-form=form.roleLetter.joiner}: *and then* is **`xan`**. Like every clause join, it goes [between](joins.md#clause-joins) the clauses: first clause, join, second clause.

> `zazozon vehohel xan zazozor vowurol.`
>
> [z-Azozon | v-sit | x-and-then | z-←Azozon | v-walk]
>
> "Azozon sits, and then they walk."

You already have a clause join for *and*, `xam`, and it's the ending that tells the two apart. `xam` adds a clause without saying which came first. `xan` says the clauses happened in the order you tell them:

> `zazozon vehohel xam zalazun vowurol.`
>
> [z-Azozon | v-sit | x-and.open | z-Alazun | v-walk]
>
> "Azozon sits and Alazun walks." (and possibly more)

> `zazozon vehohel xan zalazun vowurol.`
>
> [z-Azozon | v-sit | x-and-then | z-Alazun | v-walk]
>
> "Azozon sits, and then Alazun walks."

For a longer story, say the join again before each new step: `A xan B xan C` reads one step at a time.

The table below puts the same ending on two more join vowels. To remember the three words, use what you know about each vowel from the other joins: `a`{data-form=parser.JOIN_SERIES.and} adds, `e`{data-form=parser.JOIN_SERIES.or-exactly-one} is a choice, `u`{data-form=parser.JOIN_SERIES.not} undoes.

<!-- cheat-sheet: joins-hooks -->
| Ageben | Use | English | Cue |
|--------|-----|---------|-----|
| `xan` | sequence add | *and then* | `a`{data-form=parser.JOIN_SERIES.and} ≈ add |
| `xen` | sequence fallback | *failing that…*; *otherwise…* | `e`{data-form=parser.JOIN_SERIES.or-exactly-one} ≈ choice |
| `xun` | sequence deny | *and then not…* | `u`{data-form=parser.JOIN_SERIES.not} ≈ undo |

Only these three one-vowel joins take the sequence `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, and two two-vowel ones come later. Other clause joins have no sequence `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `xon` and `xuan` can't go between clauses, so for *and then* write `xan`.

Use `xen` where English says *failing that* or *otherwise*:

> `zazozon vowurol xen zazozor veruvol.`
>
> [z-Azozon | v-walk | x-or-else | z-←Azozon | v-run]
>
> "Azozon walks; failing that, they run."

The later clause applies only if the one before it fails, so exactly one of them holds, and the first is the one you prefer.

Use `xun` where English says *and then not*:

> `zazozon vehohel xun zazozor vowurol.`
>
> [z-Azozon | v-sit | x-and-then-not | z-←Azozon | v-walk]
>
> "Azozon sits, and then they do not walk."

It says the same as `xan` with `vul` after the later clause: `zazozon vehohel xan zazozor vowurol vul.`

A clause with `vul` names something that didn't happen, so `xan` beside it puts nothing in order. It just tells you both things. The same goes when the denied clause comes first: `zazozon vehohel vul xan zalazun vowurol.` says that Azozon doesn't sit and that Alazun walks.

All the clauses in a sequence share one speech act. An act word, the `/y/` word that names the act (a command, a question), goes before the first clause only, and the later clauses leave it out:

> `yol vehohel xan vowurol.`
>
> y-command | [v-sit | x-and-then | v-walk]
>
> "Sit, and then walk!"

In a command, the listener does the steps in the order you tell them. A step that can't be done stops the steps after it: if the listener can't sit, they don't walk either. A step already done stays done, so if they sit and then can't walk, they have still sat.

With `xen` in a command, the later clause is a backup. The listener does it when the step before it can't be done, or when that step has a condition and they can't tell whether it holds:

> `yol vehohel xen vowurol.`
>
> y-command | [v-sit | x-or-else | v-walk]
>
> "Sit; failing that, walk!"

If the listener can sit, they sit, and the walk isn't asked for. After `xun` in a command, the later clause is a *don't*: `yol vehohel xun vowurol.` means *sit, and then don't walk*.

You've also seen `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} at the end of a name such as `azozon`. On a join, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} makes [one fixed unit](/joins#join-endings), and on a clause join that unit is a sequence: `xan` isn't a name, and the clauses come in the order you tell them.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a stairwell

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *rain* | `erulal` | 🌧️ |
| *lock-and-key* | `ewul` | 🔐 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *run* | `veruvol` |
| *sit* | `vehohel` |
| *punch* | `vabuvul` |
| *scream* | `vozumul` |
| *window* | `uwohel` |
| *open* | `vohel` |
| *see* | `vayebel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon runs, then Alazun sits.*

::: details Show answer
`zazozon veruvol xan zalazun vehohel.`

[z-Azozon | v-run | x-and-then | z-Alazun | v-sit]
:::

**2.** *Ahelan sits, then Azozon runs.*

::: details Show answer
`zahelan vehohel xan zazozon veruvol.`

[z-Ahelan | v-sit | x-and-then | z-Azozon | v-run]
:::

**3.** *Azozon punches, then Alazun screams.*

::: details Show answer
`zazozon vabuvul xan zalazun vozumul.`

[z-Azozon | v-punch | x-and-then | z-Alazun | v-scream]
:::

**4.** *Ahelan opens the window, then Azozon sees the rain.*

::: details Show answer
`zahelan duwohel vohel xan zazozon derulal vayebel.`

[z-Ahelan | d-window | v-open | x-and-then | z-Azozon | d-rain | v-see]
:::

**5.** *Ahelan sits, then Azozon sees the lock and key.*

::: details Show answer
`zahelan vehohel xan zazozon dewul vayebel.`

[z-Ahelan | v-sit | x-and-then | z-Azozon | d-lock-and-key | v-see]
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zahelan vozumul xan zalazun vabuvul.`

::: details Show answer
[z-Ahelan | v-scream | x-and-then | z-Alazun | v-punch]

*Ahelan screams, then Alazun punches.*
:::

**2.** `zazozon veruvol xan zalazun veruvol.`

::: details Show answer
[z-Azozon | v-run | x-and-then | z-Alazun | v-run]

*Azozon runs, then Alazun runs.*
:::

**3.** `zalazun vehohel xan zahelan veruvol.`

::: details Show answer
[z-Alazun | v-sit | x-and-then | z-Ahelan | v-run]

*Alazun sits, then Ahelan runs.*
:::

**4.** `zalazun dewul vayebel xan zahelan veruvol.`

::: details Show answer
[z-Alazun | d-lock-and-key | v-see | x-and-then | z-Ahelan | v-run]

*Alazun sees the lock and key, then Ahelan runs.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon sits, then Ahelan punches.* `zazozon vehohel xan zahelan vabuvul.` or `zazozon vehohel xam zahelan vabuvul.`

::: details Show answer
`zazozon vehohel xan zahelan vabuvul.`

[z-Azozon | v-sit | x-and-then | z-Ahelan | v-punch]

**-n** orders the steps; **`xam`** adds a clause without saying which came first.
:::

#### Fix it {#beginner-fix-it}

**1.** *Ahelan runs, then Alazun sits.* <!-- lint: error -->`zahelan veruvol xam zalazun vehohel.`

::: details Show answer
`zahelan veruvol xan zalazun vehohel.`

[z-Ahelan | v-run | x-and-then | z-Alazun | v-sit]

Narrative *and then* is **-n** on the clause join; **`xam`** adds a clause without ordering the steps.
:::

