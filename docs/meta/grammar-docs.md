# Grammar doc content and teaching (for learners)

What belongs in Ageben **grammar docs** under **`docs/grammar/`**, and how to organize it for learners. Applies **only** to that folder (not to `meta/`, `examples/`, or `backlog/`). For wording, voice, and sentence-level style, see [doc-style.md](doc-style.md). Each subsystem is taught on its own page (one-clause grammar: [clause.md](/clause); hosted relations: [relations.md](/relations); dependents / continue: [dependents.md](/dependents)), and its rules are the [grammar rows](grammar-tables.md)', which cite those pages; this page standardizes **pedagogy and content** only.

Grammar pages must **not** link to or mention `meta/` or any other folder outside `grammar/` — only peer links inside `grammar/`. Editors follow this page, [doc-style.md](doc-style.md), [learning-levels.md](learning-levels.md), and [translation-exercises.md](translation-exercises.md) privately. Which page holds each kind of material: [what belongs where](#what-belongs-where).

| Task | Load it with `npm run -s procedure -- grammar-docs <task>` when you |
|------|------|
| `write-page` | lay out a page, a sitting or a section under `docs/grammar/`: its skeleton, its heading order and its stage shape |
| `write-prose` | write or reword the teaching text of a section |
| `write-examples` | add or change an example, or put any Ageben in a code span |
| `write-cues` | write a cue, or fill a **Cue** column |
| `write-tables` | add or reshape a learner table |
| `add-links` | add or move a link, or name another section or page in a section |
| `place-content` | decide which page, sitting or track holds a piece of material, or whether a sitting earns its place |
| `write-agent-summary` | write a section's agent summary, or change what a section teaches, since its summary changes in the same edit |
| `change-page-shape` | rename a heading or its id, reshape a table or reword practice that code reads, or add code that reads grammar pages |

## Dual role
<!-- when: task=write-page, write-prose, place-content -->

Each grammar page is both the **cited text** of its subsystem's rules (the [grammar rows](grammar-tables.md) quote it) and **learner text**. Prefer teach-first structure over inventory-first dumps in **Beginner** ([Beginner stage shape](#beginner-stage-shape)). Later stages may complete a paradigm as a table ([later-stage shape](#later-stage-shape)); if Advanced dwarfs Beginner, split the file. Unassigned or unused-slot inventory stays in [unassigned-reserved.md](unassigned-reserved.md); a reason to keep a form out stays in [design-decisions.md](design-decisions.md); speculative features stay in [TODO.md](../../TODO.md) — never in a grammar page appendix. Grammar pages teach **assigned readings only**. Do not ship a form as “reserved,” “not used,” or “or reserved,” and do not keep a **Reserved forms** heading whose job is to fence unused phonotactics. *This spelling already has job X* (e.g. a time-code host) is a positive rule — say the job, not “reserved.” If the learner must not build a shape, omit it; if they might invent it *now*, one [Compare with](#compare-with) sentence is enough — never a leftover-slot inventory.

## Present the current language only
<a id="present-the-current-language-only"></a>
<!-- when: task=write-prose -->

Write as if this is the only version of Ageben the reader will ever see. There is **no** backwards-compatibility duty in learner-facing prose: not for English labels, not for Ageben spellings. State the rule as it is now, with the current term and the **current published spelling**, and fix outdated prose in place: no prior wordings, renamed labels, “used to be called…” or “formerly…” redirects, no superseded root, hyphenated PoS or dual spelling, and no correction trails, changelogs or former-name parentheticals.

The learner should never need the editing history of the docs or of the lexicon.

### One current heading, one current id
<a id="one-current-heading"></a>
<!-- when: task=change-page-shape -->

When you rename a section, **change the heading and the id to the current name**, then retarget every in-repo link. Do **not** keep the old heading text, and do **not** leave a silent `<a id="old-slug">` so former URLs still work. There is no fragment-compatibility duty: `### Right-close fence` with `#right-close`, and no extra `<a id="left-fence">` under it.

**Test:** an unused `<a id="…">` whose name is a former heading is leftover. Delete it. One canonical id per concept, matching the **current** ordinary name (`speech-act`).

### Unique ids on a page {#unique-ids}
<!-- when: task=write-page, change-page-shape -->

Every heading id and `<a id>` on a grammar page is unique. `lint:ageben` fails on a repeat. Never rely on VitePress's `-1` / `-2` suffixes, and never link to one. When heading text must repeat (`### Practice` on each stage), pin a distinct id on each with `{#id}`. To give a heading a stable short id, pin it on the heading (`### Right-close fence {#right-close}`); do not add an `<a id>` that repeats the heading's own id.

A construction's registry anchor (its row's `taughtAt`, else the row's first cite; [`registry.ts`](../../src/grammar/registry.ts)) is always a **heading** id, never an `<a id>` inside a section: the anchor names the home section that the [learning-order check](learning-levels.md#learning-order-check) measures against.

### Omit denials of former constructions
<a id="omit-former-construction-denials"></a>

If a pairing, slot, or word order existed only in an earlier draft of the docs or the language, **omit any sentence whose job is to say it is gone**. A new learner never saw that version. Naming the absence teaches the old system.

| Smell | Why it fails | Prefer |
|-------|--------------|--------|
| “on the right, not a matching word on the left”; “English *both A and B* still uses this ono closer” | Only makes sense if they knew left fencing | Items, then the join (`A B zam`) |
| “not a mid-chain extender”; warning `A zam B` / `A vol B val C` | Only if they knew infix joins | The legal nest: `A B vol C val` |
| “still X; it is not a sixth marker / fourth umbrella / new vowel job” | Corrects a withdrawn proposal | Date is digit-string `_` + `oe`; **-n** names a titled frame |

**Test:** would a reader who never saw a previous version invent that wrong shape from *this page* and from English? If the only reason to mention the hole is an old doc, delete the sentence. Keep a [Compare with](#compare-with) beat only when the live sibling (or an English false friend they would type *now*) is the mix-up.

## No process or corrective leftover
<a id="no-process-or-corrective-leftover"></a>
<!-- when: task=write-prose -->

Headings, leads, and asides must make sense to someone who never saw an earlier draft, agent note, or maintainer instruction.

**Strip or rewrite** anything whose job is to correct the *writer* rather than teach the *learner*:

| Smell | Why it fails | Prefer |
|-------|--------------|--------|
| Parentheticals like “(actual words)”, “(real orthography)”, “(not the hyphenated form)” | Corrects a past habit; empty for learners | The plain heading or rule |
| “Don’t write X anymore” / “agents must…” / “in examples we now…” | Process note | State the allowed form only |
| “Foreign roots are banned except…” as a lecture | Sounds like a policy fight | Show the loan / span pattern once, with an example |
| Apologies, changelog asides, “for historical reasons” | Meta about the doc | Current rule + example |
| Scare-quotes or scare-emphasis on the “real” way | Implies a fake competing system | Neutral wording |
| “House rules,” “metalanguage / inventory tables,” “parsers accept both” | Maintainer dialect; audience is tooling | Learner writing/speech preference in ordinary words |
| Titles or leads that name **parser families**, “the parser must…,” “parser cue” | Tooling is not the reader | How a *reader* tells the shapes apart |

**Test:** if you delete the phrase and a new learner loses no meaning, delete it. If the only audience for a sentence is a future editor, keep it out of the visible body: [unassigned-reserved.md](unassigned-reserved.md), a [follow-up](../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups), a PR, this meta page, or an [HTML comment](#html-comments) next to a local exception — not learner-facing prose.

## Which tool, not which owner
<a id="which-tool-not-which-owner"></a>
<!-- when: task=write-prose -->

State the **positive** rule: which form to use for which English job. A “not Y” spends attention on a shape they are told not to build; most of those exist to correct a writer habit, not teach a reading.

Do not say a reading **stays on** another section, page, or subsystem — that is fencing for writers (“don’t reassign this”), not a cue for readers. Same family as ownership fences (“this page owns / does not own X”) — [teach now; don’t preview later](#teach-now-dont-preview-later). This meta page may still use *stay* in editor English (*inventory stays in unassigned-reserved.md*). Grammar-page prose should not.

**A contrast earns a place only when all three hold:** the learner would use the wrong form for **this** English *now* (English false friend, or an Ageben sibling they already met — `-x` vs **`aya`**, classification vs **`IDENTITY`**, free `g+e` vs `+exROOT`, join **-r** vs content **-r**); both forms appear with a real example; and the beat fits in one or two labeled sentences after this form’s example. Search, the sidebar, and **See also** already list related pages. Do **not** catalog siblings “in case they look them up,” expand a mix-up into a related-forms table, or restate the other doc.

**Skip the negative when:** they would not invent the wrong form (editor-hygiene pairs like hyphenated PoS, ~~`z-ugobo`~~); it only restates the positive (“write ono token” already implies no hyphen); or a section would get a ritual **Not this** column with nothing decisive to say. A strong positive example is enough when there is no sibling to compare.

| Prefer | Avoid (unless the trap is real) |
|--------|----------------------------------|
| Write **prefix + root + ending** as one token: `zazozon` | “…as ono token — **no hyphen** after the PoS letter” |
| Who you address sits at the start of the speech move, before the sentence body | “Vocatives **do not** appear mid-clause” *with no learner reason to try that yet* |

### Compare with and the other starters {#compare-with}
<!-- when: task=write-prose, write-tables -->

Mark the one mix-up so it is easy to scan. Use **one** of these four starters (bold, then a colon), then **use X for Y** and one peer link. Do not invent other labels (`Trap:`, *Near miss:*, “Do not confuse…”, “Not to be confused with…”). The body after the starter still teaches the split. Do not follow the label with a filename alone.

| Starter | When |
|---------|------|
| **Compare with:** | Default. The sibling they already met, and would reach for *now* for this English. |
| **For *X*, use:** | One English false friend. Put the English they typed in the *X* slot (*because / if*, *I think*). |
| **Related form:** | Same test, softer tone: they would pick the neighbor, but you are not stressing a clash. |
| **Not the same job as:** | Same slot or similar shape, different English job — they would treat them as interchangeable. |

| Prefer | Avoid |
|--------|--------|
| **Compare with:** *if* / *because* use the hinges above. | Sufficient / necessary / *if* / *because* **stay on** the joins. Exceptionlessness **stays on** the fence. |
| **For *could be*, use:** [MAY](/knowing#may) (`oma`). This inventory is *how you know a world-claim*. | First-person *could be* **stays** MAY. |
| **Related form:** packaging a list uses [joins](/joins) (`zal` / `val` / `xal`, …). | Phrase joins stay on joins.md; VP and clause joins go in join-across-roles.md. |
| **Not the same job as:** [PLAN](/intention#plan-predict) (map grain). This mood marks **pick firmness**. | Intention map grain **stays PLAN**. |

Place the labeled beat **after** the worked example for this form, not in the page lead. The lead says what **this** form does. **At most two** labeled beats per teach block. A third sibling is not a table — omit it; the learner can open that page.

Do **not** add an **Ageben · Use** (or English-bundle) table whose rows are other subsystems. An **Ageben · Use** table is only for **this** form’s own cells (this mood’s endings, this join series, this page’s vowel map). Add a **Not this** column only when several rows of *this* table share real confusables — never by default, never as a peer catalog.

| Smell | Verdict |
|-------|---------|
| Boilerplate disclaimers: “X is a **root choice**, not `xa`/`xu` polarity”, “plural **-x** stays unused on `/h/` `/w/`”, “there is no dedicated root”, “not a fourth vowel/role/join”, “**Not won’t:** …” | Delete. State what the form does instead |
| **Trap tables** (“Not this (real traps)”, “Traps worth ono look”, “Keep these for other jobs”) and **related-form Ageben · Use** catalogs | Delete from body. One starter plus an example of each form they would mix up *now* |
| Inline **`Trap:`** / **“Trap:”** / *Near miss:* / “Do not confuse…” / “Not to be confused with…” | Punitive or quiz warning. Use one of the four starters |

## Cues live in tables
<a id="cues-live-in-tables"></a>
<!-- when: task=write-cues, write-tables -->

Do not append free-text `**Cue:**` or `**Mnemonic:**` paragraphs after a table (that leftover is editor layout). Put each row’s memory aid in a **Cue** column. For tables whose rows come from a vowel series, **Cue** shows how **`a`** / **`o`** / **`e`** / **`u`** maps to that row (the **cell cue**). Metaphor emoji may serve as the visual cue, consistent with published-root conventions.

A **fit cue** is a different job: one affirmative sentence in the series lead that says why this series reuses that parent’s leftover-logic or cell logic, plus a short gloss on the [vowels](/cheat-sheets/vowels) cheat-sheet tree. It must tell this parent from the near-miss parent. Do not put fit cues in Cue columns, and do not use a cell slogan that would also fit the near-miss parent as the hang sentence.

If a page has several such tables, give each its own **Cue** column; never summarize the whole series once in prose and leave later tables bare. Column names and what may sit in **Cue**: [Cues](#cues-columns).

## Empty or pointless stages
<a id="empty-stages"></a>
<!-- when: task=place-content, write-page -->

**Omit** a later sitting (no file) when it would only recap, list unused slots, bounce, or remind. Recap tables, unused-slot lists, “reminder” restatements of earlier stages, and Design-notes dumps do **not** earn a sitting. Fold anything still needed into the last sitting that actually teaches, or drop it. Rare, stylistic, singing, speech-edge, overlay sense-form, hyperbole, and stacked-number inventory still belong in Advanced ([gates](learning-levels.md#gates)); do not invent an Advanced sitting when that gate is not met.

Do **not** keep a heading whose only job is to say there is nothing here. Learners skip missing sittings on the [cross-doc path](learning-levels.md#cross-doc-path). Material that did not make a sitting belongs in [unassigned-reserved.md](unassigned-reserved.md) or an [idea](../../.runner/node_modules/story-runner/docs/ideas.md), not in a stub appendix on the page.

**Bounce notes are empty stages.** Do not open a sitting with only “nothing here / come back when you are ready for Intermediate / this page is Advanced.” Omit the unused sitting. A page with `band: intermediate` or `band: advanced` is fine; it lives in that sidebar group. Do not duplicate the same recap (“house rules,” writing-style bullets) in a later sitting just to fill Advanced. Do not leave a band H2 on a sitting.

## What one sitting holds
<a id="one-sitting"></a>
<!-- when: task=write-page, place-content -->

A grammar file is one sitting. A heading may stay on the page only when it passes every **hard test**. **Signals** do not decide by themselves; they tell you which page to run the tests on first. Tests are per `###` (Practice and See also do not count).

**Hard tests**

| # | Test | Passes when | On failure |
|---|------|-------------|------------|
| 1 | **One band** | Every H3 passes the same [gate](learning-levels.md#gates) | Peel the slice that fails (`npm run peel-band` / `peel-headings`) |
| 2 | **One axis** | The page is grouped by **one English job** (its H3s are forms a learner picks between for that job, e.g. *how you know*) **or** by **one form family** (one host slot or series and its readings, e.g. join vowels). Each H3 belongs on that axis | Move the off-axis H3 to the page that owns its job or its form family |
| 3 | **Title covers it** | The one-line job under the title is true of every H3, with no *and also*. An *and* in the title joins a choice set or opposites (*thanks and sorry*, *can and can't*), never two jobs | Retitle to the narrower job and peel the rest |
| 4 | **Connected** | Each H3 after the first uses, extends, or is chosen against an earlier H3 on the page | An H3 that neither uses nor is used by the rest is its own job: peel it |
| 5 | **Choice sets stay together** | Two forms a learner must pick between for the same English, in the same band, sit on the same page | Move the later one beside the earlier, or (across bands) give it one [Compare with](#compare-with) line |
| 6 | **One setting** | One everyday [setting](procedures/drill-generation.md#settings) can host a natural checkpoint item for every H3 | The H3 that needs a different scene is usually a different job: retest 2–4 |
| 7 | **Room** | At most **10** H3s ([sitting length](procedures/drill-generation.md#sitting-length)) | Split by job onto a sibling, each a full sitting |
| 8 | **Teaches** | Every H3 homes a form, reading, or rule the learner uses now | Recap, unused-slot inventory, bounce, design notes, and applications do not stay: [empty stages](#empty-stages), [what belongs where](#what-belongs-where), [recipe track](#recipe-track) |

**Lower bound.** A sitting gives each thing it teaches its own H3, so the page outline lists them: each form, reading, or rule the learner tells apart, with its own worked example. A single-H3 sitting is fine only when it teaches one thing and earns its own checkpoint. Do not merge two sittings to fill a page; merge only when both are the same job on the same axis, the merge passes 1–8, and neither URL is a Beginner parent.

**Signals** (from `npm run page-lines -- --sittings --headings`)

- Teach lines well past the band's other sittings, or one H3 carrying most of the page: check 2 and 4 before trimming prose.
- A heading named after a different topic noun than the title (a page-within-a-page): check 2 and 3.
- An H3 whose examples need no other H3 on the page: check 4.
- Practice items that cluster on a few H3s while others get none: check 6.
- A sitting with one H3: check whether it teaches more than one thing ([lower bound](#one-sitting)).

When a test fails, peel or move by heading ([how to apply](learning-levels.md#how-to-apply)); never fix a failure by renaming headings so they look like one job.

## Page skeleton
<a id="page-skeleton"></a>
<!-- when: task=write-page -->

1. **Title + one-line job** — the English job this page teaches (learner-facing). Sibling links only when the learner will reach for that form *now* — [Compare with](#compare-with), not “this page owns / does not own” fencing.
2. **Needs** (optional) — **rare.** Use only when the page is late and the dependency is not obvious from the [cross-doc path](learning-levels.md#cross-doc-path) (e.g. causation → extra nouns + **`darl`** from core Beginner; comparatives → rank joins). Label as `**Needs:**` with one short link line. Do **not** ritualize “core Beginner; word-endings Beginner” on every page.
3. **One sitting, one band** — front matter `band: beginner | intermediate | advanced` on the file; no `## Beginner` (etc.) H2 on a sitting. Sittings live under `docs/grammar/{beginner,intermediate,advanced}/`; public URLs stay `/grammar/<page>.html`. Assign the band with the [gates](learning-levels.md#gates). Include an Advanced sitting only when the Advanced gate applies ([empty or pointless stages](#empty-stages)). Later sittings of the same topic use a **job title** (the slice’s first real H3), not the topic name again.
4. Inside each stage: **concept → English job → Ageben shape → one consequence → 1–3 examples → (optional contrast) → full table if needed**. Cue in the same block or in the **Cue** column, not as the lead. Inside **Beginner**, H3 order is **dependency order for this page’s job** ([Beginner stage shape](#beginner-stage-shape)), not inventory order. On clause pages that is building a clause; citation notes are last (or already taught on [word-endings.md](/word-endings)). Later stages: [Intermediate and Advanced stage shape](#later-stage-shape). [Explain before you slogan](doc-style.md#explain-before-you-slogan).
5. Optional **See also** at the end — a few precise related forms only; no long link walls in the lead (and no lead preview of later peers — [teach now; don’t preview later](#teach-now-dont-preview-later)).

**Page front matter.** A grammar page's YAML front matter holds `band` and two editor keys, which the site build drops from the page data it ships, so no learner sees them.

- `checkpoint`: the page's checkpoint allowlist entry, with `path`, `status`, `setting`, `introduces` and `notes`; [the allowlist](procedures/drill-generation.md#allowlist) says what each holds.
- `movedFrom`: a list of what now lands on this page. Each entry has `from`, the retired route (`/coordination.html` for a retired page, `/causation.html#intermediate` for a retired fragment), and, for a fragment, `to`, the id it lands on, or no `to` for the page top. A retired page's entry may carry a `note`. `npm run move-heading`, `npm run peel-headings` and `npm run peel-band` write the entries, and [site redirects](site-redirects.md) says what the build makes of them.

Front matter that orients (psychological purpose / limits / benefit tour — [purpose.md](../grammar/purpose.md); grammar design / how to learn — [introduction.md](../grammar/introduction.md)) is not a learning stage; its wording rules are in [orientation-style.md](orientation-style.md). Reading order lives in the path / sidebar — not repeated as Prerequisites.

## Teach in this order
<a id="teach-in-this-order"></a>
<!-- when: task=write-page -->

| Order | Content |
|-------|---------|
| 1 | What you can *do* (English job) |
| 2 | The Ageben shape (minimal pattern) |
| 3 | A **cue** so the form sticks (Beginner; [cues](#cues-columns)) |
| 4 | Worked example(s) |
| 5 | [Compare with](#compare-with) — **only the form they would use for this English** |
| 6 | Inventory / edge cases |

Do not open a **Beginner** section, or a later-stage H3 that teaches a **new English job**, with a complete paradigm table. Tables come after the pattern is usable. An H3 whose only job is to **finish a series already taught** may open with a short pointer and the table ([later-stage shape](#later-stage-shape)).

### Required before optional
<a id="required-before-optional"></a>

Within a page, material every learner needs comes before material they may skip. An optional section says it is optional in its first sentence. Space follows importance: an optional feature, or the instructions for a drill, should not take more of the page than the required teaching around it. When it does, shorten it or move the detail to the page that owns the tool.

## Explaining for a newcomer
<a id="newcomer"></a>
<!-- when: task=write-prose, write-examples -->

A stage page or a recipe page is read by someone meeting its forms for the first time, and it must leave them able to use each form after one read. Stating a distinction is not enough for that reader: they need to see it at work. So run these tests on every teaching H3, and let them set the page's length; there is no length cap. A newcomer needs more examples and contrasts, not a chattier voice, so the prose stays as literal as the [tone](doc-style.md#tone) guidelines require.

- **Show each distinction.** Every distinction the H3 draws gets a contrast: the same sentence both ways. Say what to watch for before the pair. Add a sentence after it only for what the glosses and translations don't show.
- **Use every form.** Each form in a table appears in an example, or in a sentence that explains it. A row the prose never touches is a row the reader skips.
- **Explain the near miss with an example.** Where the obvious English reading is wrong, say what the near miss is and how to tell the two apart. A bare denial (*the urge is not a plan*) says what to avoid, not how to tell.
- **Say the default, and when to leave the form out.** Say which form to use when the reader cannot tell which fits, and where the form is unnecessary, wherever the page or the page that owns the subsystem states it.
- **Give a long list a shape.** After an inventory of more than about five rows, give the reader a grouping or a pattern to learn it by. Never tell the reader they need not memorize it: a form is only useful once it comes to mind as you speak.
- **Restate what you point back to.** A link back to an earlier section also says its idea in plain words, in a clause, so a reader who has forgotten it still follows. That clause is a reminder, not a recap.

These are checks on the finished section, not parts every section must contain. One sentence can pass several of them, and a test the table or an example already passes needs no prose of its own. A section that answers each test with a paragraph says the same thing five times ([say it once](doc-style.md#say-it-once)).

The rows state the rules and the page teaches them, so explaining never changes the language:

- **Nothing new.** The prose adds no form, reading, rule, exception or default. Every rule it states is already on the page or on the page that owns that subsystem. When an explanation needs a point that no page states, leave it out and log it as a grammar gap in a [follow-up](../../.runner/node_modules/story-runner/docs/backlog.md#follow-ups).
- **Claim only what is shown.** The build parses the examples, not the sentence around them. So say of a whole group (*any noun*, *the same endings as*, *just like*) only what the section's examples show, or what a [claim](grammar-tables.md#claims) shows by trying every word of the group. When an example shows one word and there is no claim, say it of that word. When a word breaks the claim, the sentence names the exception.
- **Structure stays.** Contrasts, near misses and new examples go inside the H3 that teaches the form, and the H3 count never grows for them. Headings, ids, Practice and See also stay as they are; Claritish lessons, which give each confused pair its own H3, are the exception ([Claritish newcomer tests](claritish-style.md#newcomer)).
- **Examples stay within reach.** A new example parses, carries a morph gloss line per [glosses.md](glosses.md), uses the [house cast](#house-cast), and uses only constructions taught on its page or earlier in reading order (check a draft with `node scripts/parse.mjs --check-lexicon --at PAGE#ID` before splicing it; the order is the unit arrays in [reading-order.ts](../grammar/.vitepress/lib/reading-order.ts)). On a recipe page, that means the sections its **Needs:** line links. Keep every existing example; the page's [read-by block](#read-by-blocks) names the ones tools read.

Orientation pages, [terminology.md](../grammar/terminology.md), tool pages and cheat sheets teach no forms, so they take the [tone](doc-style.md#tone) guidelines without these tests.

## Tool pages
<a id="tool-pages"></a>
<!-- when: task=write-prose -->

A tool page ([Inspect](../grammar/inspect.md), and any page built around a component) says only what its controls cannot: what the tool is for, how it reads its input, and keys or input syntax no control shows. What a control does goes in its label and its hover text (`title`), never in page prose, a table row or a note beside it; a control whose label is not enough gets hover text, not a sentence. Cut a sentence that restates a label, a placeholder or hover text, or that says what using the tool shows at once.

## Agent summaries
<a id="agent-summaries"></a>
<!-- when: task=write-agent-summary; runs=lint:agent-summaries -->

The explanation is written for people. An agent that needs only a section's rules reads them from one HTML comment directly under the section's heading, which the site does not show. An agent can then read the rules of a whole page, or a whole band, without its prose.

```md
### MAY {#may}
<!-- Agent summary: `oma` + ending as a /th/ stance word = MAY, "could be so"; default `thomam`. No /th/ word → reported as happening. Claims only: no reading on commands, requests, prohibitions. … -->
```

- **Where they go.** A heading gets at most one summary, and it sits on the line directly under the heading (under the `<a id>` line, when there is one).
  - **Stage pages:** every H3, except Practice and See also.
  - **Recipe pages:** every heading that teaches a recipe.
  - **Claritish lessons:** every teaching H2, and the H1 when the lead itself states rules for the whole track ([Claritish agent summaries](claritish-style.md#agent-summaries)).
  - **Orientation, terminology and tool pages:** each H2 that states something an agent acts on: a design goal, a rule, or how a tool reads its input.
  - **None:** cheat sheets, level reviews, and headings for Practice, See also, Gap and Examples.
- **What it says.** The section's rules, tersely: forms, defaults, placement, when to leave a form out, the near misses. It states no rule the section does not teach, so it never becomes a second source.
- **No memory cue.** A summary holds none, on any page: a cue helps a person remember a form, and an agent has the form and its meaning in the same summary. Learners keep every cue, on the page, the cheat sheets and the flashcards. A rule that a cue names is stated in the summary as a rule, without the *Cue* label.
- **How it is written.** It starts `Agent summary:`. Every form is in backticks. Notes style is fine here, and so are `≈` and `→`: the [tone](doc-style.md#tone) guidelines are for prose a person reads. Its backticked forms get the same checks as the page's other code spans ([marking Ageben](#marking-ageben)): a span of two or more words is parsed on its own, so a span holding a role pointer includes its antecedent sentence, and a single word passes alone.
- **Who reads them.** Readers take a section's summary with the `form` and `family` lines of its row block, never the rest of the block: the published agent files, the English helper's prompt, and `npm run -s outline -- --summaries`.
- **Keep it in step.** When the section's teaching changes, its summary changes in the same edit. Retie respells a summary with its page, as it does the page's own text.
- **On a stage page** the summary line is rendered from the grammar files, and nobody edits it on the page. Edit the sentence where its owner states it: on the row it belongs to, or in the file's `summaries.texts` when no row states it. `npm run -s grammar-rows -- --summaries PAGE` lists each sentence with its owner, and [owned summary text](grammar-tables.md#owned-text) says how a new one is named and ordered. Then run `npm run grammar-rows -- --render --write PAGE`.
- **On any other page** (the recipe pages, the Claritish lessons, the orientation, terminology and tool pages) no row owns the summary: write it on the page, by the rules above.
- **What the build checks.** The format, the placement, the coverage, that a stage page's summary holds no labelled cue (*Cue*, *Memory aid*), and that the section shows each backticked form as a whole word: a form of letters alone in its code, any other form anywhere in its text, and a bare ending also at the end of a word ([what the build checks](doc-style.md#what-the-build-checks)). A miss is fixed in the summary, never in the section; `npm run -s lint:agent-summaries -- --forms` lists them.

## Trait badges
<a id="trait-badges"></a>
<!-- when: task=write-page, write-prose -->

A heading that teaches a scope-taking word carries a generated badge line of the word's traits, each linked to the [glossary](../grammar/beginner/clause.md#which-covers-which). It is never written by hand: `npm run grammar-rows -- --render --write` writes it from the rows, and a badge that reads wrong is fixed in the rows or in [`src/grammar/trait-badge.ts`](../../src/grammar/trait-badge.ts).

## Beginner stage shape
<a id="beginner-stage-shape"></a>
<!-- when: task=write-page -->

This is how you write a sitting already tagged Beginner, not how you pick the band ([gates](learning-levels.md#gates)).

**Grow one job at a time.** A Beginner stage opens with the **smallest form that does this page’s English job**. For clause pages that is a working sentence. For [phonology.md](/phonology) that is letters and cited word edges. For [word-endings.md](/word-endings) Beginner that is prefix-less **citation** (root + ending), not a sentence.

Each later H3 adds **one** job (or one letter) and a worked example.

Do **not** open Beginner with:

- a complete role / paradigm / letter table (except phonology’s sound charts)
- writing-system notes (unicase, citation / prefix-less forms, “outside a sentence”) on a **clause** page before a working sentence
- a form the stage’s **translation practice does not use**, unless that form is required to **parse** an example they do use (then **one sentence**, not its own H3)

**Writing meta last (or elsewhere).** How letters look (lowercase) may live on [phonology.md](/phonology). Citation (prefix-less root + ending) is taught on [word-endings.md](/word-endings) Beginner. [clause.md](/clause) Beginner adds the role letter to a citation they already write. Other pages do not re-teach citation.

**Do not preview this page’s later H3s.** A section must not name *turn* / *continue* / omit-`yal` (or any later job on the same page) before that section exists. Either teach the opener first, or state the current pattern as a **bare statement body** (a period already marks a statement) until Turn is taught.

**Same example, two English jobs:** if one Ageben string is both a full sentence and a noun phrase (or two readings), say that in the same block. Do not silently reuse the string under a new gloss.

**Inventory tables after one worked row.** A closed-form table with more than a few rows (subordinators, speech-act family, full PoS) follows **one** English job + example. Extra rows are “you can also say,” not equal first teaching.

**Drills as a check.** After drafting Beginner, walk the [translation practice](translation-exercises.md): every taught H3 should appear in a drill, or get cut / demoted. Setup that only exists so a later drill parses (`/h/` + `/b/` before **`blarl`**) stays as the **minimum** needed for that drill.

## Intermediate and Advanced stage shape
<a id="later-stage-shape"></a>
<!-- when: task=write-page -->

Assign the sitting with the [gates](learning-levels.md#gates); this section is how you write it. Folder-wide hygiene still applies: [present the current language only](#present-the-current-language-only), [no process leftover](#no-process-or-corrective-leftover), [which tool, not which owner](#which-tool-not-which-owner), [house cast](#house-cast), [omit default **`yal`**](#examples), [empty stages](#empty-stages). A learner who opens Intermediate without rereading Beginner must not meet editor history, “stays on,” or denials of withdrawn constructions.

Do **not** rerun [Beginner stage shape](#beginner-stage-shape) on later stages. Completing a paradigm as a table is the job of Intermediate; rare or stylistic inventory is the job of Advanced. Forcing “grow ono cell at a time” there fights the dual role.

**Kinds of later-stage H3.** Sort each heading, then write to that kind:

| Kind | When | Shape |
|------|------|--------|
| **New English job** | A construction they could not say after Beginner (soft speech acts, adjective before the noun, nested **`blarl`**) | Same lead order as Beginner: English job → Ageben shape → consequence, then **one** worked example, then the table or [Compare with](#compare-with). Cue last, not as the definition. Per-cell cues are optional. |
| **Finish the series** | The rest of a map they already use (full join single-item/standalone, remaining linkers, period/speech rhythm) | One short pointer (“Beginner already used *therefore*”) plus the inventory table. Do not unpack every row as its own H3. |
| **Rare / stylistic Advanced** | Edge, meter, singing, uncommon variants | Inventory plus one example or one preference sentence. Skip per-cell cues. |

| Apply | Do not apply |
|-------|----------------|
| Hygiene and [Compare with](#compare-with) starters | Smallest-clause-first page architecture |
| [Explain before you slogan](doc-style.md#explain-before-you-slogan) on **new-job** leads | Mandatory cue per inventory cell |
| [Plain language](doc-style.md#plain-language-no-assumed-linguistics) for **new** labels this stage introduces | Re-gloss house shorthand Beginner already unpacked (*job*, *point*, *setting*, *body*) |
| **Cue** column on vowel / ending maps | Two-to-four-sentence hard length on every lead |
| Intermediate must not teaser Advanced ([teach now](#teach-now-dont-preview-later)); naming a Beginner form by its taught name is fine | Kitchen-sink ban — later examples may stack subsystems |

**Slogan test on new-job leads only.** Cover the example: could they restate the new choice? Inventory H3s need not pass that test; the table is the teaching.

**Drills.** Intermediate checkpoints exist ([translation-exercises.md](translation-exercises.md)). They cover the **new jobs**, not every inventory row. A pointer-only H3 (number-as-interjection → [numbers.md](/numbers)) needs no drill on this page.

## Cues
<a id="cues-columns"></a>
<!-- when: task=write-cues, write-tables -->

Every **Beginner** teaching gets a **cue** — something that makes the form memorable, not only grammatical. Intermediate / Advanced inventories need not invent a cue per cell. Learner-facing name is **Cue**; editors may still say *mnemonic* on this meta page.

Learner tables use these headers (omit a column when every cell would be empty or a duplicate of another column):

| Column | Binding? | Content |
|--------|----------|---------|
| **Ageben** | yes | The spelling (word, letter, or pattern). A **content word** is a [citation](#citation-in-tables) whenever **Same root as** is empty — not a role-marked copy of that citation, and not a bare stem. Inflected **Ageben** (role letter already on) only when **Same root as** is filled and the English needs that letter (`vayebel` *see*). |
| **Use** | yes | What the form **does** in the clause (subject, command, continue). Not a pun. |
| **English** | yes | English the learner may **say or produce** (sense or free English). Not a pun, and not an ending tag (`(**-m**)`). |
| **Same root as** | no | The everyday kind of that root as a [citation](/word-endings) (**-l**): `` `ahul` *wall* ``. Fill it only when this row’s **English** is not that citation’s lemma: a published abstract, a closed overlay, or packed role English that **differs** from the citation (`` `ayebel` *eye* `` beside `vayebel` *see*). If English already is the citation lemma (*climb*), leave **Same root as** empty and put the citation in **Ageben** (`oguvol`, not `voguvol`). That licenses the picture in **Cue**. Omit the column when every row is a letter, vowel-series, punctuation, or other non-lexicon cue. Empty cells are fine in a mixed drill bank. |
| **Cue** | no | Recall only: **why** the token maps. Cover this column: the rest must still be the language. ([rubric](#cue-rubric)) |

**Use** and **Cue** must not be the same string. If they would be (`add` / *add*), unpack **Use** (*hold / inventory*) and keep the slogan in **Cue**.

Do **not** use the heading **Mnemonic**: it reads like a second definition.

### Cue rubric
<a id="cue-rubric"></a>
<!-- when: task=write-cues -->

A cue is a **bridge**: one reason the visible token (letter, vowel, emoji) maps to **Use** / **English**. It is not a caption of the token.

| Test | Pass | Fail |
|------|------|------|
| **Cover** | Hide **Cue**. **Ageben** + **Use** / **English** (and **Same root as**, when present) still teach the language. | The pun is the only definition |
| **Bridge** | Hide the emoji, the *literal*, and the letter being punned. What remains still says *why* the token maps to this row. | 🧱 *wall* — leftover is the picture’s name |
| **Not a caption** | Cue ≠ Unicode/CLDR name, ≠ **Ageben** spelled in English, ≠ `from *quiet*` with no why | *doorway*, *zebra*, *timer* alone |
| **Not the answer** | Cue is not a synonym of **English** / **Use** | *because* restated as *cause* / *foundation* as a second gloss cell |
| **One hop** | Token → **one** reason → the row | `wall → foundation → because` as three English labels |
| **Short** | One clause after the token | A second slogan system |

Scene shape: `{emoji} *{literal}*: {why that evokes this row}` when there is no **Same root as** column. The *literal* is the lexicon **from**; the clause after the colon is the cue proper. When **Same root as** already names the citation and the *literal*, **Cue** is `{emoji}: {why}` — do not repeat *wall* in **Cue**.

Letter / series: `{letter} ≈ {sound or series slogan} ({why that maps})`. `**d** ≈ done to` passes because *done to* is a **sound** bridge to *acted on*, not a caption of `d`. `**v** ≈ verb` fails unless the leftover explains the coincidence (*the English word for the job*).

`from *quiet*` with no why fails the bridge test. Prefer `from *quiet*: volume is sound turned up or down`, or omit **Cue** when **-m** plus **English** is enough.

### Two kinds of cue
<!-- when: task=write-cues -->

| Kind | What it is | Where it goes |
|------|-----------|----------------|
| Letter / series | Pun on the spelling (`**d** ≈ done to`, **`a`** *add*) plus why it maps | **Cue** only. Never **Use** or **English**. Linker is **`≈`** (“sounds like”), never `=` or `→`. |
| Scene | Published emoji + concrete that licenses **-m**, then why that scene evokes the sense | **English** = abstract sense (*volume*, *because*). **Same root as** = citation **-l** of that picture (`ugowul` *quiet*). **Cue** = `emoji: why` (or `emoji *literal*: why` if the table has no **Same root as** column). Inline in prose, an overlay's cue is `same root as` its citation plus why ([when to state a scene cue](#when-to-state-a-scene-cue)) |

Inline after the rule sentence: `(cue: …)`. Worked examples stay Ageben / morph / quoted free English ([example block](glosses.md#example-block)) — no cue line. Translation-practice spoilers add a visible morph line under the same rules ([translation-exercises.md](translation-exercises.md#principles)). The root bank may add **Same root as** and **Cue** beside **English · Ageben**.

### When to state a scene cue
<a id="when-to-state-a-scene-cue"></a>
<!-- when: task=write-cues -->

A **scene** cue (`emoji *literal*: why`) is for remembering a published picture. State it only when that picture is doing **grammar** work, not when the page is merely using a dictionary metaphor.

**State it** on a **closed overlay**: a fixed special reading under one part of speech (MAY, IDENTITY, CAUSE, ABIL, plan / DECISION, evidentials, NOTIONAL, clause-hinge **`ohe`**, locatives, means, likeness *like*, exchange *for*, proxy *on behalf of*, of-relations, special pronouns, and the same class). The learner needs the scene to remember why *this* published root hosts that job. Put `(cue: …)` on the **rule sentence** (job, shape, consequence first), or in the inventory **Cue** column with **Same root as** naming the **-l** citation. One line that the same spelling is still ordinary content under other letters is fine.

**Inline, an overlay cue names the root.** In prose, the cue says which ordinary word shares the root, as its **-l** citation with its English, then one short clause on why that root hosts the job: `` (cue: same root as `omal` *thought*: a *may* is a thought about the scene, not a report of it) ``. It carries no emoji and no scene *literal*. Tables are unchanged: the **Same root as** column names the citation and **Cue** keeps the scene.

**Do not state it** when the example is ordinary **lexicon abstract** (content **-m**): `hadurom` *hastily*: the morph gloss and quoted English already give the sense, so no sentence after the example names the lexicon row or restates its cue. **-m** as a system is taught on [word-endings.md](/word-endings#abstract-m); that page (and drill **Cue** cells) may show `from *swan*: the glide of *grace*` because the lesson *is* the abstract ending.

Do not invent a second cue system beside metaphor, vowels, and endings when those already explain the form. **Do not use the cue as the definition:** teach **Use** and the Ageben shape first ([explain before you slogan](doc-style.md#explain-before-you-slogan)).

Do **not** paste a legend (“**Use** is the rule…”) on every grammar page. [How to learn](../grammar/introduction.md#how-to-learn) owns that explanation once.

Usual sources (prefer one; reuse the language’s own systems):

| Source | When |
|--------|------|
| **Concrete / abstract (lexicon)** | Closed roots and overlays (**`IDENTITY`**, **`MAY`**, ➡️ *east*: the sun’s path, so the talk moves on) |
| **Vowel series** | Join / speech act / polar stacks that share letter jobs |
| **Ending letters** | **-l** / **-m** / **-n** / **-r** (and stance endings) when the ending *is* the lesson |

## Examples
<!-- when: task=write-examples -->

| Do | Don’t |
|----|--------|
| Minimal clause that shows *only* the new point | Kitchen-sink showcases in Beginner |
| Everyday [example root bank](procedures/drill-generation.md#root-bank) verbs (*walk*, *sleep*, *see*) in **teach** lines | Using that same walk/sleep palette as the default **checkpoint** plot ([checkpoint setting](translation-exercises.md#checkpoint-setting) owns drills) |
| Published roots when the gloss matches; `PoS` + **`~`/`@`** + `<…>` for donor spelling | Invented “lexicon-shaped” stems, a closed overlay with its own frozen spelling, or split/hyphenated PoS tokens in learner text |
| Named [house people](#house-cast) when the clause needs a person | Default *I* / *you* (`zuwen` / `zawan`) as dummy subjects |
| Omit default **`yal`** when the page is not teaching the speech act | Leading every example with **`yal`** by habit |
| Morph gloss + free English as a loose sentence with an optional note ([glosses.md](glosses.md#free-english-sentence-and-note)); packed role English when the lexicon lists it (`v-see` for `vayebel`) | Merging free English into the morph gloss, or inventing a `/v/` lemma that is not in `english_by_pos` |
| A note after the closing quote when the example teaches a marking the sentence drops ([when required](glosses.md#note-required)) | Notes inside the quotes, a second free English line, or notes that use Ageben forms or grammar terms |

### House people
<a id="house-cast"></a>

When an example needs a **person**, use these nativized names (published root + **-n**). Free English keeps *Azozon*, not *Grace* / *I* / *you*. Checkpoint **English** cells match that name (`*Azozon*`), not `*grace* (name **Azozon**)`. Sense-led *grace* (as a name) is only for [word-endings.md](/word-endings) Beginner citation drills. Do not cast abstract roots as participants (`yal zazozon godozel`, not “grace is more challenging than courage”). Keep abstract roots for the form being taught.

| Ageben | English | Root |
|--------|---------|------|
| `zazozon` | *Azozon* | `azozo` *grace* |
| `zalazun` | *Alazun* | `alazu` *courage* |
| `zahelan` | *Ahelan* | `ahela` *beauty* |

Plain *I* / *you* are **`uwen`** / **`awan`** from pronouns.md Beginner on ([first person](#house-cast)). Before that, **`uwe` / `awa`** only when that page is teaching those specials, the point is the **discourse role** (name unavailable, address set, clusivity), or a closed construction is keyed to speaker/listener (performance **`zuwen`**, viewpoint *my left* when the anchor is the role). Inclusive *we* stays **`aya`**. Foreign `PoS<…>` names only when teaching loans or spans. Checkpoints: [translation-exercises.md](translation-exercises.md#principles). Morph / resume: [glosses.md](glosses.md#house-cast).

**The learner (first person).** Plain *I* / *me* / *my* is **`uwen`** with its resume, from pronouns.md Beginner on; before that, use the house cast and no *I* except a greeting. The name slot **`SELF`** is only for uses where the name itself is what you say: a greeting (`SELFn.`), a [conversation-length bid](/conversation-length#conversation-length) (`SELFxan.`), and self-introduction. The slot exists so the reader sees their own name do those jobs. Write a free-standing `SELF` in the morph line (`SELF`, `SELF-presence`). `build` checks the slot as **`uwe`**. Do not make a house person “name himself” to mean *I*. A checkpoint bank row for the slot is `*your name*` / `` `SELFn` ``. Available from word-endings Beginner onward.

The example block, and when to omit its morph line: [glosses.md](glosses.md#example-block).

Short Eng ↔ Ageben checkpoints: end of a page stage only — [translation-exercises.md](translation-exercises.md). Multi-turn practice does not belong inside every grammar section.

## Tables
<a id="tables"></a>
<!-- when: task=write-tables -->

- Contrast and decision tables beat encyclopedia dumps in Beginner. A decision table is **this** form’s own readings (endings, vowel series), not a list of other pages.
- Beginner may show a **partial** table (only letters / jobs taught so far). Completing the table is Intermediate, or a recap at the **end** of Beginner after those jobs have examples — not a dump at the top.
- Full inventories belong in Intermediate / Advanced, or after the teach block.
- Prefer columns **Ageben · Use · English · Same root as · Cue** for **this** form ([cues](#cues-columns)). Drop **Same root as** when no row needs an everyday citation (no metaphor, overlay, or role-marked use). Add **Example** or a Morph column when endings are the point. **Not this** / related-subsystem **Ageben · Use**: [Compare with](#compare-with).
- A grammar-table **Gloss** column is short free English unless the row teaches morphology ([glosses.md](glosses.md)).
- Content-word cells: [citation (ending already on)](#citation-in-tables).

### Citation in tables
<a id="citation-in-tables"></a>

Learner tables under `docs/grammar/` almost never publish a **bare stem** (`odoze`, `ugowu`, `azozo`, `oma`). A content-word **Ageben** cell is a spelling the learner could write **as a word**. If **Same root as** is empty, that spelling is always the [citation](/word-endings#citation-forms) (prefix-less root + ending): `oguvol` *climb*, not `voguvol`. The **inflected** form (role letter already on) is only for rows that also fill **Same root as**, when the English needs that letter (`vayebel` *see*). **English** is the lexicon lemma for that spelling (published literal / metaphor / packed role English) — do not tag `(**-m**)` or `(**-l**)` there; the Ageben ending already carries that. **Same root as** stays the everyday **-l** citation of the picture (`ahul` *wall*; `ayebel` *eye* when **Ageben** is `vayebel`), not a stem, and that picture English is also the published lemma (`*correct*`, not a retired gloss). Checkpoint banks apply the same rule ([translation-exercises.md](translation-exercises.md#template)); `build` checks them.

| Publish | Example |
|---------|---------|
| Citation of this row’s sense | `odozel` *dog*; `ugowum` *volume*; `azozon` *Azozon*; `ahol` *therefore* |
| Inflected form the row teaches | `thomam`, `thagom`, `xahom`, `zwuzuvuvul`; drill-bank `vayebel` *see* |
| Special with its default ending | citation `uwen` / `awan` / `ayan`; in-clause `zuwen` when the slot is the point |

Do **not** call `odoze` a citation. Overlay / need / linker / mood inventories use the citation or the floating `/th/` (or `/x/`) word, not the stem (`unal` or `thunam`, not `una`; `omal` or `thomam`, not `oma`). Combinability (`tha` / `the`, follow-up endings) belongs in a **pattern** column (`…thal`) or in extra inflected rows, not by stripping the ending.

**Exceptions** (a stem or non-word is the right **Ageben** cell):

| Exception | Why | Example |
|-----------|-----|---------|
| Not a content root | Letters, IPA, role letters, vowel-series cells, ending / stance slots, number formulas, shape templates | `/z/`; **`a`**; **`xa`**; `…xal`; `g+e`; `+1xROOT`; “full root **`x`** full root” |
| Inner piece of an **`x`** word | That piece has **no ending of its own**; a citation there invites a stranded inner suffix | Bank `uvuvu` only if the cell is the event after **`ax`**; prefer the whole word `zwuzuvuvul` |
| Naming the constant while endings are the lesson | Prose may say “the same root `azozo`”; the **table** still lists citations | `azozol` / `azozom` / `azozon` in the ending table |
| Editor matching keys | Lexicon CSVs, this page’s house-cast **Root** column, [example root bank](procedures/drill-generation.md#root-bank) token lists — not learner grammar tables | `data/lexicon-published.csv` stems |
| Language-name composition | Showing **`agebe`** + proper **-n** once, not as a vocab row | [introduction.md](../grammar/introduction.md) name gloss |

Resume teaching may talk about a “whole stem” in running prose; the Ageben column is still `zazozor` / `zodozer`, not `azozo` / `odoze`.

**Test:** hide **Use** / **English**. Is the leftover a legal standalone Ageben word (or a letter / pattern / inner-`x` piece on the exception list)? If it is a published content sense with no ending, add the ending.

## Cross-links and scope
<a id="cross-links-and-scope"></a>
<!-- when: task=add-links -->

- Own your subsystem; link out for PoS, endings, joins, numbers, and so on — **only to other files in `docs/grammar/`**.
- Never link to or mention `meta/`, `examples/`, `proposals/`, `data/`, or repo-root files from a grammar page.
- One canonical anchor per concept: [one current heading, one current id](#one-current-heading).
- Do not dump the whole related-inventory into the lead paragraph.
- **IPA and pronunciation** belong in [phonology.md](/phonology) (letter table, teaching cues) and on the [Inspect](../grammar/inspect.md) tool. Other grammar pages use orthographic letters (`y`, `x`, `/y/`, `/x/`) — never IPA transcriptions or sound cues in running examples (the one exception is the opening sentence in [purpose.md](../grammar/purpose.md#at-a-glance), which shows its IPA). If a learner needs how a letter sounds, link once to phonology (peer in `grammar/`).

### Teach now; don’t preview later
<a id="teach-now-dont-preview-later"></a>
<!-- when: task=add-links, write-prose; runs=lint:forward-links -->

In each section, mention **only what that section is teaching**. Do not name, teaser, or deep-link subsystems the learner meets later on the [cross-doc path](learning-levels.md#cross-doc-path).

| Keep | Cut / demote |
|------|----------------|
| One peer link when the learner **already** met the form, or when a sibling they will reach for *now* needs a [Compare with](#compare-with) beat | “You’ll later learn…”, “full treatment in…”, ownership fences (“this page owns / does not own X”), and “X **stays on** Y” ([which tool, not which owner](#which-tool-not-which-owner)) |
| Rare **Needs:** when the dependency is not obvious from the path | Ritual prereq walls and long **See also** lists in the lead |
| Optional short **See also** at the **end** (a few precise related forms) | **Beginner naming Intermediate / Advanced** (“putting X before the noun is Intermediate”, “stacking is later”), closed mood inventories, this page’s later H3s before they are taught, peek-ahead to a **later peer’s** later stage, and link walls that restate the sidebar. A later heading is enough for people who keep reading |

After adding or moving a link on a stage page, run `npm run -s lint:forward-links`.

**Test:** if the sentence’s only job is to name a topic the path has not reached yet, delete it. If it resolves a trap the learner will hit *now*, one link is enough — do not restate the other doc.

A sentence that raises a question the section does not answer is the same fault ("a held `u` can sound like a denial", with no word on why). Explain it in a clause, or cut it.

Pages stay dual-role (learner text + cited text of the rows): Intermediate / Advanced inventories and precise end anchors are fine when the *lead and Beginner teach block* stay slim. Intermediate must not name Advanced as a teaser (“X is Advanced”); a later heading is enough. Later-stage H3 shape: [Intermediate and Advanced](#later-stage-shape).

## Recipe track {#recipe-track}
<!-- when: task=place-content, write-page, add-links -->

**Saying it in Ageben** ([english.md](../grammar/english.md) plus the `say-*.md` pages) holds **applications**: sections that teach no new form but show how taught forms answer an English job. The track is outside the stage order.

**Test before adding a section to a stage page:**

| Section introduces… | Goes |
|---------------------|------|
| a root, closed word or overlay, a new ending meaning, a role-letter use, a word-order or attachment rule, or a construction [home](../../src/grammar/registry.ts) | stage page (mechanism) |
| nothing new, but everyday talk needs it early (*who / that / which*, *since*, *unless*, *thanks*) | stage page, kept to a short recipe (≤ ~10 lines + example) |
| nothing new, and it answers a less common English need (*whose*, *two meters taller*, *most of*, *would have*, echo questions) | recipe track |
| a lookup grid that restates forms taught above | the page's `## Reference tables` tail (before **See also**) |

**Recipe shape:** H2 per English area, H3 per English job; after the heading, a **Needs:** line linking every section the recipe uses (any stage — the track is read after them); worked example with morph gloss; [**Compare with**](#compare-with) as usual. Practice goes in a `## Practice` section at the end of the page (H3 per block, unique ids), not in a stage checkpoint.

**Direction:** track pages link to stage pages; **stage pages never link to or preview the track** (no *see the recipe*, no See also entry). The lookup pages ([english.md](../grammar/english.md), [terminology.md](../grammar/terminology.md)) may link to either.

## What belongs where
<a id="what-belongs-where"></a>
<!-- when: task=place-content -->

| Material | Place |
|----------|--------|
| How to use the form | Grammar doc body under **`docs/grammar/`** (tagged **Beginner** / **Intermediate** / **Advanced**) |
| How taught forms answer a less common English job | [Recipe track](#recipe-track) (`say-*.md`) |
| Ageben words to drop into English, for learners not yet in the grammar | [Claritish track](claritish-style.md#claritish-track) (`claritish/`) |
| Gloss format | [glosses.md](glosses.md) |
| Band gates / reading order | [learning-levels.md](learning-levels.md) ([gates](learning-levels.md#gates), [cross-doc path](learning-levels.md#cross-doc-path)) |
| Doc content / teaching order | This page ([Beginner stage shape](#beginner-stage-shape), [later-stage shape](#later-stage-shape), [cues](#cues-columns), [Compare with](#compare-with)); wording and voice: [doc-style.md](doc-style.md), [claritish-style.md](claritish-style.md) |
| Goals / feature criteria | [purpose.md](../grammar/purpose.md) (psych aims); [feature-criteria.md](feature-criteria.md) (test for a new psych feature); [introduction.md](../grammar/introduction.md) (grammar design, structural feature menu, [cue tables](../grammar/introduction.md#cues)) |
| Clause grammar (one clause) | [clause.md](/clause) |
| Hosted relation catalog | [relations.md](/relations) |
| Dependents / continue (`/x/`, stand-ins) | [dependents.md](/dependents) |
| IPA / pronunciation / phonotactics | [phonology.md](/phonology) (letter table); [inspect.md](../grammar/inspect.md) (**IPA:** on spoken forms). Not in other grammar-page examples |
| Unassigned / unused-slot inventory | [unassigned-reserved.md](unassigned-reserved.md) — **never** a grammar-page row, drill, or “reserved” gloss |
| Parser / CLI / site implementation notes | Code and `docs/meta/` — not titles, leads, or “house rules” on grammar pages |
| Why a form or reading is deliberately absent | [design-decisions.md](design-decisions.md) |
| Speculative features | an [idea](../../.runner/node_modules/story-runner/docs/ideas.md); the user's [TODO.md](../../TODO.md) |
| Learner English names for constructions | [terminology.md](../grammar/terminology.md) (Tools); teaching pages use the names in place and do **not** link to its entries (How to learn may point at the page) |
| Short Eng ↔ Ageben checkpoint | End of a page stage — [translation-exercises.md](translation-exercises.md); generate via [drill-generation.md](procedures/drill-generation.md) |
| Editor pedagogy / migration notes | `docs/meta/` only — never from grammar pages |
| Why this file breaks a house style rule | [HTML comment](#html-comments) beside that spot (VitePress does not show it) |

## Stage checklist
<a id="stage-checklist"></a>
<!-- when: task=write-page -->

Before tagging a sitting, run the [gates](learning-levels.md#gates). Do not add an Advanced sitting for recap, unused-slot lists, bounce notes, or reminders — [empty or pointless stages](#empty-stages).

Before shipping a **Beginner** stage, also check [Beginner stage shape](#beginner-stage-shape), [plain language](doc-style.md#plain-language-no-assumed-linguistics), [cues](#cues-columns) ([rubric](#cue-rubric)), and [explain before you slogan](doc-style.md#explain-before-you-slogan): invented terms and house shorthand defined on first use; lead unpacks job, shape, and consequence (slogan test); [English pictures](doc-style.md#unpack-english-pictures) after the split, never as the split; cue last, never as the definition, and never a caption of the emoji; first H3 is a usable form for that page (a clause on clause pages; letters or a citation on phonology / word-endings Beginner), not a leftover inventory table; no Intermediate teasers; drills cover the H3s (or the H3 is one-sentence setup for a drill).

Before shipping **Intermediate** or **Advanced**, check [later-stage shape](#later-stage-shape): each H3 is a new job, a finished series, or rare Advanced; new-job leads unpack; inventory H3s are a pointer plus a table; hygiene and [Compare with](#compare-with) still hold; no Beginner teasers of this stage, and Intermediate does not teaser Advanced; drills cover new jobs, not every inventory row.

Before shipping **any stage page or recipe page**, run the [newcomer tests](#newcomer) on each teaching H3. Check that each teaching H3 has exactly one [agent summary](#agent-summaries), stating only what the H3 teaches.

## Rule sentences
<a id="rule-sentences"></a>

A sentence with *any*, *every*, *all*, *always*, *never*, *no*, *only*, *none* or *each* speaks of a whole group, and a learner who trusts it builds sentences on every member. On a [claimed page](grammar-tables.md#claimed-pages) the build fails on such a sentence when it names a form, a row quotes it, and nothing checks it. So when you write or reword one there:

- **Write its [claim](grammar-tables.md#claims)** in the grammar file whose rows cite the section, starting from the rows that `npm run grammar-rows -- --claims PAGE` prints for it. A reader that did not write the claim then [compares the two](grammar-tables.md#claims-stamps).
- **When the claim fails, the sentence is false of some word.** Change the sentence, or [settle](grammar-tables.md#settling) which side is wrong. Never narrow the claim to make it pass.
- **When it states no rule,** give it a [`noise` verdict](grammar-tables.md#verdicts) that says why, never because a claim is hard to write.

## Read-by blocks
<a id="read-by-blocks"></a>
<!-- when: task=change-page-shape; runs=page-readers -->

Code reads some parts of a grammar page: a lesson's H1, its `#gap` and `#forms` sections, its tables and practice, the cheat-sheet markers on a stage page. Data files name sections by id. Each page under `docs/grammar/` says which, in a `<!-- read-by … -->` comment after the frontmatter. Before you rename a heading id, reshape a table, or reword practice, read the page's block.

The page contracts live in [`src/page-contracts.ts`](../../src/page-contracts.ts). List the links into a page with `npm run page-refs -- PAGE [--id ID]`, not grep; `npm run retarget-id -- --page` rewrites them ([moving an anchor](procedures/restructure-sittings.md#move-anchor)).

A table on a stage page that lists an inventory the data owns carries a **table-source marker** on the line before it (a cheat-sheet marker may sit between): `<!-- table-source: SOURCE[+SOURCE…] [column=HEADER|N] [complete] -->`. A source is a set `npm run grammar-sets` names (`closed.polar`, `parser.JOIN_SERIES`), or `closed@PAGE#ID` / `overlay@PAGE#ID`, the rows of `data/closed-words.csv` or `data/lexicon-overlays.csv` anchored there. The column is the first one unless the marker names one. Each form in the column must be in a source, with an overlay member's PoS letter in front or not (`gl` for a `g` member), and a phrase or template checked by its first word; a `complete` table must also hold every member. The `complete` tables of one page with the same sources are checked together: a set split over two such tables passes when they hold every member between them. A table that teaches and lists no inventory stays unmarked, and each page's count of unmarked tables is held to `src/lint/table-sources-record.json`. The build runs the check ([what the build checks](doc-style.md#what-the-build-checks)). `npm run lint:table-sources -- --list PAGE` prints each table with its marker, or the sources that match an unmarked one. A table that lists such an inventory and nothing else may instead be **generated**: it sits between `<!-- generated: SOURCE … -->` and `<!-- /generated -->`, is written from its source by `npm run cheat-sheet-blocks -- --write`, and takes no table-source marker ([generated tables](procedures/cheat-sheets.md#cheat-sheets)).

Nothing in a block is typed by hand: `npm run page-readers -- --write` writes every block, and the build fails on a stale block. A new file in `src/`, `scripts/` or `docs/grammar/.vitepress/` that names a grammar path in code either imports a contract or goes on the generator's whole-site list.

A contract that covers every stage page, or every page, is listed once, in the block below, not in each page's block. Tools that read every page alike (the lints, `retie-docs`, `find.mjs`, the movers) are on the generator's whole-site list.

### Site-wide readers

<!-- read-by-site (generated: npm run page-readers -- --write; do not edit) -->

Page shape read on every page or every stage page:

- H1 (every page): the first H1 is the page's title in the grammar map (the filename when there is none) (`scripts/grammar-map.ts`)
- H3 headings (stage pages): each H3 heading outside code fences, Practice aside, is listed as a section in the grammar map (`scripts/grammar-map.ts`)
- cheat-sheet markers (stage pages, where present; counted in each page's block): each marker names a sheet id and sits right before a table whose forms are on that sheet (`scripts/lint-cheat-sheets.ts`)
- checkpoint front matter (every page, where present; counted in each page's block): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (`scripts/lib/peel-band.ts`, `src/lint/allowlist.ts`)
- generated tables (stage pages, where present; counted in each page's block): each table between this marker and its closing `/generated` marker is written from the source the marker names by `npm run cheat-sheet-blocks -- --write`, so it is edited only through that source (`scripts/cheat-sheet-blocks.ts`)
- movedFrom entries (every page, where present; counted in each page's block): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (`src/lint/moved-from.ts`)
- table-source markers (stage pages, where present; counted in each page's block): each marker names the data that owns the inventory of the table right after it, and whether the table holds all of it; each form in its column is in that data (`scripts/lint-table-sources.ts`, `src/lint/table-sources.ts`)

Tools that read or rewrite every page alike, with no page contract:

- `.runner/node_modules/story-runner/src/lib/git-line-stats.ts`
- `scripts/cheat-sheet-blocks.ts`
- `scripts/checkpoint-pack.mjs`
- `scripts/core-vocabulary.ts`
- `scripts/design-search.ts`
- `scripts/engine-diff.ts`
- `scripts/english-helper-eval.ts`
- `scripts/english-helper-recall.ts`
- `scripts/forms.ts`
- `scripts/free-english-diff-guard.ts`
- `scripts/free-english-review.ts`
- `scripts/hooks/edit-advice.mjs`
- `scripts/hooks/summary-notes.mjs`
- `scripts/lib/build-job-cache.ts`
- `scripts/lib/changed-scope.ts`
- `scripts/lib/design-search/count-rows.ts`
- `scripts/lib/fresh-reader.ts`
- `scripts/lib/full-check-output.ts`
- `scripts/lib/grammar-git.ts`
- `scripts/lib/grammar-rows-impact.ts`
- `scripts/lib/grammar-rows-own-text.ts`
- `scripts/lib/guess-test/ask.ts`
- `scripts/lib/guess-test/taught.ts`
- `scripts/lib/hash-rows.ts`
- `scripts/lib/ipa-clips.ts`
- `scripts/lib/link-rewrite.ts`
- `scripts/lib/llms-txt.ts`
- `scripts/lib/page-readers.ts`
- `scripts/lib/peel-cli.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-inputs.ts`
- `scripts/lib/run-bundled.mjs`
- `scripts/lint-ageben-docs.ts`
- `scripts/lint-agent-summaries.ts`
- `scripts/lint-anchors.ts`
- `scripts/lint-cheat-sheet-print.ts`
- `scripts/lint-forward-links.ts`
- `scripts/lint-md-balance.mjs`
- `scripts/lint-prose-style.ts`
- `scripts/lint-sidebar-pages.ts`
- `scripts/llm-eval.ts`
- `scripts/move-heading.ts`
- `scripts/outline.ts`
- `scripts/pad-exercise-spoiler-blanks.ts`
- `scripts/page-lines.ts`
- `scripts/page-readers.ts`
- `scripts/peel-band.ts`
- `scripts/peel-headings.ts`
- `scripts/plan-units.ts`
- `scripts/publish-docs-extras.mjs`
- `scripts/regloss-docs.ts`
- `scripts/rename-language.ts`
- `scripts/retarget-id.ts`
- `scripts/retie-docs.ts`
- `src/find-english/cli.ts`
- `src/find/entries-cache.ts`
- `src/find/pass.ts`
- `src/flashcards.ts`
- `src/forms/fragments.ts`
- `src/game/build.ts`
- `src/grammar-check/corpus.ts`
- `src/interpret/accounting-walk.ts`
- `src/lint/draft-order.ts`
- `src/parse/context-report.ts`
- `src/parse/gloss-doc-misses.ts`
- `src/parse/llm-examples.ts`
- `src/repo-paths.ts`
- `src/round-trip/corpus.ts`

<!-- /read-by-site -->

## Markdown hygiene
<a id="markdown-hygiene"></a>

After editing Markdown under `docs/grammar/`, run **`npm run build`**: it checks the Markdown, the Vue HTML, and every Ageben span ([marking Ageben](#marking-ageben)). Write loan fences as `<code>d&lt;kimchi&gt;</code>`: inline backticks and `<code v-pre>` with a real `<` fail Vue’s HTML parse. Prefer spaces in slash-joined emphasis (`*a* / *b*`) over `*a*/*b*`. In bold headings or bullets, put forms in backticks only (`**Ranked (`e` / `ae`)**`), not nested bold inside bold.

### Marking Ageben
<a id="marking-ageben"></a>
<!-- when: task=write-examples -->

`npm run build` puts every code span on a grammar page (inline backticks, fenced blocks, `<code>`) into exactly one class, and checks each one. Nothing is skipped silently.

| Span | Class | Check |
|------|-------|-------|
| Ends in `.` / `?` / `!` and starts with an Ageben word | sentence | full sentence parse (word order, fences, joins) |
| Two or more Ageben words, no final mark | phrase | full parse; a run of act and polar words alone with no body (`yal yel`, naming a pair) is a mention, checked as words only |
| One word | word | word parse + lexicon roots |
| Contains `…` / `...` or an all-caps placeholder (`A am B`, `DIR th ANCHOR`) | template | slots filled with sample words; must parse, and is traced (placeholders alone, like `ROOT`, count as English) |
| No Ageben-shaped word | English | not parsed |
| Ageben mixed with other words, no final mark | unclassified | **fails** |

End a full example sentence with a period, so it gets the sentence check. When a phrase is a deliberate fragment that doesn't parse on its own (a list of close words, a pronunciation), mark it with a comment right before the span: `<!-- lint: fragment -->`. A fragment is parsed with sample context supplied before and after it, and must parse that way. The wrong form in a checkpoint's **Fix it** prompt takes `<!-- lint: error -->` ([decision items](translation-exercises.md#item-types)): it need not parse, and it does not count as a use of any construction. The marker fails anywhere else. A sentence that leaves its act's default order on purpose takes `<!-- lint: moved -->` ([word order](#word-order-warnings) below). There is no skip marker: `<!-- lint: skip -->` fails, as does any other `<!-- lint: … -->` value. Fenced blocks need an info string: ` ```ageben ` to check each line like a span, or ` ```text ` for notation and diagrams (a `text` line that reads as an Ageben phrase or sentence fails).

A morph line is compared only after the whole example parses. If it doesn't parse, that is a finding, never a skipped comparison.

A rule a section states gets an example in that section: each `allowed` row that quotes a sentence of the section names one of the section's examples as its [teaching witness](grammar-tables.md#teaching-witnesses), or gives a reason under that section's anchor, and the build fails a quoted sentence with neither. Editing or deleting an example a row names fails that row too, so move the witness with the example.

An example that parses also fails when a plain `/b/` join with no items sits right after a `/ɡ/`, `/h/`, or `/th/` word (`hewem bar`, `herom bual`). It parses as the recipient, but it is nearly always meant as the host's partner, which takes `bl-` (`hewem blar`, [standalone joins](/joins#standalone-phrase)). An example that does mean the recipient puts it elsewhere in the clause (`yel bar zazozon hadurom varal.`). Plain nouns there are not checked: `zazozon hadurom balazun varal.` is the recipient.

#### Word order warnings {#word-order-warnings}

A sentence that leaves its speech act's [default order](/speech-moves#act-word-order) prints a **warning** and never fails the build. Use the default order unless the example is about moving words. A moved sentence needs no marker when the same page also shows the same words in default order, as the *moving changes nothing* pair on [clause](/clause#direct-object-d) does. Otherwise mark it `<!-- lint: moved -->` right before the span: a drill that practises reading moved order, or an example whose point needs two words side by side. The marker fails on a span that is not a sentence and on a sentence already in default order. What counts as a slot, and which words go anywhere: [`src/lint/word-order.ts`](../../src/lint/word-order.ts).

### HTML comments
<a id="html-comments"></a>
<!-- when: task=write-prose, write-examples -->

VitePress does not render HTML comments. Use them for **editor-only** notes that must sit next to the grammar text — typically **why this spot is an exception** to a rule on this page ([house cast](#house-cast), omit-`yal`, [Compare-with](#compare-with) quota, and so on). The learner never sees them; `build` markdown checks skip comment bodies, except the retie markers in [retie-safe writing](#retie-safe-writing). `retie-docs` skips comment bodies too, except `<!-- gloss: … -->` morph lines, which follow their Ageben. Beside those comments a retie reads one mark that is not a comment: the fragment tag `{data-form=…}` right after a backtick span, which names the closed form the span spells ([retie-safe writing](#retie-safe-writing)).

```markdown
<!-- Exception to house-cast: this block teaches speaker/listener specials, so `zugobon` is the point. -->
```

Do **not** use `<!--@include: …-->` for notes — that is a VitePress include. Do not put the same note in visible parentheses, scare-quotes, or “for editors:” asides ([no process leftover](#no-process-or-corrective-leftover)). Folder-wide content and teaching policy lives on this meta page; wording and voice policy lives in [doc-style.md](doc-style.md). Comments are for the **local** why, not a second style guide. A teaching heading also carries an `<!-- Agent summary: … -->` line, which has its own rules ([agent summaries](#agent-summaries)).

### Retie-safe writing
<a id="retie-safe-writing"></a>
<!-- when: task=write-prose, write-page, change-page-shape -->

A lexicon retie rewrites Ageben it can see as a word. Write so each spelling has one place to move.

- Ageben in prose is one backtick span: a whole word, or a whole sentence or phrase. Italics are English (*sleep*, *one*, *Azozon*), even when the letters happen to spell an Ageben word. A retie never rewrites italics, so Ageben in italics goes stale. A cite interior that is Ageben is that span. When prose names the two parts of a compound, each part is its own span; the whole stem stays one span when that word is what the example parses.
- A heading whose backtick form is a published root, a compound stem, or an overlay sense form gets an explicit English `{#id}` that does not contain that spelling (`` ### Gravity (`abuho` / `oduho`) {#gravity} ``). Closed letters and hooks (`a`, `hal`, `am`) may stay in the auto slug. Recipe headings follow the same rule.
- `<!-- retie: skip -->` is only for a page that records past spellings, or an editor note whose Ageben only illustrates tooling (a CLI call, a parser stage), never a page under `docs/grammar/`. A skipped page's examples go stale on purpose; do not copy one into a grammar page. In source, `// retie: skip` on a line of its own does the same for a test that reads no lexicon and whose spellings test closed grammar or word shapes (IPA, number speech, the word grammar).
- Code names a closed root by emoji in [`src/closed-roots.ts`](../../src/closed-roots.ts), not by a string spelling.
- **A fragment carries a tag.** A fragment is a one-token backtick span of native letters that parses as no word, such as an ending (`-n`) or a series vowel (`ua`); what counts as one is the header of [`src/forms/fragments.ts`](../../src/forms/fragments.ts). Its letters do not say which closed form it is, so a closed-form retie respells it by its tag, an attribute right after the closing backticks that names the member it spells: `` `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} `` (the set, then the member's job). A fragment that spells two forms in a row takes a **sequence tag**, its parts joined by `+` in the span's order (`` `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} ``); a part is a member's tag, or letters no member owns, written in quotes as a literal part (`form.roleLetter.extraNoun+'l'`). A fragment that names no form, such as a letter taught as a sound, takes `{data-form=none}`. The site renders the tag as `<code data-form="…">`, so the page reads the same.
- **The build checks every fragment.** On every page under `docs/grammar/`, `npm run build` fails a fragment with no tag, a tag that names no member of the inventory, a tag whose member is spelled otherwise than the fragment's letters, and a sequence tag whose parts' spellings joined differ from them. A page's own sets are those of the stage page its path names, so a Claritish lesson or a cheat sheet that shares a stage page's name takes none of them.
- **The tagger writes the tags; never tag by hand what it decides.** `npm run forms -- --tag-fragments` is its dry run: it tags each untagged fragment with the one member of its section's sets it spells, else the one form of any set it spells, and logs each fragment it leaves with its candidates to `tmp/logs/forms-tag-fragments.log`. It leaves a fragment that only its sentence settles: bare `x` is the joiner, a compound's seam or the plural, and `the` is the group separator or the reach seam with its vowel. `--write` writes those tags. For a fragment it leaves, pick the tag from its candidates and write it with `npm run forms -- --tag-fragments --apply FILE`, one tab-separated line per tag (`page:line`, the span as written, the tag), which writes nothing when any line fails. `SPAN#N` for the span replaces the tag of the line's Nth fragment of that span. A tag names the member the word grammar gives that place in the word (`src/grammar/shape-rows.ts`): the vowel after a reach seam is `form.vowelSeries`, a root's own vowel `form.letter`.
- **The worklist of old tags.** `npm run forms -- --tag-fragments --worklist` lists the tags the tagger once wrote on such fragments, on each page `src/forms/tags-read.json` does not name. Read each one's sentence, correct the wrong ones with `--apply`, then add the page to that file.

The house-cast English name (*Azozon*) stays. It is the capitalised root, and the retie rewrites that copy from the named word.
