# Grammar tables: sakes and restrictors

**Status:** IN PROGRESS, 2026-12-05, P1 and P2 done, P3 next; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *the sakes and restrictors families* (the ticket `grammar-tables-sakes-restrictors` of its table under *The queue*): pages sakes, ought-for-a-sake, for-a-sake, bars, restrictors, more-occasions, as [a migration batch](../../meta/grammar-tables.md#batch-template).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`index.ts`](../../../src/grammar/index.ts), [`render-reserved.ts`](../../../src/grammar/render-reserved.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`word-slots.ts`](../../../src/parse/word-slots.ts), [`word-slots.csv`](../../../data/word-slots.csv), [`scope.ts`](../../../src/parse/scope.ts), [`scope-profiles.ts`](../../../src/parse/scope-profiles.ts), [`scope-rows.ts`](../../../src/parse/scope-rows.ts), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table), [solver.md](../../meta/solver.md#translation-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-spans-causation.md` has landed. **Order:** the seventh ticket of the queue `grammar-tables.json`, before `grammar-tables-numbers`.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) for two families: **sakes** (sakes, ought-for-a-sake, for-a-sake, bars) and **restrictors** (restrictors, more-occasions). Three phases: the surveys; four of the five row files; then the last row file with the engines that read the first four, and the end. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks, and the hand entries the reservation rows replace are deleted.

The template asks for about 2.5 phases per five pages, so three for these six. The word endings and clause batch ran eight pages in three phases this way, with four engine units and the end in its last. The last batch (nine pages, 54 ids, 141 absolutes, 13 units) ran four phases at 0 or 1 point of the 7-day window each (`usage-window --deltas`: +1, +0, +0, +0; 14 to 24 minutes each). This one has 61 ids with no row and 84 absolutes over 25 teaching H3s, in ten units. The budget allows 33 phases, so the whole ticket is planned and nothing is carried over.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-sakes-restrictors/<unit-id>.md`. A survey writes a worklist. A row or engine unit writes what it changed, and two lists: under **Differences**, each difference between a page and an engine, with its reproduction line and what printed; under **Fields**, each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes, never from another unit's report or diff. Before a row or engine unit launches, the conductor writes its notes (`--notes`): the worklist file and the part it covers, the probe output for each engine site its rows must match, copied from the worklist, and which rules a row already states. No unit surveys engine code first.

From the last batches' runs:

- The conductor writes the ledger lines of the statuses it settles only after the row units that write those rows have merged, since `npm run grammar-rows -- --rulings` refuses a target that is no row id yet.
- The conductor builds a phase's briefs (`npm run brief`) after `npm run unit-worktree -- add`, so the stub-read lines carry the worktree paths.
- Each engine unit saves its `engine-diff` record before its first edit.
- `--page` and `--prose` take the page's file name with `.md` and no folder (`--page sakes.md`); without `.md` it prints `0 ids`.
- A `word-slots.csv` row goes with its entry in `SLOT_FEATURES` (`src/parse/word-slots.ts`), in one commit. After it the conductor runs `npm run page-readers -- --write`, committed alone, before the full verify, so one full verify is enough.
- `scripts/optimization-ledger.test.ts` (*passes --check on the live empty ledger*) fails on `main`, so the baseline holds it. A conductor does not rerun it or check the baseline's commits to make sure the failure isn't its own.
- A row unit's scoped verify lists stale generated blocks and summary lines for the pages it judged; the merge's generators refresh them (the digest says so).
- An engine unit whose worklists put every rule of its sites under **Fields** is left out.

The last retro (`tips-from_grammar-tables-spans-causation.md`) named no fix for a plan to carry. Its one finding, a rebase that was not needed, is now gated in the conductor's procedure (OPT-010), and its open question on keeping merge commits is the user's.

### Findings

Measured 2026-12-05 on this worktree. *Ids* is `npm run grammar-rows -- --page PAGE.md`: those named by no row, out of all. *Absolutes* is `--prose PAGE.md`; no row cites these pages yet, so all are outside cited sections, and no page is judged. *Teaching H3s* leaves out *Practice*.

| Page | Teaching H3s | Ids with no row | Absolutes | Unassigned entries (`unassigned-reserved.md`) |
|---|---|---|---|---|
| sakes | 7 | 37 / 38: `word.xFamily.sake`, `word.reading.sake`, `sake.stance.a`, `sake.stance.u`, `sake.ending.a.l` / `.m` / `.r`, `sake.ending.u.l` / `.m` / `.r`, the 18 ids `overlay.<root>.th` and `.w` of the nine sake roots (`unam`, `uwam`, `urom`, `awem`, `ewam`, `odem`, `obam`, `owem`, `udam`), `overlay.oyom.g`, rejections `sakeSlot`, `sakeEnding`, `sakeStackedVowel`, class `lexReading:sake`, `xFamily:sake`, `overlay:sake:th`, `overlay:sake:w`, `overlay:stimulus:g` (the one named is `word.family.x`, a row of `compounds.ts`) | 13 | § *Values and sakes*: forced possessives on a sake ascription (open, no id); a sake word on another letter (open, `sakeSlot`); **-n** on a sake word (closed, D-36); a second `bl-` word after a feeling word (closed, `blNoHost`, taught on `how-you-feel.md`: the feelings batch's) |
| ought-for-a-sake | 1 | 5 / 5: `sake.stance.e`, `sake.ending.e.l` / `.m` / `.r`, rejection `prescriptionSlot` | 3 | § *Values and sakes*: prescription `the` on a noun (open, `prescriptionSlot`) |
| for-a-sake | 4 | 6 / 12: `sake.stance.o`, `sake.ending.o.l` / `.m` / `.r`, class `lexReading:sake:g`, pair `force×sake` (the six named are pairs, by other families' rows) | 9 | none |
| bars | 3 | 5 / 6: `sentence.zCoordPart.bar`, `sentence.dCoordPart.bar`, `sentence.bCoordPart.bar`, rejection `barCount`, class `slot:bar` (the one named, `barKind`, is a reject witness of `residue/contrary.ts` and has no status) | 6 | § *Comparison bars*: a stance that sets no value as a bar (open, `barKind`); a second comparee next to a bar (open, `barCount`) |
| restrictors | 6 | 7 / 7: `word.reading.restrictor`, `restrictor.onlyWhen`, `restrictor.always`, `restrictor.sometimes`, `restrictor.set`, class `lexReading:restrictor`, `lexReading:restrictor:w` | 38 | § *Restrictors*: four hand entries, all open (bare restrictors beyond the six taught; further `/w/` bare forms; `wubam` before **-r** / **-n**; other join spellings under `/h/` / `/w/`, which names `stackedJoinResume` and links `more-occasions.md`), beside the generated block of the joins family |
| more-occasions | 4 | 1 / 1: `restrictor.ranked` | 15 | as restrictors (the fourth entry) |

- **Totals:** 25 teaching H3s (sakes 15, restrictors 10); 61 ids with no row (sakes 53, restrictors 8), one of them a pair; 84 absolutes (sakes 31, restrictors 53). From the last batches' 1.8 to 3.9 rows per H3, about 45 to 98 rows expanded, the 18 sake overlays likely two set rows; from their 0.4 to 0.7 differences per H3, about 10 to 18 differences.
- **Rejection ids** anchored on these pages, all six with no status (`npm run grammar-rows -- --statuses`): `sakeSlot`, `sakeEnding`, `sakeStackedVowel`, `prescriptionSlot`, `barKind`, `barCount`. Five have hand entries (`sakeEnding`'s is closed by D-36, the others open); `sakeStackedVowel` has none. The restrictor pages anchor no rejection id.
- **Engine sites.** `src/parse/enforce-word.ts` 332 to 343, the block of a sake word: `sakeSlot` (333, through the `word-slots.csv` row `sake word`), `sakeStackedVowel` (334), `emotionTail` (335 to 337, the feelings batch's), `prescriptionSlot` (338, through the row `prescription`), `sakeEnding` (339 on **-n**, and 341 to 343 on a lateral whose left root is a sake root). `src/parse/enforce-structure.ts`, `enforceBars` (227 to 246): `barKind` (234, the predicate `isBarStance` of `classify.ts`) and `barCount` (242 to 244). The `sentence.*` ids are rules of the sentence grammar, which rows state as `placement` rows; the `overlay.*` ids are word rows; the `sake.*` and `restrictor.*` ids are what the parser's trace names from `SAKE_FEATURE_CONSTRUCTIONS` and `RESTRICTOR_CONSTRUCTIONS` (`src/parse/constructions.ts` 522 and 599).
- **Sets** in `sets.generated.ts` today: `overlay.sake`, `overlay.stimulus`, `parser.BAR_SERIES`, `parser.RESTRICTOR_CONSTRUCTIONS`. There is no set for `SAKE_FEATURE_CONSTRUCTIONS`.
- **`word-slots.csv` rows** these pages own: `sake word` (`sakeSlot`, letters `g th w`), `sake word ending` (`sakeEnding`, endings `l m r`, read by no `slotAllows` call) and `prescription` (`prescriptionSlot`, letter `th`). `sake word` and `prescription` are also entries of `SLOT_FEATURES` (`src/parse/word-slots.ts`). `emotion tail` is the feelings batch's.
- **Scope tables by hand.** All nine class ids are frame keys, entries of `FRAME_KEY_TABLE` in `src/parse/scope.ts`: `lexReading:sake` (57), `lexReading:sake:g` (58), `lexReading:restrictor` (61), `lexReading:restrictor:w` (62), `xFamily:sake` (66), `overlay:sake:th` (69), `overlay:sake:w` (70), `overlay:stimulus:g` (91), `slot:bar` (116). A frame key fills from a family row's `forms` (`frameKeyRows`, `src/parse/scope-rows.ts`), so the rows that state them are three family rows: `sake`, `bar` and `occasion`. In `src/parse/scope-profiles.ts` the `sake` profile (133 to 139, with its `feeling` member anchored on `how-you-feel.md`) and the `occasion` profile (159) are by hand; `bar` has no profile and sits in `NEVER_PAIRS` (`scope.ts` 180). The `hinge-occasion` entry of `EXCEPTIONS` stays: the proposal's list *Left by the first batch* names the field its shape needs. `classes.ts` holds no table entry for these keys, only id → key maps (the pattern at 205, the `sake` and `restrictor` cases at 298 and 308), which stay code as in the earlier batches.
- **Text-order pairs** of `clause.md#which-covers-which` that wait for these families (`npm run grammar-rows -- --page clause.md`): `intention×sake`, `ability×sake`, `occasion×sake`, `attitude×occasion`, `intention×occasion`, `ability×occasion`. A family row's `textCites` names them, as the `phase` row of `residue/phase.ts` does.
- **Solver rows** citing these pages ([solver.md](../../meta/solver.md#translation-table)): 15 (bare *always* / *never*), 38 (a restrictor's occasion clause), 48 (a sake word on a noun, `translate-sake.ts`), 58 (a motive word on a clause), and the `hual` / `hal` pair cases under the table. No construction row has a `solve` the solver reads but the discourse hooks', so no unit moves a solver rule; the end lists these rows under *Solver rows with no `solve`*.
- **Fields decided by the proposal:** decision 4's `slotsList` exists. Decision 6's count reader reads the scope `island` only; `barCount` does not fit it (Open decision 2). No rule measured here needs the position *between two clauses* (decision 5).

### Settled in P1 and P2

Settled by the conductor on 2026-12-05 from the worklists `docs/plans/run-state/grammar-tables-sakes-restrictors/S1.md` (sakes), `S2.md` (ought-for-a-sake, for-a-sake, bars) and `S3.md` (restrictors, more-occasions). P2 wrote R1 to R4 (`sakes/core.ts`, `sakes/stances.ts`, `sakes/bars.ts`, `restrictors/core.ts`; their run-state files `R1.md` to `R4.md` hold **Differences** and **Fields**), the ledger line of `sakeStackedVowel` (`no-reading`, medium; the only ruling), and deleted the hand entries of `sakeSlot`, `sakeEnding` (**-n**), `prescriptionSlot`, `barKind`, `barCount` and `wubam` from `unassigned-reserved.md`. `grammar-rows --check` went from 805 to 865 rows expanded (about 44 entries written: sakes 37, restrictors 7); `--lint` and `--rulings` at 0; `engine-diff` 0 differences (record saved at P2's end); `sweep` unchanged.

- **For P3's R5:** `reserved.stackedJoinResume` open (`haer`, `huar`), in `occasions.ts`, `site: "more-occasions.md#defined-core-full"`; P3 setup adds the key `restrictors|more-occasions.md#defined-core-full` → the heading *Restrictors (/h/ / /w/)*, and deletes that hand entry of § *Restrictors* after the merge. `restrictor.ranked` is a plain row over `parser.RESTRICTOR_CONSTRUCTIONS`, as R4's four `restrictor.*` rows are; the grouping by series alone is a Difference, and R4 logged that `more-occasions` set words trace `restrictor.set`. A sentence a row of `restrictors/core.ts` already quotes is backed.
- **For E1:** `sakeSlot` (letters `g th w`, `slotsList: "allowed"`, `word-slots.csv` row `sake word`; `reserved.sakeSlot` rejected over `z d b v h x y`), `sakeEnding` (`slotsList: "rejected"` over `n`; the lateral half stays code), `prescriptionSlot` (letter `th`, `slotsList: "allowed"`, row `prescription`; the stance-`e` guard stays at the call site; `reserved.prescriptionSlot` rejected over `g w`, since `sakeSlot` runs first), and `sakeStackedVowel` (a predicate row naming `enforceWord`). R1's and R2's **Fields** name what stays code.
- **For E2:** the `sake` family row (`sakes/core.ts`: six `forms`, every field of the `sake` profile with its `feeling` member) and the `occasion` row (`restrictors/core.ts`: two `forms`, the profile in full) are written so the profiles can become `{ fromRows: "sake" }` and `{ fromRows: "occasion" }`. The `bar` row (`sakes/bars.ts`) has `forms` `slot:bar` (reach `nested`) and `never: true`; no code reads `FamilyRow.never`, and `NEVER_PAIRS` is a literal in `scope.ts` 180 and `interpret/equal.ts` 444. `hinge-occasion` and `restrictorOccasions` stay code.
- **Pairs:** `--page clause.md` names the six text-order pairs. `force×sake` stays unnamed: the `sake` row's `remark` derives it (`escape:force`), but no field the check reads names it, as with `force×force` in `speech/frames.ts`. The end lists it under the pairs still unnamed. The sentence of `for-a-sake.md#whose-stake` that remark quotes stays *pending* in `stances.ts`, since a remark runs nothing.
- **Left by hand** (Open decision 3 (a); the end lists them): the forced-possessives entry and the feeling-word entry (`blNoHost`) of § *Values and sakes*; the bare `hel` … `haom` entry and the further bare `/w/` forms entry of § *Restrictors*; the § *Closed-root endings* bullet.
- **Choices in P2** (autonomous): `word.xFamily.sake` reads `{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "sake" }`, as `word.xFamily.scope` does; the sake overlays are two set rows over `overlay.sake`, which `--check` accepts; the `a` / `u` sake feature ids are 8, not the 10 the unit text said. `barKind` and `barCount` list as **open** in `--statuses`, through their reservation rows.
- **Solver rows** (the end): 15 and 38 (R4d-6) are the restrictor branch of `translate.ts` 873 to 922; 48 and 58 are `translate-sake.ts`.

### Phases

- **P1 Surveys.** Done 2026-12-05: the worklists are `docs/plans/run-state/grammar-tables-sakes-restrictors/S1.md`, `S2.md` and `S3.md`; the statuses are under *Settled in P1 and P2*. The `engine-diff` record was saved at P1's end on 0 differences; `sweep` unchanged.
- **P2 The sake, bar and restrictor rows.** Done 2026-12-05: R1 to R4, under *Settled in P1 and P2*.
- **P3 The occasion rows, the engines, and the end.** Units: R5, E1, E2. *Before the units*, in one commit: the empty grammar file `src/grammar/restrictors/occasions.ts` in `GRAMMAR_FILES`, its `PLACEMENT` keys, and any parser set as in P2. The conductor also checks E1's and E2's lists against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and writes their notes from the worklists and the run-state files of R1 to R4. R5 edits `restrictors/occasions.ts`; E1 `src/parse/enforce-word.ts` and `enforce-rows.ts`; E2 `src/parse/scope.ts` and `scope-profiles.ts`. No file is shared. E1 and E2 read only P2's rows, and no engine reads R5's. *After the merge:* R5's ledger lines, if any; the `word-slots.csv` rows E1's run-state file names deleted with their `SLOT_FEATURES` entries, then `npm run page-readers -- --write`, each alone; the regenerations, each fenced; the hand entries replaced, deleted in their own commit; the phase checks; then the conductor's end work (below). This is the last phase.

A unit whose worklists name no rule for its engine is left out ([batch phases](../../meta/grammar-tables.md#batch-phases)). When that leaves a phase with one unit, the conductor carries that unit out itself in its own session, rather than launching a lone worker.

### Units

**R5 Rows: more occasions.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [family items](../../meta/grammar-tables.md#batch-items), [cites and verdicts](../../meta/grammar-tables.md#verdicts).
(1) [The family items](../../meta/grammar-tables.md#batch-items) for `more-occasions.md`, in `src/grammar/restrictors/occasions.ts`, from S3's worklist. Write the `restrictor.ranked` row, the rows S3 names for a sentence that states a rule the engines run, and the reservation row of the § *Restrictors* entry S3 assigns to this file (Open decisions 3 and 4). Judge the 15 absolutes, and put the page in the file's `prose.judged`; a sentence a row of `restrictors/core.ts` already quotes is backed. Check: `npm run grammar-rows -- --check restrictors/occasions.ts`, `--lint restrictors/occasions.ts`, `--page more-occasions.md`, `--prose more-occasions.md`.
**May edit:** `src/grammar/restrictors/occasions.ts`, `docs/plans/run-state/grammar-tables-sakes-restrictors/R5.md`.

**E1 Engine: the sake word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts` (332 to 343), the rules that the run-state files of R1 and R2 say a row states and the parser can read (`enforceWordRow` with `slotsList`): `sakeSlot`'s `word-slots.csv` read first, then `prescriptionSlot`'s, then `sakeEnding`. Each such site runs its row inside the block's guards, and its hand-written test is deleted; the block keeps the order of its rejections, and the `emotionTail` test (335 to 337) stays as it is. Say in the run-state file which `word-slots.csv` rows and `SLOT_FEATURES` entries the conductor may now delete. A rule the rows cannot state (the stacked stance vowel, the lateral with a sake root) stays code and goes under **Fields**. Check: `npm run grammar-rows -- --check sakes/core.ts sakes/stances.ts`, `npm test -- src/parse/invalid-forms.test.ts`, then the engine checks of the digest.
**May edit:** `src/parse/enforce-word.ts`, `src/parse/enforce-rows.ts`, `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `docs/plans/run-state/grammar-tables-sakes-restrictors/E1.md`.

**E2 Engine: the scope tables of sake, bar and occasion.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table).
(1) In `src/parse/scope.ts`'s `FRAME_KEY_TABLE`, each of the nine frame keys whose family row's `forms` name it becomes `FROM_ROWS`: `lexReading:sake`, `lexReading:sake:g`, `xFamily:sake`, `overlay:sake:th`, `overlay:sake:w`, `overlay:stimulus:g` (the `sake` row of `sakes/core.ts`), `slot:bar` (the `bar` row of `sakes/bars.ts`), `lexReading:restrictor` and `lexReading:restrictor:w` (the `occasion` row of `restrictors/core.ts`). The run-state files of R1, R3 and R4 name any key left by hand. Check: `npm test -- src/parse/scope.test.ts src/parse/scope-rows.test.ts src/interpret/classes.test.ts`.
(2) In `src/parse/scope-profiles.ts`, the `sake` profile (133 to 139) becomes `{ fromRows: "sake" }` and the `occasion` profile (159) `{ fromRows: "occasion" }`, each where its worklist (S1, S3) says the family row states every field of it and the `word-reach.md` cheat sheet block stays as it is (`npm run cheat-sheet-blocks`, with no `--write`, reports no stale block); else the profile stays, and the missing field goes under **Fields**. `NEVER_PAIRS` and `EXCEPTIONS` are not edited. Check: `npm test -- src/parse/scope-profiles.test.ts`, then the engine checks of the digest.
**May edit:** `src/parse/scope.ts`, `src/parse/scope-profiles.ts`, `src/parse/scope.test.ts`, `src/parse/scope-profiles.test.ts`, `src/parse/scope-rows.test.ts`, `src/interpret/classes.test.ts`, `docs/plans/run-state/grammar-tables-sakes-restrictors/E2.md`.

### Rule digest

> **The batch.** This plan moves the sakes and restrictors families onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today. Where a page and an engine differ, the row follows the engine, and you log the difference in your run-state file under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A survey edits only its worklist. A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id. A file's `prose` holds all three of `judged`, `noise` and `pending`, each present even when empty.
> - A rule no field holds stays code or a named predicate. List it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A frame key is stated by its family row's `forms`, with the reach and anchor `FRAME_KEY_TABLE` (`src/parse/scope.ts`) gives it today. A row whose `reads.classKey` is a classification key cites that key's hand anchor first (`npm run -s class-row -- KEY`), quoting a sentence of that section; its other cites follow.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - `--page` and `--prose` take the page's file name with `.md` and no folder (`--page sakes.md`).
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, and `--page PAGE.md` and `--prose PAGE.md` for each page your rows cite. Then `npm run verify -- --changed`. In a unit worktree, read-by blocks and `grammar-rows` blocks that are stale for the pages your rows cite, and the `(judged)` lines of the `grammar rows` job, are refreshed after the merge. Look only at the other lines of `tmp/logs/verify-last.log`.
> - Engine items: `npm run engine-diff -- --save --reuse` before your first edit, never after it. After the work, run `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file is `docs/plans/run-state/grammar-tables-sakes-restrictors/<unit-id>.md`. For a survey it is the worklist; else what you changed (rows written and expanded, predicates deleted or kept), **Differences** and **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.ts`, every grammar file of another family (`src/grammar/residue/contrary.ts`, `hinge.ts`), every `*.generated.ts`, `src/parse/constructions.ts`, `src/parse/word-slots.ts`, `src/grammar/agent-rulings.tsv`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge and the regenerations (`npm run grammar-rows -- --render --write`, then `npm run unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0 and `npm run sweep -- --diff` unchanged. Then one `npm test` and one full `npm run verify` against the phase's baseline. P3's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P3, conductor)

After P3's units merge and before its full verify:

1. [Grammar tables](../../meta/grammar-tables.md): the Status line; [families with rows](../../meta/grammar-tables.md#families) (sakes: `sakes/core.ts`, `stances.ts`, `bars.ts`; restrictors: `restrictors/core.ts`, `occasions.ts`; their judged pages); and *Sizing*, with this batch's costs.
2. The batch's numbers in the proposal `grammar-tables-later-batches.md`, in a list *Left by the sakes and restrictors batch* under Design, from each unit's **Fields**. Give the rows written and expanded per family, the differences per teaching H3 (25 teaching H3s), the predicates kept (`enforceBars` and what E1 left), the frame keys and profiles left by hand, the id → key maps left as code (`classes.ts` 205, 298, 308), the pairs still unnamed, the solver rows with no `solve` (Findings), the hand entries left by hand (Open decision 3), what `barCount` needs of the count reader (Open decision 2), and each unit's tokens from `npm run token-report -- --agent <ID>`. Add the plan's clause to its Status line.
3. The rulings idea `grammar-tables-sakes-restrictors-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, by page and H3, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

- One commit per unit after its scoped check: `grammar-tables-sakes-restrictors <unit-id>: <what> [skip-cd]`.
- Before the units, in one commit: the conductor's notes, the run-state setup, and each row phase's new files and `PLACEMENT` keys.
- After the merge, the ledger lines in one commit. Then `grammar-rows -- --render --write`, `unassigned-rows -- --write` and any `grammar-sets -- --write`, each alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)).
- The `word-slots.csv` deletions with their `SLOT_FEATURES` entries in one commit, and `page-readers -- --write` alone after it; each phase's deleted hand entries of `unassigned-reserved.md` in one.
- The end work of P3 in one: `grammar-tables-sakes-restrictors: end [skip-cd]`.

## Open decisions

Of the conductor's classes: how the rows and the engines carry out what the pages already say, autonomous under [audited runs](../../meta/procedures/conducting.md#audited-runs).

1. **The family files.**
   - Options:
     - (a) A folder `src/grammar/sakes/` with `core.ts` (sakes: the inventory, the met and unmet stances, the word shape, and the `sake` family row), `stances.ts` (ought-for-a-sake and for-a-sake: the prescription and motive stances, where the sake word goes, whose stake) and `bars.ts` (bars, with the `bar` family row); a folder `src/grammar/restrictors/` with `core.ts` (restrictors, with the `occasion` family row) and `occasions.ts` (more-occasions).
     - (b) One file per family.
   - **Recommendation: (medium)** (a). Five files let five row units write with no file shared; the restrictor pages hold 53 of the batch's 84 absolutes, more than one row unit has judged, so they take two.
2. **`barCount` and the count reader.**
   - Options:
     - (a) No field unit: `barKind` and `barCount` stay in `enforceBars`, as predicate rows naming it, and the end lists what a row would need: a `count` over `listPart`, a slot that picks out a bar item, and a condition *the part holds a bar* on the second count.
     - (b) A field unit in P1 that widens `COUNTED_SCOPES` to `listPart`, as F1 of the last batch built the reader for `island`.
   - **Recommendation: (medium)** (a). Decision 6 of the proposal decided the count over a list part, but not a condition on a count or a slot for a bar item, and `barCount` is one id over both halves of its rule; half a rule on a row would leave the other half and the id's order in code. The batch that brings the rank fence's other rules (comparatives) can build the reader for all of them.
3. **Hand entries no plain reservation row carries.**
   - Options:
     - (a) An entry whose spelling the parser rejects with another id than the entry names becomes its row with that witness's own `rejection`, and the difference is logged. An entry whose spelling the word grammar rejects with no id takes `noWord`. An entry with no spelling and no id (the forced possessives of § *Values and sakes*) stays by hand, since `--check` refuses `noSpelling` without a rejection or `noWord`. A § *Restrictors* spelling the parser accepts, or reads as another word, gets no row: its entry stays by hand and the difference is logged. The feeling-word entry of § *Values and sakes* (`blNoHost`, taught on `how-you-feel.md`) stays for the feelings batch, and the § *Closed-root endings* bullet that names stimulus and *respectively* stays by hand, as the last batch left that section. The end lists those left by hand.
     - (b) Every entry of these sections becomes a row.
   - **Recommendation: (medium)** (a). The rows follow the engine; a row for a spelling the parser accepts would carry a reject witness that fails, and the batch changes no output to make it pass.
4. **Statuses with a hand entry.**
   - Options:
     - (a) A rejection id or spelling whose hand entry gives `open` or `closed (D-n)` keeps that status, and the row cites the decision the entry names (`sakeEnding`: D-36). Each hand entry is its own reservation row, with its own note and spellings. Where a taught slot rule runs from an `allowed` `word` row, the hand entry's status sits on a `reserved.<id>` row beside it, as `reserved.tagEnding` does.
     - (b) Re-judge each.
   - **Recommendation: (high)** (a). The batch rules only what has no entry ([what a batch changes](../../meta/grammar-tables.md#batch-scope)).
