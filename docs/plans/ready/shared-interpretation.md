# Shared interpretation: one home for what a frame or a root means to a tool

**Status:** READY, 2026-12-02. No phase started.

**Proposal:** `shared-interpretation.md` (all of it).

**Depends on:** nothing unlanded. **Order:** this plan runs before the plan of every proposal or idea it rewrites (the list ends the proposal's **Related:** line); none of those plans starts until phase 4 has rewritten its proposal. `reading-realizer.md` (in progress) edits `reply.ts`, `log.ts` and `src/game/host.ts` (kind switches only); A1 edits other parts of `src/game/`, and each phase's rebase handles the rest.

## Implementation plan

The work runs through subagents in four phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this plan](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is briefed from earlier units' results (exported names and signatures, K1's and W1's tables), not from their reports or diffs.

Before briefing a code unit, the orchestrator checks its May-edit list with `npm run -s deps -- --importers FILE` on each file the unit edits. Before briefing L1, S1 and S2 it runs one `node scripts/reading.mjs probe` file over 5 to 10 sample sentences ([step 16](../../meta/procedures/proposals.md#running-with-subagents)) and pastes the frame keys and values into the brief.

### Phases

- **Phase 1, async loop, diff, evidence and labels, row research.** Wave: A1, E1, L1, K1. After the merge, O1. A1 edits `run.ts`, `host.ts` and `src/game/`; E1 edits `equal.ts`; L1 adds two files; K1 edits nothing; so no file is shared, and none needs another's output. The phase ends here because S1 and S2 are built from K1's tables, and any row K1 finds no page for goes to the user. **The run stops here for those decisions.**
- **Phase 2, standing, kinds, research for phase 3.** Wave: S1, S2, W1, P1. After the merge, O2. S1 edits `standing.ts` and `run.ts`; S2 adds `kinds.ts`; W1 edits nothing; P1 writes one fixture. None needs another's output: P1 uses the spec's kinds as its design names them, not S2's code. The phase ends here because phase 3 is built from W1's and P1's tables, and the solver row's text, P1's gaps and any pair decision 8 does not order go to the user. **The run stops here for those decisions.**
- **Phase 3, precedence, in force, actions.** Wave: G1, R1, F1, C1. After the merge, O3. G1 edits one grammar page; R1 edits the solver's say files and fixtures; F1 and C1 each add files; so no file is shared. R1 needs only the rule as decided, not G1's prose.
- **Phase 4, rewrite the affected plans.** Wave: N1, N2, N3, N4. Tail: V1 (audit). Then O4, and the deletion of this plan and of its proposal. Each unit holds its own proposal and plan files; none reads another's.

### Units

**A1 Async loop.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per `shared-interpretation.md#the-async-loop`: `Host.verdict` returns `Verdict | Promise<Verdict>` in `host.ts`; `run()` in `run.ts` returns `Promise<TurnResult>` and awaits the verdict; every other host member stays synchronous. The engine's turn (`engine.ts` line 254 calls `run`) becomes async, with every caller in `src/game/` and `WizardSandbox.vue` awaiting it. Update `run.test.ts`, the game tests and the walkthroughs. Add one test with a host whose verdict resolves later, and one that two turns sent back to back are logged in order. Report the new signatures.
**May edit:** `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/host.ts`, `src/game/`, `docs/grammar/.vitepress/components/WizardSandbox.vue`.

**E1 Diff of readings.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per `shared-interpretation.md#a-diff-of-readings`: `diffCanonical` in `equal.ts`, built on the canonical forms `canonicalReadings` already makes, so every rule of [equal readings](../../meta/interpreter.md#equal-readings) holds for the diff. Tests in `equal.test.ts`: a dropped condition, a changed say-word answer, an extra frame, a number written two ways (no diff), `yal` written and omitted (no diff), an unsettled pair in different order. Report the result type.
**May edit:** `src/interpret/equal.ts`, `src/interpret/equal.test.ts`.

**L1 Evidence and labels.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per `shared-interpretation.md#evidence-and-labels`, with the orchestrator's probe of channel, holder and hand-number frames in the brief. `evidence.ts` reads only `FramePath` and frame `values`; a channel under a holder seam is the holder's ([holder](/holder#what-the-holder-covers)). `labels.ts` gives every frame a label from its family and values. Tests beside each: a speaker's LIVE, MEMORY, REPORTED with a source and a hand number, a carried channel, a channel under a holder, no channel; a label for one frame of every family. A value the reading does not carry is a reader finding to report.
**May edit:** `src/interpret/evidence.ts`, `src/interpret/evidence.test.ts`, `src/interpret/labels.ts`, `src/interpret/labels.test.ts`.

**K1 Research: standing and kind rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each row of the proposal's standing (`shared-interpretation.md#standing`: modes and the transparent list), find the frame key and values that pick it out (`npm run class-row -- KEY …`, never a whole read of `interpreter.md`) and the grammar sentence that states what it does to the claim. Probe one sentence per row in one batched `npm run -s reading -- --file` run, with forms taken from the owning pages (`node scripts/find.mjs`). Cover the cases the table splits: a hinge's condition against its outcome for *if*, *only if*, *iff*, *because*, *although* and an aim hinge; bare *always* and *never* against the other restrictors; MAY and a sourced REPORTED against the other channels; *not yet*, *already*, *still*, *no longer*; a closed and an open universal and *no K* (decision 7, `shared-interpretation.md#decisions`). Then the same for each statement kind (`shared-interpretation.md#statement-kinds`), from the mapping table of `ageben-spec.md` (copied into the brief). Report two tables (row, family, key and values, anchor, quoted sentence), at most 600 words. A row no page states is reported as an open decision with options and a recommendation; propose nothing else.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge: in `interpreter.md`, change [the host](../../meta/interpreter.md#the-host) and [the loop](../../meta/interpreter.md#the-loop) for the async verdict, add `diffCanonical` to *Equal readings*, and add a short *Evidence and labels* section after *Matching*. In `solver.md`, change the last line of *Jobs* (the loop may now await a job through a host's verdict). Add the `browser.ts` re-exports. Copy K1's tables under the proposal's design (`shared-interpretation.md#design`), and its open decisions under the proposal's open decisions (`shared-interpretation.md#open-decisions`), moving the proposal to `draft/` with `git mv` while any is open. Reads only those sections.
**May edit:** `docs/meta/interpreter.md`, `docs/meta/solver.md`, `src/interpret/browser.ts`, the proposal `shared-interpretation.md`.

**S1 Standing.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per `shared-interpretation.md#standing`, from K1's table and the user's answers in the brief: the `STANDING` table with an anchor per row, `standingOf`, `commitment`, and `plain` moved out of `run.ts` (which imports it; `defaultVerdict` behaves as before). Tests in `standing.test.ts`: one case per row; stacks (a denial inside a report, a report inside a view); an unsettled pair; an `unknown` frame as `unclassified`; the coverage test over every frame family; and that `plain` agrees with the old test on the loop probe's cases in `run.test.ts`.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`.

**S2 Statement kinds.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per `shared-interpretation.md#statement-kinds`, from K1's kind table: `statementKind`, a const table with an anchor per row, tests with one sentence per kind (each checked with `--check-lexicon`), a say word and a stacked act giving two kinds, and a reading that fits none giving `other`.
**May edit:** `src/interpret/kinds.ts`, `src/interpret/kinds.test.ts`.

**W1 Research: grants, withdrawal and precedence.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Read [say words](/permission-consent#say-words), [someone over the act](/permission-consent#permission), [say reach](/permission-consent#say-reach), [no longer](/already-still-yet#stage-of-change) and [holders and say words](../../meta/solver.md#holders-and-say-words), by slice. In one `node scripts/reading.mjs probe` file, probe: a grant then the opposite answer from the same source; a grant said again under *no longer* (does it parse, and which frame and link tie it to the grant); a rule's ban with a person's grant, a rule's requirement with a person's ban, two people; this-act against standing reach; a tacit (`-r`) grant against each. For each: the readings' frame keys, what `clashes` and `follows` answer today, and the grammar sentence closest to which one holds. Then draft the changed row 6 and the `sayStands` job's return shape, in the form [adding a row](../../meta/solver.md#adding-a-row) asks for. Report a table and the draft, at most 600 words. A form that does not parse or reads against decision 3 (`shared-interpretation.md#decisions`) is a stop-and-alert finding.
**May edit:** none.

**P1 Pilot: action descriptions.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Write what ten of the wizard's handlers need and give (`src/game/verbs.ts`: open, give, carry, go, eat, burn, find, pay, and *tell* and *see*), each as a few Ageben sentences in the solver fixture format, per `shared-interpretation.md#action-descriptions`. Check all in one `--check-lexicon` call and read them in one `reading.mjs --file` run. Report, per part (call shape, needs, gives, yields): the form used, its frame keys, and whether a statement kind or the convention carried it; and each thing that would not go into an existing form, as a gap with the English and the nearest workaround. Invent no form.
**May edit:** `src/interpret/fixtures/actions-wizard.txt`.

**O2 Meta note, second part** (*orchestrator*).
After the merge: add *Standing* and *Statement kinds* sections to `interpreter.md` after *Matching* (the tables, the derivation, the coverage rule), and point [the default verdict](../../meta/interpreter.md#the-default-verdict) at the exported `plain`. Add the `browser.ts` re-exports and the `scripts/page-readers.ts` entries the units report. Copy W1's table and row draft and P1's findings into the proposal's design, the gaps and the row's text under its open decisions (`shared-interpretation.md#open-decisions`), moving the proposal to `draft/` with `git mv` while any is open.
**May edit:** `docs/meta/interpreter.md`, `src/interpret/browser.ts`, `scripts/page-readers.ts`, the proposal `shared-interpretation.md`.

**G1 Precedence on the grammar page.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State the rule of decisions 1 and 8 (`shared-interpretation.md#decisions`) on `permission-consent.md` where the page already speaks of a rule and a person both having a say ([someone over the act](/permission-consent#permission)), in a few sentences with one example pair. Say what the listener takes to hold; never mention the solver or a host. Check examples with `node scripts/parse.mjs --check-lexicon … --at permission-consent.md#permission` in one call; run `npm run round-trip -- --check` once; self-check against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/grammar/intermediate/permission-consent.md` (that section only; never Practice).

**R1 Solver: say precedence.**
Agent `proposal-worker`, `model: opus`, effort `high`.
One row, per [adding a row](../../meta/solver.md#adding-a-row), from the text the user confirmed (in the brief). Reproduction: W1's probe case of a rule's ban with a person's grant, `node scripts/reading.mjs clashes FILE` → no clash and both stand. Change row 6 in `translate-say.ts`, add `sayStands` in `solve-say.ts` with its browser entry, a fixture `solve-precedence.txt` with its golden, and tests for each pair W1 probed. A view's say words rank inside the view only.
**May edit:** `src/interpret/translate-say.ts`, `src/interpret/solve-say.ts`, `src/interpret/solve-say.test.ts`, `src/interpret/solve-browser.ts`, `src/interpret/fixtures/solve-precedence.*`, and any golden `solve-*.lp` the changed row rewrites.

**F1 In force.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per `shared-interpretation.md#in-force`, from W1's table: `inForce` and its two withdrawal forms, each tied to its target by `match()` and the link W1 names. Tests: a grant withdrawn by each form; a grant from another source not withdrawn by it; a command withdrawn by a later *don't* of the same act and not by one of a different act; a withdrawal withdrawn. A form the reader does not link is a reader finding.
**May edit:** `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`.

**C1 Action descriptions.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per `shared-interpretation.md#action-descriptions`, from P1's table and the user's answers on its gaps: `readActions(log)` returning one record per described verb, reading only readings, `statementKind` and frame `content`. Tests on `actions-wizard.txt`: each of the ten verbs gives a record with the needs and gives P1 listed; a description with a part the convention does not cover is returned with that part named, never guessed.
**May edit:** `src/interpret/actions.ts`, `src/interpret/actions.test.ts`.

**O3 Meta note, third part** (*orchestrator*).
After the merge: add *In force* and *Action descriptions* to `interpreter.md`; in `solver.md`, the changed row 6, the `sayStands` job and its line in the jobs table; the `browser.ts` re-exports. In `AGENTS.md`, add *standing, statement kinds, evidence and labels, in force, action descriptions* to the `interpreter.md` row.
**May edit:** `docs/meta/interpreter.md`, `docs/meta/solver.md`, `src/interpret/browser.ts`, `AGENTS.md` (that row).

**N1 Rewrite `ageben-spec.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [proposal-plans.md](../../meta/procedures/proposal-plans.md) (*The plan section*). `kind` comes from `statementKind`, and a say word and `yol yal` are two kinds shown side by side: change the Status line's 2026-11-11 clause and the *Statement kinds* bullet. T1 drops its frame lookups and imports `evidenceOf`. The tension check and the clash check call `sayStands`, and the *Cross-source tension* gap goes. T4's read-back uses `diffCanonical`. The checks on a missing or weak channel use `evidenceOf`. Update the digest's reuse line and each unit's May-edit list.
**May edit:** `ageben-spec.md` under `docs/proposals/` and under `docs/plans/`.

**N2 Rewrite `who-knows-what.md` and `bounded-evaluator.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`who-knows-what.md`: the evidence table reads `evidenceOf`; *plain* is the exported `plain`; U2's shapes become rows checked against the *tell* and *see* action descriptions, and U4 reads them from there, not a verb list in `view-told.ts`. `bounded-evaluator.md`: the evaluator and `plan` are async where they ask a condition; its orders file is `standing-orders.ts` (`standing.ts` is taken); the orders in force and both withdrawals come from `inForce`; *Where it sits* says a condition's answer goes through the host's verdict, so hosts can differ on framed matches; conditional grants leave the Problem's list of consumers, since a grant is a statement.
**May edit:** those two files under `docs/proposals/` and under `docs/plans/`.

**N3 Rewrite the display plans.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`mind-map-view.md`: badge text is `frameLabel`, `badges.ts` goes from B1 and F1; setup states that shared items and answers come from the reading's fields; B1 builds the topic-stretch helper in `src/interpret/topic-stretch.ts`. `syntax-highlighting.md`: rewrite onto readings per [ideas.md](../../meta/procedures/ideas.md) (fence extents from list terms, antecedents from links, topic stretches from that helper, positions from each term's words), and fix its relative paths. `structural-search.md`: a heading is a name for a standing path; question 4 is settled by `shared-interpretation.md#standing`. `argument-map.md`: the agreement list is `commitment`; question 5 starts from `sameReadings`.
**May edit:** those four files under `docs/proposals/`, and `mind-map-view.md` under `docs/plans/`.

**N4 Rewrite the agent and store ideas.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`agent-tool-permissions.md`: the verdict awaits `sayStands`; questions 3 and 7 are settled by decisions 1 and 3 (`shared-interpretation.md#decisions`); the host adds no precedence of its own. `generic-ui.md`: a manifest is a set of action descriptions; question 1 is settled by decision 4. `ageben-agent.md`: the tool catalogue is the same descriptions. `knowledge-store.md`: entry types name `statementKind` and standing; tool entries are action descriptions; *hearsay is never a fact* is `commitment`; question 2 is settled by decision 3. `wizard-adventure.md`: under *Upgrades*, the familiar's standing orders and say words use `inForce` and `sayStands`; the engine is async.
**May edit:** those five files under `docs/proposals/`.

**V1 Audit** (tail of phase 4).
Agent `proposal-worker` (fresh, has seen none of N1 to N4), `model: opus`, effort `medium`.
With the proposal's design (`shared-interpretation.md#design`) in the brief, read the twelve rewritten proposals and ideas, and the plans N1 to N3 rewrote, by heading and slice. List every place that still classifies a frame path, ranks say words, compares readings frame by frame, decides what is in force, or lists what a verb does, in its own module. Report file, line and the shared export it should name. Fix nothing.
**May edit:** none.

**O4 Close** (*orchestrator*).
Apply V1's findings when each is a few edits; a larger one goes back to its N unit. Then delete this plan and its run state, and its proposal `shared-interpretation.md`, every part of which has then landed.
**May edit:** the twelve proposal and idea files and their plans, this plan, its proposal.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. Never change a form or what the parser accepts. Only G1 writes grammar prose, and only the reading its brief gives.
> - Everything here reads readings: `FramePath`, frame `values`, `party`, `content`, links. Never walk the parse tree or the resolve records. A value a reading does not carry is a reader finding to report, never a local walker.
> - A table that says what a frame does is a const with a grammar anchor per row, as `PASS_THROUGH` in `host.ts`. No host widens it. A row no page states is reported as an open decision, never written.
> - Standing: empty path is asserted; `denied` flips; any other mode is not committed; an owner step hands the rest to that owner; an unsettled pair or an unrowed frame is never asserted.
> - *The same act* is `match()`; *the same reading* is `equal.ts`. Add no third comparison.
> - A solver row follows `solver.md` § Adding a row and uses only the text the brief says the user confirmed.
> - Never trust a form from memory. Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call (`--at <page>#<id>` on a stage page); see readings with `npm run -s reading -- --file <f>` in one call; solver probes in one `node scripts/reading.mjs probe` file. Use `--llm-prompt` only when a reading leaves a meaning in doubt. Re-probe only surprises.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need; `npm run class-row -- KEY` for a classification row. Source files: about 800 lines soft, 1500 a ceiling that warns.
> - Scripted edits go in a file under `tmp/scratch/`, never inline. Never link to a file under `docs/proposals/` or `docs/plans/`; name it in backticks.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`. A unit that touches `src/realize/` or adds doc examples runs `npm run round-trip -- --check` once.
> - Reserved (the orchestrator's): `docs/meta/interpreter.md`, `docs/meta/solver.md`, `AGENTS.md`, `src/interpret/browser.ts`, `scripts/page-readers.ts`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, this plan, its proposal, and every file on another wave unit's list. Report each edit they need as exact text.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any table the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures), **reader findings**, **registry edits** (exact text), **open decisions**, **verify** line, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each wave unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After the merge, in the order of [commits](../../meta/procedures/proposals.md#commits): `cheat-sheet-blocks --write` when it writes anything, the orchestrator part (O1 to O4, with `npm run test-doc-reads -- --write FILE…` for each new test that reads a doc), `round-trip -- --lower` in phase 3 (G1 adds examples), the tail in phase 4, the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check), then one full `npm run verify` against the phase's baseline. Phase 4 changes only proposal files, so its gate is `npm run verify -- --since origin/main`.
- The final gate is phase 3's full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- **Style:** G1 adds a few sentences and no section, so it self-checks against the doc-style checklist and no `style-editor` runs.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate; K1 and W1 make none (their tables go in O1's and O2's commits). Phase 1: A1, E1, L1, O1, the consolidation: five. Phase 2: S1, S2, P1, O2, the consolidation: five. Phase 3: G1, R1, F1, C1, O3, the round-trip lower if it writes, the consolidation: six or seven. Phase 4: N1 to N4, O4 if it edits, the deletion: five or six. A `cheat-sheet-blocks --write` or `test-doc-reads --write` commit adds one where it writes. Messages start `shared-interpretation A1:` (and so on; `shared-interpretation phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions
<a id="open-decisions"></a>

None open. A decision the user settles (a row no page states, the solver row's text, a pilot gap) goes to the proposal's open decisions, not here.
