# Summaries from rows: each agent summary rendered from the grammar files, so no row depends on one

**Status:** READY, 2026-12-23. User decision (2026-12-23), summaries-from-rows.md, decision 1: (a). It removes the dependency in one step with no loss, since every sentence is already a grammar-file literal, and it still leads to sentences composed from fields. (b) drops about 117 pending sentences and much else from the summaries for a long time; (c) never derives anything. User decision (2026-12-23), summaries-from-rows.md, decision 2: (a). Agents act on readings, cues and choice advice, so dropping them loses what the summaries are read for, and a hand-written tail keeps a second source. User decision (2026-12-23), summaries-from-rows.md, decision 3: (a). Those pages add no forms and have no rows of their own. User decision (2026-12-23), summaries-from-rows.md, decision 4: (b) The unpaid coverage report and the user's review only. User decision (2026-12-23), summaries-from-rows.md, decision 5: (c). A cite must point at something a learner reads: only agents read summaries, so a rule backed only by a summary quote is not taught on the page at all. The row quotes the section's prose sentence that states the rule; where none does, the example or table row that shows it; a bare anchor with a reason only where neither exists.

**Related:** [agent summaries](../../meta/grammar-docs.md#agent-summaries), [grammar tables](../../meta/grammar-tables.md) ([rows](../../meta/grammar-tables.md#rows), [cites and verdicts](../../meta/grammar-tables.md#verdicts), [section stamps](../../meta/grammar-tables.md#stamps), [inventories and form tables](../../meta/grammar-tables.md#inventories)), [what the build checks](../../meta/doc-style.md#what-the-build-checks), [retie-safe writing](../../meta/grammar-docs.md#retie-safe-writing); data `data/closed-words.csv` (`cue`), `data/lexicon-overlays.csv` (`mnemonic`), `data/lexicon-published.csv` (`kind`, `shape`, `size`); code `src/grammar/types.ts`, `src/grammar/render.ts`, `src/grammar/stamp.ts`, `src/grammar/check.ts`, `src/lint/summary-verdicts.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/agent-summaries.ts`, `src/lint/section-rules.ts`, `scripts/grammar-rows.ts`, `scripts/lint-agent-summaries.ts`, `scripts/hooks/procedure-at-edit.mjs`.

**Areas:** `language`, `tooling`

**Design authority:** none. No spelling, reading, rejection or message changes, and `npm run engine-diff -- --diff` gives zero differences after each story. A summary's wording may change where a template or a data home writes it; teaching prose changes only as decision 5 settles.

## Problem

The grammar rows are the design authority, but on the grammar pages they depend on the agent summaries, which are written by hand. Measured 2026-12-22:

1. **Rows quote the summaries.** Of the 5,701 quoted cites into grammar pages, 3,275 (57%) quote summary text, and 820 of the 1,031 rows that quote a page quote at least one summary. The quote is checked word for word, so a summary is the text a row is checked against, and the row holds a copy of the summary rather than a rule of its own.
2. **567 row-section pairs (286 rows) have only a summary quote.** Take the summary away and those rows cite nothing in that section's prose.
3. **Every summary sentence on a judged page is already in a grammar file, as a quote.** 121 stage pages, 119 of them judged, hold 2,777 summary sentences: 2,051 backed by a row's cite (1,756 by one row, 295 by two or more), 609 noise and 117 pending, from 610 `summaries.noise` and 129 `summaries.pending` entries. So the text exists in two places today, and the page's copy is the master.
4. **The rows point at a rule more than they state it.** A row that backs a sentence mostly backs it with a witness: its slot names a set (`root marker.scalarPos {parser.NUMBER_FEATURE_CONSTRUCTIONS}`), and its family, reach and key are listed. The content of the sentence lives elsewhere:
   - the word shape (*role letter `g` + count marker `ra` + one syllable per digit + `-l`*) in the word grammar;
   - the placement (*free-standing `?` right after the `/y/` words*) in parser code;
   - a meaning (*`yaol` = the claim matches, got it*) in the form tables and `closed-words.csv`;
   - a reading in `solve` templates.
   The row's own `summary` field is a label (*free-standing mark: rest of the sentence*), and only rejection rows carry `message` and `advice`.
5. **The noise sentences are row content with no field.** The 609 noise sentences, sorted roughly by their `why` (an approximate keyword split):
   - about 160 give a reading or meaning;
   - about 105 give advice on choosing between two accepted forms;
   - about 80 point to a table or another page;
   - about 70 are memory cues;
   - about 50 are a rule of sound or singing;
   - the rest are contrasts with other pages' forms, term definitions and lexicon notes.
   The 117 pending ones name a rule no field can state: where a stand-in's dependent ends, how far back a point-back hook looks, the alphabet, a root's shape, the derived ground cases.
6. **Hand upkeep is large.** 626 summaries on 146 pages, about 1,100 characters each. 416 commits in the last 90 days changed a summary line, and every reworded sentence loses its verdict and is judged again.

## Goals

- No row's cite quotes an agent summary, and the build fails one that does.
- On a stage page, every agent summary is written by `grammar-rows --render --write` from the grammar files and the data, between the same markers its row blocks use, and never by hand.
- Each sentence of a generated summary comes from a field: at first a row-owned text, then a template over the row's structured fields where one carries the same content.
- Each kind of noise sentence has a home in the data, and the summary renders it from there; pointers and memory cues are dropped.
- A coverage report pairs each hand-written sentence with the generated sentence that carries it, and the user reviews it before the hand-written text is deleted.

## Non-goals

- **Pages with no rows** keep hand-written summaries under today's rules and checks (decision 3): the recipe track (127 summaries on 6 pages), the Claritish lessons (33 on 10 pages), and the orientation, terminology and tool pages (33 on 9 pages).
- **No paid check.** The fresh-reader test and the English helper eval are not run for this epic (decision 4); either can still be run later on request.
- **No change to what the summaries say**, beyond what a template or a data home words differently, and the pointers and memory cues that are dropped.
- **No change to row blocks or trait badges**, apart from where the summary line sits relative to them.

## Design

### Step 1: the grammar files own the text

The flip is mechanical, because each sentence is already a literal in some grammar file (problem 3).

- **Row-owned text.** A row gains per-section agent text, one entry per section it speaks in: `{ anchor, says }`, where `says` is the sentence that today is the quote of that row's cite into the summary. A sentence that two or more rows quote is owned by one of them, a family or set row where one covers the others, and the others name it. The phase owner settles the field's name and how a shared sentence is named.
- **Noise and pending entries become text owners too, for now.** A `summaries.noise` or `summaries.pending` entry becomes an owned sentence with its kind (`noise:<why>`, `pending:<why>`) until step 3 gives it a home. Its `why` stays, so the report can still show what is not a rule.
- **Order.** A section's sentences render in today's order. A grammar file states the order of the sentences it owns in a section, and where two files own sentences in one section, the section's order list names them all. The first render reproduces today's summary text exactly on every stage page, apart from whitespace.
- **Rendering.** `grammar-rows --render --write` writes the `<!-- Agent summary: … -->` line of every stage page heading from the owned sentences, as it writes row blocks and badges. Generated tags (`{data-form=…}`) are written from the form table ids the text holds, as the fragment tagger does today.
- **Cites leave the summaries.** A cite's quote may no longer lie in a summary, and the build fails one that does. Each of the 3,275 summary quotes is either dropped, where the row already quotes that section's prose, or rehomed as decision 5 settles (the 567 pairs of problem 2).
- **Checks.** Summary verdicts go away on generated pages, since every sentence is backed by its owner by construction. The other checks keep reading the generated line: the format check, the coverage check, the form-miss check and the section stamp. A stamp's prose hash leaves the generated summary out, as it leaves out row blocks; the row hash takes in the owned text, since that text is now row content.
- **Bulk command.** One `grammar-rows` flag writes the owned text from today's pages into the grammar files, and the stage pages are then rendered; no page is edited by hand. Its dry run is the coverage report at zero difference.

### Step 2: templates over the structured fields

- An English template renders a sentence from a row's fields:
  - its slot and shape, through the form tables' spelling, English and job;
  - its positions (`at`), partners and counts;
  - its reach and family;
  - its endings and roles;
  - a rejection row's `advice` as the near miss.
- Where the template's output carries the same content as the row's owned text, by the coverage report and the user's review, the owned text is deleted and the template renders the sentence.
- A row whose content a template cannot carry keeps its owned text. `grammar-rows --summaries` reports, per page and per band, how many sentences come from a template, from owned text, from a data home, or are still pending.
- A rule that only owned text can state is a missing field, reported as the [rows](../../meta/grammar-tables.md#rows) rule says, never worked around in the template.

### Step 3: a home for each kind of noise (decision 2)

| Kind | Home |
|------|------|
| Reading or meaning | the row's reader note (`reader`), or the classification key's note |
| Memory cue | dropped by `summaries-drop-cues` (decision 2, as amended); until it lands, the inventory's cue column: `cue` in `closed-words.csv`, `mnemonic` in `lexicon-overlays.csv`, and a cue on a form table member where the cue is for one |
| Advice on a choice between accepted forms | a row field beside `prefer`, the realizer's canonical choice, naming the forms, the job that picks between them, and what to do when unsure |
| Rule of sound or singing | sound rows: a grammar file of literals that no engine reads, owned by [phonology](../../grammar/beginner/phonology.md) and [singability](../../grammar/intermediate/singability.md), so that sound rules are row content too |
| Root shape and other lexicon notes | the lexicon's own columns (`kind`, `shape`, `size`) and `convert-word`'s rules, rendered from there; this covers `root-tails.md` and `tail-suffixes.md`, the two stage pages no row cites |
| Pointer to a table or another page | dropped: a summary is read without its page, so the pointer is no use to its reader |
| Contrast with another page's form | the near miss of the rejection row that rules out the confusion, else owned text on the row that teaches the contrast |

A pending sentence keeps its owned text, marked pending, until its field exists, and the story that adds the field moves it.

### The coverage report (decision 4)

The report is unpaid and is never a gate. For each stage page section, it lists each sentence of the hand-written summary at the epic's base commit beside the generated sentence or sentences that carry it, and each generated sentence with no counterpart. A story that replaces owned text, with a template or a data home, prints the report for the sentences it changed. The user reviews it before that story's commit that deletes the hand-written text.

### What lands where

- [Agent summaries](../../meta/grammar-docs.md#agent-summaries) says a stage page's summary is generated and is edited by editing its owner, keeps the hand-written rules for row-less pages, and its `write-agent-summary` task says which file to edit.
- [Cites and verdicts](../../meta/grammar-tables.md#verdicts) loses the summary verdicts and gains the owned text.
- [What a row holds](../../meta/grammar-tables.md#rows) gains the owned text and, once step 3 lands, the advice field and the sound rows.
- The hook `scripts/hooks/procedure-at-edit.mjs` warns on a hand edit of a generated summary line.
- `AGENTS.md`'s *agent summaries first* line is unchanged, since agents read the summaries as before.

## Stories

In priority order. Each cites its part above.

| Story | Builds |
|-------|--------|
| `summaries-owned-text` | [Step 1](#step-1-the-grammar-files-own-the-text): the owned text, the order lists, the render, the bulk command and its coverage report, the build check on a summary quote on a rendered page, the stamp rule, the bare cite with a reason and the summary-only report for decision 5; proven on one page at zero difference |
| `summaries-rehome-beginner` | Decision 5 on the Beginner pages: each row-section pair backed only by a summary quote gets a cite a learner reads (about 140 pairs) |
| `summaries-rehome-intermediate-1` | Decision 5 on the Intermediate units *Names and spelling* through *Feelings and choices* (about 170 pairs) |
| `summaries-rehome-intermediate-2` | Decision 5 on the Intermediate units *Quoting and mentioning* through *Putting it together* (about 195 pairs) |
| `summaries-rehome-advanced` | Decision 5 on the Advanced pages (about 63 pairs) |
| `summaries-flip` | Step 1 on every stage page: the bulk command's `--write`, every summary quote dropped, the summary verdicts removed, the stamps rewritten, the docs and the hook |
| `summaries-data-homes` | [Step 3](#step-3-a-home-for-each-kind-of-noise-decision-2): readings, cues, choice advice and contrasts rendered from their homes, pointers dropped, after the user's review of the coverage report |
| `summaries-drop-cues` | Decision 2 as amended: the memory cues leave the summaries, a rule a cue sentence states stays, and the `cue` home goes |
| `summaries-sound-lexicon` | Step 3: the sound rows, and root shape from the lexicon's columns and the tail rules, after the user's review |
| `summaries-templates` | [Step 2](#step-2-templates-over-the-structured-fields): the template renderer in one pass over every family, and the per-source counts, after the user's review |

**The templates' dry-run count.** The templates carry 12 of the 2,142 hand-written rule sentences on the rows: 14 template sentences on 11 pages, 5 of them on Beginner pages and 9 on Intermediate ones. No family holds more than a few, so `summaries-templates` took every family in one pass and no follow-on story is left. The other sentences stay owned text, because no field holds what they say (a reading, an example with its English, a contrast, advice) or because the template would say more or less than its section teaches. `npm run grammar-rows -- --summaries` lists the 126 rules that only owned text states, each with the field it lacks.

## Open decisions

1. **How a summary's sentences come out of the rows.** Rows hold pointers today (a slot naming a set, a family, a reach, witnesses), and the content of a sentence lives in the parser, the form tables and the solve rules.
   - (a) Staged: first each sentence's text moves onto the row that owns it and summaries are rendered from rows, so the dependency flips at once; then English templates over the structured fields replace that text row by row, with a report of how many rows still carry hand text.
   - (b) Templates only: every sentence is rendered from structured fields, and rows gain the missing fields first; until then the rule is absent from the summary.
   - (c) Row text only: rows own hand-written English rule text rendered into summaries, with no templates.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It removes the dependency in one step with no loss, since every sentence is already a grammar-file literal, and it still leads to sentences composed from fields. (b) drops about 117 pending sentences and much else from the summaries for a long time; (c) never derives anything.

   **User decision (2026-12-23):** (a). It removes the dependency in one step with no loss, since every sentence is already a grammar-file literal, and it still leads to sentences composed from fields. (b) drops about 117 pending sentences and much else from the summaries for a long time; (c) never derives anything.

2. **The sentences no row backs.** 609 noise sentences: readings, advice on a choice between accepted forms, pointers, memory cues, sound rules, contrasts, lexicon notes.
   - (a) Each kind gets a home in the data and is rendered from there; pointers are dropped.
   - (b) They are dropped from the summaries, and stay in the prose for people.
   - (c) A hand-written tail in each summary, which no row cites and no check judges.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Agents act on readings, cues and choice advice, so dropping them loses what the summaries are read for, and a hand-written tail keeps a second source.

   **User decision (2026-12-23):** (a). Agents act on readings, cues and choice advice, so dropping them loses what the summaries are read for, and a hand-written tail keeps a second source.

   **Amended by the user (2026-12-24):** memory cues are dropped from the summaries rather than rendered from the data, since agents don't need them; learners keep them on the pages, the cheat sheets and the flashcards. Readings, choice advice and contrasts stay as decided. `summaries-drop-cues` builds this.

3. **Summaries on pages no row cites.** The recipe track (127), the Claritish lessons (33), and the orientation, terminology and tool pages (33).
   - (a) They stay hand-written, out of scope.
   - (b) Recipe summaries are generated from the stage rows each recipe cites; the others stay hand-written.
   - (c) They are removed.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Those pages add no forms and have no rows of their own.

   **User decision (2026-12-23):** (a). Those pages add no forms and have no rows of their own.

4. **How the generated summaries are shown to be as good as the hand-written ones.**
   - (a) The unpaid coverage report and the user's review, plus a paid fresh-reader test and English helper eval comparing the two.
   - (b) The unpaid coverage report and the user's review only.
   - (c) The paid checks only.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The paid checks measure whether an agent does as well with the generated text, which a pairing report cannot show.

   **User decision (2026-12-23):** (b) The unpaid coverage report and the user's review only.

5. **What a row cites once it may not quote a summary.** 567 row-section pairs (286 rows) are backed only by a summary quote today. Rows are the source, so the cite is the check that the page teaches the row.
   - (a) The row quotes a prose sentence of that section that states the rule, and where none does, the prose gains a sentence that states it, so the learner reads every rule the section's summary gives.
   - (b) The cite drops its quote and keeps its anchor, so it only says where the row is taught.
   - (c) As (a) where the prose has a sentence that states the rule; elsewhere a quote of the section's example or table row that shows it, and a bare anchor only where neither exists, with a reason as `noTeaching` gives one.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (c). A summary states only what its section teaches, so most of these rules are already in the prose, an example or a table, and quoting that keeps the check. A new prose sentence for each of the rest would lengthen the lessons with rules that examples already show. (b) loses the check that the page still teaches the row.
   **Settled by:** `summaries-owned-text`'s count of the 567 pairs by which of the three the section offers.
   **Count (2026-12-23, `npm run grammar-rows -- --summary-only`):** 425 pairs over 231 rows, each row counted as written (a set row once, not once per member, as the 567 counted them). 347 have a prose sentence with one of the row's forms, 68 only an example, 2 only a table row, 8 none. By band: Beginner 126, Intermediate 243, Advanced 56. A sentence that shares a form may still state another rule, so the 347 is an upper bound.

   **User decision (2026-12-23):** (c). A cite must point at something a learner reads: only agents read summaries, so a rule backed only by a summary quote is not taught on the page at all. The row quotes the section's prose sentence that states the rule; where none does, the example or table row that shows it; a bare anchor with a reason only where neither exists.
