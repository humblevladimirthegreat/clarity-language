---
band: intermediate
checkpoint:
  path: 74
  status: exists
  setting: a news ticker
  introduces: "**`{ … }`** scope islands"
  notes: Mention is Intermediate on `spans-as-words.md`
movedFrom:
  - from: /join-limits.html#scope-islands-join
    to: scope-islands
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #scope-islands: 5 construction homes, 8 rejections, 1 interpreter class, 3 boundary cells, 46 grammar row cites (src/grammar/)
- #clause-groups: 2 construction homes, 3 rejections, 15 grammar row cites (src/grammar/)
- #intermediate-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- scope-islands.md
-->

# Scope islands {#scope-islands-sitting}

### Scope islands {#scope-islands}
<!-- Agent summary: braces `{ … }` group a chunk so the binder inside reaches only what the braces hold; braces have no other use; no spoken word for the edges (a break before, one tight phrase, a break after). Binder required inside: a scope-taking `/h/` or `/th/` and/or a join particle; a hook is never a binder. `zazozon { hogugem dodozel } vayebel.` = Azozon sees what is possibly a dog; `zazozon hogugem dodozel vayebel.` = Azozon possibly sees a dog (outside = ordinary floating word, applies to the verb / clause). Join inside joins only the items inside (`zazozon { zalazun zal } zam vowurol.`); a join outside = ordinary lookback, edges do not filter it. `/h/` and a join may share one island (`{ hogugem zazozon zalazun zam }`). After its binder an island holds at most one phrase: a `/z/`, `/d/` or `/b/` noun phrase, a `/v/` verb phrase, or a `/ɡ/` stack, with its own adjectives, `/w/` detail and join; an `/h/` word is a binder, never the phrase. It may close early, partway through its phrase (`zodozel gerulol { gamezem gul } gal vowurol.` = red and not small), and has closed by the end of the phrase; without the braces `gul` closes every adjective before it and denies each one (`zodozel gerulol gamezem gul vowurol.` = a dog that is neither red nor small walks). No role letter on the edges. A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word are both inside or both outside; a plain `/b/` recipient may sit on either side of an edge, and can share an island with an adverb (`zazozon { hogugem balazun } vezuyol.` = Azozon talks, possibly to Alazun); the binder may also follow the recipient (`{ balazun hogugem }`, same meaning). One island per clause, no nesting; empty braces have no reading. Prefer the scope-taking word first in the island, and spaces inside the braces. A tone mark right before the opening brace applies to the whole island (`!{ hogugem zodozel gerulol }`). Box: open, the opposite of a cite: whatever reaches the clause reaches inside; the binder alone stops at the braces. Quoting, asides, mentions and opaque text use spans, not islands. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #scope-islands | rows d7a98642ad93 | prose ea00f602341f | confirmed by agent 2026-12-19, prose unchanged
rows: 13 (src/grammar/spans/islands.ts)
row sentence.unit.islandUnit | placement | allowed
  reads: structure | key unit:island
  prefer: slot detailsBefore | realizer islandGloss
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, word-reach.md#reach-sizes, word-reach.md#boxes, scope-islands.md#scope-islands, review-intermediate.md#intermediate-pick-one, scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, word-reach.md#reach-sizes, word-reach.md#boxes
  accept: zazozon { hogugem zodozel gerulol } vayebel.
  teach: zazozon { hogugem zodozel gerulol } vayebel. ; zazozon { hogugem dodozel } vayebel. ; zazozon { zalazun zal } zam vowurol. ; zazozon { hogugem balazun } vezuyol. ; zazozon { hogugem dedal } vayebel.
row sentence.islandUnit.IslandOpen | placement | allowed
  reads: structure | key unit:island
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
row sentence.islandUnit.IslandClose | placement | allowed
  reads: structure | key unit:island
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
row sentence.islandUnit.unit | placement | allowed
  reads: structure | key unit:island
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zodozel gerulol { gamezem gul } gal vowurol.
  teach: zodozel gerulol { gamezem gul } gal vowurol. ; zazozon { hogugem balazun } vezuyol.
row tone.scope.island | word | allowed
  reads: frame:attitude | family attitude | reach clause | key edge:tone
  also cites: scope-islands.md#scope-islands
  accept: zazozon !{ hogugem zodozel gerulol } vayebel.
  teach: !{ hogugem zodozel gerulol }
row emptyIsland | placement | allowed | rejects emptyIsland
  count: 1 or more of * in island
  also cites: scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
  reject: zazozon { } vayebel.
row islandBinder | predicate | allowed | rejects islandBinder
  predicate: islandHasBinder (kept as code)
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel. ; zazozon { zalazun zal } zam vowurol.
  reject: zazozon { dodozel } vayebel.
row islandSlotRole | placement | allowed | rejects islandSlotRole
  count: 1 or more of * distinctRoles in island
  also cites: scope-islands.md#scope-islands, scope-islands.md#scope-islands, scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel. ; zodozel gerulol { gamezem gul } gal vowurol.
  reject: zazozon { hogugem } vayebel.
row islandOneSlot | placement | allowed | rejects islandOneSlot
  count: 0 to 1 of * distinctRoles in island
  also cites: scope-islands.md#scope-islands
  accept: zazozon { hogugem balazun } vezuyol.
  teach: zazozon { hogugem balazun } vezuyol.
  reject: zazozon { hogugem dodozel vayebel }.
row islandPerClause | predicate | allowed | rejects islandPerClause
  predicate: clauseHasOneIsland (kept as code)
  also cites: scope-islands.md#scope-islands
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
  reject: { hogugem zazozon } { hogugem dodozel } vayebel.
row islandEdgeLetter | predicate | allowed | rejects islandEdgeLetter
  predicate: enforceIslandEdges (kept as code)
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
  reject: z{ hogugem zazozon } vayebel.
row islandUnclosed | predicate | allowed | rejects islandUnclosed
  on failure: depth open
  accept: zazozon { hogugem dodozel } vayebel.
  teach: zazozon { hogugem dodozel } vayebel.
  reject: zazozon { hogugem dodozel vayebel.
row islandStrayClose | predicate | open | rejects islandStrayClose
  on failure: depth below
  note: A `}` with no `{` before it: the page teaches braces only as a pair.
  advice: Put a `{` before the chunk the `}` closes, or drop the `}`.
  reject: zazozon hogugem zodozel } vayebel.
-->

Sometimes a word like *possibly*, or a join, should apply to only part of the sentence instead of the whole clause. Put that part in braces **`{ … }`**, with the word that applies to it inside. The braced part is called an **island**, and that word is its **binder**: it reaches only what the braces hold. Braces have no other use. Speech has no word for the edges: you hear a pause, then one tight phrase.

> `zazozon { hogugem zodozel gerulol } vayebel.`
>
> z-Azozon | SCOPE[h-possibility | [z-dog | g-red]] | v-see
>
> "Azozon saw what was possibly a red dog."

Here `hogugem` reaches only *a red dog*, not the seeing.

Outside braces, the same word applies to the verb or the clause, as it ordinarily does. Compare it in the two places:

> `zazozon { hogugem dodozel } vayebel.`
>
> z-Azozon | SCOPE[h-possibility | d-dog] | v-see
>
> "Azozon sees what is possibly a dog."

> `zazozon hogugem dodozel vayebel.`
>
> z-Azozon | h-possibility | d-dog | v-see
>
> "Azozon possibly sees a dog."

Every island needs a binder inside it. A binder is one of two kinds, a scope-taking word (a word, like *possibly*, that applies to what it reaches) or a join:

| Binder | Use inside the island |
|--------|------------------------|
| Scope-taking `/h/` or `/th/` | applies to that chunk (prefer first in the island) |
| Prefixed join (a join word with its role letter, such as `zal`) | joins only matching-role material inside |

`/h/` and a join may share one island (`{ hogugem zazozon zalazun zam }`). For both kinds, what the word reaches depends on which side of the edge it stands:

| Placement | Reading |
|-----------|---------|
| `/h/` or `/th/` inside | applies to that chunk |
| `/h/` or `/th/` outside | as usual: applies to the verb / clause |
| Join inside | joins only the listed items inside |
| Join outside with island nearby | ordinary lookback: it joins the items before it, as it does with no island (edges do not filter an outside join) |

The next sentence has a join on each side. `zal` is inside, so it joins only what the island holds, and `zam` is outside, so it looks back in the ordinary way:

> `zazozon { zalazun zal } zam vowurol.`
>
> [z-Azozon | SCOPE[z-Alazun | z-and] | z-and.open] | v-walk
>
> "Azozon and (just Alazun) walk."

The remaining rules are the island's own, and easier to learn in three groups. What goes inside the braces:

- The binder: at least one scope-taking `/h/` or `/th/`, a join particle, or both. A [hook](/hooks) is never a binder. A hook already reaches its whole stretch: `/w/` right before it grades the whole span, and a hook after a noun belongs to that noun.
- After its binder, an island holds at most one phrase: a `/z/`, `/d/`, or `/b/` noun phrase, a `/v/` verb phrase, or a `/ɡ/` stack, with that phrase’s own adjectives, `/w/` detail, and join. An `/h/` word is a binder, never the phrase.
- Prefer spaces inside: `{ hogugem zodozel gerulol }`.

Where the edges fall:

- No role letter on the edges.
- The island may close early: it can stop partway through its phrase, and the pause marks where. By the end of the phrase at the latest, it has closed: a new role letter or the outer join always comes after the island.
- A host (`/ɡ/`, `/h/`, `/th/`) and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word are both inside the island or both outside. A plain `/b/` is the recipient, not a host's partner, so it may sit on either side of an edge.

What an island cannot be:

- A clause has at most one island, and islands do not nest.
- Empty `{ }` has no reading.

A recipient is a plain `/b/` ([extra nouns](/clause#extra-nouns)), so it can share an island with an adverb. The binder may also follow the recipient: `{ balazun hogugem }` says the same.

> `zazozon { hogugem balazun } vezuyol.`
>
> z-Azozon | SCOPE[h-possibility | b-Alazun] | v-tell
>
> "Azozon talks, possibly to Alazun."

Because an island may close early, it can hold part of a phrase. Here only *not small* is grouped, so `gul` denies *small* alone and `gal` adds it to *red*:

> `zodozel gerulol { gamezem gul } gal vowurol.`
>
> [z-dog | [g-red | SCOPE[g-small | g-not] | g-and]] | v-walk
>
> "A dog that is red and not small walks."

Without the braces, `gul` would close every adjective before it and deny each one: `zodozel gerulol gamezem gul vowurol.` is *A dog that is neither red nor small walks.*

A [tone mark](tone-marks.md#showing-your-tone) written right before the opening brace applies to the whole island (`!{ hogugem zodozel gerulol }`).

An island is an open box, the opposite of a [cite](/spans#writing). Whatever reaches the clause reaches the words in the braces too, such as the act word or a stance word outside them. The binder is what stops at the braces: it reaches what they hold and nothing more.

**Compare with:** quoting, asides, mentions, and opaque text use [spans](/spans#writing) (`d[…]`, `th(…)`, <code>d&lt;…&gt;</code>). Islands only group so a binder inside can apply to that chunk.

To say an island aloud, leave a break before the island (the next beat comes half a beat late), say it as one tight phrase, and leave another break after its last word. In singing, phrase it as its own short phrase. Because an island never runs past one phrase, a listener who misses the closing break is off by at most part of that phrase.

### A group of clauses in braces {#clause-groups}
<!-- Agent summary: an island may also hold a group of clauses, its clause join the binder, which joins only the clauses inside; the outer join takes the island as one item, so a group can sit on the right (`zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.` = Azozon sits, and then Alazun walks or Ahelan runs; without braces the group is on the left, (Azozon sits and then Alazun walks) or Ahelan runs). One sentence, where the other route ends the sentence and starts the next with the join; that route is closed to an `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join, the island is not (`zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`). The braces hold whole clauses: the island is one item of the outer join, nothing of a clause outside them. Still the clause's one island: no clause inside holds braces of its own. A stand-in's dependent runs to the end of the sentence, so a stand-in never sits in a clause island. Aloud: a break before the first clause and after the last. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #clause-groups | rows efb9ac878019 | prose d35e1a0231cf | confirmed by agent 2026-12-19, prose unchanged
rows: 5 (src/grammar/spans/islands.ts)
form a / ae / ao / e / o / oe / u / ua / ue / uo | set parser.JOIN_SERIES
row sentence.islandUnit.midJoin | placement | allowed
  slot: x {parser.JOIN_SERIES}
  also cites: scope-islands.md#clause-groups, scope-islands.md#clause-groups, scope-islands.md#clause-groups, scope-islands.md#clause-groups
  accept: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.
  teach: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }. ; zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.
row sentence.islandUnit.clauseItem | placement | allowed
  also cites: scope-islands.md#clause-groups
  accept: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.
  teach: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.
row islandClauseWhole | predicate | allowed | rejects islandClauseWhole
  predicate: islandGroupIsWholeClause (kept as code)
  also cites: scope-islands.md#clause-groups
  accept: zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.
  teach: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.
  reject: zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel } zazozon.
row islandClauseStandIn | predicate | allowed | rejects islandClauseStandIn
  predicate: islandGroupHasNoDependent (kept as code)
  also cites: scope-islands.md#clause-groups
  accept: zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.
  teach: zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.
  reject: zazozon vowurol xol { zahelan vayebel derl zalazun vowurol xel zahelan veruvol }.
row islandClauseNested | predicate | allowed | rejects islandClauseNested
  predicate: islandGroupHasNoIsland (kept as code)
  also cites: scope-islands.md#clause-groups
  accept: zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.
  teach: zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.
  reject: zazozon vowurol xol { zalazun { hogugem dodozel } vayebel xel zahelan vezuvel }.
-->

An island may also hold a group of clauses, with the clause join as its binder. A [clause join](/joins#clause-joins) groups on the left, so without braces, a group can't come after another clause in the same sentence. Inside braces, it can:

> `zazozon vehohel xan { zalazun vowurol xel zahelan veruvol }.`
>
> [z-Azozon | v-sit | x-and-then | SCOPE[z-Alazun | v-walk | x-or-exactly-one | z-Ahelan | v-run]]
>
> "Azozon sits, and then either Alazun walks or Ahelan runs."

Here `xel` joins only the two clauses inside the braces, and `xan` puts the whole choice after Azozon's sitting. Without the braces, the first two clauses would be the group: `zazozon vehohel xan zalazun vowurol xel zahelan veruvol.` is *Either Azozon sits and then Alazun walks, or Ahelan runs.*

Ending the sentence and starting the next one with the join says the same in two sentences. An `e`{data-form=parser.JOIN_SERIES.or-exactly-one} join such as `xel` can't start a sentence, but it can take an island:

> `zazozon vowurol xel { zalazun veruvol xal zahelan vezuvel }.`
>
> [z-Azozon | v-walk | x-or-exactly-one | SCOPE[z-Alazun | v-run | x-and | z-Ahelan | v-sleep]]
>
> "Either Azozon walks, or Alazun runs and Ahelan sleeps."

The braces hold whole clauses, so nothing of a clause sits outside them: the island is one item of the outer join. It is still the clause's one island, so none of the clauses inside holds braces of its own. A stand-in's dependent runs to the end of the sentence, so it never sits in braces.

Aloud, leave a break before the first clause in the braces and another after the last.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a news ticker

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *possibility* | `hogugem` | ❓ from *question mark* |
| *newspaper* | `unonal` | 📰 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *untruth* | `denumul` |
| *small* | `gamezem` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |
| *red* | `gerulol` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Alazun talks, possibly to Ahelan.*

::: details Show answer
`zalazun { bahelan hogugem } vezuyol.`

z-Alazun | SCOPE[b-Ahelan | h-possibility] | v-tell
:::

**2.** *Azozon saw what was possibly a newspaper.*

::: details Show answer
`zazozon { hogugem dunonal } vayebel.`

z-Azozon | SCOPE[h-possibility | d-newspaper] | v-see
:::

**3.** *Alazun and (just Azozon) talk.*

::: details Show answer
`zalazun { zazozon zal } zam vezuyol.`

[z-Alazun | SCOPE[z-Azozon | z-and] | z-and.open] | v-tell
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zahelan !{ hogugem denumul } vayebel.`

::: details Show answer
z-Ahelan | !SCOPE[h-possibility | d-untruth] | v-see

*Ahelan saw what was possibly an untruth!*
:::

**2.** `zazozon { hogugem zunonal gerulol } vayebel.`

::: details Show answer
z-Azozon | SCOPE[h-possibility | [z-newspaper | g-red]] | v-see

*Azozon saw what was possibly a red newspaper.*
:::

**3.** `zahelan dunonal gerulol { gamezem gul } gal vayebel.`

::: details Show answer
z-Ahelan | [d-newspaper | [g-red | SCOPE[g-small | g-not] | g-and]] | v-see

*Ahelan sees a newspaper that is red and not small.*
:::

#### Pick one {#intermediate-pick-one}

**1.** *Azozon saw what was possibly an untruth.* `zazozon { hogugem denumul } vayebel.` or `zazozon hogugem denumul vayebel.`

::: details Show answer
`zazozon { hogugem denumul } vayebel.`

z-Azozon | SCOPE[h-possibility | d-untruth] | v-see

Inside braces, **`hogugem`** reaches only that chunk; outside, it applies to the whole seeing.
:::

**2.** *Azozon talks, and then either Alazun or Ahelan talks.* `zazozon vezuyol xan { zalazun vezuyol xel zahelan vezuyol }.` or `zazozon vezuyol xan zalazun vezuyol xel zahelan vezuyol.`

::: details Show answer
`zazozon vezuyol xan { zalazun vezuyol xel zahelan vezuyol }.`

[z-Azozon | v-tell | x-and-then | SCOPE[z-Alazun | v-tell | x-or-exactly-one | z-Ahelan | v-tell]]

Without braces, the first two clauses would be the group, and **`xel`** would offer them against Ahelan talking.
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon talks, possibly to Alazun.* <!-- lint: error -->`zazozon hogugem balazun vezuyol.`

::: details Show answer
`zazozon { balazun hogugem } vezuyol.`

z-Azozon | SCOPE[b-Alazun | h-possibility] | v-tell

The binder sits **inside** the island with the recipient it applies to.
:::

