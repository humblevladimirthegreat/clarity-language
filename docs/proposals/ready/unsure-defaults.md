# Forms to use when unsure

**Status:** READY 2026-12-01. Split from `grammar-gaps.md` (D3). **User decisions** (all 2026-12-01):
- **Middle.** On a settled-to-passing scale, `-m` is the true middle, the most common reading, and the form to say when unsure. The current *unstated* readings of `-m` give way to the middles in [the table](#middle-readings), feeling duration included (*lingering*).
- **`-m` everywhere.** On every set chosen by an `-l` / `-m` / `-r` ending, including sets with no middle (fault, firm-soft, the tie, hooked joins, stand-ins), `-m` is the form to use when unsure and the member the marker sits on.
- **The marker.** One general **unpicked marker** says a choice was not made. The joker root `oheve` takes the abstract *wildcard*, moved from the asterisk `azugu`. On `/w/` it is `wohevem`, before the word it marks. On a noun it follows the role rule (`gohevem` after, `glohevem` before), and only on a noun with a stance ending (a stand-in). It leaves the marked word's ending unpicked, unless that word's page says otherwise. It never goes on an act word.
- **Where the rule lives:** knowing.md.
- **Kinds of unsure.** A learner unsure which form means what they mean is a teaching gap: the page says what each member adds. An English source that leaves a point open is a translation default, owned by the English helper and the journal editor.
- **Conventions** (usual forms; the other form stays allowed): a plain `/ɡ/` after the noun; soft and for-now acts take their vowel's word order; a resume, with a role pointer for a run of sentences about the same people and for *the other one*; `om` for *X's A and B*, once a check shows it means the same as `gegunum`; a respelled name, with a span when the spelling matters.

**Related:** [knowing.md](../../grammar/beginner/knowing.md), [sakes.md](../../grammar/beginner/sakes.md), [firm-soft.md](../../grammar/beginner/firm-soft.md), [fault.md](../../grammar/beginner/fault.md), [comparatives.md](../../grammar/beginner/comparatives.md), [hooks.md](../../grammar/beginner/hooks.md), [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md), [hooked-joins.md](../../grammar/advanced/hooked-joins.md), [`data/lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), [`data/lexicon-published.csv`](../../../data/lexicon-published.csv), [`data/word-slots.csv`](../../../data/word-slots.csv), [`morph-gloss-tables.ts`](../../../src/parse/morph-gloss-tables.ts), [`overlay-grade.ts`](../../../src/parse/overlay-grade.ts), [`word-order.ts`](../../../src/lint/word-order.ts), [overlay kinds](../../meta/parser-pipeline.md#overlay-kinds), [interpreter](../../meta/interpreter.md), [English helper](../../meta/procedures/english-helper.md), [design-decisions.md](../../meta/design-decisions.md).  
**Depends on:** none.  
**Order:** starts after `subject-matter-relation.md` closes; it edits `lexicon-overlays.csv`, english.md and terminology.md. Never runs during a phase of `grammar-newcomer-rewrite.md` or `grammar-gaps.md`; between their phases is fine, and the rebase before each gate merges their work. The rewrite's later phases rewrite for-a-sake.md (P15), try.md and feelings.md (P16), and mirative.md and want-and-decide.md (P23), and carry the new readings forward.  
**Design authority:**
- `-m` reads as the middle on MAY (`thomam`), the sake time horizon (`…tham`, `…thom`), WANT (`thalom`), ATTEMPT (`howam`), the seven evidentials, MIRATIVE (`emem`) and the feeling duration tail, with the readings in [the table](#middle-readings).
- Gloss tags: `WANT-unstated` → `WANT-these-days`, `ATTEMPT-unstated` → `ATTEMPT-real-go`, sake grain `any-term` → `for-a-while`, emotion duration `OPEN` → `LINGERING`. Stance grade `default` → `middle`.
- `-m` is the stated when-unsure form on every set chosen by its ending.
- New overlay `ohevem` (kind `unpicked`, gloss `UNPICKED`) on `/w/`, and on `/ɡ/` beside a stand-in. It goes before a word whose ending makes a stance choice and which ends in `-m`; `/w/` before a join word is allowed for it, as it is for `wubam`. Rejected elsewhere: before a `/y/` act word, on an ordinary noun or adjective, or on a word not in `-m`.
- `oheve` gains the abstract *wildcard*, and `azugu` loses it.
- No other form changes. The conventions name usual forms; what parses does not change.

## Problem

Many choice sets in Ageben name no member to use when a learner cannot tell which one fits; 25 such gaps were logged from the newcomer rewrite (see [Items](#items)). Two rules existed, each stated in one place: `-m` as the default on the settled-to-passing scale (glossed *unstated*) and *keep `-m`* for hooks. A learner could not tell how far either reached. Meanwhile `-m` meant *unstated* on some scales and a real value on others, and nothing let a speaker say outright that they were not choosing.

## Goals

- One rule, taught once on knowing.md: an optional word is left out; a set chosen by an `-l` / `-m` / `-r` ending takes `-m`.
- `-m` is a real middle on every settled-to-passing scale.
- The unpicked marker, taught where each of its uses first fits.
- Every item below closed: by the rule, by its page saying what each member adds, by a translation default, or by a named usual form.

## Non-goals

- No change to the noun endings `-l` / `-m` / `-n`. They pick a sense, not a stance, so the word-endings.md item is a teaching gap.
- Leaving out a degree word, a reach vowel or a feeling's strength already says nothing about it; that stays as it is.
- No style gate, since style reviews run only for new pages until `grammar-newcomer-rewrite.md` is done. The [closing](#closing) step queues one.

## Design

### The rule {#the-rule}

Taught in a new section, knowing.md `#when-unsure`, right after the settled-to-passing scale:

1. **An optional word: leave it out.** The point stays unstated (no degree word: strength unstated).
2. **A set chosen by an ending: use `-m`.** On a scale it is the middle, the likeliest value, so it is the best guess. On a set with no middle, it is the member the set's page names as the everyday one.
3. **To say you are not choosing,** put the marker before the `-m` word (taught in phase 3).

Pages that own an ending set state it in one sentence that links back to `knowing.md#when-unsure`. hooks.md's *keep `-m`* becomes an instance of the rule.

### Middle readings {#middle-readings}

| Word | `-l` / `-r` | `-m` now | `-m` becomes | Gloss tag |
|------|-------------|----------|--------------|-----------|
| MAY `thomam` | I'll find out / who knows | follow-up unstated | *we'll see*: you'll take the answer if it comes, but won't chase it | `MAY` (kept) |
| sake horizon `…tham`, `…thom` | lasting / immediate | horizon unstated | *for a while*: the payoff covers a stretch (this week, this project) | `for-a-while` |
| WANT `thalom` | keeps coming back / a whim | duration unstated | *these days*: a want that holds through this stretch of life | `WANT-these-days` |
| ATTEMPT `howam` | committed / trial run | unstated | *gives it a real go*: a proper effort, dropped if a fair try fails | `ATTEMPT-real-go` |
| evidentials `-m` (seven channels) | strong / weak evidence | the channel alone | *fair evidence*: good enough to go on, neither vivid nor faint | bare tag (kept) |
| MIRATIVE `emem` | firm / loose expectation overturned | degree unstated | against an *ordinary* expectation | `MIRATIVE` (kept) |
| feeling duration `-m` | SETTLED / FLEETING | OPEN, unsaid | *lingering*: it stays a while, then passes | `LINGERING` |

Already a true middle, no change: DECISION `ogem`, PLAN `agom`, NOTIONAL `eyum`, NOT-YET `elom`, the sake `ought` and `unmet` grains.

### The marker {#the-marker}

`wohevem` (`w` + the joker root `oheve` + `-m` for its abstract, *wildcard*). Cue: *a joker stands in for any card.* It goes right before the word it marks, and the word ends in `-m`, the placeholder. The marker says that member is not claimed: `zahelan wohevem thomam vagamul.` *Ahelan may be crying; I'm not saying what I'll do about it.* Its intended gloss is `z-Ahelan | [w-UNPICKED | th-MAY] | v-cry`.

Probe, 2026-12-01, with the degree word `welazem` standing in: a `/w/` word already parses before a `/th/` stance word (`[w-very | th-MAY]`), a hinge (`[w-very | th-because]`), an `/h/` stance word, a sake word on `/ɡ/`, and a `/w/` stance word. It is rejected before a `/y/` act word (*a /y/ word starts a turn*) and before a join word (*the only /w/ before a join word is `wubam`*). So:

- **Phase 3:** the overlay, and its use before `/th/`, `/h/`, `/ɡ/` and `/w/` words with a stance ending, all on slots that parse already.
- **Phase 4:** the two new slots: before a join word (the tie `zoem`, the hooked joins in `-m`), and on a stand-in as `gohevem` after or `glohevem` before.
- **Rejected,** each with an id and a design-decisions.md entry: before an act word (how firmly you hold your own act is yours to set); on an ordinary noun or adjective (its ending picks a sense); before a word not in `-m`.

### Sets with no middle

Each states `-m` as its form when unsure: fault `thahum` (plain cause), firm-soft `yam` / `yem` / `yom` / `yum` (offered), the tie `zoem` (approximate), the hooked joins in `-m`, stand-ins in `-rm`, and the hyperbole and hinge endings on their pages.

## Items
<a id="items"></a>

Moved from `TODO.md` *Grammar gaps* on 2026-12-01; the rest of each line is in `grammar-gaps.md`. Each names the unit that closes it.

- **The rule (1b):** word-endings.md, closed as a teaching gap (Non-goals).
- **`-m` when unsure:** firm-soft.md (2a); fault.md, comparatives.md, hooks.md (2b); because-and-iff.md, stand-in-vowels.md (I8), hooked-joins.md, special-values.md (2c); sakes.md (1b).
- **Teaching gaps (3d):** roles.md role vowels; dependents.md `darl` / `derl`; here-there.md `em` / `el`; fill-ask-roles.md (I6); ranges.md.
- **Translation defaults:** causation.md's three hinges, clause-sequence.md, exactly-like.md `hewem` / `hewel` (3c); want or plan in the Claritish track (3b).
- **Leave it out:** very-and-slightly.md (2d), evidentiality.md's channel (1d), plurality.md `-x` (2b).
- **Conventions:** firm-soft.md word order (2a); left-bound-adjectives.md, pronouns.md (2b); list-structure.md (I13), spans.md (2c).

## Plan

Four phases, each a wave of `proposal-worker` units in worktrees, then the orchestrator's after-merge steps, the [rebase](../../meta/procedures/proposals.md#rebase-before-the-final-check) and the phase gate. At the end of each phase, and whenever the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Cuts.** Phase 1 changes the readings that every later prose unit cites. Phase 2 states the rule on each set's page, and needs knowing.md `#when-unsure` from phase 1 to link to. Phase 3 adds the marker and teaches it on knowing.md, in one unit, since a parser change ships with the grammar that teaches it. Phase 4 adds the marker's two new slots with their teaching, plus the checkpoint, which needs phase 3's forms. Within each wave the units edit disjoint files. Registry files (lexicon CSVs, `word-slots.csv`, `interpreter.md`, `design-decisions.md`, `unassigned-reserved.md`, cheat-sheet hand rows, the drill allowlist, level reviews, the round-trip ratchet, `scripts/lib/test-doc-reads.json`, `AGENTS.md`, `.claude/`) are the orchestrator's, except where a **May edit** names one.

**Morph glosses.** Phase 1's prose units run beside 1a, so in their worktrees the old tags still parse. They write gloss lines as `parse.mjs` prints them there, and the orchestrator's `regloss-docs --write` after the merge brings every gloss line to the new tags.

### Phase 1: the middle readings

Before the wave: `npm run verify -- --baseline`, then `npm run unit-worktree -- add 1a 1b 1c 1d`.

**1a Middle readings in data and code.**
Agent `proposal-worker`, `model: opus`, effort `high`.
- In `lexicon-overlays.csv`, change the gloss and definition of each row in [the table](#middle-readings) to its middle reading and tag: `omam` (`th`, `w`), `alom`, `owam`, and the `-m` row of each evidential and of `emem`.
- In `morph-gloss-tables.ts`, change `SAKE_GRAIN` `a` and `o` `m` to `for-a-while` and `EMOTION_DURATION` `m` to `LINGERING`.
- In `overlay-grade.ts`, rename `StanceGrade` `default` to `middle` and update every use (`grep -rn '"default"' src/parse src/interpret` first). Check that no reader or solver row treats the `-m` grade as *no claim*; where one does, make it read the middle.
- Update the reader notes in `constructions.ts` and `llm-prompt.ts` (*OPEN unsaid*, *any-term*), the comments and tests that quote the old tags (`gloss-structure.ts`, `gloss-inverse.ts`, `gloss-leaf-sake.ts`, `morph-gloss.test.ts`, `read.test.ts`, `run.test.ts`), the stance-grade paragraph in parser-pipeline.md, and the tag names in interpreter.md and solver.md.

Edit no page under `docs/grammar/`.
**May edit:** `data/lexicon-overlays.csv`, `src/parse/`, `src/interpret/`, `docs/meta/parser-pipeline.md`, `docs/meta/interpreter.md`, `docs/meta/solver.md`, `docs/meta/glosses.md`.

**1b The rule and the beginner middles.**
Agent `proposal-worker`, `model: opus`, effort `high`.
- On [knowing.md](../../grammar/beginner/knowing.md), at the settled-to-passing scale: `-m` is the middle and the most common reading, no longer *default; unstated*. `thomam` is *we'll see*: its table row, the prose and the cue.
- Add the section `#when-unsure` with parts 1 and 2 of [the rule](#the-rule), one example of each, and an Agent summary.
- On [sakes.md](../../grammar/beginner/sakes.md) and [thanks-and-sorry.md](../../grammar/beginner/thanks-and-sorry.md), `…tham` is *for a while* (table rows, prose, Agent summaries). sakes.md says that when the horizon is unsure, `…tham` is the best guess, and links back to the rule.
- On [how-you-feel.md](../../grammar/beginner/how-you-feel.md), the duration `-m` is *lingering*.
- Fix each Practice item that teaches *unstated* for these forms, keeping its count and kind.

**May edit:** those four pages.

**1c Intermediate middles.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- [want-and-decide.md](../../grammar/intermediate/want-and-decide.md): `thalom` is *these days*.
- [try.md](../../grammar/intermediate/try.md): `howam` is *gives it a real go*.
- [for-a-sake.md](../../grammar/intermediate/for-a-sake.md): `…thom` is *for a while*.
- [feelings.md](../../grammar/intermediate/feelings.md): the duration `-m` is *lingering* where it is named.

In each, change the table rows, prose, cue column (*`-m` ≈ open* becomes *`-m` middle*), Agent summaries and Practice, keeping each item's count and kind. Each page says `-m` is the best guess when unsure, with a link back to the rule.
**May edit:** those four pages.

**1d Evidence and surprise.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- [evidentiality.md](../../grammar/intermediate/evidentiality.md): each channel's `-m` is *fair evidence*, between strong and weak. The page also says that when you can't name the channel, you leave the channel word out (the leave-it-out item).
- [mirative.md](../../grammar/intermediate/mirative.md): `emem` overturns an ordinary expectation.
- [intention.md](../../grammar/beginner/intention.md) and [review-intermediate.md](../../grammar/intermediate/review-intermediate.md): fix each *unstated* that names a reading above. Level-review items keep their count and kind.

**May edit:** those four pages.

**After the merge (orchestrator), in order:**
1. `npx --no-install tsx scripts/regloss-docs.ts --write`, committed alone.
2. `npm run cheat-sheet-blocks -- --write`, alone.
3. The cheat-sheet hand rows that name these readings: `grep -n "unstated\|any-term\|OPEN"` in knowing-intending.md, why-allowed.md, comparing.md and to-english.md.
4. `npm run english-helper-wordnet`, if the overlay glosses leave its index stale.
5. The reported registry edits, then `npm run test-doc-reads -- --write FILE…` for reported tests.
6. `npm run round-trip -- --lower`.
7. `npm run english-helper-recall -- --check`, since the regloss touches recipe glosses; record the result on the Status line.

### Phase 2: `-m` on every set, and the conventions

Before the wave: baseline, then worktrees 2a to 2d.

**2a Firm-soft.**
Agent `proposal-worker`, `model: opus`, effort `high`.
- [firm-soft.md](../../grammar/beginner/firm-soft.md): when unsure how firmly to hold an act, use `-m` (offer it). Soft and for-now act words take the word order of their vowel's act; the page states this and [speech-moves.md#act-word-order](../../grammar/beginner/speech-moves.md#act-word-order) states it too.
- [`word-order.ts`](../../../src/lint/word-order.ts) maps all twelve act words, not only the four in `-l`, with tests. Fix each doc example the wider lint flags, except on a page another phase-2 unit edits: report those, for the orchestrator to fix after the merge. Past five pages, stop and report the list.

**May edit:** `docs/grammar/beginner/firm-soft.md`, `docs/grammar/beginner/speech-moves.md`, `src/lint/word-order.ts` and its test, and the pages of any flagged example, up to five, none of them on 2b's, 2c's or 2d's list.

**2b Beginner sets and conventions.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- [fault.md](../../grammar/beginner/fault.md) (`thahum` when unsure), [comparatives.md](../../grammar/beginner/comparatives.md) (`zoem` when unsure) and [hooks.md](../../grammar/beginner/hooks.md) (*keep `-m`* becomes the rule, with a link): one sentence each.
- [plurality.md](../../grammar/beginner/plurality.md): if no `-x` leaves the number unstated, say to leave `-x` out when unsure. If no `-x` means *one*, write it up as a teaching gap instead.
- [left-bound-adjectives.md](../../grammar/beginner/left-bound-adjectives.md): the plain `/ɡ/` after the noun is the usual form, and `gl-` is for the uses the page lists.
- [pronouns.md](../../grammar/beginner/pronouns.md): the resume is the usual form, and the role pointer is for a run of sentences about the same people and for *the other one*.

**May edit:** those six pages.

**2c Later sets and conventions.**
Agent `proposal-worker`, `model: opus`, effort `high`.
- [because-and-iff.md](../../grammar/intermediate/because-and-iff.md), [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md) (`-rm`), [hooked-joins.md](../../grammar/advanced/hooked-joins.md) and [special-values.md](../../grammar/advanced/special-values.md): `-m` when unsure, one sentence each, with a link back.
- [list-structure.md](../../grammar/intermediate/list-structure.md): first check with `parse.mjs --llm-prompt` and `reading.mjs` that `zodozel zogozel zal om bahelan` and `zodozel zogozel zam gegunum blazozon` read the same. If they do, `om` is the usual form. If not, write up the difference and skip.
- [spans.md](../../grammar/beginner/spans.md): respell the name of a person or place you talk about; keep the span when the spelling matters.

**May edit:** those six pages.

**2d Leftover *unstated* mentions.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- [very-and-slightly.md](../../grammar/beginner/very-and-slightly.md): when unsure of the strength, leave the degree word out.
- In [purpose.md](../../grammar/purpose.md) (per [orientation-style](../../meta/orientation-style.md)), [terminology.md](../../grammar/terminology.md), [say-tense.md](../../grammar/say-tense.md) and [say-amounts.md](../../grammar/say-amounts.md), fix each *unstated* that names a reading changed in phase 1 (`grep -n unstated` per page). Leave the others, such as an unstated subject.

**May edit:** those five pages.

**After the merge:** cheat-sheet blocks, alone; registry edits; `round-trip -- --lower`; `english-helper-recall -- --check` (2d edits recipes).

### Phase 3: the marker; gaps and translation

Before the wave: baseline, then worktrees 3a to 3d.

**3a The unpicked marker.**
Agent `proposal-worker`, `model: opus`, effort `high`. Follow [lexicon.md](../../meta/procedures/lexicon.md) for the lexicon step.
- In `lexicon-published.csv`, move the abstract *wildcard* from `azugu` to `oheve`, with the mnemonic *a joker stands in for any card; a wildcard is a choice left open*. Give `azugu` a new abstract or none, as a lexicon choice.
- Add overlay rows `ohevem` `w`, kind `unpicked`, gloss `UNPICKED`, anchor `knowing.md#when-unsure`. Add the kind to [overlay kinds](../../meta/parser-pipeline.md#overlay-kinds) and to the classify mapping.
- Enforce [the marker](#the-marker)'s phase-3 slots and rejections, with a `word-slots.csv` row and rejection ids. Add the interpreter classification row and frame, the reader note in `constructions.ts`, morph-gloss tests, design-decisions.md entries for the three rejections, and `unassigned-reserved.md` if it lists a spelling that changes.
- Teach the marker as part 3 of `knowing.md#when-unsure`: the form, the cue, the example under [the marker](#the-marker), a `/w/` stance example, and the Agent summary.
- Run `npm run grammar-check` if the sentence grammar changes.

**May edit:** `data/lexicon-published.csv`, `data/lexicon-overlays.csv`, `data/word-slots.csv`, `src/parse/`, `src/interpret/`, `docs/meta/parser-pipeline.md`, `docs/meta/interpreter.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `docs/grammar/beginner/knowing.md` (not its Practice).

**3b Claritish.**
Agent `proposal-worker`, `model: opus`, effort `medium`. Follow [claritish-style.md](../../meta/claritish-style.md).
- In the lessons, the cheat sheet and the editor data, update each *unstated* or *default* gloss for a word in [the table](#middle-readings) (`grep -ln "unstated\|default" docs/grammar/claritish/ data/claritish-*`).
- [wants-and-plans.md](../../grammar/claritish/wants-and-plans.md): when the English doesn't say want or plan, the journal editor asks, if its flows already ask such questions. Otherwise use the form that adds least to the English. Record the pick per [cues](../../meta/claritish-editor-data.md#cues).

**May edit:** `docs/grammar/claritish/`, `data/claritish-*.csv`, `data/claritish-flows.json` (then `npm run format-json`).

**3c Translation defaults.**
Agent `proposal-worker`, `model: opus`, effort `high`. Follow [english-helper.md](../../meta/procedures/english-helper.md).
- For English *if*, *only if*, *if and only if* and bare *if* (causation.md's three hinges), the clause joins (clause-sequence.md) and *like* / *exactly like* (exactly-like.md), give the form that adds no more than the English says.
- Put each in [english.md](../../grammar/english.md) or its `say-*.md` recipe, and in the helper when it picks among them.
- A pick the owning grammar page already makes is autonomous. A pick where each member adds something the English lacks is written up as review-later, with a recommendation.

**May edit:** `docs/grammar/english.md`, `docs/grammar/say-*.md`, `src/english-helper/`.

**3d Teaching gaps.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
- On [roles.md](../../grammar/beginner/roles.md) (role vowels), [dependents.md](../../grammar/beginner/dependents.md) (`darl` / `derl`), [here-there.md](../../grammar/beginner/here-there.md) (`em` / `el`), [fill-ask-roles.md](../../grammar/intermediate/fill-ask-roles.md) (the fill-ask vowel), [ranges.md](../../grammar/intermediate/ranges.md) (the range hook) and [word-endings.md](../../grammar/beginner/word-endings.md), check that the page says what each member adds, so a learner can choose by meaning.
- Where it does, the item closes with no edit. Where it doesn't, add a sentence or a table column. A member whose meaning no page gives is written up, not invented.

**May edit:** those six pages.

**After the merge:** cheat-sheet blocks, alone; `npm run page-readers -- --write`, alone, if a read-by block changes; `npm run english-helper-wordnet`; registry edits; `round-trip -- --lower`; `english-helper-recall -- --check`, with the result on the Status line.

### Phase 4: the marker's new slots, and the checkpoint

Before the wave: baseline. The orchestrator probes the phase-4 shapes in one `parse.mjs` batch: `wohevem` before `zoem`; `wohevem` before a hooked join in `-m`; and `gohevem` after and `glohevem` before a stand-in in `-rm`, using an existing stand-in example from `find.mjs`. It pastes the results into 4a's brief. Then worktree 4a.

**4a Marker before joins and on stand-ins.**
Agent `proposal-worker`, `model: opus`, effort `high`.
- Allow `wohevem` before a join word in `-m`, beside `wubam`, and the `/ɡ/` marker after, or `gl-` before, a stand-in in `-rm`, with rejection ids for the rest.
- Teach each where its set is taught: the tie on [comparatives.md](../../grammar/beginner/comparatives.md), on [hooked-joins.md](../../grammar/advanced/hooked-joins.md), and on [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md). [list-structure.md](../../grammar/intermediate/list-structure.md)'s *no other `/w/` word goes before a join word* names the marker.
- Add the interpreter rows, morph-gloss tests and the `word-slots.csv` row. Run `grammar-check` if the sentence grammar changes.

**May edit:** `src/parse/`, `src/interpret/`, `data/lexicon-overlays.csv` (a `g` row), `data/word-slots.csv`, `docs/meta/interpreter.md`, `docs/meta/parser-pipeline.md`, `docs/meta/design-decisions.md`, those four pages (not their Practice).

**4b Checkpoint: when unsure.**
Agent `checkpoint-writer`, `model: opus`, effort `high`. Runs in the main checkout at the same time as 4a; it reads only knowing.md, which 4a does not edit. The orchestrator rebuilds the pack (`node scripts/checkpoint-pack.mjs`) right before it.
- A **top-up** on knowing.md per [drill-generation.md](../../meta/procedures/drill-generation.md) (Execute, Recycle): at least one item on `-m` as the middle, one on what to say when unsure, and one on the marker, in kinds the sitting is short of, within the procedure's limits.

**May edit:** the Practice section of `docs/grammar/beginner/knowing.md`, the drill allowlist.

**After the merge:** cheat-sheet blocks, alone; registry edits; `round-trip -- --lower`; then the rebase, the gate and the [closing](#closing).

### Rule digest
<a id="rule-digest"></a>

Copied into every brief, with the brief's own items, files and worktree path.

> - The language is **Ageben**. Write only current forms and current English names.
> - **The design:** `-m` on a settled-to-passing scale is the true middle and the most common reading (MAY *we'll see*; sake horizon *for a while*; WANT *these days*; ATTEMPT *gives it a real go*; evidentials *fair evidence*; MIRATIVE an ordinary expectation; feeling duration *lingering*). On every set chosen by an `-l` / `-m` / `-r` ending, `-m` is the form to say when unsure. An optional word is left out when unsure. The rule is taught at `knowing.md#when-unsure`; other pages state it for their own set in one sentence and link back. The unpicked marker `wohevem` (joker root, abstract *wildcard*) goes before an `-m` word and says its ending choice is not claimed; never on an act word or an ordinary noun or adjective. A learner unsure which form means what they mean is a teaching gap (the page says what each member adds), never a default.
> - **Check forms** in one batched call: `node scripts/parse.mjs --check-lexicon '<a>' '<b>' … --at <page>#<id>`. Use `--llm-prompt` only to work out what a sentence means. Count examples with `node scripts/find.mjs`, never grep. Write gloss lines as `parse.mjs` prints them in your worktree.
> - **Roots** come from the lexicon or `npm run convert-word`; never spell one by hand.
> - **Registry files** (lexicon CSVs, `word-slots.csv`, `interpreter.md`, `design-decisions.md`, `unassigned-reserved.md`, cheat-sheet hand rows, the drill allowlist, level reviews, `scripts/lib/test-doc-reads.json`, `AGENTS.md`, `.claude/`): edit one only if your **May edit** names it; otherwise report the exact old and new text. Never edit a `<!-- generated -->` block.
> - **Grammar prose:** follow the [doc-style checklist](../../meta/doc-style.md#checklist), the [house cast](../../meta/grammar-docs.md#house-cast) and [marking Ageben](../../meta/grammar-docs.md#marking-ageben). Stage pages never link forward or into `say-*.md`. Write `*a* / *b*`. No omissible leading assertion turn. When a section's rule changes, update its `<!-- Agent summary -->`. Before reshaping a table or rewording Practice, read the page's read-by block. When you change an existing Practice item, keep its count and kind.
> - **Code:** about 800 lines soft limit per source file, 1500 ceiling. A parser change ships with the grammar edit that teaches it. Run `.ts` with `npx --no-install tsx`. Record a new or edited test with `npm run test-doc-reads -- --write FILE` (report it).
> - **Read slices:** `npm run -s outline -- FILE` first, then the line ranges you edit. Never read a whole long page.
> - **Worktree:** start every Bash command with `cd <wt> && `, and give every Read, Edit and Write path as `<wt>/…`.
> - **Check:** `npm run verify -- --changed` (plus `npm test -- FILE` for code you changed), each in its own Bash call. Never run a full `verify`, `npm run build` or a bare `npm test`. A failure that names only a registry change you are reporting, a stale generated cheat-sheet block, or a morph gloss the regloss will rewrite is expected; say so.
> - **Decisions:** settle none your brief does not settle. Write it up (problem, options, **Recommendation:** with (high), (medium) or (low)), skip the item, and go on.
> - **Stop and report** instead of working around it, when: a premise of the item no longer holds; later items would need a different design; skipping would leave a broken state; or a file you need is not on your list.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - **Report** (about 150 words; no narration, no file list): done (one line); forms, ids or glosses a later unit needs; files touched (count); registry edits (exact old/new); tests to record; `AGENTS.md` / `.claude/` lines; the `verify` line; skipped, with the write-up; lexicon choices; **left:**; **inefficient:**.

### Gates

- **Unit:** its scoped check, `npm run verify -- --changed` (`--allow-generate` for 4b), plus `npm test -- FILE` for changed code.
- **Phase:** `npm run verify -- --baseline` before the worktrees; after the merge steps and the rebase, one full `npm run verify -- --allow-generate` against the baseline.
- **Recall gate:** phases 1, 2 and 3 run `npm run english-helper-recall -- --check` after the merge, with the result on the Status line; a drop is that phase's to fix.
- **Final:** a full `npm run verify` against an empty baseline once no **generate** row is left. If phase 4's gate already passed that way, that is the final gate.
- **Style:** no style gate (Non-goals). Each prose brief names the doc-style checklist.

### Commits

About 32:
- Phase 1, 10: four units, the regloss alone, the cheat-sheet blocks alone, the hand rows and registry edits, the wordnet index if stale, the ratchet, the consolidated proposal.
- Phase 2, 7: four units, blocks, registry edits and ratchet, consolidation.
- Phase 3, 9: four units, blocks, page-readers, wordnet, registry edits and ratchet, consolidation.
- Phase 4, 6: two units, blocks, registry edits and ratchet, consolidation, closing.

Each message starts `unsure-defaults.md <ID>: <name>`, then `[skip-cd]` and the co-author line. A review-later decision gets its own commit, *`unsure-defaults.md`: decide <topic> (agent, <confidence>)*.

### Closing
<a id="closing"></a>

After the final gate, the orchestrator does three things:
1. Adds one item to `grammar-newcomer-rewrite.md`'s plan: a `style-editor` review (`model: fable`, effort `high`) of the sections this run changed (`npm run changed-sections -- <rev before phase 1>`), to run once that rewrite is done.
2. Adds one digest line there: *`-m` on a settled-to-passing scale is the middle, and the form to use when unsure, per knowing.md#when-unsure*.
3. Deletes this file with `git rm`, since the grammar pages, meta notes and data own every result.

## Open decisions

None block a phase. Units write up what their brief leaves open. The likely ones are each named in its item: plurality's bare noun (2b), the `om` / `gegunum` meaning check (2c), the translation picks (3c), and members with no stated meaning (3d).
