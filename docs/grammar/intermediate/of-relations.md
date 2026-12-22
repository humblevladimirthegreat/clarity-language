---
band: intermediate
checkpoint:
  path: 88
  status: exists
  setting: a station café
  introduces: >-
    of-relations (`gobom`, `gadam`, `gulom`, `gaham`, `guvam`, `gehugom` / `hehugom`, `gozowum`)
  notes: >-
    *Between* / across / around are Intermediate on `locative-relations.md`. Exactly like is Beginner on
    `relations.md`. Recycle extra-noun hooks. Social ties are Beginner on `social-ties.md`
movedFrom:
  - from: /relations.html#intermediate
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #of-relations: 12 overlay rows, 2 interpreter classes, 23 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- of-relations.md
-->

# Part of, made of, from {#part-of-made-of-from}

### Of relations (*part of*, *cup of*, *made of*, *from*) {#of-relations}
<a id="noun-relations"></a>
<!-- Agent summary: six of-ties, relation word on `/ɡ/` right after the noun (or `/h/` on the event) + the extra noun in a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word, the hosted pair of *like*: `gobom` part of, `gadam` contents of, `gulom` made of, `gaham` from (origin), `guvam` depiction, `gehugom` about (`zazozon danal gehugom blalazun vayebel.`). The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = what follows English *of* / *about*, not a recipient; a recipient (plain `/b/`, hooks#landmark-test linked, not restated) can follow the complete pair (`zazozon vezuyol hehugom blalazun bahelan.`). On an event, the `/h/` pair goes anywhere an adverb may, usually right before the verb (`zazozon hobom bleguval vudurol`); `hadam` = what the act puts in as the filling, `huvam` = what the act makes a picture of, `hehugom` = what the clause concerns → *about* with a say, know or make act (`zazozon vezuyol hehugom blalazun`), *as for* with any other act (`hehugom blalazun zodozel veruvol.`); two `hehugom` in one clause can't say which sets the scene → `/x/`. *A piece of* = substance + `gozowum`, no `/b/` → the whole is left open; `gozowum` is the seventh root of the table and the only one listed on `/ɡ/` alone, with no form on an event; `gobom` = a part that belongs to the thing's structure, `gozowum` = a piece taken off it. `gadam`: the noun before it = the vessel, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word = the filling; *tea of the teapot* = hook `al`, not `gadam`. `guvam` = the work reproduces how a thing looks, sounds or is shaped (photo, recording, model, map, statue, imitation); everything else a work conveys = `gehugom` (a description, a character based on someone); a transcript = origin `gaham`. Both on one work → one before the noun with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`zazozon glehugom blezahem dugewel guvam blodozel vayebel.`). *Her photo*: kept = `om`, shows her = `guvam`; the person shown or written about is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word in the work's phrase → their yes = `hwevam` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}. After a join, `gobom` / `gaham` as SHARED words limit the set (`zual gobom bluvayal vezuvel.`, `zual gaham blanaham vowurol.`); a hook after the join = an extra noun of the clause, set unchanged (`zual ul blanaham vowurol.`). Plain *Azozon's*, no particular tie = hook `om`. Plain nouns: `zobol`, `zadal`, `zulol`, `zahal`, `zuval`, `zehugol`. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #of-relations | rows e7196174115e | prose b3b7c861a93a | confirmed by agent 2026-12-22, prose unchanged
rows: 6 (src/grammar/relations/of-and-locative.ts)
form gobom / hobom = part-of | job partOf | set overlay.ofRelation
form gadam / hadam = contents | job contents | set overlay.ofRelation
form gulom / hulom = material | job material | set overlay.ofRelation
form gaham / haham = origin | job origin | set overlay.ofRelation
form guvam / huvam = depiction | job depiction | set overlay.ofRelation
form gehugom = about | job about | set overlay.ofRelation
form gozowum = piece-of | job pieceOf | set overlay.ofRelation
row overlay.ofRelation.adjective | word | allowed | each member of overlay.ofRelation
  slot: g {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adjective
  prefer: slot afterHost | realizer relationWord
  also cites: of-relations.md#of-relations, of-relations.md#of-relations, of-relations.md#of-relations, of-relations.md#of-relations, of-relations.md#of-relations, of-relations.md#of-relations, of-relations.md#of-relations
  accept: zazozon dahebal gobom blalazun vayebel.
  teach: zazozon dahebal gobom blalazun vayebel. ; zazozon dedodal gadam bledudal vayebel. ; zazozon dohahal gulom blulol vayebel. ; zalazun gaham blazahol vowurol. ; zazozon dugewel guvam blayan vayebel. ; zazozon danal gehugom blalazun vayebel. ; zual gobom bluvayal vezuvel. ; zual gaham blanaham vowurol. ; zazozon dobodel gozowum vayebel.
row overlay.partOf.adverb | word | allowed
  slot: h root partOf {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  prefer: slot detailsBefore
  also cites: of-relations.md#of-relations
  accept: zazozon hobom bleguval vudurol.
  teach: zazozon hobom bleguval vudurol.
row overlay.contents.adverb | word | allowed
  slot: h root contents {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  accept: zazozon hadam bledudal vobuvul.
  teach: zazozon hadam bledudal vobuvul.
row overlay.material.adverb | word | allowed
  slot: h root material {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  also cites: of-relations.md#of-relations
  accept: zazozon hulom blulol vaguyel.
  teach: zazozon hulom blulol vaguyel.
row overlay.origin.adverb | word | allowed
  slot: h root origin {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  accept: zalazun haham blazahol vowurol.
  teach: zalazun haham blazahol vowurol.
row overlay.depiction.adverb | word | allowed
  slot: h root depiction {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  accept: zazozon huvam blalazun vubewol.
  teach: zazozon huvam blalazun vubewol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #of-relations | rows b75a4a73fa00 | prose b3b7c861a93a | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/topic.ts)
form hehugom = about | job about | set overlay.ofRelation
row overlay.about.adverb | word | allowed
  slot: h root about {overlay.ofRelation}
  reads: detail:relation | key overlay:of_relation:adverb
  also cites: topic.md#topic-dependents, topic.md#topic-dependents, topic.md#topic-question, topic.md#topic-dependents, topic.md#topic-question, of-relations.md#of-relations, of-relations.md#of-relations
  accept: xazozon zalen vezuyol darl hehugom blalazun zodozel veruvol. zalen vehohel.
  teach: xazozon zalen vezuyol darl hehugom blalazun zodozel veruvol. zalen vehohel. ; zazozon vezuyol. yel hehugom blar. ; zazozon vezuyol hehugom blalazun bahelan.
-->

English *of* and *from* tie one noun to another without saying what the tie is. It can be a part of a whole (*a hand of Alazun*), what fills a vessel (*a teapot of tea*), a material (*a house of wood*), an origin (*Alazun from the city*), what a picture shows (*a photo of us*), or what a book or talk is about (*a book about Alazun*). Ageben has a relation word for each of these six ties, so your sentence says which one you mean.

The shape is the hosted pair you met with [*like*](/relations#likeness): a relation word, and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word right after it that completes it. Start the relation word with `/ɡ/` and put it right after the noun. The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word holds what comes after *of* or *about* in English: the whole, the filling, the material, the origin, the thing shown, or the subject.

> `zazozon dahebal gobom blalazun vayebel.`
>
> z-Azozon | [d-hand | [g-part-of | bl-Alazun]] | v-see
>
> "Azozon sees one of Alazun's hands."

> `zazozon dedodal gadam bledudal vayebel.`
>
> z-Azozon | [d-teapot | [g-contents | bl-tea]] | v-see
>
> "Azozon sees a teapot full of tea."

> `zazozon dohahal gulom blulol vayebel.`
>
> z-Azozon | [d-house | [g-material | bl-wood]] | v-see
>
> "Azozon sees a house made of wood."

> `zalazun gaham blazahol vowurol.`
>
> [z-Alazun | [g-origin | bl-skyline]] | v-walk
>
> "Alazun, who is from the city, walks."

> `zazozon dugewel guvam blayan vayebel.`
>
> z-Azozon | [d-camera | [g-depiction | bl-interlocutors]] | v-see
>
> "Azozon sees a photo of us."

> `zazozon danal gehugom blalazun vayebel.`
>
> z-Azozon | [d-book | [g-about | bl-Alazun]] | v-see
>
> "Azozon sees a book about Alazun."

The same six roots also apply to an event. Start the relation word with `/h/`, and the pair goes with the act. Like any [adverb](/clause#adverbs-h), the pair may go anywhere in the sentence, and the usual place is right before the verb. Compare the fourth row below with `zalazun gaham blazahol vowurol.` above: with `gaham` after the noun, the city is where Alazun is from, and with `haham`, the pair goes with the walk.

| Ageben | English |
|--------|---------|
| `zazozon hobom bleguval vudurol` | *Azozon dances as part of a game* |
| `zazozon hadam bledudal vobuvul` | *Azozon pours, filling something with tea* |
| `zazozon hulom blulol vaguyel` | *Azozon crafts out of wood* |
| `zalazun haham blazahol vowurol` | *Alazun walks, originating from the city* |
| `zazozon huvam blalazun vubewol` | *Azozon paints, depicting Alazun* |
| `zazozon hehugom blalazun vezuyol` | *Azozon talks about Alazun* |

On an event, `hadam` names what the act puts in as the filling, `huvam` what the act makes a picture of, and `hehugom` what the clause concerns. For `hehugom`, the English depends on the act. With an act of saying, knowing or making, the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is what the act is about, as in the last row.

With any other act, `hehugom` is the *as for* you already know, which sets the scene for that one clause ([topic words and dependents](/topic#topic-dependents)). `hehugom blalazun zodozel veruvol.` is *As for Alazun, a dog runs*. A clause with two `hehugom` can't say which one sets the scene. A `/x/` word does that instead.

The `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word of a pair is not a recipient. A [recipient](/hooks#landmark-test), a plain `/b/` word, can follow once the pair is complete. Here the talk is about Alazun, and Ahelan is the one told:

> `zazozon vezuyol hehugom blalazun bahelan.`
>
> z-Azozon | v-tell | [h-about | bl-Alazun] | b-Ahelan
>
> "Azozon tells Ahelan about Alazun."

The pair sits after the verb here, and `zazozon hehugom blalazun vezuyol bahelan.`, with the pair in its usual place, says the same.

For *a piece of* a mass, put the substance first and `gozowum` right after it. With no `/b/`, the whole it was cut from is left open.

> `zazozon dobodel gozowum vayebel.`
>
> z-Azozon | [d-bread | g-piece-of] | v-see
>
> "Azozon sees a piece of bread."

The hand in the first example took `gobom`, because `gobom` is a part that belongs to the thing's structure, as a bone belongs to the body. `gozowum` is a piece taken off the thing, such as a slice of bread.

With `gadam`, the noun before it is the vessel and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word is the filling. Turned around, `dedudal gadam bledodal` says the tea is the vessel and the teapot is its filling. *Tea of the teapot*, tea that is in that pot, says where the tea is, so it takes the *in* hook `al` (`al bledodal`).

`guvam` is for a work that reproduces how a thing looks, sounds or is shaped: a photo, a recording, a model, a map, a statue, an imitation. Everything else a work conveys is `gehugom`, however the work conveys it: *a description of the house* and a character based on Alazun are both *about*. So footage of a storm is `guvam`, and a documentary about the storm is `gehugom`. A transcript is neither of the two. It is made from the speech, so it is origin, as *the sound of the drums* is: `zazozon dobonol gaham blezuyol vayebel.` is *Azozon sees the transcript of the speech*.

One work can have both ties. In the next example the photo reproduces how a dog looks, and it is about liberty. A second relation word after the pair would describe the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} noun ([complex chaining](longer-chains.md#complex-chaining)), so put one of them before the noun with `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}.

> `zazozon glehugom blezahem dugewel guvam blodozel vayebel.`
>
> z-Azozon | [[gl-about | bl-liberty] | d-camera | [g-depiction | bl-dog]] | v-see
>
> "Azozon sees a photo of a dog, about liberty."

English *her photo* can mean two things. The photo Alazun keeps is plain `om` (`zugewel om blalazun`); the photo that shows her is `guvam` (`zugewel guvam blalazun`). The person a photo shows, or a work is about, is a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word inside the work's phrase. That person isn't a role of the clause, so their yes to your posting it is still `hwevam` with a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word ([consent](permission-consent.md#consent)).

> `zuwen dugewel guvam blayan vobohal hwevam blalazun.`
>
> z-speaker | [d-camera | [g-depiction | bl-interlocutors]] | v-post-box | [h-pair-event-ALLOW-said | bl-Alazun]
>
> "I posted the photo of us, and Alazun said yes."

After a join, `gobom` and `gaham` can limit the set the join covers. They do it as SHARED words, written right after the join word so they describe every item ([every and none, by set](universals-domains.md#kind-domains)). `gobom` limits the set by membership, and `gaham` by origin.

> `zual gobom bluvayal vezuvel.`
>
> [z-everything | [g-part-of | bl-family]] | v-sleep
>
> "Everyone in the family sleeps."

`zual gaham blanaham` is *everyone from the town*. Take care with English *from* here, because the path hook `ul` is also *from*. A hook after the join is an extra noun of the clause: it places the act and leaves the set unchanged. Compare the two:

> `zual gaham blanaham vowurol.`
>
> [z-everything | [g-origin | bl-town]] | v-walk
>
> "Everyone from the town walks."

With the hook instead, the sentence names the source of the walk:

> `zual ul blanaham vowurol.`
>
> z-everything | [from | bl-town] | v-walk
>
> "Everyone walks from the town."

The table lists all seven roots; the six that also apply to an event show their `/h/` form first. To learn them, take them in groups. Two give a piece of a thing (`gobom`, `gozowum`), and two say what fills it or what it's made of (`gadam`, `gulom`). `gaham` says where it comes from. The last two say what a work shows (`guvam`) or is about (`gehugom`).

As plain nouns, the same roots name ordinary things (`zobol` *a bone*; `zadal` *a jar*; `zulol` *wood*; `zahal` *a country*; `zuval` *figurines*; `zehugol` *a hash mark*). **Same root as** gives each noun, and the cue links the noun to the tie.

<!-- table-source: overlay@of-relations.md#of-relations column=Ageben complete -->
<!-- cheat-sheet: linking-clauses -->
| Ageben | Use | English | Same root as | Cue |
|--------|-----|---------|--------------|-----|
| **`hobom` / `gobom`** | constitutive piece | *part of* | `obol` *bone* | 🦴: the piece that holds the body’s shape |
| **`hadam` / `gadam`** | filling of a vessel | *contents of* | `adal` *jar* | 🫙: the vessel named by what it stores |
| **`hulom` / `gulom`** | constitution | *made of* | `ulol` *wood* | 🪵: the stuff the thing is made of |
| **`haham` / `gaham`** | identity source / provenance | *from* (origin) | `ahal` *country* | 🗾: a map of one country as where it comes from |
| **`huvam` / `guvam`** | what an image or model shows | *of* (depiction) | `uval` *figurines* | 🎎: small figures of the people they show |
| **`hehugom` / `gehugom`** | what a work or act is about | *about* | `ehugol` *hash mark* | #️⃣: a hashtag marks what a post is about |
| **`gozowum`** | portion cut from a whole | *a piece of* / *a slice of* | `ozowul` *saw* | 🪚: the saw cuts a piece off |

**Compare with:**

- When you mean plain *Azozon's*, with no particular tie, use the hook [`om`](/social-ties#genitive) (`zodozel om blazozon`). Ownership is `gegunum` + a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zodozel gegunum blazozon`, [joins](list-structure.md#scope-fence-p-join)). A need from [sakes](/sakes) on `/ɡ/` also says the thing is the speaker's.
- Place *in* is the hook `al`, and path *from* is the hook `ul` ([extra nouns](/extra-noun-hooks#extra-noun-intermediate)).
- *A house like Azozon’s* is [likeness](/relations#likeness) (`gewem`), not *made of*. *A book for a hammer* as a swap is [exchange](/relations#exchange) (`geham`).
- `guvam` is what a picture shows. A photo that looks like another photo is likeness (`gewem`).
- *From* as the origin of a whole kind (`#e-xROOT`) is a numeric prefix. The *from* on this page is about one particular thing.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a station café

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *station* | `ezahol` | 🚉 |
| *hand* | `ahebal` | ✋ |
| *contents* | `gadam` | 🫙 from *jar*: the vessel named by what it stores |
| *origin* | `gaham` | 🗾 from *country*: where it comes from |
| *depiction* | `guvam` | 🎎 from *figurines*: small figures of the people they show |
| *about* | `gehugom` | #️⃣ from *hash mark*: a hashtag marks what a post is about |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *ticket* | `odenol` |
| *luggage* | `elobal` |
| *house* | `ohahal` |
| *teapot* | `edodal` |
| *wine* | `owudal` |
| *bread* | `obodel` |
| *wood* | `ulol` |
| *saw* | `ozowul` |
| *camera* | `ugewel` |
| *book* | `anal` |
| *smell* | `vonebel` |
| *tell* | `vezuyol` |
| *see* | `vayebel` |
| *find* | `vumewel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Ahelan sees a teapot full of wine.*

::: details Show answer
`zahelan dedodal gadam blowudal vayebel.`

z-Ahelan | [d-teapot | [g-contents | bl-wine]] | v-see
:::

**2.** *Alazun finds a ticket from the station.*

::: details Show answer
`zalazun dodenol gaham blezahol vumewel.`

z-Alazun | [d-ticket | [g-origin | bl-station]] | v-find
:::

**3.** *Azozon sees a house made of wood.*

::: details Show answer
`zazozon dohahal gulom blulol vayebel.`

z-Azozon | [d-house | [g-material | bl-wood]] | v-see
:::

**4.** *Ahelan sees a photo of the station.*

::: details Show answer
`zahelan dugewel guvam blezahol vayebel.`

z-Ahelan | [d-camera | [g-depiction | bl-station]] | v-see
:::

**5.** *Azozon finds a book about wine.*

::: details Show answer
`zazozon danal gehugom blowudal vumewel.`

z-Azozon | [d-book | [g-about | bl-wine]] | v-find
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zazozon dahebal gobom blalazun vayebel.`

::: details Show answer
z-Azozon | [d-hand | [g-part-of | bl-Alazun]] | v-see

*Azozon sees one of Alazun's hands.*
:::

**2.** `zalazun dobodel gozowum vonebel.`

::: details Show answer
z-Alazun | [d-bread | g-piece-of] | v-smell

*Alazun smells a piece of bread.*
:::

**3.** `zalazun delobal gaham blezahol vumewel.`

::: details Show answer
z-Alazun | [d-luggage | [g-origin | bl-station]] | v-find

*Alazun finds luggage from the station.*
:::

**4.** `zalazun dugewel guvam blahelan vumewel.`

::: details Show answer
z-Alazun | [d-camera | [g-depiction | bl-Ahelan]] | v-find

*Alazun finds a photo of Ahelan.*
:::

**5.** `zahelan hehugom blezahol vezuyol bazozon.`

::: details Show answer
z-Ahelan | [h-about | bl-station] | v-tell | b-Azozon

*Ahelan tells Azozon about the station.*
:::

#### Fix it {#intermediate-fix-it}

**1.** *Azozon sees a teapot full of wine.* <!-- lint: error -->`zazozon dowudal gadam bledodal vayebel.`

::: details Show answer
`zazozon dedodal gadam blowudal vayebel.`

z-Azozon | [d-teapot | [g-contents | bl-wine]] | v-see

The vessel takes **`gadam`**; the filling sits in `/b/`.
:::

**2.** *Ahelan sees a photo of Alazun, one that shows her.* <!-- lint: error -->`zahelan dugewel om blalazun vayebel.`

::: details Show answer
`zahelan dugewel guvam blalazun vayebel.`

z-Ahelan | [d-camera | [g-depiction | bl-Alazun]] | v-see

With **`om`** it is Alazun's photo, the one she keeps, whatever it shows. What a photo shows takes **`guvam`**, with the person shown in `/bl/`.
:::

#### What changes {#intermediate-what-changes}

**1.** `zahelan dohahal gulom blulol vayebel.` / `zahelan dohahal gadam blulol vayebel.`

::: details Show answer
z-Ahelan | [d-house | [g-material | bl-wood]] | v-see

z-Ahelan | [d-house | [g-contents | bl-wood]] | v-see

**`gulom`** is constitution. **`gadam`** treats wood as a filling.
:::

