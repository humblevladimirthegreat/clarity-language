# Generate translation drills

Executable editor policy: add or replace end-of-stage checkpoints on learner grammar pages without using **morphology** the learner has not been taught. Checkpoint **content** roots follow the [core vocabulary](../translation-exercises.md#core-vocabulary) and the [setting](../translation-exercises.md#checkpoint-setting).

**How to invoke.** Point here and name a grammar file (or one stage). No extra prompt is required:

- *Execute [drill-generation.md](drill-generation.md) to generate the drills for `joins.md`.*
- *… for `docs/grammar/beginner/questions.md` Intermediate.*
- *… for core Beginner* (already exists — skip unless asked to replace).

This page owns the **path allowlist** policy (each page's entry, with its checkpoint's [setting](#settings), sits in the page's front matter), **example root bank**, item counts, **generation procedure**, and the [level review](#level-review) procedure. Drill *shape* (spoiler template, decision items, bank, house names, [checkpoint setting](../translation-exercises.md#checkpoint-setting)) stays in [translation-exercises.md](../translation-exercises.md). Stages: [learning-levels.md](../learning-levels.md#cross-doc-path). Example prose: [grammar-docs.md](../grammar-docs.md). Grammar pages must **not** link here.

| Task | Load it with `npm run -s procedure -- drill-generation <task>` when you |
|------|------|
| `write-checkpoint` | write, top up or replace the checkpoint that ends a grammar sitting |
| `write-level-review` | write or replace a level's review page |
| `edit-allowlist` | add or change a page's checkpoint allowlist entry, other than the entry of a checkpoint you are writing |
| `review-drills` | review the drills a page already has |

## Execute
<a id="execute"></a>
<!-- when: task=write-checkpoint -->

Run these steps in order. Stop if a step says stop.

### 1. Resolve the target

Parse the user’s file/stage from their message. Accept `joins`, `joins.md`, `docs/grammar/beginner/joins.md`. Optional stage word: **Beginner** / **Intermediate** / **Advanced**.

| Target | Action |
|--------|--------|
| One grammar file, no stage | Generate **every missing** checkpoint for that file (its [allowlist](#allowlist) rows), **Beginner then Intermediate then Advanced** |
| One file + one stage | Generate **only** that stage’s checkpoint |
| Several files or “all pages” | Work through them in [path](../learning-levels.md#cross-doc-path) order, one file at a time |
| No file | List the [generate](#allowlist) files that still lack a checkpoint, and the drill-coverage findings from the lint. Stop |
| Drill-coverage lint findings | Add 1–3 items to the existing checkpoint that use the named family; keep its setting and bank. On a [legacy](../translation-exercises.md#legacy-checkpoints) checkpoint, add translation items in its existing format |
| **Replace** a checkpoint | Convert it whole to the current [template](../translation-exercises.md#template) (`### Practice`), following steps 3–6 |
| A file whose [allowlist](#allowlist) rows are all **skip** | Say it is skipped and why. Stop |

Edit **only** the target `docs/grammar/<band>/<file>.md` page(s), including their allowlist entry (`checkpoint.status` and `checkpoint.setting` in the front matter, [settings](#settings)), the `core` cells of the lexicon CSVs for roots this checkpoint introduces, and links to a renamed checkpoint anchor. Do not edit other policy, other grammar pages, `AGENTS.md`, or other meta unless the user asked to change the policy.

### 2. Look up the checkpoint

Read the page's [allowlist](#allowlist) entry, its `checkpoint` front matter. ``npm run allowlist -- --band <band>`` prints the band's rows as a table. A run that packs with `scripts/checkpoint-pack.mjs` already has them in its pack.

| Status | Action |
|--------|--------|
| **skip** | Do not add a checkpoint. Continue to the next stage if the target was the whole file |
| **exists** | Leave it unless the user said **replace**. Continue |
| **generate** | Add the checkpoint if the heading is missing. If `### Practice` or a legacy `### Translation practice` already sits at the end of that stage, treat as **exists** |

### 3. What you may read

**Allowed**

- This file (procedure, [settings](#settings), example root bank, leak index), and the page's allowlist entry
- [translation-exercises.md](../translation-exercises.md) (principles, [checkpoint setting](../translation-exercises.md#checkpoint-setting), template)
- [grammar-docs.md](../grammar-docs.md#house-cast) (house people)
- [glosses.md](../glosses.md#house-cast) (name glosses — not needed inside spoilers)
- **This sitting only** of the target file (`band:` on the file) plus the page title / **Needs:** line
- Worked examples **inside that stage** (gold corpus for **morph** packaging, not for checkpoint verbs)
- `data/lexicon-published.csv` (and overlays / compounds CSVs) to certify a setting English gloss has a published stem
- `npm run core-vocabulary -- --for <page>.md:<band>`, to pick **New words** and **Review**. Take review roots from the top of that list unless the setting needs others. It throws on a page with no `### Practice` yet, so on a new checkpoint run it only to re-check after you add the heading

**Do not open** later path files or later stages of this file for item ideas. Do not browse the lexicon for roots the items will not use, beyond the core column.

If this stage’s own examples leak a later form (e.g. MAY + **`yem`** before core Intermediate), **do not copy the leak**. Use a legal recycle form instead.

### 4. Recycle vs introduce

Every **morph** (role letter, ending, closed special, join vowel, speech act, …) in every spoiler must be one of:

1. This row’s **Introduces** (most items must *test* these)
2. This row’s **Recycle** set ([how recycle is computed](#recycle))
3. A closed punctuation / speech act already in recycle (`yel`, omitted **`yal`**, `.`)

Every **content** root (published lexicon or compound lemma, house names included) must be a row in this checkpoint’s **New words** or **Review**, and its English in the item must match that row. A root in this stage’s worked examples still needs a row. Overlay words need a row only when the drill English is that word.

Count content roots against the [core vocabulary](../translation-exercises.md#core-vocabulary): at most **5** whose `core` cell names this checkpoint (**New words**), at least **3** introduced earlier (**Review**). House names, `SELF`, specials, the nine sake roots, and overlay words do not count. Take new roots from the core list in order. To pull a later core root forward, or to bring in a root with an empty `core` cell, set its `core` cell to this checkpoint's anchor; it then counts as new. A core root that this checkpoint no longer uses but still names in `core` moves to the next checkpoint that uses it. A new root must also be at least 3 checkpoints of its level from any core root that differs from it only in the middle vowel ([look-alikes](../translation-exercises.md#look-alikes)); `npm run core-vocabulary -- --look-alikes` suggests fixes. A swapped word must still make sense in each item, so rewrite any item it turns false or odd.

Every bank row must be used by at least one item. `build` checks both directions by root, not spelling: a row covers other roles, full-root resumes, role compounds, and viewpoint-lateral anchors on the same root, and a short resume counts through its antecedent.

If you cannot certify a token, drop the item. Do not guess from English. Do not invent stems.

**Must not use** (unless the row lists it under Introduces or Sibling OK):

- Any **morph** whose [first-taught](#leak-index) checkpoint is **later** than this one
- Same-slot **sibling** Introduces ([slots](#slots))
- *I* / *you* (`zuwen` / `zawan`) before pronouns.md Beginner. From there on they are fine. Before it, *I* only as a greeting with the **`SELF`** name slot ([first person](../grammar-docs.md#house-cast))
- Foreign `PoS<…>ENDING` unless this stage is teaching loans / spans
- Intermediate / Advanced speech-act twins (`yam` / `yem` / `yom` / `yum`), **`gl-`**, sentence linkers, nested **`blarl`**, unless recycle includes **core Intermediate**

### 5. Write the checkpoint

Place **`### Practice {#<band>-practice}`** at the **end of the sitting**, immediately before `## See also` / end of file. Do not insert after every H3. Do not add a second checkpoint in the same sitting unless the allowlist row says **split**.

Follow the [template](../translation-exercises.md#template). Lead: *Short drills for Beginner/Intermediate/Advanced. Try each item before opening **Show answer**.* Next line: **Setting:** one place or occasion. Then the **New words** and **Review** tables ([vocab table](../translation-exercises.md#vocab-table)): house names and `SELF` sit in New words on their first checkpoint and in Review after. House-person **English** is *Azozon* / *Alazun* / *Ahelan*, not `*grace* (name **Azozon**)`. Pick a setting **not already named** in a **Setting** cell ([settings](#settings), [unique globally](../translation-exercises.md#checkpoint-setting)); write the same phrase into this page's allowlist row when you add or replace, and mark the row **exists**. The setting must show in the items ([principle 12](../translation-exercises.md#principles)). Teaching examples stay on the [example root bank](#root-bank); do not rewrite them to match the drill. When a bank row's English is not its citation kind (*see*, *sit*, *tell*), the root bank gives the cell's form and cue: pull it with `npm run -s procedure -- drill-generation#root-bank`.

*S* is the number of `###` headings in the band above the checkpoint, not counting Practice. Count every such heading, including a short recap, a Compare-with, and a section that only adds overlay or vocabulary rows. Do not count only sections that home a construction. Sitting length is headings: a new `###` is a new bite, whether it is a large table or a recap. The cap is **room**, not a target ([principle 6](../translation-exercises.md#principles)): write only as many items as the band needs. Coverage already requires each family once; extra headings do not require extra items. A sitting past 10 taught sections splits first ([sitting length](#sitting-length)).

| Band kind | Per translation direction | Decision items |
|-----------|---------------------------|----------------|
| Beginner or Intermediate | 3 to **max(6, ⌈S / 2⌉ + 2)**, at most 10 | 2 to **max(3, ⌈S / 4⌉)**, at most 5 |
| Advanced, or a thin generate row | 3 to **max(4, ⌈S / 2⌉ + 1)**, at most 8 | 2 to **max(2, ⌈S / 4⌉)**, at most 4 |

Small and median bands stay at 3–6 / 2–3. Level reviews keep their own rule.

Both directions. Spoilers = Ageben or **loose** free English plus a visible morph line in the spoiler ([translation-exercises.md](../translation-exercises.md#template)). Add **Also correct:** where a learner is likely to write a legal variant. Omit recoverable **`yal`**. House names in English prompts (*Azozon waits*). Test the decision this stage taught; package it in the setting, not as a clone of the walk/sleep teach line ([principles](../translation-exercises.md#principles)). Aim the [decision items](../translation-exercises.md#item-types) at the stage's main decision. Every construction family taught in the band, parser-built or data, needs at least one item in this checkpoint (either direction), unless the allowlist row is **skip**.

When replacing a legacy checkpoint, retarget its `core` cells and any links to `#<band>-translation-practice` (such as the ones on [translation-exercises.md](../translation-exercises.md)) to `#<band>-practice`.

#### Sitting length
<a id="sitting-length"></a>

A sitting past **10** taught sections is too long. Split that **job** onto a sibling grammar page, each a full sitting with its own checkpoint. One band per file (peel with `npm run peel-band`); sibling splits by job when *S* > 10 still apply. Do not add an allowlist **split** row (a second checkpoint on the same sitting) unless one page must stay together. Do not add an H3 to a sitting already at 10 without splitting first. Which headings may share a sitting at all: [what one sitting holds](../grammar-docs.md#one-sitting). `npm run page-lines` counts a page's lines and each taught H3's span: headings are the split rule; line counts show whether a few long H3s are carrying the sitting.

### 6. Self-check, then lint
<!-- when: task=write-checkpoint, write-level-review -->

Run the [review checklist](#review) on your own spoilers, and `npm run core-vocabulary` for this checkpoint's new and review counts. Parse each **Pick one** form, **Fix it** correction, **What changes** sentence, and **Also correct:** variant with `node scripts/parse.mjs`, and compare each variant's morph reading to the main answer. Then run `npm test` (it checks `core` cells) and `npm run build`. The build fails when a family taught in a page band (parser-built or data) is not used by that band’s checkpoint. If it fails, fix it in the same file (usually slash-joined emphasis: write `*a* / *b*`, not `*a*/*b*`).

Reply with: which checkpoints you added, replaced, or skipped, the new and review root counts, and any item you dropped because a form was not in recycle.

## Level review
<a id="level-review"></a>
<!-- when: task=write-level-review -->

One level per agent, once every stage checkpoint of that level is a `### Practice`. Shape and rules: [level reviews](../translation-exercises.md#level-reviews).

1. **Target.** The level's review file ([review.md](/review), `review-intermediate.md`, `review-advanced.md`): `### Practice {#<band>-practice}`, last in that sidebar group. Add the file to that group in `docs/grammar/.vitepress/lib/reading-order.json`, and to the review sentence in [introduction.md How to learn](../../grammar/introduction.md#how-to-learn).
2. **Read.** Each stage checkpoint of the level in path order (`npm run core-vocabulary` lists them), its [allowlist](#allowlist) `introduces` (``npm run allowlist -- --band <band>`` prints the band's rows), and the teaching section that owns its main decision. Do not open later levels.
3. **Vocabulary.** `npm run core-vocabulary -- --for review.md:beginner` (or `review-intermediate.md:intermediate` / `review-advanced.md:advanced`); prefer the roots unused longest. Every root goes under **Review**.
4. **Write.** One item per checkpoint, in path order within each H4, aimed at the page's main decision with words and packaging its checkpoint did not use. Choose the item type per page to meet the mix; end every answer with its **Rule:** link.
5. **Check.** Parse every form as in [step 6](#6-self-check-then-lint), then `npm test` and `npm run build`. The build fails on a missing or wrong **Rule:** link, an uncovered page, the counts, a **New words** row, and any form taught after the level.

## Recycle
<a id="recycle"></a>
<!-- when: task=write-checkpoint, review-drills -->

Drills depend on **what has been taught**, not on other files’ drill text.

| This checkpoint | Recycle |
|-----------------|--------|
| **Beginner** at path *N* | All **Introduces** from **Beginner** [allowlist](#allowlist) rows with a **smaller** path number — except [same-slot siblings](#slots) |
| **Intermediate** at path *N* | All **Beginner** Introduces on the beginner path (productive pages), **plus** **Intermediate** Introduces with a **smaller** path number, except [same-slot siblings](#slots) |
| **Advanced** at path *N* | That Intermediate recycle, **plus** this file’s Intermediate Introduces, **plus** Advanced Introduces with a **smaller** path number, except siblings |

**Needs:** lines on the grammar page always add those forms to Recycle (comparatives Beginner → joins Beginner rank joins; causation Beginner → core extra nouns + **`darl`**).

Honor [teach now; don’t preview later](../grammar-docs.md#teach-now-dont-preview-later) inside Beginner: a Beginner checkpoint must not use that file’s Intermediate / Advanced, or a later peer’s Beginner.

### Same-slot siblings
<a id="slots"></a>

Path items joined with `·` are **co-located**, not ordered. Do **not** recycle a sibling’s **Introduces** unless the row’s **Sibling OK** column lists it (the page already teaches that contrast).

| Slot | Files |
|------|--------|
| 8 | `pronouns.md` · `plurality.md` |
| 12 | `hooks.md` · `restrictors.md` |
| 15 | `numbers.md` · `digitless-exponents.md` · `measures-and-percent.md` · `very-and-slightly.md` · `comparatives.md` · `causation.md` |
| 16 | `sakes.md` · `feelings.md` · `intention.md` · `knowing.md` · `roles.md` · `compounds.md` |

Later path numbers **may** recycle both siblings (e.g. joins Beginner may use pronouns **and** plurality Beginner).

## Settings
<a id="settings"></a>
<!-- when: task=write-checkpoint, edit-allowlist, review-drills -->

Every stage checkpoint's **Setting:** phrase is the `setting` of its page's [allowlist](#allowlist) entry. Uniqueness is **global**: no two checkpoints may share a named setting (same occasion under a different article or synonym counts). A **skip** entry has no `setting` and does not occupy a name.

When you **replace** a checkpoint, pick a phrase no other checkpoint uses, put it on the grammar page, and update the page's `checkpoint.setting`. House names are not a setting.

[Level reviews](../translation-exercises.md#level-reviews) have no setting and no allowlist entry. Practice blocks on the recipe track hold settings too: before you pick a new phrase, check it against their table (`npm run -s procedure -- drill-generation#recipe-track-settings`).

The build checks this (`checkpoint-inventory` in `npm run lint:ageben`): every sidebar sitting has an allowlist entry, and every page with one is a sitting or an orientation page; an **exists** entry's `setting` matches the page; **skip** has no `### Practice` and gives a reason in `notes`; **generate** fails until the checkpoint is written; and no two checkpoints share a setting (a leading *a* / *an* / *the* and case do not count; synonyms are yours to catch).

### Recipe track
<a id="recipe-track-settings"></a>
<!-- when: task=review-drills -->

Practice blocks on `say-*.md` pages are recipe-track blocks, not stage checkpoints. **Practice** is the block's H3 id. A block that holds items moved out of a stage checkpoint keeps that checkpoint's setting and names the stage file in **From**; any other block needs a setting no checkpoint or block uses. New track practice follows the same drill principles; its allowlist is the recipe's **Needs:** sections.

| File | Practice | Setting | From |
|------|----------|---------|------|
| `say-amounts.md` | `#amounts-comparing-practice` | a weighing room | `comparative-arity.md` |
| `say-amounts.md` | `#amounts-snapshot-practice` | a talent contest | `stance-bars.md` |
| `say-people-places.md` | `#people-pointing-back-practice` | a radio booth | — |
| `say-people-places.md` | `#people-as-for-practice` | a waiting room | `longer-chains.md` |
| `say-people-places.md` | `#people-handles-practice` | a hospital ward | `proper-names.md` |
| `say-people-places.md` | `#people-literal-practice` | a code review | `span-nesting.md` |
| `say-questions.md` | `#questions-joins-practice` | a quiz show | — |
| `say-reasons.md` | `#reasons-causation-practice` | a chemistry lab | — |
| `say-reasons.md` | `#reasons-plans-practice` | a delayed departure board | — |
| `say-reasons.md` | `#reasons-knowing-practice` | a film archive | `universality.md` |
| `say-reasons.md` | `#reasons-feelings-practice` | a harbor office | — |
| `say-tense.md` | `#tense-practice` | a train station | — |

## Example root bank
<a id="root-bank"></a>
<!-- when: task=review-drills -->

Default people: [house cast](../grammar-docs.md#house-cast) — `zazozon` / `zalazun` / `zahelan` (`azozo` / `alazu` / `ahela` + **-n**). Morph: `z-Azozon` / `z-Alazun` / `z-Ahelan`.

**This table is for worked examples** on grammar pages (and for morph leak checks when a teach line uses these stems). **Checkpoints do not default to it.** Checkpoint content comes from the [setting](../translation-exercises.md#checkpoint-setting) plus house names.

Tokens here are **stems for matching** (path allowlist / leak checks). Learner bank cells on a checkpoint use [citations or the inflected form the row teaches](../grammar-docs.md#citation-in-tables). Do not copy `(**-m**)` from this **Sense** column into learner **English**. Checkpoint **English** is the uninflected published lemma for that cell (literal, metaphor, or packed role English); inflected drill prompts (*running*) are fine. When English is not the citation kind, the Ageben cell is the in-clause word and the **New words** cue names the citation sense: *see* → `vayebel` / `` `ayebel` *eye* ``; *sit* → `vehohel` / `` `ehohel` *chair* ``; *tell* → `vezuyol` / `` `ezuyol` *speech* ``; *therefore* → `xahom` / `` `ahol` *east* ``; *however* → `xezem`; *although* → `thezem` (NP *despite* is the same `/th/` word + `/b/` noun); *whereas* → `hezem`; *so-that* → `thovam` (NP intended *for* is the same `/th/` word + `/b/` noun); *meanwhile* → `xugorom`; *haste* → `hadurom` / `` `adurol` *dash* ``; *quietude* → `halozum`; *volume* → `wugowum`; *topic* → `hehugol`. *because* / *inside* already list the `/h/` word (`thahum`, `hegugem`). Do not inflect a row whose English is still the citation kind (`*dog*` stays `odozel`; *next clause* stays `ohel`).

| Root | Sense in examples |
|------|-------------------|
| `azozo` / `alazu` / `ahela` | names **Azozon** / **Alazun** / **Ahelan** |
| `odoze` | *dog* |
| `ogoze` | *cat* |
| `ana` | *book* |
| `ohaha` | *house* |
| `eguge` | *inclusion* / *inside* (**-m**) |
| `obulo` | *blue* |
| `erulo` | *red* |
| `elaze` | *size* / *big* |
| `ugowu` | quiet → *volume* (**-m**) |
| `owuro` | *walk* |
| `eruvo` | *run* |
| `ezuve` | *sleep* |
| `ezuyo` | *tell* (`vezuyol`; citation *speech*) |
| `aruyo` | *write* |
| `ozuye` | *sing* |
| `ayebe` | *see* (`vayebel`; citation *eye*) |
| `ehohe` | *sit* (`vehohel`; citation *chair*) |
| `aduro` | *haste* (`hadurom`; citation *dash*) |
| `darl` | *that-clause* |
| `ahu` | *because* (**-m** on `/th/` `/ɡ/`) |
| `ebe` | *only if* (**-m** on `/th/` `/ɡ/`) |

A teach line may add roots that already appear in that stage’s worked examples (e.g. `alede` *apple*, `eduda` *tea*, `oguda` *coffee*, `amahu` *challenging*, `ugo` **IDENTITY**). Checkpoint tables list **setting** roots instead, even when a teach line used *walk*.

## Allowlist
<a id="allowlist"></a>
<!-- when: task=edit-allowlist -->

Each sidebar sitting, and each orientation page, says whether it has a checkpoint in its own front matter, under `checkpoint` beside `band` ([page front matter](../grammar-docs.md#page-skeleton)), so the cluster that edits a page owns its entry:

```yaml
checkpoint:
  path: 5
  status: exists
  setting: a waiting room
  introduces: Complex chaining
  notes: >-
    Top up the existing checkpoint: …
```

- `path`: the number on the [cross-doc path](../learning-levels.md#cross-doc-path); left out for an orientation page.
- `status`: **exists** = do not overwrite; **generate** = to write (the build fails until it exists); **skip** = no checkpoint, with the reason in `notes`.
- `setting`: the checkpoint's [setting](#settings); left out for **skip**.
- `introduces`: what this checkpoint may *test*. [Recycle](#recycle) is computed from path + [slots](#slots), plus the sibling notes.
- `notes`: sibling-OK notes, what not to test, and a **skip** reason. Write a long one as a folded block (`>-`).

`npm run allowlist` prints every entry as one table per band group, Beginner (with the orientation pages) and then Intermediate and Advanced, in reading order; `--band` and `--status` filter it. Every reader of the allowlist (the lint, `verify`, `scripts/checkpoint-pack.mjs`, `npm run peel-band`) goes through its one loader, `src/lint/allowlist.ts`.

## Leak index
<a id="leak-index"></a>
<!-- when: task=write-checkpoint, review-drills -->

First-taught checkpoint for **morphology** agents leak most often. If this checkpoint’s path/stage is **earlier**, the form is illegal. Content roots for a [setting](../translation-exercises.md#checkpoint-setting) are not in this table.

| Form | First taught |
|------|----------------|
| House names, SVO, omit **`yal`**, **`yel`/`yol`/`yul`**, vocative (`yalazun`) | `clause.md` Beginner |
| Means / likeness / exchange / proxy hosted pairs | `relations.md` Beginner |
| `/x/` linker after `.` | `speech-moves.md` Beginner |
| **`darl`**, *because* **`thahum blarl`** | `dependents.md` Beginner |
| Named citation greeting (`azozon.`) | `word-endings.md` Beginner |
| Conversation-length bid **`…xan` / `…xon` / `…xen` / `…xun`** on a citation or vocative | `conversation-length.md` Intermediate |
| **`gl-`** | `left-bound-adjectives.md` Beginner |
| **`yam`/`yem`/`yom`/`yum`** as a *speech-act* system | `firm-soft.md` Beginner |
| Locative relations | `locative-relations.md` Intermediate |
| Of-relations (`gobom` / `gadam` / `gulom` / `gaham`) | `of-relations.md` Intermediate |
| Hosted *as-of* (`henam` / `hunom`) | `as-of.md` Advanced |
| Remaining `/x/` linkers | `sentence-linkers.md` Intermediate |
| Result **`hahom blarl`**; time hinges on a noun | `more-hinges.md` Intermediate |
| Stand-in vowels, pointing back **-rth** | `stand-in-vowels.md` Intermediate |
| Lexicalized stand-ins (`varn` / `vaern`) | `stand-in-roles.md` Advanced |
| Nested **`blarl`** | `nested-dependents.md` Advanced |
| **-l** / **-m** / **-n** as a *choice* on a citation | `word-endings.md` Beginner |
| Whole-stem **-r** and role pointers; **`uwe`/`awa`/`aya`** | `pronouns.md` Beginner |
| Associative **-x** | `plurality.md` Beginner |
| **IDENTITY** `gorel` | `predication.md` Beginner |
| Phrase joins, **`zal`/`zam`/`zol`**, negation **`u`** | `joins.md` Beginner |
| Fill-ask join **-r** (`zar` / `var` / `xar`); polar **`yuol`/`yael`** as the *system* | `questions.md` Beginner |
| Fill-ask role blanks (`gar`, `har`, `el blar`, `om blar`, `hewem blar`, `thahum blar`) | `fill-ask-jobs.md` Beginner |
| Blank in a dependent | `fill-ask-roles.md` Intermediate |
| Topic pronoun **`alen`**; `/x/` introduce / return / clear | `topic.md` Intermediate |
| `el blar` *somewhere*; `em bluwen` *here* | `here-there.md` Beginner |
| Resume hooks (`er` / `ar` / `aor`) | `in-clause-hooks.md` Intermediate |
| Front **-m** / **-r** (`am`, `er` *Anyway*); stacked discourse (`aol` / `ael` at the front) | `discourse-hooks.md` Intermediate |
| Extra-noun stacks (`ael` / `aol`) | `extra-noun-hooks.md` Beginner |
| Whose (`om`) | `social-ties.md` Beginner |
| Social ties (`gamayam`) | `social-ties.md` Beginner |
| Extra-noun hook compounds (`owurolul`) | `hook-compounds.md` Advanced |
| Hook prefixes (`guoxuvuvul`, `gamxohalal`) | `hook-compounds.md` Advanced |
| Hooked joins (`zexual blohahal`, `huxal blozulul`) | `hooked-joins.md` Advanced |
| **`hal`/`hual`/`har`** | `restrictors.md` Beginner |
| Span brackets / `<>` | `spans.md` Beginner |
| spelled counts / ordinals / `gral` (no shorthand) | `numbers.md` Beginner |
| Digitless blanks (`grar`); exponents; bare OoM; `Ne0` (ones place); group separator | `digitless-exponents.md` Intermediate |
| Digitless exponents / hyperbole / zero×exp | `special-values.md` Advanced |
| Dated channel, signed offset (`thevum blugorum grugel`) | `dated-channel.md` Intermediate |
| Hair time offsets on a channel (`blruwul`, `blrawum`) | `special-values.md` Advanced |
| From the end (`#-`); stacked markers | `stacked-markers.md` Advanced |
| SHARED scale comparatives | `comparatives.md` Beginner |
| Causal hinges *if* / *only if* / *iff* (`thohem` / `thebem` / `thewum`) | `causation.md` Beginner |
| Fault endings on *because* (`thahul` / `thahur`) | `fault.md` Beginner |
| **CAUSE** **`ewo`** / **`thewom`** | `cause.md` Intermediate |
| Value **`tha`/`thu`** on **sake** roots | `sakes.md` Beginner |
| Ability **`xa`/`xe`/`xo`/`xu`** on **non-need** hosts | `can-and-cant.md` Beginner |
| **MAY** **`thomam`** | `knowing.md` Beginner |
| Role **`waz`/`wad`/`wab` ROOT** | `roles.md` Beginner |
| Prescription **`the`** (values) | `ought-for-a-sake.md` Beginner |
| Motive **`tho`** (values) | `for-a-sake.md` Intermediate |
| LIVE / MEMORY | `knowing.md` Beginner |
| Label reach seams | `label-seams.md` Beginner |
| Evidentiality | `evidentiality.md` Intermediate |
| Holder | `holder.md` Intermediate |
| Contrary to **`uom`** + a stance | `contrary-to.md` Intermediate |
| already / still / not yet / no longer | `already-still-yet.md` Beginner |
| RESIDUE / FORMER | `residue-and-former.md` Intermediate |
| MIRATIVE | `mirative.md` Intermediate |
| NOTIONAL | `notional.md` Intermediate |
| A side of a facing person | `viewpoint.md` Intermediate |
| Acting as on `/h/` | `role-parts.md` Intermediate |
| Digit-string labels / clock / calendar time | `digit-strings.md` Beginner |
| Measure phrases / percent | `measures-and-percent.md` Intermediate |
| Ranges (people, days, numbers) | `ranges.md` Intermediate |
| Clause sequence **`xan`** | `clause-sequence.md` Beginner |
| List verb **`van`** | `list-verbs.md` Intermediate |
| Join-relation **`gan`** | `join-relations.md` Intermediate |
| **PLAN** | `intention.md` Beginner |
| **DECISION** | `want-and-decide.md` Intermediate |
| Emotion compose | `feelings.md` Intermediate |
| Thanks / sorry (lone `/th/` met; unmet + `bl-`) | `thanks-and-sorry.md` Beginner |
| Say words (`hwuvam`, consent) | `permission-consent.md` Intermediate |
| Numbered alternatives | `measures-and-percent.md` Intermediate |
| PLAN bar (`thagom zol`) | `bars.md` Intermediate |
| Sake bars (`thudatham zoel`) | `bars.md` Intermediate |
| Channel bars (`thubom zol`) | `bars.md` Intermediate |
| FORMER, ABIL, REQUIRE, attitude bars; a channel bar's `/b/` | `stance-bars.md` Advanced |
| `NUM x ROOT` numeric prefix (`zrawaxolamal`, `zragexezuyol`) | `numeric-derivation.md` Advanced |
| Channels on a generalization | `usually-vs-must.md` Advanced |

**`yel`** yes/no with a house-name subject is core Beginner. **`yel zar …`** fill-ask is questions Beginner (needs joins unspecified **-r**).

## Review
<a id="review"></a>
<!-- when: task=write-checkpoint, write-level-review, review-drills -->

Use this after generating, or when asked only to review a file’s drills.

For each spoiler token family:

1. **Morph** tokens: **Introduces**, **Recycle**, or this stage’s examples. Content tokens: a row in **New words** or **Review** (legacy: **Roots used here**). Else **fail**. A bank row no item uses → **fail**. Missing from the [example root bank](#root-bank) is **not** a fail for checkpoint content.
2. Check [leak index](#leak-index) for **morphology**: first-taught later than this checkpoint → **fail**. Content roots are not leak-indexed.
3. [Same-slot sibling](#slots) novelty not in **Sibling OK** → **fail**.
4. English *I* / *you* (`uwen` / `awan`) on a page earlier in the path than pronouns.md → **fail**. A greeting or bid with the **`SELF`** slot is fine anywhere from word-endings Beginner on.
5. Most items test **this** stage’s decision, not a prior quiz → else rewrite.
6. Missing morph in a translation item, or morph that only repeats loose English when it should have been omitted → **fail**.
7. Unassigned cells from [unassigned-reserved.md](../unassigned-reserved.md), or a form `npm run unassigned-rows -- --taken FORM` finds in a reservation row → **fail**.
8. No **Setting** line, the phrase matches any **other** **Setting** cell ([settings](#settings), including synonym / article variants), or the [allowlist](#allowlist) row's cell was not updated → **fail** (when replacing or generating; do not fail a pre-policy checkpoint until replace).

Converted (`### Practice`) checkpoints only:

9. More than **5** new core roots, or fewer than **3** review roots, or a new root out of core order without its `core` cell moved → **fail**.
10. A **New words** row with no **Cue**, a **Review** row with one, a **Same root as** column, or a non-citation **Ageben** cell whose cue does not name the citation sense → **fail**.
11. Fewer than half the items in a translation direction use a root or situation of the setting → **fail**.
12. A **Pick one** form or **Fix it** correction that does not parse, a **Pick one** pair that differs in more than this stage's decision, a **Fix it** error no learner would make (or a rejected spelling with a reading in [unassigned-reserved.md](../unassigned-reserved.md)), or a **What changes** pair with an untaught morph → **fail**.
13. An **Also correct:** variant whose morph reading differs from the main answer → **fail**. A likely variant (reordering, omitted recoverable word, resume form) that is missing → rewrite.
14. A decision item with the same proposition as a translation item → **fail**.

[Level reviews](../translation-exercises.md#level-reviews) only:

15. An item that misses its page's main decision, or repeats a proposition from that page's checkpoint → rewrite.
16. A **Rule:** link to a section that does not teach the decision the item tests → **fail**.

## Related meta
<!-- when: task=write-checkpoint, write-level-review, review-drills -->

| Page | Owns |
|------|------|
| [translation-exercises.md](../translation-exercises.md) | Placement, principles, decision items, [core vocabulary](../translation-exercises.md#core-vocabulary) rules, [checkpoint setting](../translation-exercises.md#checkpoint-setting) (global unique setting), template and bank |
| [learning-levels.md](../learning-levels.md) | Bands and cross-doc path |
| [grammar-docs.md](../grammar-docs.md) | Learner prose, house cast |
| [glosses.md](../glosses.md) | Morph / free English (teaching lines, not spoilers) |
| [unassigned-reserved.md](../unassigned-reserved.md) | Unused-slot inventory — do not drill; `npm run unassigned-rows -- --taken FORM` checks a form against the reservation rows |
| `grammar-gaps.md` | Untaught helper jobs — do not drill open rows as if taught |
