# Grammar gaps: what is left

**Status:** IN PROGRESS 2026-12-02: phase 1 under way (U1–U3 wave). Cut down from the plan of the same name, whose one phase shipped on 2026-12-02: a sentence-initial `xan` or `xun` reads as `xevewom` (… `vul`), and a sentence-initial `xen` or `xaen` is rejected (`choiceJoinOpens`, D-90), taught in [sentence-linkers.md](../../grammar/intermediate/sentence-linkers.md) and [list-verbs.md](../../grammar/intermediate/list-verbs.md); a whole-stem resume binds the most recent word of its own kind first, taught in [resume-sense.md](../../grammar/intermediate/resume-sense.md); row 50 keeps a sequence's order as `then(E1, E2)` and the solver answers a sequence question ([solver.md](../../meta/solver.md#translation-table)); list and first-mention ids are keyed by the reading that holds them; the realizer brackets a verbless noun-plus-`/ɡ/` clause with words after it.  
**User decisions (2026-12-02, recommendations accepted):**
- **Where a stand-in's clause begins.** No grammar change. The inner sentence starts right after `blarl` ([hinges](../../grammar/beginner/dependents.md#hinges)), and a join over a clause hinge goes between the hinge and `blarl` ([stance join before `blarl`](../../grammar/intermediate/verb-and-stance-joins.md#stance-join-before-barl)). So `thol` after `blarl` is a standalone join inside the dependent clause, as the reader has it.
- **The sequence guard.** Lift it: a sequence with first mentions in more than one member is translated.

**Related:** [verb-and-stance-joins.md](../../grammar/intermediate/verb-and-stance-joins.md#stance-join-before-barl), [dependents.md](../../grammar/beginner/dependents.md#hinges), [special-values.md](../../grammar/advanced/special-values.md), [clause-sequence.md](../../grammar/beginner/clause-sequence.md#clause-sequence), [solver.md](../../meta/solver.md#translation-table), [realizer.md](../../meta/realizer.md#round-trip), [`frames-stance.ts`](../../../src/realize/frames-stance.ts), [`frames-hinge.ts`](../../../src/realize/frames-hinge.ts), [`claim.ts`](../../../src/realize/claim.ts), [`terms.ts`](../../../src/realize/terms.ts), [`numbers.ts`](../../../src/realize/numbers.ts), [`translate-links.ts`](../../../src/interpret/translate-links.ts).  
**Order:** none with `tips-from_unsure-defaults.md` (no shared file). If it has landed, U1 and U2 also run `npm run round-trip -- --check` once before their report, as its [commits](../../meta/procedures/proposals.md#commits) step then says.  
**Depends on:** none.  
**Design authority:** none. No form or reading changes; the realizer and solver items carry out what the pages already say.

## Problem

- **The stance-list hinge.** The realizer cannot gloss a hinge whose landmark is a clause inside a stance list. The reader forms the `stanceList` for both sentences below, and the realizer stops on both.
  - `npm run realize -- view 'zazozon vowurol thahum thul blarl zalazun veruvol.'` (verb-and-stance-joins.md:198) → `gap:noRule overlay:clause_hinge:th … a clause term` (`roleWord`, `terms.ts`)
  - `npm run realize -- view 'zazozon vowurol thohem blalazun thahum thol blarl zalazun vehohel.'` → the same
- **Two hinges with different conditions.** Two hinge pairs in one clause, the earlier covering the later ([which covers which](../../grammar/beginner/clause.md#which-covers-which)), stop the realizer whether the later condition is a noun or a clause.
  - `npm run realize -- view 'zazozon vowurol thohem blalazun thahum blerulal.'` → `gap:noRule overlay:clause_hinge:th … a hinge over another with a different condition` (`hingePieces`, `frames-hinge.ts`)
  - `npm run realize -- view 'zazozon vowurol thohem blalazun thahum blarl zalazun vehohel.'` → the same
- **A number as the action.** A special value on `/v/` ([special-values.md](../../grammar/advanced/special-values.md), number as the action) has no realizer path. The reader gives the verb as a thing whose stem is the spelling (`{"spelling":"vrawal"}`), and the realizer looks it up in the gloss index, which has no such form.
  - `npm run realize -- view 'zalazun degewam vrawal.' 'zegewam vrawal.' 'zalazun degewam vramowal.'` (special-values.md:187, :193, :406) → `gap:noSpell slot:newMember … no v form of vrawal on -l` (and `vramowal`) (`leafOf`, `terms.ts`)
  - `npm run realize -- view 'zazozon vrawal.'` → `gap:noSpell claim … no v form of vrawal on -l`
- **Sequences with first mentions.** `clauseSequence` leaves a `xan`/`xun` sequence with first mentions in two members, a guard row 50 documents. It was there because nested readings shared list and first-mention ids, which they no longer do. The guard also leaves a sequence whose later member resumes the earlier one's noun.
  - `node scripts/reading.mjs probe FILE` on `zazozon dodozel vayebel xan zalazun dabedal vayebel.` with `? yel zalazun dabedal vayebel.` → `left t:0.0 noRow clauseJoin`, `unknown`
  - the same on `zazozon dodozel vayebel xan zodozer veruvol.` with `? yel zodozel veruvol.` → `left t:0.0 noRow clauseJoin`, `unknown`

## Goals

- The two stance-list sentences, the two hinge-pair sentences and the three special-values texts round-trip.
- The solver answers from a sequence whose members each introduce a noun, and from one whose later member resumes the earlier noun. A probe with the guard lifted (2026-12-02) gave yes for each member's claim, kept two members' first mentions apart (`nm("t:0.0/m0",d)`, `nm("t:0.0/m1",d)`), bound `zodozer` to member 1's dog, and denied a `xun` member's noun by kind (row 2). The sweep kept 2 more readings (4307 → 4309: clause-sequence.md:141 and :180), with no other count changed.

## Non-goals

These go back to `ideas/` at close.

- **Standalone `/th/` joins other than `thul`.** The reader gives `thul` a `polarity` frame but every other vowel a claim detail, and the realizer has no rule for that detail; `thual` is dropped silently. `npm run realize -- view 'zazozon vowurol thal.' 'zazozon vowurol thol.' 'zazozon vowurol thael.'` → `gap:noRule joinSeries:a` (`:o`, `:ae`) `… claim detail` (`place`, `details.ts`); `'zazozon vowurol thual.'` → `zazozon vowurol.` The fix starts in the reader (a frame for each standalone join, its classification row), a different layer from this plan's units.
- **Special values on `/h/`.** `npm run realize -- view 'zazozon hrawal vowurol.'` → `gap:noRule lexReading:number … a number with an exponent, decimal, percent or several groups` (`hNumberLeaf`, `numbers.ts`). U2 may find the same fix reaches it; if not, it stays.
- **A sequence question with first mentions.** `? yel zazozon dodozel vayebel xan zalazun dabedal vayebel.` stays `beyond` (`noRow clauseJoin` on the question), a limit of the question path.

## Plan

One phase, one wave of three units, no tail. U1 edits the realizer's hinge and stance-list files and `claim.ts`; U2 the realizer's term and number files; U3 the solver's sequence row. They share no file, and none needs another's output. U1 and U2 both edit `src/realize/`, so each lists single files, checked against the code on 2026-12-02: U1's stance-list call is `claim.ts:93` (`stanceListGloss`, which takes no `ClauseLandmark` yet) and its stacking rule is `hingePieces` in `frames-hinge.ts`; U2's verb leaf is `verbTerm` → `thingLeaf` → `leafOf` in `terms.ts`, with number leaves in `numbers.ts`. If a unit finds that it needs a file on another unit's list, or outside `src/realize/` (U2: the reader), it stops and reports. At the end of the phase, and if the user says to stop partway, the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate). Since this is the only phase, consolidation is closing: the [non-goals](#non-goals), and any item a unit skipped, go back to `ideas/` as an idea with `git mv`, cut down to that remainder.

### Before the wave (orchestrator)

1. `npm run verify -- --baseline`, in the background.
2. Write one probe file from U3's reproductions and the [Goals](#goals) cases (two first mentions, the same kind in both members, `xun`, a resume, a resume plus a second first mention), run `node scripts/reading.mjs probe` on it once, and paste each case's verdict line into U3's brief.
3. `npm run unit-worktree -- add U1 U2 U3`.

### U1: hinges in the realizer

`proposal-worker`, `model: opus`, effort `high`.

1. **Stance-list hinge.** `stanceListGloss` (`frames-stance.ts`) takes a `ClauseLandmark` and passes it to `hingeGloss`, as `placeHinges` does; `claim.ts:93` passes the same `(term) => standIns.clause(term, "bl")` that `claim.ts:161` passes, so the clause is written after the body. The join word stays between the hinge and `blarl` ([stance join before `blarl`](../../grammar/intermediate/verb-and-stance-joins.md#stance-join-before-barl)): the gloss is `[th-because | th-not] | bl-that-clause | …`, as the parse gloss has it. Reproductions: the two stance-list lines in [Problem](#problem).
2. **Two hinges with different conditions.** In `hingePieces`, a hinge ordered over another hinge with a different condition is not stacked: each is written as its own pair, in the order `view.order` gives (the earlier covers the later). A stack of same-condition hinges keeps its rule. Two clause conditions in one clause stay a `noRule`, since only one sentence can follow. Reproductions: the two hinge-pair lines in [Problem](#problem).

Check: before editing, one batched `npm run realize -- view` on the four reproductions; after, the same call shows each `trip: ok`. Tests for both items in `frames-hinge.test.ts` (or the stance tests it finds), then `npm run verify -- --changed`. Never run `realizer-tables --write` or `round-trip --lower`: the orchestrator runs them after the merge.

**May edit:** `src/realize/frames-stance.ts`, `src/realize/frames-hinge.ts`, `src/realize/claim.ts`, `src/realize/frames-hinge.test.ts`, `src/realize/claim.test.ts`, `src/realize/body-stand-in.test.ts`, `scripts/lib/test-doc-reads.json`.

### U2: a number as the action

`proposal-worker`, `model: opus`, effort `high`.

1. A verb that is a special value (a thing whose stem is a number spelling, such as `{"spelling":"vrawal"}`) is written by its number leaf, as `numbers.ts` writes a number term in a role, so the gloss is `v-plus-infinity` (and `v-+-0e` for `vramowal`), as the parse gloss has it. Start from `npm run realize -- view` on the reproductions, which prints where the gap is raised (`verbTerm` → `thingLeaf` → `leafOf`, `terms.ts`). Keep the fix in the realizer. If the realizer cannot tell a number verb from the view alone, stop and report what the reader would need to give, with a **Recommendation:**. Reproductions: the number lines in [Problem](#problem).
2. Report whether the fix also reaches the `/h/` non-goal (`zazozon hrawal vowurol.`); fix it only if it falls out of item 1 in the same files.

Check: before editing, one batched `npm run realize -- view` on the four reproductions; after, the same call shows each `trip: ok`. A test in `terms-number.test.ts`, then `npm run verify -- --changed`. Never run `realizer-tables --write` or `round-trip --lower`.

**May edit:** `src/realize/terms.ts`, `src/realize/numbers.ts`, `src/realize/words.ts`, `src/realize/terms-number.test.ts`, `scripts/lib/test-doc-reads.json`.

### U3: lift the sequence guard

`proposal-worker`, `model: opus`, effort `medium`.

1. Remove the guard in `clauseSequence` (`translate-links.ts`, the line after the comment *first mentions in two members still stay left*) and that comment, and update the function's doc comment (it names `zazozon vayebel dogozel xan zalazun vayebel dabedal.` as left).
2. `translate-clauses.test.ts:65` (*`xen`, `xam`, and first mentions in two clauses stay left*) keeps `xen` and `xam` left and drops the first-mention case. Add tests: two members' first mentions are two constants (`nm(Id/m0, d)`, `nm(Id/m1, d)`), a resume in the later member binds the earlier member's constant, and a `xun` member with a first mention is denied by kind.
3. In [solver.md](../../meta/solver.md#translation-table) row 50, drop "and one member at most has first mentions" and say that each member's first mentions are its own (`nm` on the member's id, as *Things* in [encoding](../../meta/solver.md#encoding) describes).

Check: the probe verdicts in the brief; `npm test -- src/interpret/translate-clauses.test.ts`; `npm run verify -- --changed`.

**May edit:** `src/interpret/translate-links.ts`, `src/interpret/translate-clauses.test.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/solver.md`.

### Rule digest

Copied into every brief.

- Call the language **Ageben**.
- No form or reading changes in this plan: if a fix seems to need one, stop and report.
- Check forms with one batched `node scripts/parse.mjs '<a>' '<b>' …`. Probe readings and verdicts in one `node scripts/reading.mjs probe FILE` (cases separated by `---`); re-probe only what surprised you. Never add `--program` to a batch. Realizer: one batched `npm run realize -- view '<a>' '<b>' …`.
- Run `.ts` with `npx --no-install tsx`, never plain `node`. Tests: `npm test -- FILE`. Record a new or edited test with `npm run test-doc-reads -- --write FILE`.
- Source files: about 800 lines soft, 1500 a ceiling that warns. Split with `npm run move-decl`, never by hand.
- No prettier; match the surrounding formatting. Scripted edits go in a script file under `tmp/scratch/`, never an inline heredoc, `-c` or `-e`.
- Never edit a `*.generated.ts` file. Never link a page under `docs/proposals/`.
- Read slices: list headings or declarations first (`npm run -s outline -- FILE`), then read the ranges you edit.
- Worktree: every Bash command starts `cd <wt> && `, and every Read, Edit and Write path starts `<wt>/`.
- Check with `npm run verify -- --changed`, never a full `verify`, `npm run build` or a full `npm test`. Read only the new error lines of `tmp/logs/verify-last.log`.
- Settle no decision the brief doesn't hand you: write it up (problem, options, **Recommendation:** with confidence), skip the item, and go on. Stop and report when a premise fails or you need a file outside your list.
- At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or files you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.

**Report** (about 150 words): done (one line); the `verify` line; tests added; the before and after `realize -- view` or probe lines; skips and decisions written up, with recommendations; anything the orchestrator must run or fix; **left:**; **inefficient:**.

### Gates

- Each unit: `npm run verify -- --changed`, plus its reproductions and tests.
- After the merge, in order: `npm run realizer-tables -- --write`, committed alone when it writes anything; `npm run round-trip -- --lower`, sorting any risen key now (a failing text on this phase's reproductions is coverage, accepted with `--lower --accept KEY … --reason "coverage: PAGE"`; one that passed before is a regression, sent back to its unit); the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check); then one full `npm run verify` against the phase's baseline. With no **generate** rows, that run is the final gate.
- No cheat-sheet blocks: no grammar page changes. No recall gate: no `say-*.md`, `english.md` or `src/english-helper/` edit. No style gate: no grammar prose.

### Commits

Four to six, each `grammar-gaps <ID>: <what> [skip-cd]` with the co-author line: U1 to U3, each in its worktree, staged from its **May edit** list only; the realizer tables, alone and only when they write anything; the ratchet; and the close (the cut-down idea).

## Open decisions

None.
