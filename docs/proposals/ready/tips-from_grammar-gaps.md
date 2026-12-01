# Tips from grammar-gaps: token spend

**Status:** READY, 2026-12-01. User decisions (2026-12-01): the row anatomy goes in solver.md, with a pointer in the `translate.ts` header; risen keys are sorted by the phase that raises them, with a short backlog recipe in realizer.md, and `--risen` is built only if a backlog builds up again; stack frames are read only when output is printed. The rises the grammar-gaps run sorted are all settled (31 coverage keys accepted in `508a083d`, `slot:newMember` in `baadb6f1`; the ratchet matched the tree on 2026-12-01).  
**Related:** [solver.md](../../meta/solver.md#adding-a-row), [realizer.md](../../meta/realizer.md), [proposal-plans.md](../../meta/procedures/proposal-plans.md#the-plan-section), [proposals.md](../../meta/procedures/proposals.md#commits), `.claude/agents/phase-executor.md`, [`gaps.ts`](../../../src/realize/gaps.ts), [`realize.ts`](../../../src/realize/realize.ts), [`round-trip.ts`](../../../src/round-trip/round-trip.ts), [`scripts/round-trip.ts`](../../../scripts/round-trip.ts), [`scripts/realize.ts`](../../../scripts/realize.ts), [`translate.ts`](../../../src/interpret/translate.ts).  
**Depends on:** none.  
**Design authority:** *none* (tooling and procedure only).

## Problem

The full run of `grammar-gaps.md`, phases 1 to 3 (4 sessions, 10 workers, about 4.5M weighted tokens; workers 2.8M), lost about 850k weighted tokens (cache read 0.1×, 1 h write 2×, 5 min write 1.25×, output 5×) to three causes.

1. **No written anatomy of a solver row (about 480k).** A new row touches the same places each time: a module with `xOf`/`xRow` taking the `Translator`, one dispatch line in `reading()` or `term()` of `translate.ts`, the parts accounting copied from `nounHinge`, the predicate name in `RESERVED` (`translate-helpers.ts`), a `translate-<name>.test.ts`, and the table line in solver.md. [Adding a row](../../meta/solver.md#adding-a-row) says none of this. GL6 (three rows in one unit) walked `translate.ts` to its 40-call cap with nothing landed (475k); GL6b did the same three rows from a brief that spelled out the anatomy (353k). GL2 (row 47 `while`) spent about 100k finding the dispatch, the accounting and `RESERVED`, about 20k with the anatomy written down. GL6's unit also held three items that each needed their own files, against [step 1](../../meta/procedures/proposals.md#running-with-subagents).
2. **No reproductions, and an unsorted backlog of risen ratchet keys (about 280k).** GL4 mapped ten gaps from a gap list with almost no sentences (G2, G3, G9 none; G1 only `? zodozer …`) and spent about 185k building reproductions by grep, where one probe run takes about 20k. It then sorted about 30 risen keys by when each doc line was added (about 55k), but the ratchet counts a failed trip under every key in its `partKeys`. [realizer.md](../../meta/realizer.md), *The ratchet*, already says so, but the brief did not cite it. GL4b started cold without either, and wrote four scratch scripts (worktrees at seven old commits) to do the sort the right way. Briefed with reproductions and the `partKeys` rule, one unit would have cost about 215k, not 496k. All 31 keys were coverage: failing trips from doc examples added since the ratchet was last set. A key that already has failures can rise without failing the test, and every phase's `npm run round-trip -- --lower` (step 4 of the after-merge list in [commits](../../meta/procedures/proposals.md#commits)) names a risen key, but nothing says to sort it then. Phases that write grammar prose add such examples routinely, so a backlog builds at about the rate prose phases land.
3. **A gap's site was guessed from its detail text (about 90k).** The gap map put G5 (`lexReading:sake: a clause term`) in the stance path, but that detail is built in the generic `term()`, so grepping it says nothing about the caller. GL8 spent about 70k before reporting that the fix lay outside its files; GL8b found the real site, `frames-hinge.ts`, in four calls. The thrown `Unrealized` carries a stack naming the calling frame function, but no tool prints it.

## Goals

- A worker adding a solver row reads one short section, not the 13k-token translation table and `translate.ts`.
- Every defect item in a plan carries a one-line reproduction, and a round-trip research brief cites the `partKeys` rule.
- A risen ratchet key is sorted in the phase that raises it, and a backlog that builds anyway has a written recipe.
- `round-trip --detail` and `realize view` print where in `src/realize/` a gap was raised.

## Non-goals

- `npm run round-trip -- --risen`. Built only if a backlog builds up again after this lands.
- Changing what the ratchet counts or when its test fails.
- Rises from edits made outside a proposal phase.

## Plan

One phase, run by the orchestrator: a wave of two units (U1 code, U2 docs) and the orchestrator's own edits to `.claude/agents/phase-executor.md`. U1 edits `src/realize/`, `src/round-trip/`, two scripts and realizer.md; U2 edits solver.md, `translate.ts`'s header comment, proposal-plans.md and proposals.md. They share no file, and neither needs the other's output: the only text that names U1's `at:` line is the orchestrator's phase-executor edit, made after the merge. No commit touches the round-trip ratchet. At the end of the phase the orchestrator [consolidates the proposal](../../meta/procedures/proposals.md#consolidate); since this is the only phase, consolidation is closing: it deletes this file with `git rm`, as the meta notes then own every result.

### U1: print where a gap was raised

`proposal-worker`, `model: opus`, effort `medium`.

1. **Keep the stack, read it late.** In `src/realize/realize.ts`, where `realize()` catches an `Unrealized` and returns `{ gap }`, the gap keeps the thrown error in a field that `JSON.stringify` drops (a non-enumerable property, or a `site?: () => string` closure). The trip built from it in `src/round-trip/round-trip.ts` (`Trip`, about line 89) carries it the same way. Nothing reads `error.stack` while recording, so the default run and `--all-gaps` do no extra work. `--all-gaps` (`collecting`, `attempt`, `record` in `gaps.ts`) is left as it is.
2. **Name the site.** Add `export function gapSite(error: Error): string | undefined` to `src/realize/gaps.ts`. It reads `error.stack` and keeps the first three frames whose file is under `src/realize/`, skipping `gaps.ts` itself and the generic frames (`term`, `attempt`, and any other pass-through helper the worker finds in the samples below), each written `fn (file.ts:line)`. It returns them joined as `at hingeOf (frames-hinge.ts:120) < …`, or `undefined` when none are left.
3. **Deep enough stacks.** V8 keeps 10 frames by default, which a deep `term()` recursion can fill before the frame function. `scripts/round-trip.ts` sets `Error.stackTraceLimit = 50` only when `--detail` is given, and `scripts/realize.ts` only for `view`, before any realizing. The default run keeps the default limit.
4. **Print it.** `round-trip --detail` prints the site on its own line after `detail:` (`  at:       …`), on screen and in `tmp/logs/round-trip-detail.txt`. `realize view` prints it after the gap's detail, in both `gap` lines (`scripts/realize.ts`, about lines 41 and 83). A trip with no site prints no line.
5. **Test.** `src/realize/gaps.test.ts` (new, or the existing gaps test if one exists): `gapSite` on a thrown `Unrealized` from a stub call chain, and on a synthetic stack string with `term` and `attempt` frames that it skips. Record it with `npm run test-doc-reads -- --write src/realize/gaps.test.ts`.
6. **realizer.md.** In *The script*, after the `--detail` sentence: *Each gap trip also prints `at:`, the first `src/realize/` frames that raised it (function and file:line), so a gap's detail text, which `term()` may have built, is not taken for its site.* In [*Probes*](../../meta/realizer.md#probes), where `realize view` is described, the same clause. In *The ratchet*, after the `--accept` sentences, the backlog recipe: *When risen keys have built up unsorted, check out the commit that last changed `round-trip-ratchet.json` in a temporary worktree (`git worktree add`), run `npm run round-trip -- --detail KEY --limit 1000` there and in the main tree, and compare each risen key's trips: a text that is new since then is coverage, accepted with `--lower --accept`; a text that was there and passed is a regression, fixed. Remember that a trip counts under every one of its part keys, so one new failing text raises several keys.* The worker checks the flags it names against `scripts/round-trip.ts` and adjusts the wording to match.

**Samples to check by hand** (run before and after, one batched `view` call): `npm run realize -- view 'zalazun haram henam bl_#22,7 vudurul.' 'zazozon henam bl_#22,7 vehohel al bohahal.'`. Both stop at `gap:noRule` with the detail `a calendar date or a special value` (as-of.md:26 and :32, keys `overlay:residue:h` and `slot:newMember`). After the change, each prints an `at` line that names the function that threw, not `term`. Also `npm run round-trip -- --detail gap:noRule --limit 3`.

**Check:** `npm run verify -- --changed`, plus `npm test -- src/realize/gaps.test.ts src/round-trip/round-trip.test.ts`. Time `npm run round-trip` before and after (about 16 s): a rise over 5% is a stop-and-alert finding.

**May edit:** `src/realize/gaps.ts`, `src/realize/realize.ts`, `src/realize/gaps.test.ts`, `src/round-trip/round-trip.ts`, `src/round-trip/round-trip.test.ts`, `scripts/round-trip.ts`, `scripts/realize.ts`, `scripts/lib/test-doc-reads.json`, `docs/meta/realizer.md`. Before briefing, the orchestrator runs `npm run -s deps -- --importers src/realize/realize.ts` and adds any file that reads the `Gap` type's fields.

### U2: row anatomy and plan rules

`proposal-worker`, `model: opus`, effort `medium`.

1. **The anatomy of a row.** In [solver.md § Adding a row](../../meta/solver.md#adding-a-row), after the two existing paragraphs, add a list of under 10 lines, written from the code as it is now, taking row 47 `while` (`duringOf` in `translate-links.ts`, called in `translate.ts`'s `reading()`) as the model: the module and its `xOf(reading)` / `xRow` pair taking the `Translator`; the dispatch line in `reading()` or `term()`, and its order relative to `nounHinge`; the parts accounting (which helpers mark a part used, and where `nounHinge` does it); `RESERVED` in `translate-helpers.ts` for a new predicate name; the test file `translate-<name>.test.ts`; and the table line in [the translation table](../../meta/solver.md#translation-table) with the next free number. Name functions, not line numbers; line numbers drift (the dispatch the idea placed at `translate.ts:510` is now near 632). The worker reads `duringOf`, the `reading()` dispatch around it and `nounHinge`, and stops there: the list is a map, not a tutorial. Then add one sentence to the header comment of `src/interpret/translate.ts`: *Adding a row: docs/meta/solver.md#adding-a-row lists every place a row touches.*
2. **Row units.** In [the plan section](../../meta/procedures/proposal-plans.md#the-plan-section), in the bullet on units, add: *A code unit that adds solver rows or realizer rules holds one of them, or two that edit the same files; a row brief names solver.md § Adding a row.* Link that section from the page's own folder.
3. **Reproductions.** In the same section, a new bullet: *each item that names a defect (a gap, a bug, a wrong reading) carries one reproduction line: the input, the command, and the wrong output, such as `npm run realize -- view '<text>'` → `gap:noRule lexReading:sake`. A brief copies the item text (step 2 of running with subagents), so the reproduction reaches the worker. A research brief about the round trip cites realizer.md, The ratchet, for which keys a failed trip counts under.* Link the step and the section.
4. **Sort a rise in its phase.** In [proposals.md § Commits](../../meta/procedures/proposals.md#commits), the after-merge list's step 4 (`npm run round-trip -- --lower`) gains: *When it names a key that rose, sort the rise now, while it is this phase's alone: `npm run round-trip -- --texts KEY` lists its trips. A failing text on a page this phase changed and new in its diff is coverage: record it with `npm run round-trip -- --lower --accept KEY … --reason "coverage: PAGE"`. A text that was there before and now fails is a regression: send it back to its unit (step 14), or record it on the Status line as a stop-and-alert finding when no unit owns it.* Link step 14. The worker checks the `--texts` and `--accept` flags against `scripts/round-trip.ts`.

**Check:** `npm run verify -- --changed`. U2 reports the exact old and new text of the after-merge clause in `.claude/agents/phase-executor.md` that restates step 4 ([proposals.md](../../meta/procedures/proposals.md#running-with-subagents) asks every agent file that restates a rule to change with it), and makes no edit under `.claude/`.

**May edit:** `docs/meta/solver.md`, `src/interpret/translate.ts` (header comment only), `docs/meta/procedures/proposal-plans.md`, `docs/meta/procedures/proposals.md`.

### Orchestrator edits

After the merge, in `.claude/agents/phase-executor.md`:

- the merge bullet's `npm run round-trip -- --lower` gains U2's clause, as U2 reports it;
- the probe bullet gains: *Before a brief names a fix's files from a research map, run `npm run realize -- view` on one of its texts and check that the `at:` site it prints is in the unit's **May edit** list.*

### Digest

Copied into both briefs, with the stop line and report format of [step 2](../../meta/procedures/proposals.md#running-with-subagents):

- Run TypeScript that imports `src/` with `npx --no-install tsx`. Tests: `npm test -- FILE`. Never run prettier; match the surrounding formatting by hand.
- Source files: about 800 lines soft, a 1500-line ceiling that warns ([code layout](../../meta/code-layout.md)). `translate.ts` is about 1380 lines: U2 adds one comment sentence only.
- Edits are Edit calls, or a script file you write and run; never a heredoc, `-c` or `-e` script.
- Read slices: list headings or declarations first (`npm run -s outline -- FILE`), then read the ranges you need.
- Check with `npm run verify -- --changed` and the tests named in your unit. Never run the full `verify`, `npm run build` or a full `npm test`. Run each long check in its own Bash call.
- Never edit `AGENTS.md` or anything under `.claude/`; report the exact old and new text instead.
- Work in your worktree: start every Bash command with `cd <wt> && ` and give every Read, Edit and Write path as `<wt>/…`.
- > At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched.
- Stop at 40 calls at the next item boundary, leave the tree green, and report **left:**.
- **Report** (about 150 words): done (one line), files touched (count), the `verify` line, test results, U1's before/after `round-trip` time and the two samples' `at` lines, `.claude/` edits as old/new text, **left:**, **inefficient:**.

### Gates

- Phase start: `npm run verify -- --baseline` (background), then `npm run unit-worktree -- add U1 U2`.
- Before briefing U1: run its two samples through `npm run realize -- view` and paste the output into the brief.
- Each unit: its scoped check, as above.
- After the merge: the after-merge steps of [commits](../../meta/procedures/proposals.md#commits) (no cheat-sheet or realizer-table output is expected; `round-trip -- --lower` should name no risen key), the orchestrator edits, the rebase onto `main`, then one full `npm run verify` against the phase's baseline. That run is also the final gate.

### Commits

Four, each ending `[skip-cd]` and the co-author line:

1. `tips-from_grammar-gaps U1: round-trip --detail and realize view print where a gap was raised`
2. `tips-from_grammar-gaps U2: solver row anatomy; reproductions, row units and risen keys in the plan procedures`
3. `tips-from_grammar-gaps: phase-executor sorts risen keys and checks a gap's site`
4. `tips-from_grammar-gaps.md: done; remove the proposal`

## Open decisions

None.
