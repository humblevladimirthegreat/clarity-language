# Scope traits: the glossary, four restatements, D-44

**Status:** IN PROGRESS, 2026-12-07, phase 1 done 2026-12-07 (C1, R2, R3, K1; verify PASS, engine-diff 0 differences); phase 2 done 2026-12-08 (W1, D1; verify PASS, engine-diff only added sentences from W1's new examples, none changed or dropped, record saved after the merge; round-trip ok ratchet 2352 → 2353); next phase 3. Settled in phase 2: open decision 5 (autonomous): occasion over hinge is stated on word-reach in words, with the example `zazozon hual vowurol thohem blerulal.` and no link; `hinge-occasion` stays. Settled in phase 1: open decision 2 (autonomous): the contrary row states its operand (`operand: { families: ["stance","intention"] }` on `FamilyRow`, derive rule `operand:<family>`), and `FrameReach` stays. *Decided by agent:* (1) 2026-12-07, the force × force pair cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts` (the derived order; `FROZEN` and three tests updated, engine-diff 0 differences), because a `self` anchor standing in for the general one would only rename the exception (`binder` and `intention` keep the general anchor first), high, not flagged, carried in e0c265c95, recorded 17fce0704. (2) 2026-12-07, clause § which covers which defines every trait value but *frame* and *intensify*, one line each, naming holders not yet taught in words with no form and no link, medium, not flagged, carried in bbcc6deef, recorded 5c22aab73. (3) 2026-12-08, word-reach keeps its five section ids, each heading retitled to name its trait with words close to the id, plus new `#layer` and `#doubling` (open decision 1), because the ids already name each trait's concept and 37 row cites and nine pages point at them, high, not flagged, carried in a7ec4a9cf, recorded f1a163777.

**Epic:** `scope-traits.md` (the glossary part, story `scope-traits-glossary.md`: word-reach as one short section per trait, each value at its earliest stage, the four restatements with their pages and data, the word-reach fixes, D-44, the word-reach cheat sheet). Row fields, badges and the two reading changes are the epic's other stories.

**Related:** [word-reach](../../grammar/intermediate/word-reach.md), [its cheat sheet](../../grammar/cheat-sheets/word-reach.md), [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which), [contrary-to](../../grammar/intermediate/contrary-to.md), [verb-and-stance-joins](../../grammar/intermediate/verb-and-stance-joins.md), [dependents](../../grammar/beginner/dependents.md#hinges), [stand-in-vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in-back), [design-decisions](../../meta/design-decisions.md), [interpreter.md § family profiles](../../meta/interpreter.md#family-profiles), `src/parse/scope-profiles.ts`, `src/parse/scope-profiles.test.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Three phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 (done) made the four restatements (`scope-traits.md#restatements`) in the engine and on the owning pages, and defined the beginner values on clause. Phases 2 and 3 rebuild word-reach as the glossary (`scope-traits.md#the-traits`), half each, since the page is one file and too large for one worker. Phase 2 (done) rebuilt Reach, Order, Layer and Doubling and amended D-44. Phase 3 also updates the cheat sheet against the finished section ids. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit:

- **Trait and value names.** The traits are **Reach**, **Order**, **Layer**, **Owner**, **Carry**, **Box** and **Doubling**, and the values are the epic's (`scope-traits.md#the-traits`). Reach: *word*, *operand*, *span*, *clause*, *onward*, *sentence*, *talk*. Order: *text*, *covers*, *free*, *none*. Layer: *act*, *remark*, *ground*, *claim*. Owner: *speaker*, *view*. Carry: *frame*, *thread*, *pointer*, *address*. Box: *part*, *argument*, *speech*. Doubling: *intensify*, *nest*, *free*. On a page, write a value in bold where it is defined and in italics elsewhere, each with a plain-words gloss. **Never** put one in a code span, because the build parses code spans as Ageben.
- **word-reach ids.** The five section ids stay: `#reach-sizes` (Reach), `#earlier-covers-later` (Order), `#boxes` (Box), `#whose-it-is` (Owner), `#past-the-period` (Carry). 37 grammar-row cites and links from nine other pages point at them, `terminology.md` among those pages. Each heading is retitled to name its trait, with an id that still names the same concept. Phase 2 added `#layer` (after Order) and `#doubling` (after Carry, before Practice). `#intermediate-practice` and its sub-ids stay (`data/lexicon-published.csv` names them). (Settled: open decision 1, Status line.)
- **Earliest stage.** Each value is defined at the earliest band that has a word with it. That puts every value but *frame* and *intensify* on clause's [which covers which](../../grammar/beginner/clause.md#which-covers-which), which since phase 1 names the seven traits and defines those values in one bulleted line each (holders not yet taught named in words). word-reach restates them and may link back to that section. *frame* (its carrying behavior) and *intensify* (`yul yul`, `??`) appear first at Intermediate, so word-reach defines them, and it restates all 29 values as the synthesis.
- **No reading changes.** Every restatement keeps today's readings and pair rows. The frozen pair table in `src/parse/scope-profiles.test.ts` (`FROZEN`, lines 12–172) stays as phase 1 left it (force × force now cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts`). Phase 1 dropped the `contrary-stance`, `contrary-intention` and `stacked-acts` exceptions; `hinge-occasion` is the only one left. The restated rules (a `uom` frame's operand, a stance join's operand, hinges ordering at their content's place) are on `contrary-to.md#contrary-to-stance`, `verb-and-stance-joins.md#stance-joins` and `#stance-join-reach`, `dependents.md#hinges` and `stand-in-vowels.md#stand-in-back`, and in `interpreter.md` (*Family profiles*); the glossary links them where the stage allows. `npm run engine-diff -- --diff` must show no changed output for any sentence that was already there.

### Phases

- **Phase 3, the glossary: Box, Owner, Carry; the cheat sheet.** Units: W2, CS. Tail: S9.
  - Ownership: W2 holds `word-reach.md` and the row files that quote it; CS holds the cheat sheet. They share no file.
  - CS links only to the word-reach ids, which are fixed above and all exist since phase 2. It needs none of W2's prose.
  - S9 is the style tail over every grammar section the plan changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused). No unit edits `src/realize/`, `src/interpret/read*.ts` or `translate*.ts`. Units that change doc examples run `npm run round-trip -- --check`. The conductor runs `engine-diff` after each merge.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit. It also holds the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts`, and every generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`).

**W2 word-reach: Box, Owner, Carry** (phase 3).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*read-by blocks*, *agent summaries*, *marking Ageben*, *learning order*), `docs/meta/grammar-tables.md` (*Cites and verdicts*) and `docs/meta/doc-style.md`.
(1) On [word-reach](../../grammar/intermediate/word-reach.md), read the read-by block, then rebuild `#boxes`, `#whose-it-is` and `#past-the-period` (`npm run -s outline` for their lines after phase 2) as the Box (*part*, *argument*, *speech*), Owner (*speaker*, *view*) and Carry (*frame*, *thread*, *pointer*, *address*) sections, per `scope-traits.md#the-traits`. Keep their ids and examples.
  - Since phase 2 the page's sections are, in order: `### Reach: from one word to past the period {#reach-sizes}`, `### Order: earlier covers later {#earlier-covers-later}`, `### Layer: how a word stands to the claim {#layer}`, then the three this unit rebuilds (`### What gets into a box {#boxes}`, `### Whose it is {#whose-it-is}`, `### What carries past a period {#past-the-period}`), then `### Doubling: the same kind twice {#doubling}` and Practice. Retitle the three to name their trait in the same `Trait: …` shape, keeping the ids. Order's own-rule table is gone: its rows now sit under the Order values, the hinge content-place rule, the fixed-pair rule (*when only one order makes sense, place doesn't matter*) and *operand* reach.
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
  - Retitle the sections over the four generated blocks (lines 18–92) as Order, Box and Carry. Each lead links its word-reach section and names the fixed pairs under the one-order rule. The Order lead (line 20) still says *the rows after it are rules of their own*: phase 2 dissolved that own-rule table on word-reach into the Order values, the hinge content-place rule, *operand* reach and the fixed-pair rule, so restate the lead in those terms.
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

Phase 3:

1. `npm run page-readers -- --write`, for the new ids.
2. `npm run grammar-rows -- --render --write`, expected to change nothing.
3. `npm run cheat-sheet-blocks -- --write`.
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
  - `npm run engine-diff -- --save --reuse` (the record was saved after phase 2's merge).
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

- **Phase 3:** about six: W2, CS, S9, the generated rewrites, the consolidation, and the epic's Status line (*plan `scope-traits-glossary.md` landed <date>*).

Messages start `scope-traits-glossary W2:` and so on (`scope-traits-glossary phase 3:` for a consolidation), then the co-author line.

## Open decisions

None open. Decisions 2 to 4 were settled in phase 1, and 1 and 5 in phase 2 (Status line).
