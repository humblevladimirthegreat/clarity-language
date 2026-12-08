# Scope traits: the glossary, four restatements, D-44

**Status:** IN PROGRESS, 2026-12-07, phase 1 under way (planned by the run queue). *Decided by agent:* (1) 2026-12-07, the force × force pair cites `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts` (the derived order; `FROZEN` and three tests updated, engine-diff 0 differences), because a `self` anchor standing in for the general one would only rename the exception (`binder` and `intention` keep the general anchor first), high, not flagged, carried in e0c265c95. (2) 2026-12-07, clause § which covers which defines every trait value but *frame* and *intensify*, one line each, naming holders not yet taught in words with no form and no link, medium, not flagged, carried in bbcc6deef.

**Epic:** `scope-traits.md` (the glossary part, story `scope-traits-glossary.md`: word-reach as one short section per trait, each value at its earliest stage, the four restatements with their pages and data, the word-reach fixes, D-44, the word-reach cheat sheet). Row fields, badges and the two reading changes are the epic's other stories.

**Related:** [word-reach](../../grammar/intermediate/word-reach.md), [its cheat sheet](../../grammar/cheat-sheets/word-reach.md), [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which), [contrary-to](../../grammar/intermediate/contrary-to.md), [verb-and-stance-joins](../../grammar/intermediate/verb-and-stance-joins.md), [dependents](../../grammar/beginner/dependents.md#hinges), [stand-in-vowels](../../grammar/intermediate/stand-in-vowels.md#stand-in-back), [design-decisions](../../meta/design-decisions.md), [interpreter.md § family profiles](../../meta/interpreter.md#family-profiles), `src/parse/scope-profiles.ts`, `src/parse/scope-profiles.test.ts`.

**Depends on:** nothing unlanded.

## Implementation plan

Three phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)). Phase 1 makes the four restatements (`scope-traits.md#restatements`) in the engine and on the owning pages, and defines the beginner values on clause. Phases 2 and 3 rebuild word-reach as the glossary (`scope-traits.md#the-traits`), half each, since the page is one file and too large for one worker. Phase 3 also updates the cheat sheet against the finished section ids. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Fixed for every unit:

- **Trait and value names.** The traits are **Reach**, **Order**, **Layer**, **Owner**, **Carry**, **Box** and **Doubling**, and the values are the epic's (`scope-traits.md#the-traits`). Reach: *word*, *operand*, *span*, *clause*, *onward*, *sentence*, *talk*. Order: *text*, *covers*, *free*, *none*. Layer: *act*, *remark*, *ground*, *claim*. Owner: *speaker*, *view*. Carry: *frame*, *thread*, *pointer*, *address*. Box: *part*, *argument*, *speech*. Doubling: *intensify*, *nest*, *free*. On a page, write a value in bold where it is defined and in italics elsewhere, each with a plain-words gloss. **Never** put one in a code span, because the build parses code spans as Ageben.
- **word-reach ids.** The five section ids stay: `#reach-sizes` (Reach), `#earlier-covers-later` (Order), `#boxes` (Box), `#whose-it-is` (Owner), `#past-the-period` (Carry). 37 grammar-row cites and links from nine other pages point at them, `terminology.md` among those pages. Each heading is retitled to name its trait, with an id that still names the same concept. Two new sections are added: `### Layer … {#layer}` right after Order, and `### Doubling … {#doubling}` right after Carry, before Practice. `#intermediate-practice` and its sub-ids stay (`data/lexicon-published.csv` names them). See [Open decisions](#open-decisions) 1.
- **Earliest stage.** Each value is defined at the earliest band that has a word with it. That puts every value but *frame* and *intensify* on clause's [which covers which](../../grammar/beginner/clause.md#which-covers-which) (K1), whose holders not yet taught are named in words. *frame* (its carrying behavior) and *intensify* (`yul yul`, `??`) appear first at Intermediate, so word-reach defines them, and it restates all 29 values as the synthesis.
- **No reading changes.** Every restatement keeps today's readings and pair rows. The frozen pair table in `src/parse/scope-profiles.test.ts` (`FROZEN`, lines 12–172) stays as it is, except as [Open decisions](#open-decisions) 3 allows. `npm run engine-diff -- --diff` must show no changed output for any sentence that was already there.

### Phases

- **Phase 1, the restatements and the beginner values.** Units: C1, R2, R3, K1. Then the steps in [after each merge](#after-each-merge).
  - Ownership:
    - C1: the scope engine, the contrary and force rows, `contrary-to.md`, `interpreter.md`.
    - R2: `verb-and-stance-joins.md` and the join and stance rows that quote it.
    - R3: `dependents.md`, `stand-in-vowels.md`, and the hinge and dependent rows that quote them.
    - K1: `clause.md` and `src/grammar/clause/core.ts`.
  - No file is shared. The cite map: every row file that quotes a section a unit rewrites is on that unit's list, and only there.
  - None needs another's output: each restates one rule from the epic. The code change is C1's alone, and the page restatements by R2 and R3 change no data that C1 reads. Their sections keep the ids that the hinge and polarity text anchors cite.
  - The phase ends here because the glossary on word-reach states the restated rules and needs the engine verified (`engine-diff`) first.
- **Phase 2, the glossary: Reach, Order, Layer, Doubling.** Units: W1, D1. Then the steps in [after each merge](#after-each-merge).
  - Ownership: W1 holds `word-reach.md` and the row files that quote it; D1 holds `design-decisions.md`. They share no file.
  - D1 amends D-44 from the epic's decision 5 and needs none of W1's text.
  - The phase ends here because W2 rewrites the rest of the same page.
- **Phase 3, the glossary: Box, Owner, Carry; the cheat sheet.** Units: W2, CS. Tail: S9.
  - Ownership: W2 holds `word-reach.md` and the row files that quote it; CS holds the cheat sheet. They share no file.
  - CS links only to the word-reach ids, which are fixed above and already exist after phase 2. It needs none of W2's prose.
  - S9 is the style tail over every grammar section the plan changed.

No unit edits `say-*.md`, `english.md` or `src/english-helper/`, so no recall check runs (paused). No unit edits `src/realize/`, `src/interpret/read*.ts` or `translate*.ts`. Units that change doc examples run `npm run round-trip -- --check`. C1 runs `engine-diff`, and the conductor runs it after each merge.

### Units

Every brief's **Reserved** list holds the files the other units of its wave may edit. It also holds the conductor's files: `AGENTS.md`, `scripts/lib/test-doc-reads.json`, every `*.generated.ts`, and every generated block (`<!-- grammar-rows … -->`, `<!-- generated: … -->`, `<!-- read-by … -->`).

**C1 Restatements 1 and 4 in the engine, contrary-to, the family profiles** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: `grammar-tables.md` (*Cites and verdicts*, *Tools*, *Changing a family with rows*); `docs/meta/interpreter.md` (*Family profiles*, *Pair table*).
(1) Restatement 1 (`scope-traits.md#restatements`, item 1): `uom` with its stance is one *operand* frame, not a clause frame.
  - Remove `contrary-stance` (`src/parse/scope-profiles.ts` lines 146–152) and `contrary-intention` (153–159) from `EXCEPTIONS` (137–170).
  - State the operand on the contrary family row instead (`src/grammar/residue/contrary.ts` lines 131–148): the frame rides the stance or intention word right after `uom`. Derive the two pairs from that statement, for example with a family-row field naming the families whose word it takes as its operand, read into the profile by `src/parse/scope-rows.ts` (86–118), and a derive step that gives *commutes* with those families, citing `contrary-to.md#contrary-to-stance`.
  - `stance × contrary` and `intention × contrary` must come out exactly as `FROZEN` lines 96 and 111. No other contrary row may change: over force; commutes with attitude, sake and mirative; text order with ability, phase, residue and occasion (`textCites`, contrary.ts:138).
  - Leave `FrameReach` (`src/parse/scope.ts` 46–47) and the form's `reach: "clause"` as they are, since the frame still pairs with the act word and the remarks; see [Open decisions](#open-decisions) 2. Update `explainPair` expectations in `src/parse/scope-profiles.test.ts` (184–218).
  - On [contrary-to § contrary to a stance](../../grammar/intermediate/contrary-to.md#contrary-to-stance), restate lines 45 and 83 and the agent summary (line 20): `uom` and the word right after it are one unit, about just that word (what the event goes against). A stance or intention elsewhere in the clause is a frame of its own, so the two take no order against each other.
  - Update every row cite that quotes a changed sentence (`grep -rn 'contrary-to.md#contrary-to-stance' src/grammar`), and the page's prose verdicts in `contrary.ts` (`judged`, line 241).
  - In `docs/meta/interpreter.md`: drop the two rows from the exceptions table (820–827), add the new derive step to the rule order (808–818) and the property to the properties table (793–806), fix the counts at 835, and fix the *contrary* scope statement (327–333).
(2) Restatement 4 (`scope-traits.md#restatements`, item 4): drop `stacked-acts` (scope-profiles.ts 160–169).
  - Its two cases come from the force row (`src/grammar/speech/frames.ts` 7–36): the `repeat` member's case (19–24, commutes, `more-turn-words.md#doubled-act`) and a text anchor `more-turn-words.md#stacked-acts` on force × force.
  - `textCase` (scope-profiles.ts 197–199) puts `clause.md#which-covers-which` first, while `FROZEN` line 153 and two tests (`src/interpret/read.test.ts` 708–712, `src/interpret/scope-report.test.ts` 28) expect `more-turn-words.md#stacked-acts` alone. Settle it per [Open decisions](#open-decisions) 3.
  - Fix the force scope statement (interpreter.md 344–356) and the exceptions table and counts. Then fix the paragraph at 837: `blarl` last and `blarth` first become one rule, a frame whose content is a pointed sentence orders at that content's place (`scope-traits.md#restatements`, item 3), and occasion over hinge is one of three fixed pairs.
  - Run `npm run engine-diff -- --save --reuse` before item 1 and `npm run engine-diff -- --diff` after item 2. It must show no difference. Then run `npm test -- src/parse/scope-profiles.test.ts src/parse/scope.test.ts src/interpret/read.test.ts src/interpret/scope-report.test.ts` and `npm run grammar-rows -- --check`. No realizer key changes (no `src/realize/` file is listed), so `npm run round-trip -- --check` before reporting must show no drop.
  - Do not run `grammar-rows --render --write` or `cheat-sheet-blocks --write`: the conductor does, after the merge.
**May edit:** `src/parse/scope-profiles.ts`, `src/parse/scope-profiles.test.ts`, `src/parse/scope-rows.ts`, `src/parse/scope.ts`, `src/parse/scope.test.ts`, `src/grammar/types.ts`, `src/grammar/residue/contrary.ts`, `src/grammar/speech/frames.ts`, `src/grammar/knowing/say.ts`, `src/grammar/hooks/in-clause.ts`, `src/interpret/read.test.ts`, `src/interpret/scope-report.test.ts`, `scripts/cheat-sheet-blocks.ts`, `docs/grammar/intermediate/contrary-to.md`, `docs/meta/interpreter.md`.

**R2 Restatement 2: a stance join's operand reach** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*agent summaries*, *marking Ageben*) and `docs/meta/grammar-tables.md` (*Cites and verdicts*).
(1) Per `scope-traits.md#restatements` (item 2), on [verb-and-stance-joins](../../grammar/intermediate/verb-and-stance-joins.md), restate `### Stance joins` (245–324: summary 246, rule 269, negation 277–279) and `#### How far a stance join reaches` (486–512: rule 497).
  - A `/th/` join right after stance words is about just that stance run, its operand. It takes no part in the clause's order, as a `u` list join is about its list ([joins § negation](../../grammar/beginner/joins.md#negation-u)) and a `/w/` word is about the adjective after it ([clause](../../grammar/beginner/clause.md#adjective-detail-w)). Link back to those two sections; both come earlier.
  - Then state the negation behaviors as one rule. A `/th/` join denies or weighs its operand: the stance run before it (the grounds), the verb when it sits on the verb (the event), or, standalone with no stance before it, the whole claim (`#standalone-stance-joins`, unchanged).
  - Keep every heading id and example. Do not use the word *operand* on the page: the glossary names it, so say *the word or run it attaches to*.
  - Update every row cite that quotes a changed sentence (`grep -rn 'verb-and-stance-joins.md#stance-join' src/grammar`) and the page's prose verdicts in `src/grammar/joins/verbs.ts` (`judged`, line 478). The polarity row's `textCites` (verbs.ts 456–465) keep their anchors. The `joinSeries:u` note (verbs.ts 467) may say *operand*. These row edits change cite quotes and notes only, nothing the realizer is handed (no `src/realize/` file is listed); run `npm run round-trip -- --check` before reporting, and it must not drop.
**May edit:** `docs/grammar/intermediate/verb-and-stance-joins.md`, `src/grammar/joins/verbs.ts`, `src/grammar/joins/lists.ts`, `src/grammar/joins/universals.ts`, `src/grammar/knowing/core.ts`.

**R3 Restatement 3: hinges order at their content's place** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*agent summaries*, *marking Ageben*, *learning order*) and `docs/meta/grammar-tables.md` (*Cites and verdicts*).
(1) Per `scope-traits.md#restatements` (item 3), restate the hinge's place in the order as one rule: a word whose content is a sentence it points to orders where that content sits.
  - On [dependents § hinges](../../grammar/beginner/dependents.md#hinges) (summary 167, rule 314), give the `blarl` half: its content follows, so the pair counts as last and the words before it cover it. This is a beginner page, so no `blarth`, no form taught later and no forward link.
  - On [stand-in-vowels § stand-in-back](../../grammar/intermediate/stand-in-vowels.md#stand-in-back) (372–384), give both halves as the one rule: after `blarl` the content comes later, so the hinge orders last; with `blarth` the content came before, so the hinge orders first. Link back to `dependents.md#hinges`.
  - Keep the section ids (the hinge row's two text anchors, `src/grammar/hinge.ts` line 13, cite them) and every example.
  - Update every row cite that quotes a changed sentence (`grep -rn 'dependents.md#hinges\|stand-in-vowels.md#stand-in-back' src/grammar`) and the prose verdicts (`src/grammar/dependents/stand-ins.ts` line 176 for dependents.md; `src/grammar/dependents/stand-in-vowels.ts` line 292). Leave `causation.md` as it is: its sentences are instances of the rule.
**May edit:** `docs/grammar/beginner/dependents.md`, `docs/grammar/intermediate/stand-in-vowels.md`, `src/grammar/hinge.ts`, `src/grammar/dependents/hinges.ts`, `src/grammar/dependents/stand-ins.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `src/grammar/causation/because.ts`, `src/grammar/knowing/channels.ts`.

**K1 The beginner values on clause** (phase 1).
Agent `worker`, `model: opus`, effort `high`. Procedure: no procedure; `docs/meta/grammar-docs.md` (*agent summaries*, *beginner stage shape*, *marking Ageben*, *learning order*) and `docs/meta/doc-style.md`.
(1) On [clause § which covers which](../../grammar/beginner/clause.md#which-covers-which) (lines 297–339), after the own-rule table, add a short part that names the seven traits (`scope-traits.md#the-traits`) and defines every value but *frame* and *intensify* in one line each, as [Open decisions](#open-decisions) 4 says.
  - The holders come from the audit (`traits-scope.md` §1, lines 17–94, under `docs/backlog/ideas/grammar-simplification/`; read only that range).
  - The section already defines reach *clause*, order *text* and *none*. Name those values on what is there instead of restating them.
  - The values whose holder is on clause itself get its own example forms: *operand* (`/w/`, lines 195–229), *onward* (the first-mention noun, 316–324), *nest* (two stance words), *remark* and *speaker* (row 336), *covers* (row 337), *claim*, *view*.
  - Values held only by words taught later in the band (the act word, a call, tone marks, quotes and asides, the channel, joins, dependents, the answer blank) are named in words, with no form and no link. The section already does this ("words you'll meet later").
  - Keep every existing sentence of the section word for word: twelve row files quote it (`grep -rln 'clause.md#which-covers-which' src/grammar`). Add sentences only. Update the agent summary (line 298) to name the traits.
  - Give each new sentence with an absolute a verdict in `src/grammar/clause/core.ts` (`judged`, line 301): noise with its reason, as the file's other entries do. Check with `npm run grammar-rows -- --prose clause.md`.
**May edit:** `docs/grammar/beginner/clause.md`, `src/grammar/clause/core.ts`.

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

Phase 1, in this order:

1. `npm run grammar-rows -- --render --write`, for the contrary and force row blocks on `contrary-to.md` and `more-turn-words.md`.
2. `npm run cheat-sheet-blocks -- --write`, for the `scope-profiles` blocks on the word-reach sheet.
3. `npm run page-readers -- --write`.
4. `npm run test-doc-reads -- --write` for each edited test file.
5. `npm run engine-diff -- --diff` against the record saved at the phase's start. It must show no difference.
6. `npm test`, then the full verify.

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
  - In phase 1, `npm run engine-diff -- --save --reuse`.
  - Then `npm run unit-worktree -- add` for the wave.
- **Each unit:**
  - Its scoped check, `npm run verify -- --changed`, before its commit.
  - C1 also runs the tests and the `engine-diff` pair in its items.
  - Each judged-page unit also runs `npm run grammar-rows -- --prose` on its pages.
- **After each phase's merge and its [after each merge](#after-each-merge) steps:**
  - Phase 1: one `npm test`, then one full `npm run verify -- --allow-generate` against the phase's baseline.
  - Phases 2 and 3: the full verify only.
- **The story's Definition of Done:**
  - The three exceptions are gone and `src/parse/scope-profiles.test.ts` passes (phase 1).
  - `npm run engine-diff -- --diff` shows no changed output (each phase).
  - Every unit's `verify -- --changed` passes.
  - Phase 3's full verify passes against an empty baseline once nothing is left on a **generate** row. That is the final check and stands for a clean `npm run build`, which does not run again after it.

### Commits

The conductor commits each unit in its own worktree after its scoped check, then merges it with `unit-worktree merge`. A unit or tail that changes nothing makes no commit.

- **Phase 1:** about nine commits: C1, R2, R3, K1, the grammar-rows rewrite, the cheat-sheet-blocks rewrite, the page-readers rewrite, the test-doc-reads record, the consolidation.
- **Phase 2:** about four: W1, D1, the page-readers rewrite, the consolidation.
- **Phase 3:** about six: W2, CS, S9, the generated rewrites, the consolidation, and the epic's Status line (*plan `scope-traits-glossary.md` landed <date>*).

Messages start `scope-traits-glossary C1:` and so on (`scope-traits-glossary phase 1:` for a consolidation), then the co-author line.

## Open decisions

1. **Keep word-reach's section ids.**
   - The policy for a renamed section is to rename its id and retarget every link (`grammar-docs.md#one-current-heading`). Here, though, the five ids already name the concept each trait section holds (reach sizes, earlier covers later, boxes, whose it is, past the period).
   - They are quoted by 37 row cites and linked from nine pages. Two of those pages are under way in other slots: `terminology.md`, and `joins.md` through its links.
   - **Recommendation:** keep the five ids, retitle each heading to name its trait with words close to the id, and add `#layer` and `#doubling`. The badge story links values to these sections.
   - Class: review later.
2. **No new `FrameReach` value.**
   - The audit names *operand* as one reach. The code splits it into `adjective`, `list`, `word` and `noun` reaches, and gives `uom`'s form `clause` reach because it pairs with the act word and the remarks.
   - Renaming those values would rewrite the generated row blocks on many pages, `joins.md` and `knowing.md` among them (both under way in other slots). That is the row-fields story's work (`traits` on the rows).
   - **Recommendation:** C1 states the operand as a property of the contrary row that derives the two commute pairs. `FrameReach` and the form reaches stay, and the learner glossary maps them to *operand*.
   - Class: autonomous.
3. **The force × force anchor order.**
   - Derived from a text anchor, the row would cite `clause.md#which-covers-which` before `more-turn-words.md#stacked-acts`. `FROZEN` line 153 and two tests expect the second alone.
   - **Recommendation:** first keep `FROZEN` as it stands, with a general rule that a family's `self` text anchor stands in for the general one on its own same-family pair, if that reads as a rule and not a renamed exception.
   - Otherwise, take the derived order: update line 153 and the two tests, as the audit expects ("only the anchor list differs"), provided `engine-diff` shows no difference. On any difference, stop.
   - Class: review later.
4. **Which values clause defines.**
   - The story puts the beginner definitions on clause's which-covers-which. Most beginner values, though, have their first holder on a later beginner page (speech-moves, questions, spans, joins, dependents, knowing).
   - **Recommendation:** define every value but *frame* and *intensify* there, in one line each, naming the holders not yet taught in words with no form and no link, as the section already does for *always* and *I plan*. That way no beginner badge has to link forward. *frame* and *intensify* first appear at Intermediate, and word-reach defines them.
   - Class: review later.
5. **Occasion over hinge on word-reach.**
   - Its owning section, `usually-vs-must.md#how-things-work`, is Advanced, so word-reach cannot link it.
   - **Recommendation:** state the pair in words with an example of known forms (a restrictor and an *if* hinge) and no link. The `hinge-occasion` exception and its anchor stay.
   - Class: autonomous.
