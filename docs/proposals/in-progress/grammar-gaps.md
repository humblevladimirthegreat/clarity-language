# Grammar gaps: what is left

**Status:** IN PROGRESS 2026-12-01: phase 1 under way. User decisions 2026-12-01: **V3** takes option (a): a clause-final `blarl` on an `/h/` hinge links to the next sentence as a frame hinge's does, and the solver gains a `while` row. **A trailing hinge stand-in** with no next sentence is not rejected: it stays unread, and [interpreter.md](../../meta/interpreter.md) says it has no content. **Ratchet rises (G6):** each rise that GL4 sorts as coverage is accepted with a reason, and each regression is fixed. **INTUITION with `th#N`** is given a reading: a gut sense formed from impressions that reached you second-hand (or further), parallel to PATTERN, CLUES and DEDUCED. Cut down on 2026-12-01 from the plan of the same name, whose seven phases shipped; its grammar pages, [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [realizer.md](../../meta/realizer.md) and [design-decisions.md](../../meta/design-decisions.md) (D-79 to D-84) own that work. The style review of that run's prose is unit GG1 in `grammar-newcomer-rewrite.md`.  
**Related:** [evidentiality.md § hand depth](../../grammar/intermediate/evidentiality.md#hand-depth), [dependents.md § hinges](../../grammar/beginner/dependents.md#hinges), [joins.md](../../grammar/beginner/joins.md), [stand-in-vowels.md](../../grammar/intermediate/stand-in-vowels.md), [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), [relations.md](../../grammar/beginner/relations.md), [say-reasons.md](../../grammar/say-reasons.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), [drill-generation.md § allowlist](../../meta/procedures/drill-generation.md#allowlist), [`read.ts`](../../../src/interpret/read.ts), [`translate.ts`](../../../src/interpret/translate.ts), [`solve.ts`](../../../src/interpret/solve.ts), [`round-trip-ratchet.json`](../../../src/round-trip/round-trip-ratchet.json).  
**Depends on:** none.  
**Design authority:** one reading: `th#N` after INTUITION (`thabem throdol`) is a gut sense built on second-hand impressions, taught on [evidentiality.md § hand depth](../../grammar/intermediate/evidentiality.md#hand-depth); its [unassigned-reserved.md](../../meta/unassigned-reserved.md) entry goes. Everything else follows the owning grammar sections: the reader and solver carry out what they already say. A gap whose fix would change what the parser accepts, or a reading, becomes an open decision, not an edit.

## Problem

The run that built the verbless replies and the depiction relation logged these gaps and left them (its decision D9: log, don't fix). Each has an ID that the units below use.

- **G1.** A solver question that uses a pronoun (`? zodozer …`) is always `unknown`, since each reading has its own pronoun id.
- **G2.** A question that asks a whole-list denial is `unknown`, even when the log holds the same sentence.
- **G3.** A range blank (`aor`) takes a citation reply that the reader does not rebuild.
- **G4.** The solver has no row for a sake frame (`noRow lexReading:sake`).
- **G5.** say-reasons.md:170 and :178 fail the round trip on a clause term.
- **G6.** About 30 keys of the round-trip ratchet stand above their stored failure counts (such as `claim` 116 → 144, `slot:newMember` 130 → 180, `unit:linker` 43 → 72). Nobody has fixed them or accepted the rise.
- **G7.** The solver has no row for a reported question, so `zazozon vanam derl zar vowurol.` is left as `unused blank`.
- **G8.** A sentence-initial `xun` (`xun zazozor vowurol.`) is read as a linker and not denied.
- **G9.** A bare number blank inside `derl` goes to the outer ask under a question, and is not collected under a statement.
- **G10.** A `/w/` resume glosses the nearest word on its root: `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big`.
- **G11.** relations.md's *Ageben → English* item 2 uses `hewem blarl`, but the page's [allowlist](../../meta/procedures/drill-generation.md#allowlist) row says *no `blarl`*. The page teaches `hewem blarl` for an event model (relations.md:64), so the row is stale.

Two questions blocked the rest; the user settled both on 2026-12-01 (Status line).

- **V3.** `zazozon vowurol herom blarl. zalazun vehohel.` reads the `/h/` `while` hinge as a detail with a `blarl` that points nowhere, while `zazozon vowurol thahum blarl. zalazun vehohel.` gives the frame hinge a `grounds` link to the next sentence. `hostedTerm` in `read.ts` makes that link only when it is handed a frame. The inline form (`zazozon vozuyel herom blarl zalazun vowurol.`) already reads as a nested clause. The solver has no row for `while` in either form.
- **INTUITION with `th#N`.** evidentiality.md:232 says `th#N` is not used after INTUITION, because "a hunch hands nothing on". But the parser accepts `zalazun thabem throdol vudurul.`, the reader reads it as it reads `thanam throdol`, and [unassigned-reserved.md](../../meta/unassigned-reserved.md) lists it as open. The page's own rule says the number counts hands on the evidence, and a deduction is also your own work, yet it takes `th#N` for second-hand premises.

## Goals

- `thabem throdol` and its kin have a taught reading, and the page, the parser and the reserved list agree.
- A clause-final `blarl` on an `/h/` hinge links to the next sentence, and the solver writes a `while` claim from both the inline and the next-sentence form.
- G1 to G5 and G7 to G11 are fixed where the fix follows the grammar, or written up as open decisions where it would not.
- G6's rises are each traced to new coverage, which is accepted with a reason, or to a regression, which is fixed.

## Non-goals

- Solver rows for the other `/h/` time hinges (`harum`, `huvahum`, `habam`, `halam`). They get the reader's link too, and stay `noRow` in the sweep.
- Rejecting a hinge stand-in with nothing after it (user decision, 2026-12-01).
- A checkpoint item for `thabem throdol`.

## Design

### INTUITION and hand depth

`th#N` after INTUITION says the gut sense rests on impressions that reached you through N−1 other hands: *I've never met him, but from everything I've heard, my gut says don't trust him.* It differs from REPORTED with `th#N`, where someone passed on the claim itself; with INTUITION nobody told you the claim, and your gut formed it from what reached you. The channel's ending still grades how well you can state the basis (`thabel throdol`: a hunch whose second-hand basis you can name). LIVE and MEMORY stay closed (D-41). No code changes: the reader and solver row 30 already treat the pair as they treat `thanam throdol`.

### The hinge stand-in

When `blarl` is the bound of a hinge whose row is a detail (an `/h/` time hinge, such as `overlay:clause_hinge:*:while`) and ends its clause outside a dependent, the reader links it to the next sentence, as it does for a frame hinge ([joins.md:284](../../grammar/beginner/joins.md): a stand-in points to the sentence right after it). Whether the link reuses `grounds` or takes a new kind is code shape and the unit's call; [interpreter.md](../../meta/interpreter.md) records it. With no next sentence, nothing changes: the stand-in stays unread, and is not rejected, since a speaker can trail off or be cut off (user decision, 2026-12-01). [interpreter.md](../../meta/interpreter.md) says so beside the new rule.

The solver's new `while` row writes, for both forms, the two claims as usual and the data `holds(while(E1, E2)) :- on(Id).`, where E1 is the hinge's own event and E2 the content's, kept apart from `cause` as row 31 keeps `grounds`. [dependents.md § hinges](../../grammar/beginner/dependents.md#hinges) is the authority on whether the content is claimed; where it says otherwise, follow the page.

## Implementation plan

Two phases, run through subagents ([running with subagents](../../meta/procedures/proposals.md#running-with-subagents)), and a third only when phase 2's rule below moves a unit there. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate) before the session ends.

**Gates.** At each phase's start the orchestrator saves `npm run verify -- --baseline`, `npm run sweep -- --save` and `npm run round-trip -- --save`. Each unit ends with `npm run verify -- --changed`, `npm test -- FILE` for each test file it changed or added, and, for a code unit, `npm run sweep -- --diff` and `npm run round-trip -- --diff`: every moved key is one its items name, or the report says why. After the last merge, the orchestrator runs the steps under [commits](#commits), then one full `npm run verify` against the phase's baseline. The final gate is a full `npm run verify` against an empty baseline at the end of the last phase. A phase whose units edit `say-*.md`, `english.md` or `src/english-helper/` also runs `npm run english-helper-recall -- --check` at its end and puts the result on the Status line.

**Style.** The grammar edits come to a few sentences and add no section, so there is no style gate: whoever writes them checks them against the [checklist](../../meta/doc-style.md#checklist).

### Phase 1: the two decisions, and a map of the gaps

**Wave.** GL2, the one worktree unit; GL1 and GL3 are *orchestrator* edits in the main checkout, made while GL2 runs. GL2 edits only `src/interpret/` and two meta notes; GL1 edits evidentiality.md and unassigned-reserved.md; GL3 edits the allowlist. None needs another's output. **Tail:** GL4, after the merge and `round-trip --lower`, since it reads the merged reader and the ratchet as GL2 leaves them.

**GL1. INTUITION with `th#N`.**  
*Orchestrator.* Reads evidentiality.md lines 189–243 only.  
Per [INTUITION with `th#N`](#intuition-and-hand-depth): rewrite the INTUITION clause of the agent summary at line 190, add INTUITION to the channel list at line 224 (*a gut sense formed from impressions you know only from reports*), and replace the INTUITION sentence at line 232 with an example, `zalazun thabem throdol vudurul.`, glossed with `parse.mjs` and set against REPORTED in one sentence. Delete the open entry at [unassigned-reserved.md:76](../../meta/unassigned-reserved.md). Check the one new form with `node scripts/parse.mjs --check-lexicon … --at intermediate/evidentiality.md#hand-depth`.  
**May edit:** `docs/grammar/intermediate/evidentiality.md` (the *Second-hand and further* section only), `docs/meta/unassigned-reserved.md`.

**GL2. The `/h/` hinge's stand-in and the `while` row.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Per [V3](#the-hinge-stand-in): in `hostedTerm` (`read.ts`), link a clause-final `blarl` on a detail hinge to the next sentence; the detail's caller is the `row.cls` branch near the end of the unit reader, which calls `hostedTerm` with no frame. Add the solver's `while` row for the inline and next-sentence forms, a row in [solver.md § translation table](../../meta/solver.md#translation-table), and the reader rule in [interpreter.md](../../meta/interpreter.md), with a sentence that a hinge stand-in with no next sentence has no content. Tests: `zazozon vowurol herom blarl. zalazun vehohel.` links `blarl` to the second sentence, and its program holds the `while` term; `zazozon vozuyel herom blarl zalazun vowurol.` writes the same row; a question that asks either clause is *yes* from either form; `zazozon vowurol. herom blarl.` reads as before. Probe with one `reading.mjs probe` file. If the change reaches `src/realize/` (a round-trip key moves), stop and report.  
**May edit:** `src/interpret/` and its tests and fixtures, `docs/meta/solver.md` (one row and its note), `docs/meta/interpreter.md` (the reader rule only).

**GL3. The relations.md allowlist row.**  
*Orchestrator.* Reads drill-generation.md line 241 only.  
In the *Notes* cell, replace *no `blarl`* with *`blarl` only after `hewem`, for an event model*, since relations.md teaches that pair (G11). The *Ageben → English* item stays.  
**May edit:** `docs/meta/procedures/drill-generation.md` (line 241 only).

**GL4. Map the gaps (tail).**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Read-only research on the merged tree; edit no code. Write every G1–G5 and G7–G10 case into one `reading.mjs probe` file and run it once. Run `npm run round-trip -- --detail KEY --per-key 3` on G5's texts. For each gap, give: whether it still holds; a one-line reproduction; the owning grammar section; the layer (parser, reader, solver, realizer, gloss); the files a fix edits, as single files (`npm run -s deps -- --importers FILE` on each); whether the fix follows the grammar or needs a decision (then a write-up per [open decisions](../../meta/procedures/proposals.md#open-decisions), with its class); and an estimate in tool calls. For G6, run `npm run round-trip -- --ratchet` against the stored file and `--tally` / `--texts` on each risen key, and sort each key as **coverage** (the rise is texts that newly reach the trip: new pages, new examples, new readings) or **regression** (a text that passed now fails), with the count of each. Write the map to `docs/proposals/run-state/grammar-gaps/gap-map.md`, at most about 150 lines; the report gives its path and a ten-line summary.  
**May edit:** `docs/proposals/run-state/grammar-gaps/gap-map.md`.

**Phase 1 close.** The orchestrator folds GL4's write-ups into [open decisions](#open-decisions) and its file lists into phase 2's **May edit** lines. It then accepts every key GL4 sorts as **coverage** in one `npm run round-trip -- --lower --accept KEY … --reason TEXT` run (the reason names the new texts, per GL4's map), committed alone, before consolidating. A key that also holds a regression waits: once phase 2 fixes the regression, the orchestrator accepts what is left of its rise in the same way, in step 3 of phase 2's [commits](#commits).

### Phase 2: the gap fixes

**Wave.** GL5 to GL8, each briefed with its gaps' rows from `gap-map.md`. The lists below name directories; the orchestrator replaces them with GL4's single files. **Rule:** when two units' files overlap, the later unit in GL5 → GL8 order moves to phase 3, and the orchestrator records the move on the Status line. A gap that GL4 found already fixed is dropped from its unit; a gap that needs a decision waits under open decisions, and its unit does the rest. GL4's regressions under G6 go to the unit whose layer they are in, or to a new phase 3 unit when none fits.

**GL5. Solver questions (G1, G2).**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
G1: a question whose pronoun resolves to the same antecedent as a logged reading's matches it, not its own pronoun id. G2: a question that asks a whole-list denial answers from row 4 when the log holds the same sentence. A `run.test.ts` or `src/game/` test, or a solver golden, that changes outcome is a stop.  
**May edit:** per GL4; expected `src/interpret/solve.ts`, `match.ts`, `ask.ts` and their tests.

**GL6. Solver rows (G4, G7).**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
G4: a row for the sake frame, from its owning section in [sakes.md](../../grammar/beginner/sakes.md). G7: a row for a reported question, so `zazozon vanam derl zar vowurol.` encodes the say claim with an open blank inside its content. Each row gets its line in [solver.md](../../meta/solver.md#translation-table).  
**May edit:** per GL4; expected `src/interpret/translate*.ts`, their tests, `docs/meta/solver.md` (the new rows only).

**GL7. Reader (G3, G8, G9).**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
G3: the reader rebuilds a citation reply to an `aor` blank. G8: a sentence-initial `xun` reads as its owning section in [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) says; if that section gives it no reading, or the fix would make the parser reject it, the item waits as an open decision. G9: a bare number blank inside `derl` stays with the inner clause, under a question and under a statement.  
**May edit:** per GL4; expected `src/interpret/read.ts`, `read-reply.ts`, `read-clauses.ts` and their tests, `docs/meta/interpreter.md` (the rules these change).

**GL8. Gloss and round trip (G5, G10).**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
G5: say-reasons.md:170 and :178 round-trip. Fix the code, not the page; if the page's sentence is wrong, report it, and the orchestrator edits it and runs the recall gate. G10: a `/w/` resume glosses the root it resumes (`w-←very` for `welazer` after `welazem`), per [resume-sense.md](../../grammar/intermediate/resume-sense.md).  
**May edit:** per GL4; expected `src/parse/gloss*.ts`, `src/realize/` files GL4 names, their tests.

### Rule digest (copied into every brief)

- **Worktree.** Your brief gives your worktree's absolute path `<wt>`. Start every Bash command with `cd <wt> && ` and give every Read, Edit and Write path as `<wt>/…`. Never run a full `npm run verify`, `npm run build` or a full `npm test`.
- **Authority.** The owning grammar section decides what a form means; your code carries it out. Never change what the parser accepts or rejects, and never change a reading a grammar page states. If a fix needs either, skip the item and write it up: the problem, the options, and **Recommendation:** with **(high)**, **(medium)** or **(low)** confidence, weighed by the effect on the learner.
- **Forms.** Check every form you write in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call; keep `--llm-prompt` for working out what a sentence means. Probe readings and solver answers in one `node scripts/reading.mjs probe FILE` file (cases separated by `---`); rerun only what surprised you, and add `--program` only with `--case N`.
- **Reading code.** Run `npm run -s outline -- src/interpret --exports` (or the directory you work in) for the code map, then read only the ranges you need. Keep files under about 800 lines (1500 is the ceiling that warns, [code layout](../../meta/code-layout.md)).
- **Interpreter rows.** A new construction id gets a row in the [classification table](../../meta/interpreter.md#classification-table); a new solver row gets a line in [solver.md](../../meta/solver.md#translation-table).
- **Edits.** Use the Edit tool for short replacements; put any scripted edit in a file under `<wt>/tmp/scratch/` and run it. No inline `node -e` or heredoc scripts. Never run prettier.
- **Checks.** At the end, run `npm run verify -- --changed`, `npm test -- FILE` for each test file you changed or added, `npm run sweep -- --diff` and `npm run round-trip -- --diff`, each in its own Bash call. Each moved key is one your items name, or your report says why. On a new error, read only that line of `tmp/logs/verify-last.log`. Never run `--save` or `--lower`.
- **Stops.** If a `run.test.ts`, `src/game/` test or solver golden changes outcome, or the fix needs a file not on your list, stop and report.
- Do not commit. Do not edit `AGENTS.md` or files under `.claude/`; report each change they need as exact old and new text. Do not run `npm run test-doc-reads -- --write` or `cheat-sheet-blocks --write`.
- **Turn cap: 40 tool calls.** At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Past 40, finish only an item that needs one or two more edits.
- **Report** (about 150 words): done (one line); files touched, as a count; new rows, ids and link kinds; the `verify --changed`, `sweep --diff` and `round-trip --diff` lines; write-ups of skipped items; `AGENTS.md` or `.claude/` lines; **left:**; **inefficient:**.

### Commits

The orchestrator commits GL1 and GL3 in the main checkout once each passes `npm run verify -- --changed`. It commits each worktree unit as its worker reports, staging only its **May edit** files, named `grammar-gaps <ID>: <what it did> [skip-cd]` with the co-author line, then merges with `npm run unit-worktree -- merge <ID>`. After the last merge of a phase, in this order:

1. `npm run cheat-sheet-blocks -- --write`, committed alone when it changes anything.
2. `npm run test-doc-reads -- --write` on the wave's new test files, committed alone.
3. `npm run round-trip -- --lower`, committed alone; in phase 2, with `--accept` for the rest of each coverage rise whose regression the wave fixed.
4. The tail unit (phase 1: GL4).
5. The [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check) and the full `verify`.
6. The consolidated proposal, with GL4's map in phase 1, one commit.

Expected: phase 1 has 3 unit commits, up to 4 tool commits (with the coverage accept of its close) and 1 consolidation commit; phase 2 has up to 4 unit commits, up to 3 tool commits and 1 consolidation commit; a phase 3 adds the same per unit moved.

## Open decisions

None open. The user settled both on 2026-12-01 (Status line): a trailing hinge stand-in stays unread and is not rejected, and ratchet rises that GL4 sorts as coverage are accepted with a reason while regressions are fixed. GL4 may add write-ups here for gaps whose fix would need a decision.
