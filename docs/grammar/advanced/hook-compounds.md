---
band: advanced
checkpoint:
  path: 112
  status: exists
  setting: a ferry slip
  introduces: >-
    Extra-noun **hook compounds** (citation keeps **-l** / **-m**, then the extra-noun hook; lemma is the citation;
    `/d/` landmark); **hook prefixes** (hook vowels + **`x`{data-form=form.wordMark.compoundSeam}** / **`mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam}** + stem, on `/ɡ/` `/z/` `/d/` `/b/` `/h/`)
  notes: >-
    Recycle extra-noun grid and abstract landmarks. Not same-role *including*. Not two-word `vowurol ul …`. Hooked
    joins are Advanced on `hooked-joins.md`
movedFrom:
  - from: /hooks.html#advanced
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
- table-source markers (3): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (scripts/lint-table-sources.ts, src/lint/table-sources.ts)
Sections named by data:
- #hook-compounds: 1 construction home, 1 interpreter class, 22 grammar row cites (src/grammar/)
- #hook-prefixes: 1 construction home, 1 rejection, 1 interpreter class, 17 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- hook-compounds.md
-->

# Cite plus a hook {#cite-plus-a-hook}

A hook can join a dictionary word in two ways. A hook compound fuses an extra-noun hook onto the end of a dictionary form to make one verb, such as *leave* from *walk* + *from*. A hook prefix writes a hook's vowels in front of a stem to make one describing word, such as *water-powered*.

### Hook compounds (cite + extra-noun hook) {#hook-compounds}
<!-- Agent summary: hook compound = a five-letter dictionary citation (root + its own `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) with an extra-noun hook fused on the end, no mid-word `x`{data-form=form.wordMark.compoundSeam} → one verb: `owurol` + `ul` → `owurolul` = leave. Every hook in the extra-noun grid fuses; the hook keeps its own ending (`owurolul` leave vs `owurolum` recede). In a clause add a role letter (`vowurolul`); the extra participant is an ordinary object `/d/`, not `/b/` (after a verb `/b/` is still a recipient): `zazozon dezahol vowurolul.` = Azozon leaves a station; the two words still say *walks from a station* (`zazozon vowurol ul blezahol.`). Which to use: two words = the verb is still *walk* and the station is an extra; fuse when the place or thing is what the act is done to → it is the object and the one word is the verb you look up (*leave*, not *walk from*). The fused word always splits as root (five letters) + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} + hook (`owuro` + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + `ul`). An abstract `/d/` keeps the hook's picture (`zazozon dabowum vowuroluel.` = gets through the crisis). Three-letter roots never fuse (*from a book* = `ul blanal`). Same-role *including* / *rather* / *instead* / *except* never fuse. The dictionary lists the citation (`owurolul`). Speech: the left ending starts the hook's syllable (*o-wu-ro-lul*). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hook-compounds | rows 6720f2573216 | prose 865cfd8540c7 | confirmed by agent 2026-12-21, prose unchanged
rows: 1 (src/grammar/hooks/joined.ts)
row word.family.hookCompound | word | allowed
  template: [word] ROOT:root ending:l|m HOOK:{parser.HOOK_EXTRA_NOUN}
  reads: label | key wordFamily:hookCompound
  prefer: realizer stemLabel
  also cites: hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, review-advanced.md#advanced-what-changes, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-compounds, hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes
  accept: zazozon dezahol vowurolul.
  teach: zazozon dezahol vowurolul. ; zazozon dezahol vowurolum. ; zalazun guoxowurolul. ; zazozon dabowum vowuroluel.
-->

English has single verbs for moving in relation to a place: *enter*, *leave*, *oppose*. In Ageben you build them from two pieces you already know: a dictionary word, and an [extra-noun hook](/extra-noun-hooks#extra-noun-intermediate), the short word such as `ul` *from* that brings in a `/b/` landmark. Write the hook onto the end of the dictionary word and the two **fuse** into one verb: *walk* + *from* is *leave*. Every hook in the extra-noun grid can fuse this way.

Take the left word with its own `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, then write the hook straight after it. There's no `x`{data-form=form.wordMark.compoundSeam} in the middle of the word.

```text
CITE + HOOK
owurol + ul → owurolul
```

The left word is the citation, with no role letter, because the same stem can take `/z/` or `/ɡ/` as well as `/v/`. The dictionary lists the fused word the same way (`owurolul`, not `vowurolul`):

> `owurolul`
>
> leave
>
> "leave" (the dictionary form)

In a clause, add a role letter to that citation (`vowurolul`). The two-word version still says *walks from a station*, with the station as a `/b/` landmark after the hook. Once you fuse, the station is the verb's ordinary object, so it takes `/d/`:

> `zazozon vowurol ul blezahol.`
>
> z-Azozon | v-walk | [from | bl-station]
>
> "Azozon walks from a station."

> `zazozon dezahol vowurolul.`
>
> z-Azozon | d-station | v-leave
>
> "Azozon leaves a station."

Don't carry the `b`{data-form=form.roleLetter.extraNoun} over from the two-word version. After a verb, a plain `/b/` word is still a recipient.

Both sentences fit the same walk, so choose by what the sentence is about. With the two words the verb is still *walk*, and the station is an extra: where the walking starts. Fuse when the place or thing is what the act is done to. It is then the object, the one word is the verb you look up (*leave*, not *walk from*), and that word can also be a noun or a describing word.

When the dictionary lists a fused verb, it means what its entry says; the two words always mean only the verb plus the hook. A three-letter root leaves you no choice: it takes the free hook, the hook written as its own word.

Fuse the hook with its own ending. `ul` is *from* and `um` is *away from*, so *walk* + `um` is a different verb:

> `zazozon dezahol vowurolum.`
>
> z-Azozon | d-station | v-recede
>
> "Azozon recedes from a station."

The left word is always a five-letter root from the dictionary. Three-letter roots never fuse, so a word that starts with one is never a hook compound. `anal` *book* has a three-letter root, so *from a book* is always the two words, `ul blanal`.

The left word keeps its own ending inside the fused verb, so you can always find the two pieces: the five letters of the root, its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} or `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, and then the hook (`owuro` + `l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} + `ul`). When you say the word, that ending begins the hook's syllable, so no consonant closes a syllable mid-word: `owurolul` is *o-wu-ro-lul*.

The table shows each hook fused onto *walk*. Its rows run in the grid's three groups: place (*in*, *on*, *at*), path (*toward*, *from*, *out of*, *through*), then purpose, means and opposition (*for*, *using*, *against*). As a memory aid, read each verb as *walk* plus its hook: *in* gives *enter*, *toward* gives *head for*, *out of* gives *exit*.

<!-- table-source: parser.EXTRA_NOUN_HOOKS column=Hook complete -->
| Hook | Free extra-noun | Fused `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | Fused `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, abstract `/d/` | Fused `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | Citation (from *walk*) |
|------|-----------------|--------------|------------------------------|--------------|------------------------|
| `al` / `am` | *in* / *amid* | *enter* | *enter a crisis* | *mill amid* | `owurolal` / `owurolam` |
| `ael` / `aem` | *on* / *over* | *mount* | *take up a policy* | *cover* | `owurolael` / `owurolaem` |
| `el` / `em` | *at* / *near* | *attend* | *attend to an issue* | *adjoin* | `owurolel` / `owurolem` |
| `oel` / `oem` | *toward* / *in the direction of* | *head for* | *head for a habit* | *orient* | `owuroloel` / `owuroloem` |
| `ul` / `um` | *from* / *away from* | *leave* | *leave a heritage behind* | *recede* | `owurolul` / `owurolum` |
| `ual` / `uam` | *out of* / *out from among* | *exit* | *get out of debt* | *pick out* | `owurolual` / `owuroluam` |
| `uel` / `uem` | *through* / *by way of* | *traverse* | *get through a crisis* | *relay* | `owuroluel` / `owuroluem` |
| `ol` / `om` | *for* / *used by* | *serve* | *serve a policy* | *have in use* | `owurolol` / `owurolom` |
| `aol` / `aom` | *using* / *by* | *wield* | *wield a tradition* | *channel* | `owurolaol` / `owurolaom` |
| `uol` / `uom` | *against* / *contrary to* | *oppose* | *oppose a policy* | *defy* | `owuroluol` / `owuroluom` |

The fourth column pairs the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} verb with an abstract object. An abstract object keeps the hook's picture, as on the [free hook](/extra-noun-hooks#abstract-landmarks), where the hook keeps the meaning it has with a place and the noun takes its abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} sense:

> `zazozon dabowum vowuroluel.`
>
> z-Azozon | d-catastrophe | v-traverse
>
> "Azozon gets through the crisis."

A concrete object goes in the same `/d/` slot:

> `zalazun dedudal vowurolol.`
>
> z-Alazun | d-tea | v-serve
>
> "Alazun serves tea."

Other roots fuse with a hook too: `vezuyoluol` *contradict* is *tell* fused with *against*.

**Compare with:** same-role *including* / *rather* / *instead* / *except* never fuse. They are always separate hook words. A [dictionary compound](/compounds#dictionary-compounds) like *doorbell* joins two content roots with a join letter; a hook compound joins a citation to an extra-noun hook.

### Hook prefixes (hook + `x`{data-form=form.wordMark.compoundSeam} + stem) {#hook-prefixes}
<!-- Agent summary: hook prefix = role letter + an extra-noun hook's vowels + `x`{data-form=form.wordMark.compoundSeam} + stem + ending → one word for something that stands in that relation to the stem (the hook's landmark): `guoxuvuvul` = anti-fighting, `gaoxowulal` = water-powered. Plain `x`{data-form=form.wordMark.compoundSeam} = the hook's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} reading; `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} right before `x`{data-form=form.wordMark.compoundSeam} = its `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, a looser version of the `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} relation (for a place, the zone; extra-noun-hooks) (`gexohahal` at the house vs `gemxohahal` near the house; `guomxawulol` = contrary to the wind). Stem ending = the stem's own sense: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract (`gomxegayal` group-owned vs `gomxegayam` community-held). One word → describes a noun, fills any noun role, can be a dictionary word. Role letter as on any content word: `/ɡ/` a property, `/z/` `/d/` `/b/` someone or something in that relation (`zuoxuvuvul` = an opponent of fighting), `/h/` how the clause stands to the stem (`hoexohahal` = houseward). Stem may be an ordinary compound (`guoxohahaxowurol`) or a hook-compound citation (`guoxowurolul`). Label reach goes after the stem (`guoxuvuvuthul`); `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the whole word (`zuoxuvuvul vowurol. zuoxuvuvur vezuvel.`). Dictionary citation has no role letter (`uoxuvuvul`). Speech: `x`{data-form=form.wordMark.compoundSeam} starts the stem's first syllable (*guo-xu-vu-vul*); in `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam} the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} closes the hook's syllable (*guem-xo-hol*). Free hook keeps the landmark as its own word, which a later word can point back to (`zeyel zar uol bloduvul vowurol.`); the prefix makes one word for a kind, with no landmark to point back to (`zuoxoduvul vowurol.`). Which to use: free hook when the landmark needs anything of its own (a describing word, a number, a later word pointing back to it); prefix when the bare stem says enough and the relation should be one word. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #hook-prefixes | rows 8ed0d11f7cfb | prose 3a7e3333ce89 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/hooks/joined.ts)
row word.xFamily.hookPrefix | word | allowed
  template: [word] PoS:g|z|d|b|h HOOK:ao|ae|oe|ua|ue|uo|a|e|o|u seam:x|mx ROOT:root ((x:x ROOT:root))* reach:tha|the|tho|thu|thao|thae|thoe|thua|thue|thuo? ending:l|m|n|r plural:x?
  reads: label | key xFamily:hookPrefix
  also cites: hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes
  accept: zazozon guoxuvuvul.
  teach: zazozon guoxuvuvul. ; zazozon gexohahal. ; zazozon gemxohahal. ; zuoxuvuvul vowurol. ; zazozon vowurol hoexohahal. ; zuoxuvuvul vowurol. zuoxuvuvur vezuvel. ; zalazun guoxuvuvuthul.
row hookPrefixSlot | word | open | rejects hookPrefixSlot
  slot: g|z|d|b|h
  note: No reading yet. A hook prefix names a stance toward its stem, and on `/v/` the verb would have to say which act carries that stance (opposing, campaigning, refusing), which the hook does not tell; the others have no guess yet (a degree of opposition? a stance word for *as an opponent*? a topic or call by stance?).
  also cites: hook-compounds.md#hook-prefixes, hook-compounds.md#hook-prefixes
  accept: zazozon guoxuvuvul.
  teach: zazozon guoxuvuvul. ; zuoxuvuvul vowurol. ; zazozon vowurol hoexohahal.
  reject: zazozon vuoxuvuvul.
-->

English builds describing words from a relation and a thing: *anti-war*, *indoor*, *transoceanic*, *water-powered*. In Ageben you write one word: the role letter, then the vowels of an extra-noun hook, then `x`{data-form=form.wordMark.compoundSeam}, then a stem, then the ending. The stem is the hook's landmark, and the word names something that stands in that relation to it. `guoxuvuvul` is *against fighting* as one word: `g`{data-form=form.roleLetter.adjective}, the `uo`{data-form=form.vowelSeries.closeBack} of `uol` *against*, `x`{data-form=form.wordMark.compoundSeam}, then `uvuvul` *fight*. (cue: read `x`{data-form=form.wordMark.compoundSeam} as *plus*, the hyphen in *anti-war*)

> `zazozon guoxuvuvul.`
>
> z-Azozon | g-against-x-fight
>
> "Azozon is anti-fighting."

> `zahaval gaoxowulal.`
>
> z-ship | g-using-x-water
>
> "The ship is water-powered."

A free hook needs its own `/b/` word after it. With the prefix, the relation and its landmark are a single word, so that word can describe a noun, fill any noun role, and become a dictionary word.

Plain `x`{data-form=form.wordMark.compoundSeam} spells the hook's `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} reading. The hook's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is a [looser version](/extra-noun-hooks#extra-noun-stacked-vowels-and-loose-m) of its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} relation (for a place, the zone), and to spell it you write an `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} right before the `x`{data-form=form.wordMark.compoundSeam}. It's the same `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} that turns `uol` into `uom`. The two prefixes differ the way the free hooks do, so watch the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} in this pair:

> `zazozon gexohahal.`
>
> z-Azozon | g-at-x-house
>
> "Azozon is at the house."

> `zazozon gemxohahal.`
>
> z-Azozon | g-near-x-house
>
> "Azozon is near the house."

The same `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} makes `guomxawulol` *contrary to the wind*, headed into it:

> `zazozon guomxawulol.`
>
> z-Azozon | g-contrary-to-x-wind
>
> "Azozon is headed into the wind."

The stem keeps its own sense choice: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for the concrete sense, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the abstract one. Read it the way an [abstract landmark](/extra-noun-hooks#abstract-landmarks) reads after a free hook, where the hook keeps the meaning it has with a place. `gomxegayal` is *group-owned*, and the same root with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} gives `gomxegayam` *community-held*.

The two tables list the prefixes with a concrete and an abstract stem each, first with plain `x`{data-form=form.wordMark.compoundSeam} and then with `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam}. To spell a prefix, take the free hook, leave its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} unwritten or keep its `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, and add `x`{data-form=form.wordMark.compoundSeam}. Both tables run in the hook grid's order: the place hooks first (`al`, `ael`, `el`, or their `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} partners), then the path hooks (`oel`, `ul`, `ual`, `uel`), then purpose, means and opposition (`ol`, `aol`, `uol`).

<!-- table-source: parser.EXTRA_NOUN_HOOKS column=Hook -->
| Hook | Prefix | Concrete stem | Abstract stem |
|------|--------|---------------|---------------|
| `al` *in* | **`…ax…`** | `gaxohahal` *indoor* | `gaxabowum` *mid-crisis* |
| `ael` *on* | **`…aex…`** | `gaexohalal` *seagoing* | `gaexonam` *on-policy* |
| `el` *at* | **`…ex…`** | `gexohahal` *at the house* | `gexobevam` *at issue* |
| `oel` *toward* | **`…oex…`** | `goexohahal` *houseward* | `goexuzebum` *habit-forming* |
| `ul` *from* | **`…ux…`** | `guxohahal` *from the house* | `guxuzobam` *heritage-derived* |
| `ual` *out of* | **`…uax…`** | `guaxowulal` *out of the water* | `guaxaram` *debt-free* |
| `uel` *through* | **`…uex…`** | `guexohalal` *transoceanic* | `guexabowum` *crisis-spanning* |
| `ol` *for* | **`…ox…`** | `goxohahal` *household* | `goxonam` *pro-policy* |
| `aol` *using* | **`…aox…`** | `gaoxowulal` *water-powered* | `gaoxogarem` *tradition-based* |
| `uol` *against* | **`…uox…`** | `guoxohalal` *sea-facing* (a seawall) | `guoxonam` *anti-policy* |

<!-- table-source: parser.EXTRA_NOUN_HOOKS column=Hook -->
| Hook | Prefix | Concrete stem | Abstract stem |
|------|--------|---------------|---------------|
| `am` *amid* | **`…amx…`** | `gamxohalal` *mid-ocean* | `gamxabowum` *crisis-era* |
| `aem` *over* | **`…aemx…`** | `gaemxohalal` *over the ocean* (a flight) | `gaemxonam` *policy-covered* |
| `em` *near* | **`…emx…`** | `gemxohahal` *near the house* | `gemxobevam` *problem-adjacent* |
| `oem` *in the direction of* | **`…oemx…`** | `goemxohahal` *facing the house* | `goemxuzebum` *habit-leaning* |
| `um` *away from* | **`…umx…`** | `gumxohahal` *away from the house* | `gumxuzebum` *habit-shedding* |
| `uam` *out from among* | **`…uamx…`** | `guamxegayal` *picked from the group* | `guamxegayam` *community-drawn* |
| `uem` *by way of* | **`…uemx…`** | `guemxohol` *bridge-routed* | `guemxawulom` *influence-routed* |
| `om` *used by* | **`…omx…`** | `gomxegayal` *group-owned* | `gomxegayam` *community-held* |
| `aom` *by* | **`…aomx…`** | `gaomxorahol` *road-borne* | `gaomxonam` *policy-channeled* |
| `uom` *contrary to* | **`…uomx…`** | `guomxawulol` *headwind* | `guomxonam` *off-policy* |

The role letter gives the word's role, as on any content word:

| Role letter | The word names | Example | English |
|-------------|----------------|---------|---------|
| `/ɡ/` | a property: in that relation to the stem | `goxogobem` | *body-positive* |
| `/z/` `/d/` `/b/` | someone or something in that relation | `zuoxuvuvul` | *an opponent of fighting* |
| `/h/` | how the clause stands to the stem | `hoexohahal` | *houseward* (of the movement) |

The examples so far use `/ɡ/`, where the word names a property. With a noun letter it names someone or something in that relation:

> `zuoxuvuvul vowurol.`
>
> z-against-x-fight | v-walk
>
> "An opponent of fighting walks."

As an object the same word takes `/d/`: `zazozon duoxuvuvul vayebel.` is *Azozon sees an opponent of fighting*. With `/h/` it says how the clause stands to the stem. Here the walking is houseward:

> `zazozon vowurol hoexohahal.`
>
> z-Azozon | v-walk | h-toward-x-house
>
> "Azozon walks houseward."

The stem doesn't have to be a single root. It may be an ordinary compound (`guoxohahaxowurol` *against walking in houses*) or a [hook compound](#hook-compounds) citation:

> `zalazun guoxowurolul.`
>
> z-Alazun | g-against-x-leave
>
> "Alazun is against leaving."

[Label reach](/label-seams#reach-vowels), the mid-word `th`{data-form=form.wordMark.reachSeam} and reach vowel that say how much of a person's scenes a label covers, goes after the stem, as on any word:

> `zalazun guoxuvuvuthul.`
>
> z-Alazun | g-against-x-fight-th-episode
>
> "Alazun is against fighting this time."

And `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resumes the whole word, so the second sentence here points back to the same opponent:

> `zuoxuvuvul vowurol. zuoxuvuvur vezuvel.`
>
> z-against-x-fight | v-walk . z-←against-x-fight | v-sleep
>
> "An opponent of fighting walks. That opponent sleeps."

A common hook prefix can enter the dictionary as a citation, with no role letter (`uoxuvuvul`). When you say the word, `x`{data-form=form.wordMark.compoundSeam} begins the stem's first syllable (`guoxuvuvul`, *guo-xu-vu-vul*). With `mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam}, the `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} closes the hook's syllable (`guemxohol`, *guem-xo-hol*).

**Compare with:** the free hook keeps the landmark as its own word: `zeyel zar uol bloduvul vowurol.` is *someone against the duel walks*, and a later `boduvur` points back to that duel. The prefix makes one word for a kind: `zuoxoduvul vowurol.` is *an opponent of dueling walks*, with no landmark to point back to. So use the free hook when the landmark needs anything of its own: a describing word, a number, or a later word that points back to it. Use the prefix when the bare stem says enough and you want the relation as one word, to describe a noun, to fill a noun role, or to name a kind of person or thing.

### Practice {#advanced-practice}

Short drills for Advanced. Try each item before opening **Show answer**. Each fused verb is a citation plus a hook from the extra-noun grid (*walk* + *from* is *leave*), and each hook prefix is the hook's vowels, **`x`{data-form=form.wordMark.compoundSeam}** or **`mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.wordMark.compoundSeam}**, then a stem.

**Setting:** a ferry slip

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *ship* | `ahaval` | 🚢 |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *walk* | `vowurol` |
| *anchor* | `awul` |
| *boat* | `ubaval` |
| *guard* | `agayul` |
| *fog* | `ovulul` |
| *ocean* | `ohalal` |

#### English → Ageben {#advanced-english-to-ageben}

**1.** *Azozon leaves a boat.*

::: details Show answer
`zazozon dubaval vowurolul.`

z-Azozon | d-boat | v-leave
:::

**2.** *Alazun heads for the anchor.*

::: details Show answer
`zalazun dawul vowuroloel.`

z-Alazun | d-anchor | v-head-for
:::

**3.** *The ship is transoceanic.*

::: details Show answer
`zahaval guexohalal.`

z-ship | g-through-x-ocean
:::

#### Ageben → English {#advanced-ageben-to-english}

**1.** `zalazun dovulul vowurolul.`

::: details Show answer
z-Alazun | d-fog | v-leave

*Alazun leaves the fog.*
:::

**2.** `zahelan vowurol hoexahaval.`

::: details Show answer
z-Ahelan | v-walk | h-toward-x-ship

*Ahelan walks shipward.*
:::

**3.** `zalazun guoxagayul.`

::: details Show answer
z-Alazun | g-against-x-guard

*Alazun is anti-guard.*
:::

#### Pick one {#advanced-pick-one}

**1.** *Azozon enters the ship.* `zazozon dahaval vowurolal.` or `zazozon bahaval vowurolal.`

::: details Show answer
`zazozon dahaval vowurolal.`

z-Azozon | d-ship | v-enter

A fused verb takes its extra participant as an ordinary object, `/d/`; after a verb, `/b/` is a recipient.
:::

**2.** *Ahelan is anti-guard.* `zahelan guoxagayul.` or `zahelan uol blagayul.`

::: details Show answer
`zahelan guoxagayul.`

z-Ahelan | g-against-x-guard

The prefix makes one word for that kind; a free hook after the noun would keep the guard as a separate landmark.
:::
