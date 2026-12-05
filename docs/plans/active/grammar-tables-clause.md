# Grammar tables: the word endings and the clause

**Status:** IN PROGRESS, 2026-12-05: P1 done (the surveys S1 to S3 and F1); P2 done (the rows R1 to R4 merged: 46 new rows, `endings.ts` 16, `clause/core.ts` 16, `clause/modifiers.ts` 14, and `textCites` on 6 family rows naming 38 of the 39 text-order pairs; `clause.md` judged; the replaced hand entries of `unassigned-reserved.md` deleted); next, P3; planned by the run queue on the user's standing request of 2026-12-04 (`grammar-tables.json`).
**Proposal:** `grammar-tables-later-batches.md`, the part *the word endings and clause families* (the ticket `grammar-tables-clause` of its table under *The queue*): pages word-endings, proper-names, place-name-roots, clause, no-subject, left-bound-adjectives, very-and-slightly, longer-chains, as [a migration batch](../../meta/grammar-tables.md#batch-template).
**Related:** [grammar tables](../../meta/grammar-tables.md), [`types.ts`](../../../src/grammar/types.ts), [`index.ts`](../../../src/grammar/index.ts), [`render-reserved.ts`](../../../src/grammar/render-reserved.ts), [`enforce-rows.ts`](../../../src/parse/enforce-rows.ts), [`enforce-word.ts`](../../../src/parse/enforce-word.ts), [`enforce-structure.ts`](../../../src/parse/enforce-structure.ts), [`enforce.ts`](../../../src/parse/enforce.ts), [`scope-profiles.ts`](../../../src/parse/scope-profiles.ts), [`classes.ts`](../../../src/interpret/classes.ts), [interpreter.md](../../meta/interpreter.md#classification-table), [unassigned-reserved.md](../../meta/unassigned-reserved.md).
**Depends on:** none; `grammar-tables-first-leftovers.md` has landed. **Order:** the second ticket of the queue `grammar-tables.json`, before `grammar-tables-speech-dependents`.
**Decisions:** *audited*

## Implementation plan

A [migration batch](../../meta/grammar-tables.md#batch-template) for two families: **endings** (word-endings, proper-names, place-name-roots) and **clause** (clause, no-subject, left-bound-adjectives, very-and-slightly, longer-chains). Three phases: the surveys and one scope-stage fix, then the rows, then the engines and the end. Nothing changes what the parser, the reader or the solver give: every phase ends with `npm run engine-diff -- --diff` at 0 and `npm run sweep -- --diff` unchanged. No sentence on a grammar page is edited; pages and `unassigned-reserved.md` change only through the generated blocks, and the hand entries the reservation rows replace are deleted.

The template asks for about 2.5 phases per five pages, so about four here. Three are planned because these pages hold few ids for their size: 50 with no row besides the pairs below, and 36 absolutes, as many ids as the first batch's survey of four knowing pages found alone. So the rows of both families fit in one phase of four units.

At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

Each unit writes what later phases need to `docs/plans/run-state/grammar-tables-clause/<unit-id>.md`. A survey writes a worklist; a row or engine unit writes what it changed, each difference between a page and an engine (with its reproduction line and what printed) under **Differences**, and under **Fields** each rule it left in code and the field it would need. Later units are briefed from their item text, the worklists and the conductor's notes, never from another unit's report or diff. Before a row or engine unit launches, the conductor writes its notes (`--notes`): the worklist file and the part it covers, and the probe output for each engine site its rows must match, copied from the worklist, so no unit surveys engine code first.

### Settled in P1 and P2

The run-state files in `docs/plans/run-state/grammar-tables-clause/`: the worklists `S1.md` (endings), `S2.md` (clause.md: `## core.ts`, `## modifiers.ts`, *Engine split*, *Solver*), `S3.md` (the four short pages, *Engine split*); the row units' `R1.md` (endings), `R2.md` (clause core, no-subject), `R3.md` (clause modifiers, left-bound-adjectives, very-and-slightly, longer-chains), `R4.md` (the pairs), each with **Differences** and **Fields** for the end.

- **Engine sites:** `blListItem` and `blNoHost` in the token walk of `src/parse/enforce-word.ts` (about lines 177, 182); `enforceNameInstance` (`enforce-word.ts`, about line 216), which reads `data/word-slots.csv`'s `name instance -ln` row; `predicateBeforeNoun` and `glNoNoun` in `src/parse/enforce-structure.ts` (about lines 577, 673); `glNoNoun` and `wNoHost` in the failed-parse diagnosis of `src/parse/enforce.ts` (about lines 299, 334). Line numbers are P1's. Solver: row 1, *Plain claim* (`unit:vp`, `unit:np`, `unit:predicate`), cites `clause.md#who-acts-and-the-action` ([solver.md](../../meta/solver.md#translation-table)).
- **Rows P3 reads** (P2): `endings.ts` holds the word rule `nameInstanceSlot` (restating the CSV row, with the open pronoun-root and `gl-` spellings) and the reservation row `reserved.nameInstanceSlot`, `word.ending.m`, `word.ending.ln`, the ten `sentence.*` productions, `reading.greeting` (predicate `greetingHead`, stays code) and `word.reading.greeting` (`lexReading:greeting`). `clause/core.ts` holds `word.bl` (a partner row naming `enforceLocks`, no `rejection`), `reserved.blAfterRole` (`blNoHost`, closed, D-22), `reserved.blNoHost` (open, witnesses outside D-22), the `blListItem` row (open), `reserved.leanL` (`noWord`), `token.content` (`lexReading:ordinary`), `sentence.unit.unit` (`body:sentence`), `sentence.hUnitRule.B` (`slot:hosted`), `overlay.ewem.h`. `clause/modifiers.ts` holds `word.gl`, the reservation rows of `wNoHost`, `glNoNoun` and `predicateBeforeNoun` (all open), `sentence.gPackage.G` (`slot:hosted`, first cite `clause.md#extra-nouns`), `sentence.gPackage.W` and `hUnitRule.W` (`slot:w`), `sentence.turnWord.glAdj`. Class keys' rows cite the hand anchor first; each run-state file names any key left by hand.
- **Statuses:** hand entries kept their status; no rejection id of these pages is *ruled*; *ruled* goes to the rulings idea as a difference for each of the seven (`blNoHost`, `blListItem`, `glNoNoun`, `predicateBeforeNoun`, `wNoHost`, lean `l`, `nameInstanceSlot`). The one ledger line is `nameInstanceSlot`'s (`no-reading`, medium). `glonumul welazem zodozel` and `glonumul glelazem zodozel vowurol.` have no row (R3's **Differences**).
- **Predicates kept** (S3): `predicateBeforeNoun` (`enforceLeadingPredicate`), `glNoNoun` and `wNoHost` (`diagnoseParseError`) stay named predicates; no probe reaches `enforceGlLeans` (`enforce-structure.ts:673`), which E2 judges.
- **Pairs:** 11 text-order pairs of `clause.md` stay unnamed, for the end's list: the 10 that wait for the feelings, sakes, intention and restrictors batches (`attitude×intention`, `ability×attitude`, `attitude×occasion`, `intention×sake`, `ability×sake`, `occasion×sake`, `ability×intention`, `intention×occasion`, `ability×occasion`, `intention×intention`), and `attitude×notional`, since the notional row takes no `textCites` and `attitude` has no family row (`R4.md`, **Fields**).
- **Decided** (the plan's open decisions, autonomous, as recommended): the pairs named by `textCites` citing `clause.md#which-covers-which` (1); the files `endings.ts`, `clause/core.ts`, `clause/modifiers.ts` (2); `clause.md` judged in `clause/core.ts` (3); no field unit, a rule needing a field stays code under **Fields** (4); `nameInstanceSlot`'s word rule restates the CSV row, which the parser keeps reading (5).
- `grammar-rows -- --page` and `--prose` take the page with `.md`.

### Phases

- **P3 The engines, and the end.** Units: E1, E2, E3, E4. *Before the units* the conductor checks each unit's list against the code (`npm run -s deps -- --importers FILE`, and `grep -rl` on each symbol the worklists name) and writes each unit's notes from the worklists and the row units' run-state files. E1 edits `enforce-word.ts`; E2 `enforce-structure.ts` and `enforce.ts`; E3 `classes.ts` and `scope.ts`; E4 the solver's files. E1 and E2 both touch `src/parse/`, so each lists single files. A unit whose worklist names no rule for its engine is left out (E4 when S2 finds no solver rule a row's `solve` can state). After the merge and the phase checks, the conductor's end work (below). This is the last phase.

### Units

**E1 Engine: the word sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-word.ts`, the rules of these pages that R1's and R2's run-state files say a row states and the parser can read (`enforceWordRow`, `enforceAfterRow`): `blListItem` and `blNoHost` in the token walk, and the part of `enforceNameInstance` its word rule states beside the `data/word-slots.csv` read, which stays. Each site runs its row and its hand-written code is deleted; a rule the rows cannot state stays code and goes under **Fields**. Check: `npm run grammar-rows -- --check clause/core.ts endings.ts`, then the engine checks of the digest.
**May edit:** `src/parse/enforce-word.ts`, `docs/plans/run-state/grammar-tables-clause/E1.md`.

**E2 Engine: the structure and diagnosis sites.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [positions and scopes](../../meta/grammar-tables.md#positions).
(1) In `src/parse/enforce-structure.ts`, `predicateBeforeNoun` and `glNoNoun` run their rows (R3) where S3's worklist and R3's run-state file say a row the parser reads states them; else they stay named predicates, registered under the row's id, and go under **Fields**.
(2) In `src/parse/enforce.ts`, the failed-parse checks for `glNoNoun` and `wNoHost` the same way. Check: the engine checks of the digest.
**May edit:** `src/parse/enforce-structure.ts`, `src/parse/enforce.ts`, `docs/plans/run-state/grammar-tables-clause/E2.md`.

**E3 Engine: the reader's and the scope stage's tables from rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [interpreter.md, classification table](../../meta/interpreter.md#classification-table).
(1) In `src/interpret/classes.ts`, each class key of these pages whose row cites the hand anchor first (R1, R2, R3; their run-state files name any key left by hand) becomes `FROM_ROWS`: `lexReading:ordinary`, `overlay:likeness:h`, `slot:w`, `slot:hosted`, `body:sentence`, `ending:m`, `lexReading:greeting`, `reading:greeting`, `ending:n`, `ending:ln`, `slot:gl`, and any other the worklists name. Check: `npm test -- src/interpret/classes.test.ts`.
(2) In `src/parse/scope.ts`, any `FRAME_KEYS` entry the worklists name for these pages becomes `FROM_ROWS`; when they name none, this item is skipped. Check: `npm test -- src/parse/scope-rows.test.ts`, then the engine checks of the digest.
**May edit:** `src/interpret/classes.ts`, `src/interpret/classes.test.ts`, `src/parse/scope.ts`, `src/parse/scope-rows.test.ts`, `docs/plans/run-state/grammar-tables-clause/E3.md`.

**E4 Engine: the solver from rows.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [solver.md, adding a row](../../meta/solver.md#adding-a-row).
(1) Launched only when S2's worklist names a solver rule of these pages that a row's `solve` states today (row 1, *Plain claim*, cites `clause.md#who-acts-and-the-action`): the solver reads it from the row (`translate-rows.ts`) and its hand-written template is deleted. A rule the field cannot state stays code and goes under **Fields**. Check: the engine checks of the digest, with `npm run round-trip -- --check`.
**May edit:** `src/interpret/translate-rows.ts`, `src/interpret/translate.ts`, `src/realize/claim.ts`, `docs/plans/run-state/grammar-tables-clause/E4.md`.

### Rule digest

> **The batch.** This plan moves the word endings and the clause onto rows with no output changed ([a migration batch](../../meta/grammar-tables.md#batch-template)). Rows state what the engines do today; where a page and an engine differ, the row follows the engine and you log the difference in your run-state file, under the H3 that teaches it, with a reproduction line and what printed. Nothing is settled here.
>
> - A row unit never edits an engine, and an engine unit never edits a row. A row that gives another result than the code stops that rule: report it. Never change or delete a witness so that a check passes; adding one is fine.
> - Grammar files hold literals only ([what a row holds](../../meta/grammar-tables.md#rows)). Never add a field to `src/grammar/types.ts`. Never pick a status the brief does not give; report the id.
> - A rule no field holds stays code or a named predicate; list it under **Fields** in your run-state file: the rule, its row, and the field it would need.
> - A row whose `reads.classKey` is a classification key cites that key's hand anchor first (`npm run -s class-row -- KEY`), quoting a sentence of that section; its other cites follow.
> - Build and check one item before reading for the next. Your notes carry probe output for the engine sites your rows must match; do not survey engine code first.
> - Row items: `npm run grammar-rows -- --check FILE` and `--lint FILE` at 0, `--page PAGE.md` and `--prose PAGE.md` for each page your rows cite (with `.md`: without it they report 0). Then `npm run verify -- --changed`.
> - Engine items, and R4: `npm run engine-diff -- --save --reuse` before the first one; after the work, `npm run verify -- --changed`, `npm run engine-diff -- --diff` (0), `npm run sweep -- --diff` (unchanged) and `npm run round-trip -- --check`, each in the foreground, never in the background with a wait loop.
> - Never run `grammar-rows -- --render --write`, `unassigned-rows -- --write` or `grammar-sets -- --write`: the scoped check counts a stale block as expected, and the conductor regenerates after the merge.
> - Check Ageben forms in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call.
> - Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)).
> - Your run-state file, `docs/plans/run-state/grammar-tables-clause/<unit-id>.md`: what you changed (rows written and expanded, predicates deleted or kept), **Differences**, **Fields**.
> - Report in at most 15 lines: done, files touched, `engine-diff` and `sweep` results where run, the run-state file's headings with their counts, and anything edited beyond the brief.
>
> At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `src/grammar/index.ts`, `src/grammar/types.ts`, `src/grammar/render-reserved.ts`, every `*.generated.ts`, `src/parse/constructions.ts`, `src/grammar/agent-rulings.tsv`, `package.json`, `data/`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, `AGENTS.md`, `.claude/`, `docs/meta/`, every page under `docs/grammar/`.

### Checks

- **Unit:** `npm run verify -- --changed` in its worktree, plus the checks its items name.
- **Phase**, after the merge and the regenerations (`npm run grammar-rows -- --render --write`, then `npm run unassigned-rows -- --write`, each alone in a commit): `npm run grammar-rows -- --check`, `--lint` and `--rulings` at 0, `npm run engine-diff -- --diff --save` at 0, `npm run sweep -- --diff` unchanged, then one `npm test` and one full `npm run verify` against the phase's baseline. P3's full verify is the final check.
- **None of:** a style tail, the recall check, checkpoint work: no unit edits prose under `docs/grammar/`, `say-*.md`, `english.md` or `src/english-helper/`.

### The end (P3, conductor)

After P3's units merge and before its full verify:

1. [Grammar tables](../../meta/grammar-tables.md): the Status line, [families with rows](../../meta/grammar-tables.md#families) (endings: `endings.ts`; clause: `clause/core.ts`, `clause/modifiers.ts`; their judged pages), and *Sizing* with this batch's costs.
2. The batch's numbers in the proposal `grammar-tables-later-batches.md`: a list *Left by the word endings and clause batch* under Design, from each unit's **Fields**, with the rows written and expanded per family, the differences per teaching H3 (25 teaching H3s), the predicates kept, and each unit's tokens from `npm run token-report -- --agent <ID>`; the 11 pairs of *Settled in P1 and P2* go to it for the families that will name them.
3. The rulings idea `grammar-tables-clause-rulings.md` under `docs/proposals/ideas/` ([ideas](../../meta/procedures/ideas.md)), from the run-state files' **Differences**, by page and H3, each with its reproduction line; none is settled.
4. `TODO.md`, where it names these rules.

### Commits

One per unit after its scoped check, `grammar-tables-clause <unit-id>: <what> [skip-cd]`; after the merge, each generator that writes alone ([fence automated rewrites](../../meta/procedures/conducting.md#fence-automated-rewrites)); the end work of P3 in one, `grammar-tables-clause: end [skip-cd]`.

## Open decisions

None open: the five of the plan are settled (*Settled in P1 and P2*).
