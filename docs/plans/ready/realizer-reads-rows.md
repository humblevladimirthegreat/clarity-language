# The realizer reads the rows

**Status:** READY, 2026-12-07; planned by the run queue. P1 done 2026-12-07 (F1, F2, D1, W1 merged; the realizer's import rule takes the grammar rows and `prefer-witnesses.ts` moved to `src/round-trip/`, ledger line flagged). P2 done 2026-12-07 (R1 to R8 merged, R2, R4, R5 and R7 each with one continuation; the **No row** lines stated by the conductor, `NR.md`; 153 rows with a `prefer`, 0 failing; Open decisions 2 and 4 settled (a), two ledger lines). P3 done 2026-12-07 (E1 to E6 and N1 merged, no continuation; 51 sites read their rows, 0 reverted; one test fixed after the merge, E1's swap test against E3's reader; [settled in P3](#settled-p3)); next: P4. Drift, not this plan's: `npm run round-trip -- --variants --check` reports the variant ratchet rose on P1's base commit and still does, unchanged (ok 5690 → 6251, `overlay:evidential:th` 18 → 73, new `slot:listener`); judge variant rises against that.
**Epic:** `after-the-tables.md`, part 3, the realizer reads the rows (`after-the-tables.md#realizer`), all of it: the 131 canonical choices stated on their rows, the realizer reading them at load, `preferSlot` naming the positions of `body-order.ts`, the realizer-gap field and the `(named)` mark, and a generated witness per field. Nothing is handed back.
**Related:** [realizer.md](../../meta/realizer.md) ([canonical choices](../../meta/realizer.md#canonical-choices), [code](../../meta/realizer.md#code), [round trip](../../meta/realizer.md#round-trip)), [grammar tables](../../meta/grammar-tables.md) ([batch template](../../meta/grammar-tables.md#batch-template), [functions that stay](../../meta/grammar-tables.md#functions-that-stay)), [`types.ts`](../../../src/grammar/types.ts), [`check.ts`](../../../src/grammar/check.ts), [`render.ts`](../../../src/grammar/render.ts), [`body-order.ts`](../../../src/realize/body-order.ts), [`claim.ts`](../../../src/realize/claim.ts), [`engine-diff.ts`](../../../scripts/engine-diff.ts), [`round-trip.ts`](../../../scripts/round-trip.ts)
**Depends on:** none; parts 1 and 2 of the epic have landed.
**Decisions:** *audited*

## Implementation plan

Run as a migration batch ([batch template](../../meta/grammar-tables.md#batch-template)): no realized sentence, parse, reading or solver program changes; every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged; no sentence on a grammar page is edited; every difference between a row, a page and the realizer is logged for the rulings idea and not settled. Design: `after-the-tables.md#realizer`; its decisions 1 to 3 are settled (`after-the-tables.md#realizer-decisions`): the `*.generated.ts` realizer tables stay, and the clause order stays in `body-order.ts`.

Four phases, in the batch's three steps: P1 lays the fields, the proof tool and the witness check; P2's row units state the choices on their rows; P3's site units switch the realizer's code to read them; P4 registers the named functions, writes the notes and ends the epic. Each forecast at 1 point of the 7-day window: `agent-summaries.md`'s phases cost +0 to +1 point and 12 to 17 minutes each.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends, and deletes each finished phase's bullet from *Phases*.

Each unit writes what later phases need to `docs/plans/run-state/realizer-reads-rows/<unit-id>.md`: what it changed, and the lists its step names (**Choices**, **Differences**, **No row**, **Fields**, **Stays**). Later units are briefed from their item text, the run-state files and the conductor's notes (`npm run brief -- … --notes DIR`), never from another unit's report or diff. After each merge the conductor records under *Settled in P<n>* below what the next phase needs.

From the last runs: the conductor builds a phase's briefs after `npm run unit-worktree -- add`; one suite run per phase, the full verify's `test` job; a failure the phase's baseline already holds is not this run's; a worker that stops with several subjects left gets one continuation per subject, all in one message; no agent ends its turn while a call of its own runs in the background.

### Findings
<a id="findings"></a>

Measured 2026-12-07 on `4a468cd96`.

- **The rows' preferences.** `src/realize/rows.ts` (P1) reads them (`preferOf(id)`, `preferRows()`, `withPreferRows`); since P3 the realizer's site code calls `preferOf` ([settled in P3](#settled-p3)). Since P2, 153 rows set `prefer` ([settled in P2](#settled-p2)). `render.ts` (`preferString`) prints `prefer` into the page blocks, so a `prefer` edit moves generated blocks under `docs/grammar/`. The realizer's import rule (`realizer.md#meaning-view`, the allowlist in `src/realize/meaning.test.ts`) takes `GRAMMAR_FILES`, `expandFiles` and the grammar types, for `rows.ts`; any other realizer file reads rows through `rows.ts`.
- **The 131 choices** (`realizer.md` 48 to 178), by kind: 63 place a word (P), 38 write a part as a label (L), 12 rewrite (R), 10 have a condition (C), 8 leave a member out (O). The pilot's survey (`docs/plans/run-state/executable-grammar-tables/m4-matcher-realizer.md` 64 to 199) gives each line its kind and a field; its *Notes for later units* (200 to 213) name the condition functions (`prefersNumberShorthand`, `linkerDenial`, `actGloss`, `spellGloss`, `standInWords`, `isStatementAct`) and the rewrite (`pronounLeaf` / `referent`).
- **Anchors no row cites:** `comparative-arity.md#comparative-arity`, `evidentiality.md#source`, `evidentiality.md#deduced`, `extra-noun-hooks.md#extra-noun-hooks`, `fill-ask-jobs.md#when`, `fill-ask-roles.md#fill-ask-vowels-and-how-many-items-you-list`, `intention.md#plan-predict`, `joins.md#set-joins-and-rank-joins`, `number-markers.md#writing-style-numeric-vs-spelled`, `say-amounts.md#per-unit`, and the meta anchors `glosses.md#house-cast`, `glosses.md#round-trip`, `grammar-docs.md#marking-ageben`, `interpreter.md#pair-table` (Open decision 4).
- **The `(named)` mark** is the reader's `Term.named` (`src/interpret/types.ts` 145). `thing()` (`src/interpret/read-context.ts` 510 to 519) sets it on `-n` / `-ln` unless the word's overlay kind is `join_relation` (518), a hand-written exception; `read.ts` 193 sets it on `n|ln|r` with no such check. The rows now say it: `reads.named: false` on `token.joinRelationG`, `token.joinRelationH`, `overlay.joinRelation.g`, `overlay.joinRelation.h` (P1); N1 makes the reader read it.
- **Realizer gaps** are thrown at run time (`Unrealized`, `src/realize/gaps.ts` 8; `GapKind`, `src/realize/realize.ts` 19), and listed by reading key in the ratchets (`src/round-trip/round-trip-ratchet.json`, `variant-ratchet.json`). A row states one as `prefer.gap` (P1); `round-trip --prefer` skips such a row.
- **No realizer function is registered.** `FnName` is a string (`types.ts` 20); `PREDICATE_FNS` (`src/interpret/predicate-fns.ts` 61) and `SOLVE_FNS` (`src/interpret/solve-fns.ts` 25), each with a test that holds rows and keys to each other, are the patterns for K1.
- **The table stays readable.** `scripts/page-readers.ts` 257 to 275 (`canonicalChoiceRows`) reads the Anchor column of the canonical choices table for the read-by blocks of 57 pages, so the table keeps its heading and three columns (Open decision 3).

### Settled in P1
<a id="settled-p1"></a>

The fields a row unit writes (`docs/plans/run-state/realizer-reads-rows/F1.md` lists them in full, with every value; brief the row units from it):

- `prefer.preferSlot`: a key of `BODY_POSITIONS` (23: `early`, `askedFirst`, `lead`, `blankPredicate`, `detailsFront`, `before`, `framedEarly`, `late`, `detailsLead`, `detailsBefore`, `verb`, `predicate`, `after`, `detailsAfter`, `restrictors`, `resumes`, `detailHinges`, `hinges`, `says`, `zones`, `stanceList`, `grounds`, `standInClause`), of `OPENING_POSITIONS` (7: `opening`, `front`, `actWords`, `polar`, `linker`, `topic`, `body`), or a `HOST_SLOTS` value (`beforeHost`, `afterHost`, `onSeam`, `afterFirstPhrase`); `checkFields` fails any other. The value is the position the realizer's code writes the piece in.
- `prefer.implied` (free text; in use: `carried`), `prefer.preferSpelling` (free text), `prefer.realize` (a realizer function's name, as the code spells it), `prefer.gap` (`{ kind, why }`, `kind` one of `noRule`, `missingValue`, `noSpell`, `noParse`; `why` one sentence).
- `reads.named: false`: the row's `-n` / `-ln` ending marks no name; only on a row with a slot that may end in `-n` or `-ln`.
- The checks: `npm run -s round-trip -- --prefer [FILE…]` (`src/round-trip/prefer-witnesses.ts`; log `tmp/logs/round-trip-prefer.txt`), 3 rows, 0 failing at the end of P1. `npm run engine-diff` has the kind `realize` (9299 texts, about 27 s), in the saved record from the end of P1.

### Settled in P2
<a id="settled-p2"></a>

- **Rows:** 153 rows carry a `prefer` (`npm run -s round-trip -- --prefer`: 153 rows, 0 failing), stated by R1 to R8 and, for the **No row** lines whose row was in another unit's files, by the conductor (`NR.md`). The run-state files `R1.md` to `R8.md` and `NR.md` hold every **Choices**, **No row**, **Fields**, **Differences** and (`NR.md`) **Stays** line; P4's end reads them.
- **By site unit:** `docs/plans/run-state/realizer-reads-rows/P2-by-site.md` groups every **Choices** line by the P3 unit whose **May edit** list holds its code site (E1 15, E2 14, E3 16, E4 35, E5 25, E6 14); brief each E unit from its section. A line whose site is outside `src/realize/` (line 68, `prefersNumberShorthand` in `src/parse/morph-gloss-labels.ts`; line 91, `vuzuvem` chosen by the reader's view) keeps its code: its row names it.
- **Notes for the site units:** a `realize` value names a function as the code spells it, but some are locals, not top-level functions (line 176, `itemOrder` inside `bodyPieces`); K1 registers only exported names. Line 159's hinge choice sits on `overlay.ohem.th` (its class row is in `src/grammar/dependents/hinges.ts`); line 86 on `overlay.alam.g`; line 149 on `word.reading.standIn`; `token.linker` carries the topic word's values (`topic`, `topicLeaf`) and not the linker's own place. Line 71's stance frames stay code (family forms; `NR.md` **Stays**).
- **Differences logged** (for the rulings idea): R2 1, R4 2, R7 2, R8 1. Lines 146 and 155 (`askedFirst`) were not stated: the named rows are not the asked word (`NR.md`).

### Settled in P3
<a id="settled-p3"></a>

- **Switched:** 51 sites read their row through `preferOf` at call time (E1 8, E2 6, E3 12, E4 8, E5 10, E6 6, N1 1); `engine-diff --diff` 0, `sweep --diff` unchanged, `round-trip --check` 2340, `--prefer` 153 rows 0 failing. The run-state files `E1.md` to `E6.md` and `N1.md` hold every **Switched**, **Stays**, **Fields** and **Differences** line (Fields: E1 1, E2 1, E6 3, N1 1; Differences: none). K1 reads their **Stays** for the `realize` names; E4's lists the 9 of its functions that are not exported.
- **Helpers added** (exported, not `realize` values): `linkWordsAt` (`link-linker.ts`, E3), `hostSide` and `besideHost` (`terms.ts`, E4), `detailsAt` and `besideHost` (`details.ts`, E5), `wordsAt` (`frames-occasion.ts`, E6); `unnamedKeys` and `namesNothing` (`src/interpret/read-rows.ts`, N1). N1's reader takes `reads.named: false` by key; the list verb's `named: false` stays code (its row has no field, N1 **Fields**).
- **One row read at two sites:** `sentence.leftEdge.Force` (`acts.ts:forceFrame` files the act word under its position, `claim.ts:toneMarked` places that position) and `sentence.leftEdge.Hook` (`link-discourse.ts` and `toneMarked`); swapping two opening rows' positions leaves the sentence as it was (`claim.test.ts`). **One row read for many:** `overlay.agol.th` for the stance families' `late`, `sentence.unit.hCoord` for plain adverbs and hosted relations, `overlay.ewel.h` for likeness, `overlay.ohem.th` for the hinge keys, `joinSeries.ua` for every join's carried binder, one row per carried-frame link key (`link-carried.ts`; another key is a `noRule` gap). N2 states these in the notes.
- **Gated sites (E4):** where the callers can write a word on one side only, a row naming the other side is a `noRule` gap, not a misplaced word (`toneTarget`, `overlay.enam.g`, `overlay.alam.g`, `sentence.unit.hookUnit`, `hookJob.genitive`, `sentence.unit.gCoord`).

### The three steps
<a id="steps"></a>

#### A site unit
<a id="site-step"></a>

A site unit switches realizer code to the rows and edits no row. Your notes carry the **Choices** lines of P2's run-state files whose code site is in your files. For each placement, omission or spelling among them, the code reads the field through `src/realize/rows.ts` (F2: `preferOf(id)`, built at first use) where it held the literal: the position a piece or a word takes, the member it leaves out, the spelling it writes. The literal goes, with what only it used. A label, condition or rewrite keeps its code: its row names the function, and K1 registers it in P4. Tripwire, for each site: `npm run engine-diff -- --diff` is not 0, or `npm run round-trip -- --check` or `--variants --check` fails; then that site is reverted and listed under **Fields** with what failed. Check: the tests of your files, then the engine checks of the digest. Under **Stays**, each choice in your files that still reads no row, and why.

### Phases

- **P4 The registry, the notes and the end.** Units: K1, N2. K1 edits a new realizer file and adds `export` where a function it registers lacks one; N2 the meta notes. No file is shared: N2 describes the registry from K1's item text, not its diff. *After the merge* the conductor does [the end](#the-end). This is the last phase.

### Units

**E1 Sites: the body.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `claim.ts` (`bodyPieces`, `toneMarked`, `withRestMarks`, `itemOrder`), `body-front.ts`, `body-framed-early.ts` or `frames-order.ts`.
**May edit:** `src/realize/claim.ts`, `src/realize/claim.test.ts`, `src/realize/body-front.ts`, `src/realize/body-front.test.ts`, `src/realize/body-framed-early.ts`, `src/realize/body-framed-early.test.ts`, `src/realize/frames-order.ts`, `src/realize/body-pieces.test.ts`, `docs/plans/run-state/realizer-reads-rows/E1.md`.

**E2 Sites: stance and frame words.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `frames-stance.ts`, `frames-number.ts`, `frames-ability.ts`, `frames-sake.ts`, `frames-say.ts`, `frames-acts.ts`, `frames-zone.ts`, `link-carried.ts` or `grounds-offset.ts`.
**May edit:** `src/realize/frames-stance.ts`, `src/realize/frames-stance.test.ts`, `src/realize/frames-number.ts`, `src/realize/frames-number.test.ts`, `src/realize/frames-ability.ts`, `src/realize/frames-sake.ts`, `src/realize/frames-sake.test.ts`, `src/realize/frames-say.ts`, `src/realize/frames-say.test.ts`, `src/realize/frames-acts.ts`, `src/realize/frames-zone.ts`, `src/realize/link-carried.ts`, `src/realize/grounds-offset.ts`, `src/realize/grounds-offset.test.ts`, `docs/plans/run-state/realizer-reads-rows/E2.md`.

**E3 Sites: acts, replies and links.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `acts.ts` (the statement act left out, `isStatementAct` 139, used at 154), `replies.ts`, `realize.ts`, a `link-*.ts` file, `body-links.ts` or `body-grounds.ts`. `claim.ts` 267 also calls `isStatementAct`: it is E1's file, so keep the function's name and signature.
**May edit:** `src/realize/acts.ts`, `src/realize/act-and-denial.test.ts`, `src/realize/replies.ts`, `src/realize/replies.test.ts`, `src/realize/realize.ts`, `src/realize/link-polar.ts`, `src/realize/link-linker.ts`, `src/realize/link-linker.test.ts`, `src/realize/link-topic-marker.ts`, `src/realize/link-verb-shared.ts`, `src/realize/link-verb-shared.test.ts`, `src/realize/link-resume.ts`, `src/realize/link-answer.ts`, `src/realize/link-discourse.ts`, `src/realize/link-remade.ts`, `src/realize/link-stand-in.ts`, `src/realize/link-grounds.ts`, `src/realize/body-links.ts`, `src/realize/body-grounds.ts`, `docs/plans/run-state/realizer-reads-rows/E3.md`.

**E4 Sites: terms and words.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `terms.ts` or a `terms-*.ts` file, `numbers.ts`, `words.ts` or `built.ts`. `terms.ts` is at 609 lines: a unit that would take a file past 800 marks its sections with banners.
**May edit:** `src/realize/terms.ts`, `src/realize/terms-thing.ts`, `src/realize/terms-range.ts`, `src/realize/terms-list.ts`, `src/realize/terms-pronoun.ts`, `src/realize/terms-quote.ts`, `src/realize/terms-literal.ts`, `src/realize/terms-stand-in.ts`, `src/realize/terms-clause-verb.ts`, `src/realize/terms-blank.ts`, `src/realize/numbers.ts`, `src/realize/words.ts`, `src/realize/built.ts`, the tests `src/realize/terms-thing.test.ts`, `src/realize/terms-list.test.ts`, `src/realize/terms-pronoun.test.ts`, `src/realize/terms-quote.test.ts`, `src/realize/terms-literal.test.ts`, `src/realize/terms-stand-in.test.ts`, `src/realize/terms-blank.test.ts`, `src/realize/numbers-and-literals.test.ts`, `src/realize/numbers-plural.test.ts`, `docs/plans/run-state/realizer-reads-rows/E4.md`.

**E5 Sites: details.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `details.ts`, a `details-*.ts` file, `body-details.ts` or `body-frames.ts`. Where a piece's position is the choice (adverbs in `detailsBefore`, `DETAILS_BEFORE_PIECE` in `body-details.ts` 12), the detail's position comes from its row's `preferSlot`; the order of positions stays in `body-order.ts`.
**May edit:** `src/realize/details.ts`, `src/realize/details-adverb.ts`, `src/realize/details-place.ts`, `src/realize/details-range.ts`, `src/realize/details-relation.ts`, `src/realize/details-hinge.ts`, `src/realize/details-island.ts`, `src/realize/details-aside.ts`, `src/realize/details-g-span.ts`, `src/realize/details-likeness.ts`, `src/realize/body-details.ts`, `src/realize/body-frames.ts`, the tests `src/realize/details-adverb.test.ts`, `src/realize/details-place.test.ts`, `src/realize/details-range.test.ts`, `src/realize/details-relation.test.ts`, `src/realize/details-island.test.ts`, `src/realize/details-aside.test.ts`, `src/realize/details-g-span.test.ts`, `src/realize/details-likeness.test.ts`, `docs/plans/run-state/realizer-reads-rows/E5.md`.

**E6 Sites: lists, joins and hinges.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [code](../../meta/realizer.md#code).
(1) [A site unit](#site-step) for the choices whose code site is in `lists.ts`, `clause-join.ts`, `frames-binder.ts`, `frames-hinge.ts`, `frames-occasion.ts`, `frames-span.ts` or `body-stand-in.ts`.
**May edit:** `src/realize/lists.ts`, `src/realize/clause-join.ts`, `src/realize/clause-join.test.ts`, `src/realize/frames-binder.ts`, `src/realize/frames-hinge.ts`, `src/realize/frames-hinge.test.ts`, `src/realize/frames-occasion.ts`, `src/realize/frames-span.ts`, `src/realize/frames-span.test.ts`, `src/realize/body-stand-in.ts`, `src/realize/body-stand-in.test.ts`, `docs/plans/run-state/realizer-reads-rows/E6.md`.

**N1 Site: the reader reads the `(named)` mark.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [the classification table](../../meta/interpreter.md#classification-table), [round trip](../../meta/realizer.md#round-trip).
(1) `thing()` (`src/interpret/read-context.ts` 510 to 519) reads F1's `(named)` field from the word's row in place of its `join_relation` test at 518, through the reader's row index (`src/interpret/read-rows.ts`); the test goes. `read.ts` 193 sets `named` on `n|ln|r` with no such test: probe a join relation on that path (`npm run -s reading -- '<text>'`); where it prints `(named)`, log it under **Differences** with the probe, and do not change it. `src/realize/meaning.ts` carries `named` to the realizer and needs no change. Check: the engine checks of the digest, and `npm run round-trip -- --check`.
**May edit:** `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/read-rows.ts`, and their tests, `src/realize/meaning.ts`, `docs/plans/run-state/realizer-reads-rows/N1.md`.

**K1 The registry of realizer functions.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [functions that stay](../../meta/grammar-tables.md#functions-that-stay).
(1) `REALIZE_FNS` in a new `src/realize/realize-fns.ts`, in the shape of `PREDICATE_FNS` (`src/interpret/predicate-fns.ts` 54 to 61): each name a row's `prefer.realize` gives, tied to its function by import (a rename fails `tsc`), with a reason (`label`, `condition`, `rewrite`) and one line on why it stays code. Add `export` to a function that lacks one, and nothing else in its file. A test, `src/realize/realize-fns.test.ts`: every `prefer.realize` of the expanded rows is a key, every key is named by a row, every entry has a function and a `why`. A name no function has is reported with its row, not renamed.
**May edit:** `src/realize/realize-fns.ts`, `src/realize/realize-fns.test.ts`, and, for an `export` only, any file under `src/realize/` or `src/parse/morph-gloss-labels.ts`, `docs/plans/run-state/realizer-reads-rows/K1.md`.

**N2 The notes.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [what a row holds](../../meta/grammar-tables.md#rows).
(1) From the run-state files of P1 to P3 (your notes carry their headings and the **Stays** lists) and K1's item text: [realizer.md](../../meta/realizer.md): the intro of [canonical choices](../../meta/realizer.md#canonical-choices) says each choice is stated on its row's `prefer` and the realizer reads it, and names the choices that stay code; [code](../../meta/realizer.md#code) gains `rows.ts`, `REALIZE_FNS` and the witness check (`round-trip -- --prefer`). The table keeps its heading and three columns (Open decision 3). [Grammar tables](../../meta/grammar-tables.md): [what a row holds](../../meta/grammar-tables.md#rows) describes `prefer` (its four fields, `gap`) and the `(named)` field; [positions and scopes](../../meta/grammar-tables.md#positions) 159, `preferSlot` names the positions of `body-order.ts`; [functions that stay](../../meta/grammar-tables.md#functions-that-stay), `REALIZE_FNS`; [tools](../../meta/grammar-tables.md#tools), `engine-diff`'s `realize` kind; [what a batch changes](../../meta/grammar-tables.md#batch-scope) 260, the realizer's rows are no longer out of a batch.
**May edit:** `docs/meta/realizer.md`, `docs/meta/grammar-tables.md`, `docs/plans/run-state/realizer-reads-rows/N2.md`.

### Rule digest

> **The batch.** This plan moves the realizer's canonical choices onto the grammar rows and has the realizer read them, with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the realizer does today. Where a page and the realizer differ, the row follows the realizer, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line (`npm run -s realize -- view '<text>'`) and what printed. Nothing is settled here.
>
> - A row unit never edits an engine, and a site unit never edits a row (a comment line is not a row). A row that gives another result than the code stops that choice: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - No check is dropped, and no test is loosened to pass: a test that fails for a reason other than your change is reported.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Only F1 adds a field to `src/grammar/types.ts`. Never pick a status; statuses do not change in this plan.
> - A choice no field holds stays code. List it under **Fields**: the choice, its row, and the field it would need. Stating half a choice is not stating it.
> - The clause order stays in `src/realize/body-order.ts` (`STATEMENT_ORDER`, `VERB_FIRST_ORDER`, `OPENING_ORDER`); nobody edits it.
> - Build and check one choice before reading for the next. Your notes carry the run-state lines your item needs; do not survey code they already map. Batch your `realize -- view` probes, one call per set.
> - Row items: `npm run -s round-trip -- --prefer FILE` at 0 failures, `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, then `npm run verify -- --changed`. Stale `grammar-rows` blocks on the pages your rows cite are refreshed after the merge; look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine, field and script items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0, the `realize` kind among them once D1 has landed), `npm run sweep -- --diff` (unchanged), `npm run round-trip -- --check` and `npm run round-trip -- --variants --check`, each in the foreground. Never end your turn while a call of yours runs in the background; a call that passes its timeout is run again in the foreground or reported as not finished. A unit that edits notes only runs `verify -- --changed` alone.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` or `realizer-tables -- --write`, and never lower a ratchet: the conductor regenerates after the merge.
> - Make a scripted edit from a script file under `tmp/scratch/`, never a heredoc. A `.ts` probe that imports from `src/` is a file under `tmp/scratch/` with relative imports, run with `npx --no-install tsx`.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/realizer-reads-rows/<unit-id>.md`: what you changed, then the lists your step names, each with its count.
> - Report in at most 15 lines: done, files touched, `engine-diff`, `sweep` and round-trip results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts` (but for F1), `src/grammar/render-reserved.ts`, `src/grammar/registry.ts`, `src/grammar/agent-rulings.tsv`, every `*.generated.ts`, `src/realize/body-order.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchets under `src/round-trip/`, the golden programs under `src/interpret/fixtures/`, `AGENTS.md`, `.claude/`, `docs/meta/` (but for N2), every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its step and items name.
- **Phase**, after the merge, the conductor's edits and then the regenerations (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`, `npm run realizer-tables -- --write`, each alone in a commit and only where it changes a file): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0; `npm run engine-diff -- --diff --save` at 0 (from P2 on, with the `realize` kind); `npm run sweep -- --diff` unchanged; `npm run round-trip -- --check` and `--variants --check`; from P2 on, `npm run -s round-trip -- --prefer` at 0 failures. Then one full `npm run verify` against the phase's baseline, whose `test` job is the phase's one run of the suite. P4's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end
<a id="the-end"></a>

In P4, after K1 and N2 merge:

1. The census: `grep -rc 'prefer:' src/grammar` by file, `npm run -s round-trip -- --prefer` (rows and failures), the **Stays**, **Fields** and **No row** lists of every run-state file.
2. The rulings idea `realizer-reads-rows-rulings.md` under `docs/backlog/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, each with its reproduction line; none is settled. With none logged, the idea says so in one paragraph. Its **Related** line names `grammar-tables-leftovers.md`, and the choices that stay code and the rows with no choice go into that idea's lists.
3. `docs/meta/grammar-tables.md` *Sizing*: one sentence with this plan's costs per kind of unit (`npm run token-report -- --agent <ID>`).
4. The plan lands ([consolidate](../../meta/procedures/conducting.md#consolidate)): the epic's Status line gains *Part 3: plan `realizer-reads-rows.md` landed* with the date, and its unreviewed ledger lines; this is the epic's last part, so the epic is done once this story is ([definition of done](../../meta/procedures/planning.md#definition-of-done)). The plan and its run-state folder are deleted.

### Commits

- One commit for each unit after its scoped check: `realizer-reads-rows <unit-id>: <what>`.
- Before the units of any phase, in one commit: the conductor's notes and the run-state setup.
- After the P2 merge: the **No row** rows the conductor states, in one.
- Each of `grammar-rows -- --render --write`, `unassigned-rows -- --write`, `page-readers -- --write` and `realizer-tables -- --write` alone, in any phase where it changes a file ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- In P4: steps 2 and 3 of the end in one; the landing in one: `realizer-reads-rows: end`.

## Open decisions

Of the conductor's classes; the epic is audited, so each is settled by its recommendation unless a phase finds against it, and logged per [open decisions](../../meta/procedures/conducting.md#open-decisions).

1. **The places beside a host.** Settled in P1 as (a): `preferSlot` also takes `HOST_SLOTS` (`src/grammar/agent-rulings.tsv`).
2. **The label choices.** Settled in P2 as (a) (`src/grammar/agent-rulings.tsv`). 38 choices write a part as a label, with no second form of the same meaning; the pilot's survey (`m4-matcher-realizer.md` 209) puts them with the inventories' gloss columns, not `prefer`. The epic states every choice on its row. Options: (a) `prefer.realize` names the function that writes the label, as for a condition or a rewrite; (b) leave them off the rows. **Recommendation:** (a), **medium** confidence: it states each choice on its row as the epic asks, with no new field; moving labels into the gloss columns stays with `grammar-tables-leftovers.md`.
3. **The canonical choices table.** Options: (a) it stays as it is, the index of choices with their keys and anchors, its intro saying the rows state them; (b) generate it from the rows. **Recommendation:** (a), **high** confidence: `page-readers.ts` reads its Anchor column for 57 pages' read-by blocks, and generating it is not in the epic.
4. **A choice whose anchor no row cites** Settled in P2 as (a) (`src/grammar/agent-rulings.tsv`). (fourteen anchors, [findings](#findings)). Options: (a) the row of the choice's key's class in the same family carries it; with none, it is listed under **No row**, stays code and goes into the rulings idea; (b) add a row for it. **Recommendation:** (a), **high** confidence: a new row is a new construction id, which a batch does not add.
