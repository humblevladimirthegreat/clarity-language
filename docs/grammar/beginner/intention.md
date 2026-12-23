---
band: beginner
checkpoint:
  path: 35
  status: exists
  setting: a chess club
  introduces: PLAN **`thago`**; map-resolution endings
  notes: >-
    Not values (sake roots). Not role compounds (vowel *left* of `x`{data-form=form.wordMark.compoundSeam}). Not conversation length (named citation or
    `/y/`). Ability **`xa`{data-form=form.wordMark.compoundSeam+form.letter.openVowel}/`xe`{data-form=form.wordMark.compoundSeam+form.letter.frontVowel}/`xo`{data-form=form.wordMark.compoundSeam+form.letter.backVowel}/`xu`{data-form=form.wordMark.compoundSeam+form.letter.closeVowel}** is later Beginner on `can-and-cant.md`. Not **DECISION** (Intermediate).
    Not evidentiality stacked on PREDICT (Intermediate). Sibling MAY / values unused unless the page contrast needs
    them
movedFrom:
  - from: /plan-decision.html
    note: Public URL after renaming plan-decision.md to intention.md.
  - from: /intention.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (1): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #plan: 1 rejection, 3 overlay rows, 1 interpreter class, 1 frame key, 1 pair-table rule, 17 grammar row cites (src/grammar/)
- #endings-how-much-of-the-plan-is-worked-out: 3 grammar row cites (src/grammar/)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- intention.md
-->

# Intention {#intention}

### Plan
<a id="plan-predict"></a>
<!-- Agent summary: PLAN = `thago` + ending as a `/th/` stance word before the ordinary verb: what the speaker means to do, about a later act; it does not claim the act happens. Default `thagom`. Contrast: `zuwen thagom vowurol.` (I plan to walk) vs `zuwen vowurol.` (reported as happening); leave PLAN out when only saying what happens. *Plan to* is PLAN on `/th/`, never a second verb (`vagol` before the verb is wrong); as a plain noun or verb the root keeps its own meaning (`zagol` a map, `vagol` to plan). The plan is the speaker's even when someone else acts: `zazozon thagom vowurol.` = I plan for Azozon to walk; someone else's plan is their view, so say how you know it. In a question PLAN asks the listener's plan: `yel zawan vowurol thagom.` The map root never goes on `/h/` (no PLAN adverb): a plan is in a mind, so PLAN is always a `/th/` stance; someone else's plan comes later, through a word naming whose view it is. Whole-sentence scope: next to another whole-sentence word, the earlier covers the later. Endings = how fully planned, on the settled-to-passing scale: `thagol` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) atlas, backups ready; `thagom` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) itinerary, steps laid out (soft default: the middle, the form when unsure, knowing.md#when-unsure); `thagor` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) sketch, direction only; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name. No level is better: match the detail to the plan. From the speaker, `thagom` is taken as no backups yet (else `thagol`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #plan | rows dd8fd5751bae | prose 872af1fa3a6d | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/intention/core.ts)
form thagor = plan-sketch | job planSketch | set overlay.plan
form thagom = plan-itinerary | job planItinerary | set overlay.plan
form thagol = plan-atlas | job planAtlas | set overlay.plan
form ago
form oge
family intention | seat body | order text | forms overlay:plan:stance/clause, overlay:decision:stance/clause, overlay:attempt:adverb/clause, overlay:want:stance/clause
  in a short reply: carried
  boundary: outerFrames
row overlay.plan.stance | word | allowed | each member of overlay.plan
  slot: th {overlay.plan}
  reads: frame:intention | family intention | reach clause | key overlay:plan:stance
  prefer: slot late
  solve: fn wrapOf | holds(W(T)) :- on(Id).
  also cites: intention.md#endings-how-much-of-the-plan-is-worked-out, review.md#beginner-what-changes, intention.md#plan, intention.md#plan, intention.md#plan, intention.md#plan, intention.md#plan, try.md#trying, try.md#fallback, try.md#trying, try.md#fallback
  accept: zuwen th{member} vowurol.
  teach: zuwen thagor vazuvol. ; zuwen thagor vowurol. ; zuwen thagom vowurol. ; zazozon thagom vowurol. ; zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.
row retiredIntentionRoot | word | closed | rejects retiredIntentionRoot
  slot: h root ago !-n ; h root oge !-n
  decision: D-48
  advice: PLAN and DECISION are `/th/` stances: `thagom`, `thogem` (`zazozon thagom vowurol.`); someone else's goes through a holder.
  also cites: intention.md#plan
  accept: zazozon thagom vowurol.
  teach: zazozon thagom vowurol.
  reject: zazozon hagom vowurol. (retiredIntentionRoot)
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*Reach: [the whole claim](clause.md#which-covers-which) · Order: [the earlier covers the later](clause.md#which-covers-which) · [Part of the claim](clause.md#which-covers-which) · Doubling: [with another of its kind, the earlier covers the later](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *will* and *going to* can state either an intention (what someone means to do) or a forecast (what someone expects to happen later). To say what you mean to do (*I plan to walk*), keep the ordinary verb and put a [stance](clause.md#stance-th) word before it, the `/th/` word that says how you stand toward the whole claim. For a plan, that word is **PLAN**: **`thago`** plus an ending, by default **`thagom`**. It's about a later act, and as with any `/th/` word with nothing else marked, the plan is yours, the speaker's. (cue: same root as `agol` *map*: a map charts a course you mean to take)

> `zuwen thagom vowurol.`
>
> z-speaker | th-plan-itinerary | v-walk
>
> "I plan to walk."

Take `thagom` out, and the same words report the walk as happening:

> `zuwen vowurol.`
>
> z-speaker | v-walk
>
> "I walk."

With PLAN, the sentence says what you intend and doesn't claim that the walk happens. Leave PLAN out when you are only saying what happens.

English *plan to walk* looks like one verb in front of another. In Ageben the plan is the `/th/` word, and the sentence still has one verb, so don't write `vagol` in front of `vowurol`. As a plain noun or verb, the root keeps its own meaning (`zagol` *a map*; `vagol` *to plan*).

The plan stays yours when someone else does the act: `zazozon thagom vowurol` is *I plan for Azozon to walk*. It doesn't say that Azozon plans to walk. A plan is in a mind, so someone else's plan is their view, and you need to say how you know it. In a question, PLAN asks about the listener's plan: `yel zawan vowurol thagom.` is *Do you plan to walk?*

Don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance. Someone else's plan comes later, through a word that names whose view it is.

PLAN is about the whole sentence. Next to another word about the whole sentence, the earlier of the two covers the later ([which word covers which](clause.md#which-covers-which)).

#### Endings: how much of the plan is worked out
<a id="plan-map-resolution"></a>
<a id="plan-endings"></a>

The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only. The three run on the same [settled-to-passing scale](knowing.md#settled-to-passing) as the endings on MAY, one line from `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} at the settled end to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} at the passing end. With `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, the word is an ordinary name. `thagom` is the soft default: it is the middle, the likeliest case, so use it when you're unsure how much is worked out ([when unsure](knowing.md#when-unsure)).

<!-- table-source: overlay@intention.md#plan column=3 -->
| Word | Graded on | `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} settled | `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} middle | `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing |
|------|-----------|--------------|-------------|--------------|
| PLAN | how fully planned | **`thagol`** atlas: *am fully prepared to …*, hurdles foreseen and prepared for | **`thagom`** itinerary: *plan to …*, steps laid out | **`thagor`** sketch: *intend to …*, the direction, details left open |

The names come from maps, from the most detailed to the least: an atlas, an itinerary, a sketch. The first example on this page used `thagom`. Here is the same plan with the other two endings:

> `zuwen thagor vowurol.`
>
> z-speaker | th-plan-sketch | v-walk
>
> "I intend to walk; the details are open."

> `zuwen thagol vowurol.`
>
> z-speaker | th-plan-atlas | v-walk
>
> "I'm fully prepared to walk."

English *I will* doesn't say whether you have a direction, the steps, or backups too, and the ending does. No level is better: match the detail to the plan, and a sketch is often all a small or early plan needs. For a plan that matters, the atlas ending is a prompt to ask what could go wrong and have an answer ready.

You know how far your own plan is worked out, so a listener takes `thagom` from you to mean you have no backups yet: if you had them, you would have said `thagol`. You can still say outright that you have not thought about backups.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a chess club

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *pawn* | `abevol` | ♟️ |
| *PLAN* | `thagom` | 🗺️ from *map*: a course you mean to take |

**Review:**

| English | Ageben |
|---------|--------|
| *I* | `uwen` |
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *sit* | `vehohel` |
| *find* | `vumewel` |
| *tell* | `vezuyol` |
| *misstate* | `venumul` |
| *write* | `varuyol` |
| *fight* | `vuvuvul` |
| *book* | `anal` |
| *see* | `vayebel` |
| *therefore* | `xahom` |
| *punch* | `vabuvul` |
| *scream* | `vozumul` |
| *walk* | `vowurol` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *I intend to sit down.* (just the direction)

::: details Show answer
`zuwen thagor vehohel.`

z-speaker | th-plan-sketch | v-sit
:::

**2.** *I plan for Alazun to find a pawn.*

::: details Show answer
`zalazun thagom dabevol vumewel.`

z-Alazun | th-plan-itinerary | d-pawn | v-find
:::

**3.** *I'm fully prepared to talk to Alazun.*

::: details Show answer
`zuwen thagol vezuyol balazun.`

z-speaker | th-plan-atlas | v-tell | b-Alazun
:::

**4.** *I intend to say something untrue.* (just the direction)

::: details Show answer
`zuwen thagor venumul.`

z-speaker | th-plan-sketch | v-misstate
:::

**5.** *I plan for Azozon to write.*

::: details Show answer
`zazozon thagom varuyol.`

z-Azozon | th-plan-itinerary | v-write
:::

**6.** *I'm fully prepared to fight Alazun.*

::: details Show answer
`zuwen thagol dalazun vuvuvul.`

z-speaker | th-plan-atlas | d-Alazun | v-fight
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zuwen thagor danal vayebel.`

::: details Show answer
z-speaker | th-plan-sketch | d-book | v-see

*I intend to see a book; the details are open.*
:::

**2.** `zazozon thagol dabevol vumewel.`

::: details Show answer
z-Azozon | th-plan-atlas | d-pawn | v-find

*I'm fully prepared for Azozon to find a pawn.*
:::

**3.** `zuwen thagom vezuyol bazozon.`

::: details Show answer
z-speaker | th-plan-itinerary | v-tell | b-Azozon

*I plan to talk to Azozon.*
:::

**4.** `zalazun vuvuvul. xahom zuwen thagom vehohel.`

::: details Show answer
z-Alazun | v-fight . x-therefore | z-speaker | th-plan-itinerary | v-sit

*Alazun is fighting. Therefore, I plan to sit down.*
:::

**5.** `zuwen thagor dalazun vabuvul.`

::: details Show answer
z-speaker | th-plan-sketch | d-Alazun | v-punch

*I intend to punch Alazun; the details are open.*
:::

**6.** `zuwen thagol vozumul.`

::: details Show answer
z-speaker | th-plan-atlas | v-scream

*I'm fully prepared to scream.*
:::

#### Pick one {#beginner-pick-one}

**1.** *I intend to see a pawn.* (just the direction, details open) `zuwen thagor dabevol vayebel.` or `zuwen thagol dabevol vayebel.`

::: details Show answer
`zuwen thagor dabevol vayebel.`

z-speaker | th-plan-sketch | d-pawn | v-see

**-r** is a sketch, only the direction; **-l** would claim backups are ready.
:::

#### Fix it {#beginner-fix-it}

**1.** *I plan to walk.* <!-- lint: error -->`zuwen vagol vowurol.`

::: details Show answer
`zuwen thagom vowurol.`

z-speaker | th-plan-itinerary | v-walk

*Plan to* is PLAN on `/th/` before the verb, not a second verb.
:::
## See also

- How you know a forecast: [Evidentiality](/evidentiality#evidentiality)
- Autonomy as a sake: [Sake inventory](sakes.md#sake-inventory)
