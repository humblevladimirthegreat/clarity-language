# Scope traits: the glossary, four restatements, D-44

**Status:** IN PROGRESS, 2026-12-07, phase 1 done 2026-12-07 (C1, R2, R3, K1; verify PASS, engine-diff 0 differences); next phase 2 (planned by the run queue). Settled in phase 1: open decision 2 (autonomous): the contrary row states its operand (`operand: { families: ["stance","intention"] }` on `FamilyRow`, derive rule `operand:<family>`), and `FrameReach` stays. *Decided by agent:* (1) 2026-12-07, the force × force pair cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts` (the derived order; `FROZEN` and three tests updated, engine-diff 0 differences), because a `self` anchor standing in for the general one would only rename the exception (`binder` and `intention` keep the general anchor first), high, not flagged, carried in e0c265c95, recorded 17fce0704. (2) 2026-12-07, clause § which covers which defines every trait value but *frame* and *intensify*, one line each, naming holders not yet taught in words with no form and no link, medium, not flagged, carried in bbcc6deef, recorded 5c22aab73. (3) 2026-12-08, word-reach keeps its five section ids, each heading retitled to name its trait with words close to the id, plus new `#layer` and `#doubling` (open decision 1), because the ids already name each trait's concept and 37 row cites and nine pages point at them, high, not flagged, carried in phase 2's W1.

**Epic:** `scope-traits.md` (the glossary part, story `scope-traits-glossary.md`: word-reach as one short section per trait, each value at its earliest stage, the four restatements with their pages and data, the word-reach fixes, D-44, the word-reach cheat sheet). Row fields, badges and the two reading changes are the epic's other stories.

**Related:** [word-reach](../../grammar/intermediate/word-reach.md), [its cheat sheet](../../grammar/cheat-sheets/word-reach.md), [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which), [contrary-to](../../grammar/intermediate/contrary-to.md), [verb-and-stance-joins](../../grammar/intermediate/verb-and-stance-joins.md), [dependents](../../grammar/beginner/dependents.md#hinges), [stand-in-vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in-back), [design-decisions](../../meta/design-decisions.md), [interpreter.md § family profiles](../../meta/interpreter.md#family-profiles), `src/parse/scope-profiles.ts`, `src/parse/scope-profiles.test.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Three phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 (done) made the four restatements (`scope-traits.md#restatements`) in the engine and on the owning pages, and defined the beginner values on clause. Phases 2 and 3 rebuild word-reach as the glossary (`scope-traits.md#the-traits`), half each, since the page is one file and too large for one worker. Phase 3 also updates the cheat sheet against the finished section ids. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit:

- **Trait and value names.** The traits are **Reach**, **Order**, **Layer**, **Owner**, **Carry**, **Box** and **Doubling**, and the values are the epic's (`scope-traits.md#the-traits`). Reach: *word*, *operand*, *span*, *clause*, *onward*, *sentence*, *talk*. Order: *text*, *covers*, *free*, *none*. Layer: *act*, *remark*, *ground*, *claim*. Owner: *speaker*, *view*. Carry: *frame*, *thread*, *pointer*, *address*. Box: *part*, *argument*, *speech*. Doubling: *intensify*, *nest*, *free*. On a page, write a value in bold where it is defined and in italics elsewhere, each with a plain-words gloss. **Never** put one in a code span, because the build parses code spans as Ageben.
- **word-reach ids.** The five section ids stay: `#reach-sizes` (Reach), `#earlier-covers-later` (Order), `#boxes` (Box), `#whose-it-is` (Owner), `#past-the-period` (Carry). 37 grammar-row cites and links from nine other pages point at them, `terminology.md` among those pages. Each heading is retitled to name its trait, with an id that still names the same concept. Two new sections are added: `### Layer … {#layer}` right after Order, and `### Doubling … {#doubling}` right after Carry, before Practice. `#intermediate-practice` and its sub-ids stay (`data/lexicon-published.csv` names them). See [Open decisions](#open-decisions) 1.
- **Earliest stage.** Each value is defined at the earliest band that has a word with it. That puts every value but *frame* and *intensify* on clause's [which covers which](../../grammar/beginner/clause.md#which-covers-which), which since phase 1 names the seven traits and defines those values in one bulleted line each (holders not yet taught named in words). word-reach restates them and may link back to that section. *frame* (its carrying behavior) and *intensify* (`yul yul`, `??`) appear first at Intermediate, so word-reach defines them, and it restates all 29 values as the synthesis.
- **No reading changes.** Every restatement keeps today's readings and pair rows. The frozen pair table in `src/parse/scope-profiles.test.ts` (`FROZEN`, lines 12–172) stays as phase 1 left it (force × force now cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts`). Phase 1 dropped the `contrary-stance`, `contrary-intention` and `stacked-acts` exceptions; `hinge-occasion` is the only one left. The restated rules (a `uom` frame's operand, a stance join's operand, hinges ordering at their content's place) are on `contrary-to.md#contrary-to-stance`, `verb-and-stance-joins.md#stance-joins` and `#stance-join-reach`, `dependents.md#hinges` and `stand-in-vowels.md#stand-in-back`, and in `interpreter.md` (*Family profiles*); the glossary links them where the stage allows. `npm run engine-diff -- --diff` must show no changed output for any sentence that was already there.

### Phases

- **Phase 2, the glossary: Reach, Order, Layer, Doubling.** Units: W1, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: W1 holds `word-reach.md` and the row files that quote it; D1 holds `design-decisions.md`. They share no file.
  - D1 amends D-44 from the epic's decision 5 and needs none of W1's text.
  - The phase ends here because W2 rewrites the rest of the same page.
- **Phase 3, the glossary: Box, Owner, Carry; the cheat sheet.** Units: W2, CS. Tail: S9.
  - Ownership: W2 holds `word-reach.md` and the row files that quote it; CS holds the cheat sheet. They share no file.
  - CS links only to the word-reach ids, which are fixed above and already exist after phase 2. It needs none of W2's prose.
  - S9 is the style tail over every grammar section the plan changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused). No unit edits `src/realize/`, `src/interpret/read*.ts` or `translate*.ts`. Units that change doc examples run `npm run round-trip -- --check`. The conductor runs `engine-diff` after each merge.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit. It also holds the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts`, and every generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`).

**W1 word-reach: Reach, Order, Layer, Doubling** (phase 2).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*read-by blocks*, *agent summaries*, *marking Ageben*, *learning order*), `docs/meta/grammar-tables.md` (*Cites and verdicts*) and `docs/meta/doc-style.md`.
(1) Read the page's read-by block (lines 5–15) first. Then rebuild [word-reach](../../grammar/intermediate/word-reach.md) `#reach-sizes` (21–67) and `#earlier-covers-later` (68–119) as the Reach and Order sections of the glossary, one short section per trait, each value with the one rule it predicts (`scope-traits.md#the-traits`).
  - Reach goes from five sizes to the seven values. Add *operand*: `uom` with its stance, a `/th/` join right after stance words, a `u` list join, `/w/` on the next adjective, a restrictor's occasion list. Move the act word and a call to *sentence*. Add the shared rule: a newer *onward* or *talk* value of the same kind ends the old one, and the smaller reach wins for its word.
  - Order states *text*, *covers*, *free*, *none*. Dissolve the own-rule table (105–116) into the traits its rows follow from:
    - row 2 (two act words) is text order, plus *intensify* for the doubled word;
    - row 5 (a stance after `uom`) is *operand* reach;
    - row 8 (the hinge) is the content-place rule, linking [stand-in-back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back);
    - row 9 (the stance join) is *operand* reach, linking [how far a stance join reaches](../../grammar/intermediate/verb-and-stance-joins.md#stance-join-reach);
    - the act word, call, remark and seam word go to their Reach, Order and Layer values.
  - Then the fixed pairs under one rule, **when only one order makes sense, place doesn't matter** (`scope-traits.md#the-traits`, last paragraph; `scope-traits.md#word-reach-fixes`):
    - channel over hinge ([evidence clause](../../grammar/intermediate/evidentiality.md#evidence-clause));
    - occasion over hinge: new on the page, stated in words with an example. No link, because its owning section, `usually-vs-must.md#how-things-work`, is Advanced;
    - FORMER over a restrictor before it ([former climate](../../grammar/intermediate/residue-and-former.md#former-climate)).
  - Add `### Layer … {#layer}` after Order (*act*, *remark*, *ground*, *claim*, with the consequences in the epic's table) and `### Doubling … {#doubling}` after `#past-the-period`, before Practice (*intensify*, *nest*, *free*).
  - Keep each existing example where its rule stays. Links go only to sections before word-reach. Write an agent summary for each changed or new heading.
(2) Every sentence these sections lose or reword that a row quotes loses its cite. Find them with `npm run page-refs -- word-reach.md` (the cites into `#reach-sizes` and `#earlier-covers-later`) and fix each quote in `src/grammar/word-reach.ts`, `joins/clauses.ts`, `joins/universals.ts` or `spans/islands.ts`. Give each new sentence with an absolute a verdict in `word-reach.ts`: a backing cite, noise with its reason (*restates the X family's rule*, as the file's entries do), or pending. Check with `npm run grammar-rows -- --prose word-reach.md` and `npm run grammar-rows -- --check`, and run `npm run round-trip -- --check` before reporting: the row edits change cite quotes and verdicts only, so no `src/realize/` file is listed, and it must not drop.
**May edit:** `docs/grammar/intermediate/word-reach.md`, `src/grammar/word-reach.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/joins/universals.ts`, `src/grammar/spans/islands.ts`, `src/grammar/fill-ask.ts`, `src/grammar/speech/turns.ts`.

**D1 D-44's wording** (phase 2).
Agent `worker`, `model: sonnet`, effort `high`. Procedure: no procedure; `docs/meta/doc-style.md`.
(1) Per `scope-traits.md#word-reach-fixes` (last item) and decision 5 of `scope-traits.md#settled`, amend D-44 in `docs/meta/design-decisions.md` (line 46).
  - Word order carries no meaning beyond the speech act's default order, which verb a word goes with inside a verb join (D-47), and which of two scope-taking words covers the other.
  - Add `word-reach.md` to its owning pages.
  - Make D-51 (line 53, "D-44 gives order no meaning, so it cannot carry this job") and D-59 (line 58) agree with the amended D-44 without changing what they decide.
  - Change nothing else in the file.
**May edit:** `docs/meta/design-decisions.md`.

**W2 word-reach: Box, Owner, Carry** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*read-by blocks*, *agent summaries*, *marking Ageben*, *learning order*), `docs/meta/grammar-tables.md` (*Cites and verdicts*) and `docs/meta/doc-style.md`.
(1) On [word-reach](../../grammar/intermediate/word-reach.md), read the read-by block, then rebuild `#boxes`, `#whose-it-is` and `#past-the-period` (`npm run -s outline` for their lines after phase 2) as the Box (*part*, *argument*, *speech*), Owner (*speaker*, *view*) and Carry (*frame*, *thread*, *pointer*, *address*) sections, per `scope-traits.md#the-traits`. Keep their ids and examples.
  - Carry states the shared rules once: a goodbye ends every class, a quote starts empty, and a statement word ends only *frame*.
  - The carry table gains these rows (`scope-traits.md#word-reach-fixes`), each linking its owning section, all before word-reach:
    - who *you all* is ([addressing several people](../../grammar/intermediate/collectives.md#addressing-several-people));
    - resume `-r` ([resume](../../grammar/beginner/pronouns.md#resume-r));
    - role pointers ([role pointers](../../grammar/beginner/pronouns.md#role-pointers));
    - tags ([naming with a tag](../../grammar/intermediate/tag-pronouns.md#naming-with-a-tag)).
  - Say that a sentence-start `xan` clears the topic ([sentence linkers](../../grammar/intermediate/sentence-linkers.md#sentence-linkers)). Name the supposition ([NOTIONAL](../../grammar/intermediate/notional.md#notional-as-if-framing)) beside the frame.
  - Then read Practice (`#intermediate-practice`) and fix any item that leans on a removed own-rule row. Keep its tables, ids and item count.
(2) Fix every quote the rewrite breaks in `src/grammar/word-reach.ts`, `joins/universals.ts`, `spans/islands.ts`, `fill-ask.ts` and `speech/turns.ts` (`npm run page-refs -- word-reach.md`). Give new sentences with an absolute their verdicts in `word-reach.ts`. Check with `npm run grammar-rows -- --prose word-reach.md` and `--check`, and run `npm run round-trip -- --check` before reporting: the row edits change cite quotes and verdicts only, so no `src/realize/` file is listed, and it must not drop.
**May edit:** `docs/grammar/intermediate/word-reach.md`, `src/grammar/word-reach.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/joins/universals.ts`, `src/grammar/spans/islands.ts`, `src/grammar/fill-ask.ts`, `src/grammar/speech/turns.ts`.

**CS The word-reach cheat sheet** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: `cheat-sheets.md` (*Changing a sheet*, *Print breaks*); `docs/meta/grammar-docs.md` (*cheat sheets*).
(1) Rework the hand-written parts of the [word-reach cheat sheet](../../grammar/cheat-sheets/word-reach.md) around the traits.
  - Lead with a seven-row trait table: trait, values, one rule each, linking `/word-reach#reach-sizes`, `#earlier-covers-later`, `#layer`, `#whose-it-is`, `#past-the-period`, `#boxes`, `#doubling`.
  - Retitle the sections over the four generated blocks (lines 18–92) as Order, Box and Carry. Each lead links its word-reach section and names the fixed pairs under the one-order rule.
  - Add a short hand table under Carry for resume `-r`, role pointers and tags, which have no slot in `src/parse/discourse-slots.ts`. Each row links its owning section, as W2's carry rows do. Add one line on a sentence-start `xan` clearing the topic.
  - Never edit inside a `<!-- generated: … -->` block. Every table keeps the paradigm shape the English helper reads (read-by block, lines 6–10): code-span forms, italic English, section links. Trait and value names go in bold or italics, never in code spans.
  - Run `npm run cheat-sheet-blocks -- --write` (expected to change nothing after phase 1's regeneration), then `npm run lint:cheat-sheet-print -- --only word-reach`, and move `<PageBreak />` markers until it passes.
**May edit:** `docs/grammar/cheat-sheets/word-reach.md`.

**S9 Style tail** (phase 3, tail).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: no procedure; `docs/meta/doc-style.md`.
(1) Review the sections that `npm run changed-sections -- <rev>` lists, where `<rev>` is this plan's commit on the branch (`git log --format=%h -1 --grep='^scope-traits-glossary.md: planned'`).
  - Change wording only: no form, reading, id or table shape.
  - Never reword a sentence that a row quotes (`grep -rn` the sentence's first words under `src/grammar/`). Report it instead.
  - Run `npm run verify -- --changed` and `npm run grammar-rows -- --prose` before reporting.
**May edit:** `docs/grammar/beginner/clause.md`, `docs/grammar/beginner/dependents.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/intermediate/verb-and-stance-joins.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/intermediate/word-reach.md`, `docs/grammar/cheat-sheets/word-reach.md`.

### After each merge

Each item is a fenced commit of its own ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).

Phases 2 and 3:

1. `npm run page-readers -- --write`, for the new ids.
2. `npm run grammar-rows -- --render --write`, expected to change nothing.
3. Phase 3 only: `npm run cheat-sheet-blocks -- --write`.
4. `npm run engine-diff -- --diff`. A doc example added or removed shows as an added or dropped sentence. Any other difference is a stop.
5. The full verify.

### Rule digest (pasted into every brief)

> - The design is the epic's: the traits and values (`scope-traits.md#the-traits`), the four restatements (`scope-traits.md#restatements`), the word-reach fixes (`scope-traits.md#word-reach-fixes`), the settled decisions (`scope-traits.md#settled`). No reading changes: today's readings and pair rows stay. The channel × sake commute and FORMER's second form are another story's; never make them here.
> - Fixed names: the traits Reach, Order, Layer, Owner, Carry, Box, Doubling; the epic's values, written in bold where defined and in italics elsewhere, **never in a code span** (the build parses code spans as Ageben). The word-reach ids `#reach-sizes`, `#earlier-covers-later`, `#boxes`, `#whose-it-is`, `#past-the-period` stay; the new ones are `#layer` and `#doubling`.
> - Show only the current language: no former readings, no *used to be an exception*. Stage pages never link forward, to a cheat sheet, the recipe track or terminology (`npm run -s lint:forward-links`, `--from PAGE#ID --to PAGE#ID` for one link).
> - A judged page's sentences are quoted by rows: a reworded sentence breaks its cite or verdict. Before rewording one, find its quote (`grep -rn` its first words under `src/grammar/`) and fix it in the same change, in a file on your **May edit** line; if the file is not on it, keep the sentence and report. Every new sentence with an absolute gets a verdict (`npm run grammar-rows -- --prose PAGE.md`).
> - Never edit inside a generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`); the conductor regenerates them after the merge.
> - Check every Ageben form you add or cite in one batch: `node scripts/parse.mjs --llm-prompt` on a file of them, once. After a doc example changes, `npm run round-trip -- --check` must not drop.
> - An engine item runs `npm run engine-diff -- --save --reuse` before it and `npm run engine-diff -- --diff` after `verify -- --changed`, in the foreground.
> - Read slices: `npm run -s outline -- <file>` first, then the line ranges your item names. Find links and cites into an id with `npm run page-refs -- PAGE --id ID`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline.
> - Check with `npm run verify -- --changed` (and `npm test -- FILE` for a test you changed); never the full verify, `npm run build` or `npm test`. Read only new error lines from `tmp/logs/verify-last.log`. A stale generated block on a page you did not edit is expected; report it.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left, stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
> - Stop at the first clean point past 40 tool calls whatever is left, and report **left**.
> - Do not commit. Report in these fields, about 150 words: **done** (one line), **files touched** (count), **edited beyond the brief**, **expected errors** (each with what clears it), **engine-diff** (C1 only), **verify** line, **skips** with reasons, **left**, **inefficient**.
>
> *Reserved:* the files on the other units' **May edit** lines, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts` and every generated block.

### Checks

- **At the start of each phase:**
  - `npm run verify -- --baseline`.
  - `npm run engine-diff -- --save --reuse` (the record was saved clean at the end of phase 1).
  - Then `npm run unit-worktree -- add` for the wave.
- **Each unit:**
  - Its scoped check, `npm run verify -- --changed`, before its commit.
  - Each judged-page unit also runs `npm run grammar-rows -- --prose` on its pages.
- **After each phase's merge and its [after each merge](#after-each-merge) steps:**
  - The full verify only.
- **The story's Definition of Done:**
  - `npm run engine-diff -- --diff` shows no changed output (each phase).
  - Every unit's `verify -- --changed` passes.
  - Phase 3's full verify passes against an empty baseline once nothing is left on a **generate** row. That is the final check and stands for a clean `npm run build`, which does not run again after it.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit or tail that changes nothing makes no commit.

- **Phase 2:** about four: W1, D1, the page-readers rewrite, the consolidation.
- **Phase 3:** about six: W2, CS, S9, the generated rewrites, the consolidation, and the epic's Status line (*plan `scope-traits-glossary.md` landed <date>*).

Messages start `scope-traits-glossary W1:` and so on (`scope-traits-glossary phase 2:` for a consolidation), then the co-author line.

## Open decisions

Decisions 2 to 4 were settled in phase 1 (Status line).

1. **Keep word-reach's section ids.**
   - The policy for a renamed section is to rename its id and retarget every link (`grammar-docs.md#one-current-heading`). Here, though, the five ids already name the concept each trait section holds (reach sizes, earlier covers later, boxes, whose it is, past the period).
   - They are quoted by 37 row cites and linked from nine pages. Two of those pages are under way in other slots: `terminology.md`, and `joins.md` through its links.
   - **Recommendation:** keep the five ids, retitle each heading to name its trait with words close to the id, and add `#layer` and `#doubling`. The badge story links values to these sections.
   - Class: review later. **Settled** 2026-12-08 by the agent as recommended (high); Status line, *Decided by agent* (3).
5. **Occasion over hinge on word-reach.**
   - Its owning section, `usually-vs-must.md#how-things-work`, is Advanced, so word-reach cannot link it.
   - **Recommendation:** state the pair in words with an example of known forms (a restrictor and an *if* hinge) and no link. The `hinge-occasion` exception and its anchor stay.
   - Class: autonomous.
