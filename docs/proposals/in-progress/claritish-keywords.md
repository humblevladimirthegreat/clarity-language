# Claritish keywords: an English sound-alike for each drop-in stem

**Status:** IN PROGRESS, 2026-12-01. Phase 1 done 2026-12-01 (P1-U1, P1-U2, P1-A1): `data/claritish-keywords.csv` holds 22 rows (14 stems, 8 sakes; `uda` blank), and the policy is in [claritish-style.md](../../meta/claritish-style.md#sounds-like-keywords), the Claritish track of [grammar-docs.md](../../meta/grammar-docs.md#claritish-track), [Claritish notes](../../meta/flashcards.md#claritish-notes) and the learner [flashcards page](../../grammar/claritish/flashcards.md). Next: phase 2. Agent readings in phase 1 (part of the keyword set the user reviews at the end, so no *Decided by agent* entries): test 1 is judged by sound, not spelling, so six worked drafts were replaced (*ma'am*, *how am*, *Eve, um*, *boom*, *hey, yawn*, *bam*) and the audit replaced *ode* with *oh, deli*; `g` is hard (*go*, per phonology.md); the sakes table reads down its columns. User decisions, 2026-12-01: keywords for the 14 drop-in stems and the nine sakes; shown in each lesson's forms table and on the back of each Anki card, not on the cheat sheet; stored in a new `data/claritish-keywords.csv` keyed by form; an agent drafts every keyword and the user reviews the whole set once, at the end of the run, instead of approving each; the intro page adds that a keyword you make yourself also works; the Claritish track rule says a keyword is not a form.  
**Related:** [Claritish cheat sheet](../../grammar/claritish/cheat-sheet.md); the lessons [How sure are you?](../../grammar/claritish/could-be.md), [Decisions and tries](../../grammar/claritish/decisions-and-tries.md), [Wants and plans](../../grammar/claritish/wants-and-plans.md), [How do you know?](../../grammar/claritish/how-you-know.md), [Allowed and required](../../grammar/claritish/allowed-required-agreed.md), [Thanks and sorry](../../grammar/claritish/thanks-and-sorry.md); the [intro page](../../grammar/claritish/index.md) and [Claritish flashcards](../../grammar/claritish/flashcards.md); [Claritish track](../../meta/grammar-docs.md#claritish-track), [Claritish wording and voice](../../meta/claritish-style.md), [Claritish notes](../../meta/flashcards.md#claritish-notes); [`src/flashcards-claritish.ts`](../../../src/flashcards-claritish.ts), [`scripts/retie-docs.ts`](../../../scripts/retie-docs.ts), [`scripts/build.mjs`](../../../scripts/build.mjs), [`scripts/lib/changed-scope.ts`](../../../scripts/lib/changed-scope.ts).  
**Depends on:** none.  
**Design authority:** none. Memory aids only: adds no form and no reading.

## Design

The keyword tests, the file format, the lesson cell, the card line and why the header is not *Cue* are policy now: [Sounds-like keywords](../../meta/claritish-style.md#sounds-like-keywords). The checklist rows there already say the build checks the file and the lesson columns; P2-U3 makes that true.

### Where it shows

- **Lessons.** The lesson that first teaches a form (the one the flashcard generator files its note under) gets a **Sounds like** column in that form's table. The cell is exactly *`*keyword*`: scene*, rendered as `*every room*: you walked through every room yourself, and you remember it`; a row whose form has no keyword gets an empty cell.
- **Intro page.** One short paragraph: what the Sounds like column is, how to use it (say the drop-in, hear the keyword, picture the scene), and that a keyword you make yourself also works.
- **Anki.** The back of a note whose form is in a row, or is an ending variant of one, gains a muted line, *sounds like* `<i>keyword</i>`: scene, below the meanings. It reuses the `.also` class, so no CSS changes. The release id changes, as it does for any content change.
- **Checks** (a new `scripts/lint-claritish-keywords.ts`, run by the build): every form in the file is on the cheat sheet; forms in one row share a stem; no keyword or scene repeats (case and punctuation ignored); no cell is empty; every keyed form's lesson table has the column with the exact cell, and no other lesson table has it.
- **Retie.** `retie-docs --write` rewrites the forms column with the same respelling it applies to a backtick span in the docs.

## Plan

One phase left. At its end, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

### Phase 2: code, lessons, style

**Wave:** P2-U3, P2-U4a, P2-U4b. U3 edits only code and its tests; U4a and U4b edit disjoint lessons. U3 needs no lesson change: its lesson check runs on fixtures, and the orchestrator wires it into the build after the merge. U4a and U4b copy cell text from the phase-1 CSV. **Post-merge** (orchestrator, in this order): `npm run page-readers -- --write`, committed alone; the registry edits (register `scripts/lint-claritish-keywords.ts` in `scripts/build.mjs` and in `scripts/lib/changed-scope.ts` next to *lint claritish editor*, exactly as U3 reports; add the `data/claritish-keywords.csv` row to the Data table in `AGENTS.md`); then the tail; then the full verify. **Tail:** P2-S. **Gates:** each unit's scoped check; `npm run flashcards -- --pack claritish` and its import check ([flashcards](../../meta/flashcards.md)), with one keyed note's back read from `claritish.tsv`; one full `npm run verify -- --allow-generate` against the phase baseline; the final gate, a full `npm run verify` that passes against an empty baseline.

**P2-U3 Loader, checks, cards, retie.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Items: (a) `src/claritish-keywords.ts`: parse the CSV; the file checks of the Design section; a lesson-table check taking lesson markdown and the sheet, written as a pure function. Read lessons through `CLARITISH_FOLDER` and `claritishSheetTables` from `src/page-contracts.ts`, and reuse `spans` and `swapEnding` from `src/lint/cheat-sheet-tables.ts` and `endingVariants` from `src/flashcards-claritish.ts`. (b) `scripts/lint-claritish-keywords.ts`, which runs both checks on the real tree. It is not registered in the build: the report gives the exact lines for `scripts/build.mjs` and `scripts/lib/changed-scope.ts`. Run it once by hand; in the worktree it should fail only on missing lesson cells. (c) `src/flashcards-claritish.ts`: the keyword line on the back, from the CSV through the loader, in `meaningHtml` or next to it. (d) `scripts/retie-docs.ts`: respell the forms column with the function it applies to backtick spans in Markdown. (e) Tests on fixtures for (a), (c) and (d) in `src/claritish-keywords.test.ts` and `src/flashcards-claritish.test.ts`, recorded with `npm run test-doc-reads -- --write` on each.  
**May edit:** `src/claritish-keywords.ts`, `src/claritish-keywords.test.ts`, `src/flashcards-claritish.ts`, `src/flashcards-claritish.test.ts`, `scripts/lint-claritish-keywords.ts`, `scripts/retie-docs.ts`, `src/retie/` (one helper, if the span rewrite needs exporting), `scripts/lib/test-doc-reads.json`.

**P2-U4a Lessons: sure and knowing.**  
Agent `proposal-worker`, `model: fable`, effort `high`.  
Items: add the Sounds like column to the forms table of [How sure are you?](../../grammar/claritish/could-be.md), [How do you know?](../../grammar/claritish/how-you-know.md) and [Decisions and tries](../../grammar/claritish/decisions-and-tries.md), cells copied from the CSV in the format of the Design section, empty for an unkeyed row. Read each page's read-by block before reshaping its table. Change no other prose; if a lead sentence now miscounts the columns, fix that sentence only.  
**May edit:** those three lessons.

**P2-U4b Lessons: wants, permission, sakes, intro.**  
Agent `proposal-worker`, `model: fable`, effort `high`.  
Items: the same column on [Wants and plans](../../grammar/claritish/wants-and-plans.md), [Allowed and required](../../grammar/claritish/allowed-required-agreed.md) and the sakes table of [Thanks and sorry](../../grammar/claritish/thanks-and-sorry.md). On the [intro page](../../grammar/claritish/index.md), the one paragraph of the Design section, placed with the track-wide rules, naming no lesson.  
**May edit:** those three lessons and `docs/grammar/claritish/index.md`.

**P2-S Style gate (tail).**  
Agent `style-editor`, `model: fable`, effort `high`, fresh.  
Items: the `npm run changed-sections -- <rev>` list, with `<rev>` = `3aa5384`, the last commit before phase 1, against [doc-style.md](../../meta/doc-style.md) and [claritish-style.md](../../meta/claritish-style.md). Keyword and scene text is data: it may flag one, but edits the CSV and the matching lesson cell together or not at all.  
**May edit:** the listed pages and `data/claritish-keywords.csv`.

**User review.** After the final gate, the orchestrator gives the user the whole keyword table (forms, keyword, scene, the audit's notes on close calls), plus the stems left blank. Changes go into the CSV and the lesson cells in one commit, checked with `npm run verify -- --since origin/main`.

**Notes for the user review** (from the P1-A1 audit; give these with the table). Close calls that pass: `thagom` *ah, goal* ends in /l/, so it sounds like `thagol` (fallback *ah, go home*, weaker); `howam` *oh, wobble* and `thabem` *ah, belly* echo an `-l` ending; `thogem` and `thanam` share the *X, Y 'em* shape; *every room* adds a syllable; *shalom* stresses its second syllable; *who've* covers three forms whose `a` / `u` / `o` it cannot help with; *hoo-ah* is a US Army cheer; *Mom*, *wobble*, *not*, *body*, *wallet* give the *spa* vowel only in American English, and British *tube* adds a *y* glide; *eh* is read as the *bet* shrug. The sounds table's `o` cue is *Cambodia* (no glide), while every *oh* keyword glides. `uda` stays blank: no candidate passed without strain.

### Rule digest (copied into every brief)

```
Proposal: claritish-keywords.md (IN PROGRESS, phase 2). Design authority: none.
Policy: docs/meta/claritish-style.md#sounds-like-keywords. Keywords: data/claritish-keywords.csv
(22 rows; a stem or sake with no row gets an empty lesson cell). Copy cells from it verbatim.
Keyword tests: (1) sound: covers the stem's stressed first syllable, keeps its vowels
(u "you", o "oh", e "bet", a "spa"); (2) meaning: the scene states the drop-in's meaning
and claims nothing the lesson doesn't; (3) distinct: no shared keyword or scene; (4) blank
over strained: no row is better than a forced keyword.
The stem is the letters between the th / h / hw frame and the ending; a sake is keyed whole.
CSV data/claritish-keywords.csv: forms,keyword,scene. forms = sheet forms, space-separated,
one stem per row; keyword and scene are English only, scene has no final period.
Lesson column header: "Sounds like" (never "Cue": cue and card name editor parts).
Lesson cell: *keyword*: scene  (empty cell for an unkeyed row).
Card back: muted line, class "also": sounds like <i>keyword</i>: scene
Claritish lessons: no Ageben sentences, no links into the grammar, every drop-in in
backticks and on the cheat sheet. Read a page's read-by block before reshaping a table.
Read slices: list headings first (npm run -s outline -- FILE), then read only the ranges
you edit. Never run prettier. Run .ts with npx --no-install tsx.
Check work with: npm run verify -- --changed (plus npm test -- FILE for code you changed).
Never run a full verify, npm run build, or npm test.
In a worktree: start every Bash command with cd <wt> && and put <wt>/ on every path.
Never edit AGENTS.md, .claude/, scripts/build.mjs or scripts/lib/changed-scope.ts:
report the exact old and new text instead.
Stop and report instead of working around: a premise that no longer holds, a file you
need that is not on your May edit list, a decision your brief does not hand you.
At about 25 tool calls, check what is left. If it is small, finish the item, even past 25
calls. If a significant amount is left (more than a few edits, or pages you have not read
yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files
touched.
Hard stop at about 40 tool calls, at the first item boundary.
Report (about 150 words): done (one line); files touched (count); keyword table if you wrote
or audited keywords; lines the orchestrator must add elsewhere (exact text); verify line;
skips with reasons; left:; inefficient:.
```

### Commits

About seven left: P2-U3, P2-U4a, P2-U4b, `page-readers --write` (alone), registry edits and `AGENTS.md`, style gate, phase 2 consolidation; plus one for the user's review changes. Each message starts `claritish-keywords.md <ID>` and ends with `[skip-cd]` and the co-author lines.

## Open decisions

None blocks a phase.

- **The keyword set** (*review later*, per the user's 2026-12-01 decision). The orchestrator settles each keyword during the run and the user reviews all of them once, after the final gate. No per-keyword *Decided by agent* entries: the review table replaces them.

## Background

### Problem

In full Ageben, a root is easy to remember for two reasons. It has a concrete sense with a picture (`evum` is fishing), and a five-letter root's tail spells its kind. Claritish drop-ins get neither. Their stems are four-letter overlay roots with no tail, and the learner never meets the concrete sense. So `thevum` *from memory*, `thubom` *from the pattern*, `thalom` *want* and `thagom` *plan* are arbitrary letter strings tied to an English meaning. That holds for all 14 stems behind the 16 `-m` forms on the cheat sheet (`hwuvam`, `hwuvum` and `hwuvom` share one) and for the nine three-letter sakes.

The endings and the `a` … `u` vowels already have cues. The stems have none, so the only way the track gives a learner to recall one is rote repetition. The style guide asks for drop-ins that come to mind as you speak ([claritish-style.md](../../meta/claritish-style.md)).

### Goals

- Every stem that has a natural English sound-alike gets a **keyword** and a one-line **scene** joining it to the meaning.
- The learner sees the keyword where the stem is taught (the lesson's forms table) and where it is reviewed (the Anki card back).
- One file holds the keywords; a lint keeps the lessons in step with it, and a respelling reaches it through `retie-docs`.

### Non-goals

- Seed emoji, a named `a` … `u` vowel scale, production (meaning → form) cards: separate ideas.
- Keywords on the cheat sheet, in the journal editor, or on grammar pages.
- Keywords for the endings, the stance syllables (`tha`, `thu`, `tho`, `the`), the suffixes, the urges or the tone marks: they have cues already.


### Research

From memory and not re-checked; verify before citing anywhere a learner reads.

- **Atkinson & Raugh (1975)**, Russian vocabulary: the keyword method raised recall of meaning from the foreign word well above rote study.
- **Wang & Thomas (1995)** and similar: the advantage can shrink or reverse after a delay of days when the keyword was learned once and not reviewed. Spaced review is why the keyword goes on the card.
- **Direction:** gains are largest for recognition (form → meaning). Production gains are smaller because the keyword returns only part of the form; here the frame and ending are already known, so the missing part is small. That is an inference, not a measured result.
- **Supplied vs. self-made keywords:** findings vary by learner and keyword quality. Weak supplied keywords do worse than rote study, which is the reason for test 4.
