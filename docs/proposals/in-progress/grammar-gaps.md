# Grammar gaps: what is left

**Status:** IN PROGRESS 2026-12-01: phases 1 and 2 done. Phase 2: GL5 split `solve.test.ts` (new `solve-rounds.test.ts`) and fixed G2 in `solve.ts` (a question over a `u` list answers item by item, and from a stated whole-list denial); GL6 added solver rows 48–50 (the sake frame in new `translate-sake.ts`; a reported question's blank inside `derl`; a `xan`/`xun` clause sequence); GL7 fixed G3 (`read-reply.ts`, a citation reply fills an `aor` range blank's role) and G9 (`resolve.ts`, a number blank inside `derl` stays with the inner clause, glossed `d-how-many`); GL8 fixed G5 (`frames-hinge.ts`, `claim.ts`: a hinge whose `bl-` word stands for a clause) and the how-you-feel.md:226 `slot:newMember` regression (`frames-sake.ts`). 14 ratchet keys fell. Next: phase 3 (GL9). G8 waits on D1 and G10 on D3, both blocking; no later unit builds on them.  
**Found in phase 2, not planned (for the idea this plan becomes):** (a) a verbless noun-plus-`/ɡ/` clause with words after it is bracketed by the parse gloss (`[z-Azozon | g-sleepy]`) but not by the realizer, so 5 texts that now pass the clause hinge stop at `noSpell` (nested-dependents.md:15, special-values.md:187/193/406, usually-vs-must.md:73; also `zazozon guzemel hwuzel.`); the fix matches the parser's bracketing in `claim.ts`'s noun-package logic. (b) `zohahal guwathal.` then `? zohahal guwatham.` answers `unknown`: no page says whether a question's `-m` matches any horizon (worker's recommendation, medium: leave it). (c) The `xan`/`xun` row does not encode clause order (medium: fine until a question asks about order). (d) `zazozon vanam darl zar vowurol.` encodes `cl(owuro(z(ls("t:0.0",z))))`, an odd reading that predates phase 2. (e) A hinge inside a stance list (`frames-stance.ts`) still has no clause-landmark path.  
**Decided by agent:** 2026-12-01: a digitless number word inside `derl` under a statement is the reported question's blank, as `zar` is (D2, for G9; taught in [fill-ask-roles.md § blank-in-dependent](../../grammar/intermediate/fill-ask-roles.md#blank-in-dependent)); medium; not flagged; `fbea3f10`.  
**Earlier user decisions (2026-12-01):** ratchet rises that the map sorts as coverage are accepted with a reason, and each regression is fixed. A trailing hinge stand-in stays unread and is not rejected. The plan was cut down on 2026-12-01 from the plan of the same name, whose seven phases shipped (D-79 to D-84).  
**Related:** [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md), [fill-ask-roles.md](../../grammar/intermediate/fill-ask-roles.md), [resume-sense.md](../../grammar/intermediate/resume-sense.md), [sakes.md](../../grammar/beginner/sakes.md), [ranges.md](../../grammar/intermediate/ranges.md), [say-reasons.md](../../grammar/say-reasons.md), [solver.md](../../meta/solver.md), [interpreter.md](../../meta/interpreter.md), [`round-trip-ratchet.json`](../../../src/round-trip/round-trip-ratchet.json).  
**Depends on:** none.  
**Design authority:** the owning grammar sections; the reader, solver and realizer carry out what they already say. A gap whose fix would change what the parser accepts, or a reading, becomes an open decision, not an edit.

## Implementation plan

The gap map, `docs/proposals/run-state/grammar-gaps/gap-map.md`, holds each gap's reproduction, owning section, layer and files (its *Gaps* table), and G6's sort. Each brief copies its gaps' rows from it.

**Gates.** At each phase's start the orchestrator saves `npm run verify -- --baseline`, `npm run sweep -- --save` and `npm run round-trip -- --save`. Each unit ends with `npm run verify -- --changed`, `npm test -- FILE` for each test file it changed or added, and, for a code unit, `npm run sweep -- --diff` and `npm run round-trip -- --diff`: every moved key is one its items name, or the report says why. After the last merge, the orchestrator runs the steps under [commits](#commits), then one full `npm run verify` against the phase's baseline. The final gate is a full `npm run verify` against an empty baseline at the end of the last phase. A phase whose units edit `say-*.md`, `english.md` or `src/english-helper/` also runs `npm run english-helper-recall -- --check` at its end and puts the result on the Status line.

**Style.** The grammar edits come to a few sentences and add no section, so there is no style gate: whoever writes them checks them against the [checklist](../../meta/doc-style.md#checklist).

### Phase 3: the role-compound regression

**GL9. Role compounds come back as their noun sense.**  
Agent `proposal-worker`, `model: opus`, effort `high`.  
Two `slot:newMember` regressions: at say-people-places.md:60 and say-tense.md:307 a role compound's root comes back as its noun sense (`sit` → `chair`, `see` → `eye`). They first failed after `67e95330`; the map guesses `src/parse/morph-gloss.ts`, changed by `68c3c7a2` and `eee8b20c` (low confidence). Find the layer with `npm run round-trip -- --detail slot:newMember --per-key 3` and `git show` on those commits, then fix it. If the fix is in the realizer, it edits only the file the cause is in.  
**May edit:** `src/parse/morph-gloss.ts` or the one `src/realize/` file the cause is in, and its tests.  
**Close.** With GL8 and GL9 merged, the orchestrator accepts what is left of `slot:newMember`'s rise (130 → 177 after phase 2's `--lower`) with `npm run round-trip -- --lower --accept slot:newMember --reason TEXT`, step 3 of [commits](#commits). Phase 3 runs the final gate.

### Rule digest (copied into every brief)

- **Worktree.** Your brief gives your worktree's absolute path `<wt>`. Start every Bash command with `cd <wt> && ` and give every Read, Edit and Write path as `<wt>/…`. Never run a full `npm run verify`, `npm run build` or a full `npm test`.
- **Authority.** The owning grammar section decides what a form means; your code carries it out. Never change what the parser accepts or rejects, and never change a reading a grammar page states. If a fix needs either, skip the item and write it up: the problem, the options, and **Recommendation:** with **(high)**, **(medium)** or **(low)** confidence, weighed by the effect on the learner.
- **Forms.** Check every form you write in one batched `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` call; keep `--llm-prompt` for working out what a sentence means. Probe readings and solver answers in one `node scripts/reading.mjs probe FILE` file (cases separated by `---`); rerun only what surprised you, and add `--program` only with `--case N`.
- **Reading code.** Run `npm run -s outline -- src/interpret --exports` (or the directory you work in) for the code map, then read only the ranges you need. Keep files under about 800 lines (1500 is the ceiling that warns, [code layout](../../meta/code-layout.md)).
- **Interpreter rows.** A new construction id gets a row in the [classification table](../../meta/interpreter.md#classification-table); a new solver row gets a line in [solver.md](../../meta/solver.md#translation-table).
- **Edits.** Use the Edit tool for short replacements; put any scripted edit in a file under `<wt>/tmp/scratch/` and run it. No inline `node -e` or heredoc scripts. Never run prettier.
- **Checks.** At the end, run `npm run verify -- --changed`, `npm test -- FILE` for each test file you changed or added, `npm run sweep -- --diff` and `npm run round-trip -- --diff`, each in its own Bash call. Each moved key is one your items name, or your report says why. On a new error, read only that line of `tmp/logs/verify-last.log`. Never run `--save` or `--lower`.
- **Stops.** If a `run.test.ts`, `src/game/` test or solver golden changes outcome, or the fix needs a file not on your list, stop and report.
- Do not commit. Do not edit `AGENTS.md` or files under `.claude/`; report each change they need as exact old and new text. Do not run `npm run test-doc-reads -- --write` or `cheat-sheet-blocks --write`; name each new test file in your report.
- **Turn cap: 40 tool calls.** At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Past 40, finish only an item that needs one or two more edits.
- **Report** (about 150 words): done (one line); files touched, as a count; new rows, ids and link kinds; the `verify --changed`, `sweep --diff` and `round-trip --diff` lines; write-ups of skipped items; `AGENTS.md` or `.claude/` lines; **left:**; **inefficient:**.

### Commits

The orchestrator commits each worktree unit as its worker reports, staging only its **May edit** files, named `grammar-gaps <ID>: <what it did> [skip-cd]` with the co-author line, then merges with `npm run unit-worktree -- merge <ID>`. After the last merge of a phase, in this order:

1. `npm run cheat-sheet-blocks -- --write`, committed alone when it changes anything.
2. `npm run test-doc-reads -- --write` on the wave's new test files, committed alone.
3. `npm run round-trip -- --lower`, committed alone; in phase 3, with `--accept slot:newMember`.
4. The [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check) and the full `verify`.
5. The consolidated proposal, one commit.

Expected: phase 3 has 1 unit commit, up to 3 tool commits and the commit that cuts the proposal down to an idea (D1, D3 and the *Found in phase 2* list are left) and removes its run-state folder.

## Open decisions

**D1. A sentence-initial `xun` (G8).** Blocking (restricting the language: option (a) rejects a form a learner might write). `zazozon vehohel. xun zazozor vowurol.` reads `xun` as a linker note, and its clause is asserted (`? zazozor vowurol.` → `yes`). `xun` is a clause join (*and then not*) between two clauses of one sentence ([clause-sequence.md](../../grammar/beginner/clause-sequence.md) :50–66); [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) :20 names only six linker roots and `-m` as linkers, so no section gives it a reading at the start of a sentence. Options: (a) the parser rejects a sentence-initial clause join, with a [unassigned-reserved.md](../../meta/unassigned-reserved.md) entry; (b) give it a reading across the period (the prior sentence, and then not the next), taught in clause-sequence.md; (c) leave it. **Recommendation:** (medium) (a): the learner meets `xun` only inside one sentence, and silently asserting the clause it denies is the worst result. G8 waits on it; nothing else does.

**D3. A same-role antecedent against a more recent other-role one (G10).** Blocking (precedent: it sets which antecedent every whole-stem resume binds to when roles differ, and changes parser binding; GL4 sorted it as review later, and the stricter class wins). `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big`: `bindContent` in `src/parse/resolve.ts` (~:300) matches the whole stem only, so the more recent `/ɡ/` `gelazem` wins over the `/w/` `welazem`. [resume-sense.md](../../grammar/intermediate/resume-sense.md) :105 says plain `-r` takes the most recent word with that stem; the [resume](../../grammar/beginner/pronouns.md#resume-r) is written in the same role as the earlier word, keeping its role letter, but a cross-role resume (`dazozor` after `zazozon`) is also usual. Options: (a) a same-role word wins over a more recent other-role word; (b) the most recent wins, and the gloss shows the recast. **Recommendation:** (medium) (a): it matches what a learner expects from "same role letter, same stem"; one sentence at :105 says so. G10 waits on it; nothing else does. When settled, the fix edits `resolve.ts` (1498 lines: move `bindContent` and its helpers to a new `src/parse/resolve-anaphor.ts` with `npm run move-decl` first if it grows).

## Background

### Problem

The run that built the verbless replies and the depiction relation logged these gaps and left them. Still open after phase 1 (IDs as in the gap map):

- **G2.** A question that asks a whole-list denial is `unknown`, even when the log holds the same sentence; with *neither* it answers `no`.
- **G3.** A range blank (`aor`) takes a citation reply that the reader does not rebuild.
- **G4.** The solver has no row for a sake frame (`noRow lexReading:sake:g`).
- **G5.** say-reasons.md:170 and :178 fail the round trip at `lexReading:sake`.
- **G6.** `slot:newMember` stands at 179 against a stored 130: 55 new texts and 3 regressions (GL8, GL9).
- **G7.** The solver has no row for a reported question, so `zazozon vanam derl zar vowurol.` is left as `unused blank`.
- **G8.** A sentence-initial `xun` (`xun zazozor vowurol.`) is read as a linker and not denied (D1); the inline form has no solver row (G8b).
- **G9.** A bare number blank inside `derl` goes to the outer ask under a question, and is not collected under a statement.
- **G10.** A `/w/` resume glosses the nearest word on its stem: `zazozon welazem gelazem. zalazun welazer gugowul.` glosses `w-←big` (D3).

### Goals

- G2 to G5 and G7 to G10 are fixed where the fix follows the grammar, or written up as open decisions where it would not.
- G6's remaining regressions are fixed and the rest of the rise accepted with a reason.

### Non-goals

- Solver rows for the other `/h/` time hinges (`harum`, `huvahum`, `habam`, `halam`). They have the reader's next-sentence link and stay `noRow` in the sweep.
- Rejecting a hinge stand-in with nothing after it (user decision, 2026-12-01).
- A checkpoint item for `thabem throdol`.
