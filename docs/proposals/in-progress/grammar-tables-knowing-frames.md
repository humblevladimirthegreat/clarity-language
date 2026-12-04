# Grammar tables: the knowing frames and the residue frames

**Status:** IN PROGRESS, 2026-12-04: P1 under way (full run). Planned at the user's request. The first batch of `grammar-tables-later-batches.md`. The pilot's design and its decisions 1 to 7 stand (`executable-grammar-tables.md`). **Decided by the user 2026-12-04, on the agent's recommendations, recorded only** ([decided](#decided)): (1) the batch holds two families, the knowing frames and the residue frames; (2) `holder.ts`, `say.ts` and `may.ts` move into a `knowing/` folder; (3) the differences this batch logs are ruled in a second proposal after it; (4) a pair the solver leaves stays a `noRow` pair row, and no solver row is built here. Carried from the user decision of 2026-12-04 on `grammar-tables-later-batches.md`: the plan is an [audited run](../../meta/procedures/proposals.md#audited-runs). One decision is open and blocks no phase: 5 (fields the surveys find missing), the orchestrator's at the end of P1 ([open decisions](#open-decisions)).

**Related:** the knowing pages ([knowing.md](../../grammar/beginner/knowing.md), [evidentiality.md](../../grammar/intermediate/evidentiality.md), [holder.md](../../grammar/intermediate/holder.md), [dated-channel.md](../../grammar/intermediate/dated-channel.md), [universality.md](../../grammar/advanced/universality.md), [usually-vs-must.md](../../grammar/advanced/usually-vs-must.md)) and the residue pages ([residue-and-former.md](../../grammar/intermediate/residue-and-former.md), [contrary-to.md](../../grammar/intermediate/contrary-to.md), [mirative.md](../../grammar/intermediate/mirative.md), [notional.md](../../grammar/intermediate/notional.md), [already-still-yet.md](../../grammar/beginner/already-still-yet.md)); [grammar-tables.md](../../meta/grammar-tables.md) ([what a row holds](../../meta/grammar-tables.md#rows), [families with rows](../../meta/grammar-tables.md#families), [changing a family with rows](../../meta/grammar-tables.md#changing)), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [design-decisions.md](../../meta/design-decisions.md); `src/grammar/` (`holder.ts`, `say.ts`, `may.ts`, `index.ts`, `types.ts`, `render-reserved.ts`, `agent-rulings.tsv`), `src/parse/enforce-rows.ts`, `src/parse/scope-rows.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/parse/constructions.ts`, `data/word-slots.csv`; the first families' plan as it ran: `git show 551c4f44:docs/proposals/in-progress/grammar-tables-first-families.md`.

**Depends on:** none. `grammar-tables-first-families.md` and `pilot-ruling-leftovers.md` finished 2026-12-04 and are on `main`.

**Order:** before the proposal that rules this batch's differences, which is written from this plan's run-state files. E3 and E6 edit `src/interpret/translate*.ts`, as `numeric-prefix-bodies.md` does: whichever of the two plans runs second meets the other in its rebase.

**Design authority:** *none*. No form is newly accepted or rejected and no reading changes: every phase holds `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited. Pages gain only generated row blocks, and `unassigned-reserved.md` gains generated entries in place of hand-written ones.

**Decisions:** *audited*

## Problem

The hooks and the joins live in rows the engines read. Of the knowing frames, only three pieces do: the holder seams (`holder.ts`, which judges holder.md), the say words (`say.ts`) and MAY's pair exceptions (`may.ts`), the last two with no judged page. The residue frames (residue and former, *contrary to*, the mirative, the notional, already / still / not yet) have no rows at all. Both families are still parser constants, `constructions.ts` entries, hand rows of the classification table and solver code. So a change to a channel, to a mood on one adjective or to a phase word is a code change with no cite and no witness, and nothing checks an *always* or a *never* on ten of the eleven pages.

## Goals

- Every construction id, rejection id, class row and pair row anchored on the eleven pages is named by a row with its cite and its witnesses.
- The parser, the scope stage, the reader and the solver read those rows where a field states the rule, and give the same output as before.
- Each absolute on the eleven pages is judged once, and every page is in a file's `prose.judged`.
- Every difference between a page and an engine is logged with a reproduction line, for the proposal that rules them.
- The cost per family is measured, for the next batch's plan.

## Non-goals

- Ruling a difference, or changing what any sentence parses as, reads as or answers.
- A new solver row, a new reader row or a new field in `src/grammar/types.ts` ([decision 5](#od-fields)).
- The hinge rows (`hinge.ts`): the hinges are taught on causation.md, a later family.
- The say words' own page: they are taught on [permission-consent.md](../../grammar/intermediate/permission-consent.md#say-words), in the feelings family, so `say.ts` moves and gets no judged page here.
- Editing a sentence under `docs/grammar/`, so no style gate, no checkpoint work and no recall gate.

## Findings

Measured 2026-12-04 with `npm run grammar-rows -- --page PAGE`.

| Family | Page | H3s | Ids anchored on it | Named by no row |
|---|---|---|---|---|
| knowing | knowing.md | 5 | 13 | 13 (6 constructions, 4 rejections, 3 class rows) |
| knowing | evidentiality.md | 9 | 27 | 25 (19 constructions, 4 rejections, 1 class row, 1 pair) |
| knowing | holder.md | 4 | 45 | 10 (all pairs with the notional) |
| knowing | dated-channel.md | 3 | 3 | 3 (rejections) |
| knowing | universality.md | 2 | 34 | 34 (29 constructions, 5 class rows) |
| knowing | usually-vs-must.md | 3 | 4 | 0 |
| residue | residue-and-former.md | 3 | 5 | 5 |
| residue | contrary-to.md | 5 | 13 | 12 (9 of them pairs) |
| residue | mirative.md | 2 | 12 | 12 (7 of them pairs) |
| residue | notional.md | 3 | 5 | 5 |
| residue | already-still-yet.md | 3 | 36 | 29 (24 constructions) |
| **Total** | 11 pages | **42** | **197** | **148** |

- **The holder's open pairs all need the notional.** The 10 pairs of holder.md with no row each pair the notional with another frame (the mirative, a sake, *contrary to*, a say word, an intention, ability, phase, residue, an occasion, a binder). The notional's family row is written in P2, and the pairs in P3.
- **Few unassigned entries.** `unassigned-reserved.md` cites these pages six times outside its generated blocks, and has one hand section the batch touches, § *Say words*. § *Holder seams* is rows already.
- **Moving the three files renames a family.** A file in a family folder takes the folder's name (`familyOf`, `src/grammar/render-reserved.ts`), so `holder`, `say` and `may` become `knowing`. The `PLACEMENT` keys of `render-reserved.ts` are `family|site`, so each `holder|…` key is renamed with the move. Path literals that name the three files, found with `grep -rl` 2026-12-04: `src/grammar/index.ts`, `src/grammar/render-reserved.ts`, `src/interpret/translate-rows.ts`, `src/interpret/translate-pairs.ts`, `src/lint/grammar-literals.test.ts`, `scripts/lib/changed-scope.test.ts`, and `scripts/lib/test-doc-reads.json` (a tool writes it).
- **Expected size**, from the first families (hooks 70 rows over 9 pages and about 4.5M weighted tokens, joins 129 rows over 11 pages and about 5.4M; 28 differences over 18 H3s): 110 to 150 rows over the two families, and 55 to 65 differences over the 42 H3s.
- **A ruling is rarely a row change alone** (`pilot-ruling-leftovers.md`: one parser ruling of its set was, and its nine solver rows were all code). That is why no difference is ruled here.

## Implementation plan

Five phases, P1 to P5, run with subagents, one wave per phase ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents), step 9). **At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.** Each unit writes what later phases need into the run-state folder, `docs/proposals/run-state/grammar-tables-knowing-frames/`, one file per unit, named by its ID (`m1.md`, `kn2.md`). A unit is briefed from its item text and from the worklist its text names, never from another unit's report or diff.

An engine unit never edits a row, and a row unit never edits an engine. A row that gives another result than the code stops that rule and is reported; nobody changes a witness to make it pass (a weaker check, blocking in an audited run).

**Audited-run rulings.** This batch changes no output, so most of what the [audited run](../../meta/procedures/proposals.md#audited-runs) settles waits for the rulings proposal. One kind lands here: a rejection id or an unassigned spelling that has no hand entry needs a status. The orchestrator settles it by `no-reading` (*open*, or *closed* only where a `design-decisions.md` entry already closes it), and the row unit's brief carries the line to append to `src/grammar/agent-rulings.tsv`.

### Phases

- **P1, surveys (wave: M1, M2, M3, M4).** Each unit writes one run-state file and edits nothing else, so they share no file, and none needs another's output. *After the merge* the orchestrator reads the four *Fields* lists and settles [decision 5](#od-fields), and writes into each row unit's notes the worklist file and the part it covers. Cut here because every row unit is briefed from a worklist.
- **P2, the residue rows and the first knowing rows (wave: RS1, RS2, RS3, KN1).** *Before the wave*, in one commit: `git mv src/grammar/holder.ts src/grammar/knowing/holder.ts`, and the same for `say.ts` and `may.ts`; their imports in `src/grammar/index.ts`; the path literals the [findings](#findings) list (repeat the grep); the `PLACEMENT` keys renamed from `holder|` to `knowing|`; empty `knowing/core.ts`, `knowing/channels.ts`, `knowing/moods.ts`, `residue/core.ts`, `residue/contrary.ts` and `residue/phase.ts` in `GRAMMAR_FILES`; any parser set the surveys name that is not exported yet, with `npm run grammar-sets -- --write`; then `npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write` and `npm run test-doc-reads -- --write` for the tests the move touches, each fenced. `npm run engine-diff -- --diff` stays at 0 across the move. One file or pair of files per unit: `residue/core.ts`, `residue/contrary.ts`, `residue/phase.ts`, and `knowing/core.ts` with `knowing/may.ts`. A row that a unit's page needs in another unit's file is reported, not written. The row units of P2 and P3 all list `src/grammar/agent-rulings.tsv`: it merges by union and each unit only appends, so the brief tool's `shared` warning on that file is expected and cuts no phase. *After the merge:* the `PLACEMENT` keys the units report, the blocks and the unassigned page (each fenced), then the hand entries of `unassigned-reserved.md` that the reservation rows replace, deleted in a commit of their own. Cut here because KN4's pairs name the notional's family row, which RS1 writes.
- **P3, the rest of the knowing rows (wave: KN2, KN3, KN4).** One file or pair per unit: `knowing/channels.ts`, `knowing/moods.ts`, and `knowing/holder.ts` with `knowing/say.ts`. *After the merge:* as P2. The orchestrator records the rows written and expanded per family (`npm run grammar-rows -- --check`). Cut here because the engines read these rows.
- **P4, the knowing engines (wave: E1, E2, E3).** *Before the wave* the orchestrator checks each engine unit's list against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and adds the single files M1 and M2 name. E1 has the parser's enforce files, E2 the scope stage and the reader's tables, E3 the solver's files. E1 and E2 both touch `src/parse/`, so each lists single files. Cut here because P5's units edit the same engine files.
- **P5, the residue engines (wave: E4, E5, E6), then the notes.** As P4, from M3's and M4's worklists. *After the merge and the gate,* T1 (*orchestrator*), then `gate.md` with [the numbers](#gates), then the end of the plan: the logged differences become the idea `knowing-frames-rulings.md` (one list, by page and H3, each with its reproduction line and the audited-run rule that would settle it); the costs and the *Fields* lists go into `grammar-tables-later-batches.md`; `TODO.md` marks the batch done; this proposal and its run-state folder are deleted.

### Family items
<a id="family-items"></a>

Every RS and KN unit carries these out for its pages, from the worklist its text names:

1. A row for each construction id, rejection id, classification row and pair row the worklist lists, as the engines read it today, with its cite and witnesses. A slot rule states `at`. A rule no field holds is a named predicate or a `prose.pending` entry and is reported under *Fields*, never worked around.
2. Each unassigned entry the worklist lists becomes a reservation row, with its status, its note or decision, its `advice` and its example spellings as reject witnesses.
3. Every rejection id anchored on the pages is named by a row that gives it a status (`npm run grammar-rows -- --statuses`). A status the orchestrator settled comes in the notes with its ledger line, which the unit appends to `src/grammar/agent-rulings.tsv`.
4. Each absolute on the pages is judged once (`npm run grammar-rows -- --prose PAGE…`): *backed*, a row written for a *missing row*, or a `prose.noise` or `prose.pending` entry. Then the page goes in the file's `prose.judged`.
5. Every difference between a page and an engine is logged in the unit's run-state file, under the H3 that teaches it, with a reproduction line and what printed. None is acted on.

Check: `npm run grammar-rows -- --check FILE` and `--lint` at 0, and `--page PAGE` names every id. No engine changes.

### Units

**M1 Knowing worklist: knowing.md, dated-channel.md, universality.md, usually-vs-must.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows) for what a row holds.
(1) Every rule an engine applies on the four pages, with `file:line`: each construction id, rejection id, classification row and pair row anchored on the page (`npm run grammar-rows -- --page PAGE`; 50 of these pages' 54 ids have no row), and any rule with no id. For each: the row shape and fields that hold it (`constructions`, `wordRules`, `families`, `pairExceptions`, a set row over a parser set), or what is missing, under *Fields*. Say which rows are one set row. (2) The parser sets a row would name that `src/grammar/sets.generated.ts` lacks. (3) Each entry of `unassigned-reserved.md` that cites one of the four pages: the row kind it becomes, its status and decision id, the advice the entry gives, and what the parser gives each example spelling today (one batched `parse.mjs` call); an accepted one is a difference. A rejection id with no hand entry is listed with the status the `no-reading` rule gives it. (4) The worklist, per page and H3, split by engine: rows to write, parser rules to move, reader keys, solver rules. Differences seen are listed, not hunted.
**May edit:** `docs/proposals/run-state/grammar-tables-knowing-frames/m1.md`.

**M2 Knowing worklist: evidentiality.md and the holder's open pairs.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
As M1, for `evidentiality.md` (25 of 27 ids with no row: 19 constructions, 4 rejections, 1 class row, 1 pair), grouped by H3. Then, for the 10 pairs of `holder.md` with no row (`npm run grammar-rows -- --page holder.md`): for each, composes, an exception, `noRow`, or cannot be stated, as `src/grammar/holder.ts` states its other pairs, and what the row needs from the notional's family row. Then § *Say words* of `unassigned-reserved.md`: the reservation row each entry becomes in `say.ts`.
**May edit:** `docs/proposals/run-state/grammar-tables-knowing-frames/m2.md`.

**M3 Residue worklist: residue-and-former.md, notional.md, contrary-to.md, mirative.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
As M1, for the four pages (34 ids with no row, 18 of them pairs: 9 on contrary-to.md, 7 on mirative.md, 1 each on the other two). For each pair row: composes, an exception, `noRow`, or cannot be stated. Name the frame families the two files need (`families` rows), and which of them `holder.ts` already names as the other side of a pair.
**May edit:** `docs/proposals/run-state/grammar-tables-knowing-frames/m3.md`.

**M4 Residue worklist: already-still-yet.md.**
Agent `proposal-worker`, `model: opus`, effort `medium`. No procedure.
As M1, for `already-still-yet.md` (29 of 36 ids with no row: 24 constructions, 3 class rows, 1 pair, 1 rejection), grouped by H3. Say which of the 24 constructions are one set row, and name the 7 ids a row already names and its file.
**May edit:** `docs/proposals/run-state/grammar-tables-knowing-frames/m4.md`.

**RS1 Residue, former and notional rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `residue-and-former.md` (5 ids with no row) and `notional.md` (5), in `residue/core.ts`, from M3's worklist. The file holds the family rows for residue and the notional that other files' pairs name.
**May edit:** `src/grammar/residue/core.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/rs1.md`.

**RS2 Contrary-to and mirative rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `contrary-to.md` (12 ids with no row) and `mirative.md` (12), in `residue/contrary.ts`, from M3's worklist. The 16 pair rows are pair exceptions, `composesWith` or `noRow`, as M3 found them. A say-word row the page needs is reported for `knowing/say.ts`.
**May edit:** `src/grammar/residue/contrary.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/rs2.md`.

**RS3 Phase rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `already-still-yet.md` (29 ids with no row), in `residue/phase.ts`, from M4's worklist.
**May edit:** `src/grammar/residue/phase.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/rs3.md`.

**KN1 Core knowing rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `knowing.md` (13 ids with no row) and `dated-channel.md` (3 rejections), in `knowing/core.ts`, from M1's worklist. MAY's own rows go in `knowing/may.ts`, beside its pair exceptions; `knowing.md` is judged in `knowing/core.ts`.
**May edit:** `src/grammar/knowing/core.ts`, `src/grammar/knowing/may.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/kn1.md`.

**KN2 Channel rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `evidentiality.md` (25 ids with no row), in `knowing/channels.ts`, from M2's worklist.
**May edit:** `src/grammar/knowing/channels.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/kn2.md`.

**KN3 Mood rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
[The family items](#family-items) for `universality.md` (34 ids with no row: 29 constructions, 5 class rows) and `usually-vs-must.md` (its 4 pair ids have rows; item 4 only), in `knowing/moods.ts`, from M1's worklist.
**May edit:** `src/grammar/knowing/moods.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/kn3.md`.

**KN4 The holder's pairs with the notional, and the say-word reservations.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [grammar-tables.md](../../meta/grammar-tables.md#rows).
(1) The 10 pair rows of `holder.md` with no row, in `knowing/holder.ts`, as M2 found them, naming the notional's family row of `residue/core.ts`. A pair the solver leaves is a `noRow` pair row with its cite, and the missing solver row is logged as a difference ([decision 4](#decided)). Family items 4 and 5 for the H3s the pairs sit under; `holder.md` is judged already. (2) § *Say words* of `unassigned-reserved.md` becomes reservation rows in `knowing/say.ts` (family item 2), with the say-word rows RS2 reported.
**May edit:** `src/grammar/knowing/holder.ts`, `src/grammar/knowing/say.ts`, `src/grammar/agent-rulings.tsv`, `docs/proposals/run-state/grammar-tables-knowing-frames/kn4.md`.

**E1 The parser reads the knowing rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
For each parser rule on M1's and M2's worklists that a KN unit gave a row: the parser enforces it from its row, through the dispatcher or the word and partner checks of `enforce-rows.ts`, and the hand-coded check is deleted. A named predicate keeps its code, registered under the row's id. A row that gives another result than the code stops that rule and is reported. `npm run engine-diff -- --save --reuse` before the first rule; check: `npm run engine-diff -- --diff` at 0. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, the other single parser files that M1's and M2's worklists name (the orchestrator lists them in the brief), their tests.

**E2 The scope stage and the reader read the knowing rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [interpreter.md](../../meta/interpreter.md#classification-table).
`FROM_ROWS` markers in `PROFILES`, `FRAME_KEYS`, `CLASSES` and `PAIR_ROWS` for the knowing family's keys and pairs, filled by `scope-rows.ts` and `read-rows.ts` from the rows, keeping each table's keys and order. The loaders already fail at load when a marker has no row or two rows disagree. `npm run engine-diff -- --save --reuse` first; check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change, then `npm run round-trip -- --check`. Report the class rows moved and those kept, with the reason; a key whose row anchor differs from the hand entry's is reported, not changed.
**May edit:** `src/parse/scope-rows.ts`, `src/parse/scope.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, their tests; `src/realize/frames-stance.ts` only if a moved key's name reaches it.

**E3 The solver reads the knowing rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [solver.md](../../meta/solver.md#translation-table).
For each solver rule on M1's and M2's worklists whose row has a `solve` field: `translate-rows.ts` reads it, a pair goes through `translate-pairs.ts`, and the code it replaces in the `translate*.ts` files is deleted. The template must match the solver's program dump for the row's witnesses. No row is added: solver rows 53 to 59 stay code, cited by their rows. `npm run engine-diff -- --save --reuse` first; check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change, then `npm run round-trip -- --check`. Report the rules moved and those kept as code, with the reason. If the worklists name no solver rule, report that and stop.
**May edit:** the `src/interpret/translate*.ts` files and their tests. The realizer reads no solver output, so the list names no realizer file, and the brief tool's `realize` warning on this unit is expected.

**E4 The parser reads the residue rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
For each parser rule on M3's and M4's worklists that an RS unit gave a row: the parser enforces it from its row, through the dispatcher or the word and partner checks of `enforce-rows.ts`, and the hand-coded check is deleted. A named predicate keeps its code, registered under the row's id. A row that gives another result than the code stops that rule and is reported. `npm run engine-diff -- --save --reuse` before the first rule; check: `npm run engine-diff -- --diff` at 0. Report, per shape: rules moved, lines deleted, predicates kept.
**May edit:** `src/parse/enforce-rows.ts`, `src/parse/enforce-structure.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce.ts`, the other single parser files that M3's and M4's worklists name (the orchestrator lists them in the brief), their tests.

**E5 The scope stage and the reader read the residue rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [interpreter.md](../../meta/interpreter.md#classification-table).
`FROM_ROWS` markers in `PROFILES`, `FRAME_KEYS`, `CLASSES` and `PAIR_ROWS` for the residue family's keys and for the pair rows of `contrary-to.md` and `mirative.md`, filled by `scope-rows.ts` and `read-rows.ts` from the rows, keeping each table's keys and order. `npm run engine-diff -- --save --reuse` first; check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change, then `npm run round-trip -- --check`. Report the class rows moved and those kept, with the reason; a key whose row anchor differs from the hand entry's is reported, not changed.
**May edit:** `src/parse/scope-rows.ts`, `src/parse/scope.ts`, `src/interpret/read-rows.ts`, `src/interpret/classes.ts`, their tests; `src/realize/frames-stance.ts` only if a moved key's name reaches it.

**E6 The solver reads the residue rows.**
Agent `proposal-worker`, `model: opus`, effort `high`. No procedure; [solver.md](../../meta/solver.md#translation-table).
For each solver rule on M3's and M4's worklists whose row has a `solve` field: `translate-rows.ts` reads it, a pair goes through `translate-pairs.ts`, and the code it replaces in the `translate*.ts` files is deleted. The template must match the solver's program dump for the row's witnesses. No row is added. `npm run engine-diff -- --save --reuse` first; check: `npm run engine-diff -- --diff` at 0, `npm run sweep -- --diff` no change, then `npm run round-trip -- --check`. Report the rules moved and those kept as code, with the reason. If the worklists name no solver rule, report that and stop.
**May edit:** the `src/interpret/translate*.ts` files and their tests. As for E3, the `realize` warning on this unit is expected.

**T1 The tables note (*orchestrator*).**
One page, [grammar-tables.md](../../meta/grammar-tables.md), the Status line and § *Families with rows* (lines 1 to 44): the `knowing` and `residue` families with their files and judged pages, in place of the `holder`, `say` and `may` lines, and the count of sited positions if E1 or E4 changed it. Checked by its writer against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/meta/grammar-tables.md`.

### Rule digest (pasted into every brief)

> Grammar tables, the knowing frames and the residue frames.
>
> - Tooling only. No form is newly accepted or rejected and no meaning changes. The rows state what the engines do TODAY. Where a page and an engine differ, the row follows the engine and you log the difference (page sentence, H3, repro line, what printed). You never settle one, and you never edit a sentence on a grammar page.
> - Files under `src/grammar/` are literals: `export const grammar = <literal> satisfies GrammarFile`. No function, no call, no computed value. A rule no field holds is reported under *Fields:*, not worked around. Never add a field to `src/grammar/types.ts`.
> - Statuses: `allowed`; `unruled` (accepted today with no real reading); on a rejection row or exception, `open` (no reading yet, with a note) or `closed` (with its `design-decisions.md` anchor). Never pick a status your notes do not give you: report the id.
> - Never change or delete a witness so that a check passes. A row whose witness fails is reported.
> - An engine unit never edits a row, and a row unit never edits an engine. Report what the other needs.
> - Tools: `npm run grammar-rows -- --check FILE`, `--page PAGE`, `--lint`, `--statuses`, `--prose PAGE`. Engine units: `npm run engine-diff -- --save --reuse` before the first engine item, then after the work `npm run verify -- --changed` and `npm run engine-diff -- --diff`, each in the foreground in its own Bash call, never in the background with a wait loop; `npm run sweep -- --diff`; `npm run round-trip -- --check` before the report (it writes nothing).
> - Check forms in one batched call: `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …`. Readings in one probe file: `node scripts/reading.mjs probe FILE` (cases separated by `---`), never with `--program` on a batch. Never trust a form from memory, from this brief or from a run-state file without checking it.
> - Read slices: `npm run -s outline -- FILE` (add `--min-tokens 300` on a `.ts` file), then the ranges you need. Never read a whole long file. Grep with `-l` or `-c` first.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns. Report a file that passes 800.
> - Code units: run tests with `npm test -- FILE`, never a bare `tsx --test`. Never the full `verify`.
> - No prettier. Match the surrounding formatting by hand. Never write generated blocks into a page.
> - Never link to a page under `docs/proposals/`; name it by filename in backticks.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.ts`, every `*.generated.ts`, `src/parse/constructions.ts`, `src/parse/invalid-forms.test.ts`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`, and every file another unit of the wave may edit.
>
> *Report* (about 150 words, plus any list a later unit is briefed from): done: one line | files: count | verify: the line | rows written and expanded | differences: count, by H3 (the list is in your run-state file) | *Fields:* needed and missing | predicates or functions kept: count and why | registry edits for the orchestrator (`PLACEMENT` keys, parser sets, hand entries replaced, ledger lines) | edited beyond the brief | **left:** | **read:** | inefficient:

### Gates
<a id="gates"></a>

- **Unit:** `npm run verify -- --changed` in its worktree, plus the check its text names. A survey unit (M) writes one file under `docs/proposals/` and runs no check.
- **P1:** it changes only files under `docs/proposals/`, so its gate is `npm run verify -- --since <the phase's first commit>~1`, not a full run.
- **P2 to P5:** after the merge and the regenerations, `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` showing nothing, then one `npm test`, then one full `npm run verify` against the phase's baseline. P5's full `verify` is the final gate.
- **No style gate, recall gate or checkpoint work:** no unit edits a sentence under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.
- **The numbers**, written to `gate.md` in the run-state folder as each is known. (1) After P3: per family, the rows written and expanded (`grammar-rows --check`). (2) After P3 and P5: the agent time and tokens per unit (`npm run token-report -- --agent <ID>`, so name each launch by its unit ID). (3) After P5: the differences per teaching H3, summed from the RS and KN run-state files; the predicates kept and the fields missing, from the E and row units' reports.

### Commits

One commit per unit after its scoped check, made in its worktree; the orchestrator's files before a wave in one commit; each tool's `--write` and each registry edit alone after the merge ([fence automated rewrites](../../meta/procedures/proposals.md#fence-automated-rewrites)); then the consolidated proposal with the run-state files. Expected: P1 about 5, P2 about 12, P3 about 8, P4 about 6, P5 about 9. Messages start `grammar-tables-knowing-frames <ID>:` and end `[skip-cd]`.

## Open decisions

<a id="od-fields"></a>**5. Fields the surveys find missing** (the orchestrator's, at the end of P1; code shape, so autonomous). The four worklists each end with a *Fields* list: rules no field of `src/grammar/types.ts` can state. Options: (a) leave each as a named predicate or a `prose.pending` entry, and pass the list to `grammar-tables-later-batches.md`, as the joins did; (b) add a fields unit before the row units. **Recommendation: (medium)** (a): the pilot's holder, say and MAY rows already state overlays, frame families and pairs with today's fields, so the lists should be short, and a new field is cheaper to design once several families have asked for it. If one missing field holds back more than about ten rows, that is a [stop-and-alert](../../meta/procedures/proposals.md#stop-and-alert) finding: the plan has no fields unit, and the orchestrator does not add one itself.

### Decided
<a id="decided"></a>

User, 2026-12-04, each on the agent's recommendation; recorded only, nothing carried out.

1. **Where the batch ends.** The knowing frames (knowing.md and its five sittings) and, as a second family, the residue frames (residue-and-former.md and its four sittings). Two families matched one plan in `grammar-tables-first-families.md`, and all 10 of holder.md's open pairs get their other side, the notional, in the same batch. Not chosen: the six knowing pages alone; one family over both (residue and phase share no inventory and no frame family with the channels).
2. **The `knowing/` folder.** `holder.ts`, `say.ts` and `may.ts` move into `src/grammar/knowing/` with `git mv`, and the new rows go in files by rule group beside them. It is the file division of the pilot's decision 6. Not chosen: leaving the three as families of their own.
3. **Where the differences are ruled.** In a second proposal after this one, written from the logged differences, so the batch keeps its one check, that no output changed, and the audit reads one list of rulings. Not chosen: a last phase of this plan.
4. **The pairs the solver leaves.** Each stays a `noRow` pair row with its cite, and the missing solver row is logged as a difference. Not chosen: building the solver rows here, which would change an output.
