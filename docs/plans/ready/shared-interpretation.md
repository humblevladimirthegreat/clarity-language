# Shared interpretation: one home for what a frame or a root means to a tool

**Status:** READY, 2026-12-07; planned by the run queue. **P1** done 2026-12-07 (A1, E1, L1, P1 merged; K1's, W1's and P1's tables in [Findings](#findings); full verify PASS, 0 new). Stopped at the end of P1, as planned, for the user's answers on its blocking decisions (the say row text, the K1 standing and kind rows no page states, the say pairs decision 8 does not order), which the runner records in the story's body; copy them into *Answers* under [Findings](#findings) before P2 is briefed. Settled 2026-12-07 (autonomous): a stance number pairs with the nearest channel of the same owner before it (evidentiality.md#hand-depth, medium); a closed binder join is labelled *list* beside *open list* (medium); action descriptions take the scenario kind `theyul` for the call (medium); no *tell* handler: Ageben's *tell* is the talk handler's root, so talk is described as `tell.*` (high). Next: P2; 2026-12-07: the user's decisions are recorded under Open decisions in `shared-interpretation.md` on main, P1 is finished and is not rerun; the run goes on with P2.

**Epic:** `shared-interpretation.md` (all of it): the async loop, the diff of readings, evidence and labels, standing, statement kinds, say standing with the precedence rule, in force, action descriptions, the meta notes, and the rewrite of the four epics, their plans and the eight ideas that would have decided these themselves. Nothing is handed back.

**Related:** [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [wizard-game.md](../../meta/wizard-game.md), [permission-consent.md](../../grammar/intermediate/permission-consent.md); code `src/interpret/run.ts`, `src/interpret/host.ts`, `src/interpret/match.ts`, `src/interpret/equal.ts`, `src/interpret/inspect-notes.ts`, `src/interpret/translate.ts`, `src/grammar/every-program.ts`, `src/game/engine.ts`, `src/game/verbs.ts`, `docs/grammar/.vitepress/components/WizardSandbox.vue`.

**Depends on:** none. **Order:** the stories `ageben-spec.md`, `who-knows-what.md`, `bounded-evaluator.md` and `mind-map-view.md` wait for this one (their `after`); phase 3 rewrites their epics and plans.

## Implementation plan

Three phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)) and a tail. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Each unit is briefed from earlier units' results as [Findings](#findings) holds them (exported names and signatures, K1's, W1's and P1's tables, the user's answers), never from their reports or diffs.

Surveyed on this worktree's fork of `main` (`588d79d2a`), 2026-12-07. Before briefing a code unit, the conductor checks its **May edit** list with `npm run -s deps -- --importers FILE` on each existing file it edits.

### Phases

- **P2 Standing, kinds, precedence, in force.** Units: S1, S2, R1, F1, G1. Tail: Y1 (style). Before briefing, the conductor copies the user's answers from the story's body (`shared-interpretation.md` under `docs/backlog/stories/`) into [Findings](#findings). S1 edits `standing.ts` (new) and `run.ts`; S2 adds `kinds.ts`; R1 the solver's say rules, `solver.md` and the solve fixtures; F1 adds `in-force.ts`; G1 one section of `permission-consent.md`. No file is shared. None needs another's output: R1 and G1 both work from the confirmed row text in Findings, not from each other; F1 ties withdrawals with `match()`, not with S1's code. The cut falls here because C1 reads `statementKind`, and the meta note and the rewrites need every API final.
- **P3 Action descriptions, the meta notes, the rewrites.** Units: C1, M1, N1, N2, N3, N4, N5, N6. Tail: V1 (audit). C1 adds `actions.ts`; M1 edits the three meta notes; each N unit holds its own epic, plan and idea files. No file is shared. M1 and the N units name C1's exports as this plan fixes them (`readActions`, `ActionRecord`), not from C1's report; if C1 reports other names, the conductor corrects them after the merge. This is the last phase; the plan then lands.

**The style tail rides with phase 2.** G1 is the plan's only grammar prose, and phase 3 edits none, so phase 2's tail is the one style pass over every grammar edit of the plan ([the plan section](../../meta/procedures/planning.md#the-plan-section)). Phase 3's tail is V1's audit.

### Units

**S1 Standing.**
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Per `shared-interpretation.md#standing`, from K1's table and the user's answers in [Findings](#findings): `src/interpret/standing.ts` with the `STANDING` const table (one row per family and condition, each with its grammar anchor, as `PASS_THROUGH` in `host.ts` line 194), `standingOf(path: FramePath)`, `commitment(steps, owner?)` (`yes`, `denial`, `no`, with an unsettled pair named from `FramePath.unsettled`, `match.ts` line 571, and an `unknown` frame `unclassified`), and `plain` moved out of `run.ts` (line 211, private today) and exported; `run.ts` imports it and `defaultVerdict` behaves as before. A match through the `infer` switch (`Binding.switches`, `match.ts` lines 79-94) is not plain.
(2) Tests in `src/interpret/standing.test.ts`: one case per row; stacks (a denial inside a report, a report inside a view); an unsettled pair; an `unknown` frame; the coverage test that every `FrameFamily` (`src/parse/scope.ts` lines 23-44) has a row or is listed transparent; and that `plain` agrees with the old test on the loop cases of `run.test.ts`. Report the exports and signatures.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`.

**S2 Statement kinds.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) Per `shared-interpretation.md#statement-kinds`, from K1's kind table in [Findings](#findings): `src/interpret/kinds.ts`, `statementKind(reading: Reading)` and a const table with an anchor per row. Tests in `src/interpret/kinds.test.ts`: one sentence per kind (each checked with `--check-lexicon`, all in one call), a say word and a stacked act (`yol yal`) giving two kinds (decision 2), and a reading that fits none giving `other`. Report the exports.
**May edit:** `src/interpret/kinds.ts`, `src/interpret/kinds.test.ts`.

**R1 Solver: say precedence.**
Agent `worker`, `model: opus`, effort `high`. No procedure; [solver.md § Adding a row](../../meta/solver.md#adding-a-row).
(1) One row, per [adding a row](../../meta/solver.md#adding-a-row), from the text the user confirmed (in [Findings](#findings)) and per `shared-interpretation.md#say-standing`. Reproduction: W1's case of a rule's ban with a person's grant, `npm run -s reading -- clashes <f>` → no clash, and both say words stand. Change item 6 of [holders and say words](../../meta/solver.md#holders-and-say-words) and its rules: `sayRules` in `src/interpret/translate.ts` (lines 50-80; `VIEW_SAY` at 82 copies them into a holder's view, where say words rank inside the view only) and their rows in `src/grammar/every-program.ts` (lines 77-145), with `GENERIC_IDS` in `src/interpret/solve.ts` (line 92) where a new rule id needs it. `translate.ts` is 1,466 lines, near the 1,500 ceiling: move `sayRules` to `src/interpret/solve-say.ts` with `npm run move-decl` before you add to it, never grow `translate.ts`.
(2) Add the job `sayStands(log, act)` in `src/interpret/solve-say.ts` (the say words that fit the act, and the one that holds, with the readings behind it), its one-line async entry in `src/interpret/solve-browser.ts` as `stands` has (line 48), its line in the jobs table of [jobs](../../meta/solver.md#jobs), a fixture `src/interpret/fixtures/solve-precedence.txt` with its `.lp` golden, and tests in `src/interpret/solve-say.test.ts` for each pair W1 probed. The generic block goes into every program, so regenerate the goldens with `UPDATE_GOLDEN=1 npm test -- src/interpret/translate.test.ts` and read only `git diff --stat` of `src/interpret/fixtures/`. Then `npm run -s reading -- clashes <f>` on the reproduction, and `npm run round-trip -- --check` once (the unit edits `translate.ts`; the realizer does not read the say rules, so no `src/realize/` file is listed and the `realize` warning is expected). Report the row text as written, the new exports and the goldens changed.
(3) Per answer 2 in [Findings](#answers): the pair row for a phase word over a say word (`overlay:phasal:h` over `wordFamily:say`, left out today as `noRow overlay:phasal:h`), as a pair exception in the grammar rows (`src/grammar/knowing/say.ts` or `src/grammar/residue/phase.ts`, `translate-pairs.ts` reading it), where only `huvu-` writes a withdrawal and say over phase writes none.
**May edit:** `src/interpret/translate.ts`, `src/interpret/solve.ts`, `src/interpret/solve-say.ts`, `src/interpret/solve-say.test.ts`, `src/interpret/solve-browser.ts`, `src/grammar/every-program.ts`, `src/interpret/fixtures/`, `docs/meta/solver.md`, `src/interpret/translate-pairs.ts`, `src/interpret/translate-say.ts`, `src/interpret/translate-helpers.ts`, `src/grammar/knowing/say.ts`, `src/grammar/residue/phase.ts`, `src/interpret/translate-pairs.test.ts`, `src/grammar/knowing/holder.ts`, `src/interpret/solve-questions.ts` (read only unless a hook is needed), `docs/meta/interpreter.md`.

**F1 In force.**
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Per `shared-interpretation.md#in-force`, from W1's table in [Findings](#findings): `src/interpret/in-force.ts`, `inForce(log, pick)` and its two withdrawal forms (decision 3), each tied to its target by `match()` both ways (`match.ts` line 459) and the link W1 names; never a local rule for *the same act*. Tests in `src/interpret/in-force.test.ts`: a grant withdrawn by each form; a grant from another source not withdrawn by it; a command withdrawn by a later *don't* of the same act and not by one of a different act; a withdrawal withdrawn. A form the reader does not link is a reader finding. Report the exports.
**May edit:** `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`.

**G1 Precedence on the grammar page.**
Agent `worker`, `model: opus`, effort `high`. Procedure `read-ageben.md` (*Parsing*); [grammar-docs.md](../../meta/grammar-docs.md) (*Marking Ageben*).
(1) State the rule of decisions 1 and 8 (`shared-interpretation.md#decisions`), as the user confirmed it in [Findings](#findings), in [how far the say reaches](../../grammar/intermediate/permission-consent.md#say-reach) (lines 318-356), where line 353 now says another person, part, ending or reach never clashes: keep that they never clash, and add which one holds, in a few sentences with one example pair (a rule's ban and a person's grant). Say what the listener takes to hold; never mention the solver or a host. Check examples with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' --at permission-consent.md#say-reach` in one call; run `npm run round-trip -- --check` once. Never touch Practice (lines 357-475) or the read-by block (lines 5-14).
**May edit:** `docs/grammar/intermediate/permission-consent.md`.

**Y1 Style tail** (tail of phase 2).
Agent `style-editor`, `model: fable`, effort `high`. Procedure: its agent file; [doc-style.md](../../meta/doc-style.md).
(1) Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this plan's first, as a fresh editor that made none of the changes: G1's section of `permission-consent.md`. Wording only.
**May edit:** `docs/grammar/intermediate/permission-consent.md`.

**C1 Action descriptions.**
Agent `worker`, `model: opus`, effort `high`. No procedure.
(1) Per `shared-interpretation.md#action-descriptions`, from P1's table and the user's answers on its gaps in [Findings](#findings): `src/interpret/actions.ts`, exporting `readActions(text: string)` (and the tables it needs) returning `ActionRecord[]`, one per described verb: the verb root, the kind each role takes, needs, gives and yields, each a reading. It reads only readings, `statementKind` (`src/interpret/kinds.ts`) and frame `content`. Tests in `src/interpret/actions.test.ts` on `src/interpret/fixtures/actions-wizard.txt`: each described verb gives a record with the needs and gives P1 listed; a description with a part the convention does not cover comes back with that part named in a `gaps` field, never guessed. Keep the names `readActions` and `ActionRecord`: M1 and the N units name them. Report the exports.
**May edit:** `src/interpret/actions.ts`, `src/interpret/actions.test.ts`.

**M1 Meta notes.**
Agent `worker`, `model: opus`, effort `medium`. No procedure.
(1) In [interpreter.md](../../meta/interpreter.md) (outline first; read only these slices): change [the host](../../meta/interpreter.md#the-host) (lines 614-631) and [the loop](../../meta/interpreter.md#the-loop) (632-686) for the async verdict and `run`; point [the default verdict](../../meta/interpreter.md#the-default-verdict) (669-676) at the exported `plain` of `standing.ts`; add `diffCanonical` to [equal readings](../../meta/interpreter.md#equal-readings) (722-741); after *Matching* (570-613) add short sections *Standing* (the modes, the derivation of commitment, the coverage rule), *Statement kinds*, *Evidence and labels*, *In force* and *Action descriptions*, each naming its module and exports from [Findings](#findings) and citing its grammar anchors, never restating a grammar page. In [solver.md](../../meta/solver.md), add to the end of [jobs](../../meta/solver.md#jobs) that the loop may await a job through a host's verdict (R1 already wrote the `sayStands` line). In [wizard-game.md](../../meta/wizard-game.md), line 15: a turn is awaited. Report the exact old and new text of the `interpreter.md` row of `AGENTS.md` (add *standing, statement kinds, evidence and labels, in force, action descriptions*); the conductor applies it.
**May edit:** `docs/meta/interpreter.md`, `docs/meta/solver.md`, `docs/meta/wizard-game.md`.

**N1 Rewrite `ageben-spec.md`.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `planning.md` (*What an epic holds*, *The plan section*).
(1) The epic (`docs/backlog/epics/ready/ageben-spec.md`, 229 lines): `statementKind` gives each kind, and a say word and `yol yal` are two kinds shown side by side: add to the Status line (line 3) that `shared-interpretation.md` decision 2 (user, 2026-12-02) reverses the 2026-11-11 clause, and change decision 1 (line 219) and the *Statement kinds* bullet (line 129) to match. The IR's channel and strength row (150) and the weak-channel and no-channel checks (176, 178) read `evidenceOf`; the clash and tension checks (173, 174) call `sayStands`, and the *Cross-source tension* gap (212) goes, settled by decisions 1 and 8; the read-back (190) uses `diffCanonical`.
(2) Its plan (`docs/plans/ready/ageben-spec.md`, 138 lines): T1 (32-36) drops its frame lookups and imports `evidenceOf` and `statementKind`; T2 (42-46) calls `sayStands`; T4 (47-51) uses `diffCanonical`; C1 (69) takes kinds from `statementKind`; the digest's reuse line (96) names the shared modules; line 101's path to the old proposals folder becomes `docs/backlog/`. Update each changed unit's **May edit** list. Name every file under `docs/backlog/` or `docs/plans/` in backticks, never a link.
**May edit:** `docs/backlog/epics/ready/ageben-spec.md`, `docs/plans/ready/ageben-spec.md`.

**N2 Rewrite `who-knows-what.md`.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `planning.md` (*What an epic holds*, *The plan section*).
(1) The epic (101 lines): the access table's *told when plain* row (line 49) and decisions 1 and 2 (95-96) name the exported `plain` and `commitment` of `standing.ts`; the evidence table (57-63) reads `evidenceOf`.
(2) Its plan (91 lines): U2 (26-30) checks its verb shapes against the *tell* and *see* descriptions in `src/interpret/fixtures/actions-wizard.txt`; U4 (40-44) reads them with `readActions`, and the verb list in `view-told.ts` (line 43) goes; the digest's access line (65) names `plain` and `evidenceOf`. Update each changed unit's **May edit** list.
**May edit:** `docs/backlog/epics/ready/who-knows-what.md`, `docs/plans/ready/who-knows-what.md`.

**N3 Rewrite `bounded-evaluator.md`.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `planning.md` (*What an epic holds*, *The plan section*).
(1) The epic (111 lines): the evaluator and `plan` are async where they ask a condition (walk row 58, line 75, decisions 1 and 2 at 98-99); *Where it sits* (48-53) says a condition's answer goes through the host's verdict, so hosts can differ on framed matches; the orders in force and both withdrawals come from `inForce` (lines 20, 82, decision 9 at 106); conditional grants leave the Problem's list of consumers (26), since a grant is a statement.
(2) Its plan (129 lines): its orders file becomes `standing-orders.ts`, since `standing.ts` is taken (phase 3 at 19, U6's May edit at 60, U9's at 79); U3 (36) and U6 (59) take withdrawal from `inForce`; U2 (29-33) and the digest (98) are async where they ask a condition; O3 (73). Update each changed unit's **May edit** list.
**May edit:** `docs/backlog/epics/ready/bounded-evaluator.md`, `docs/plans/ready/bounded-evaluator.md`.

**N4 Rewrite `mind-map-view.md` and `syntax-highlighting.md`.**
Agent `worker`, `model: opus`, effort `medium`. Procedures `planning.md` (*The plan section*) and `ideas.md` (*What an idea holds*, *Folder and links*).
(1) `mind-map-view.md`: in the epic (127 lines), badge text is `frameLabel` (lines 59, 64-70; `badges.ts` at 70 goes), and topic stretches (41-46) come from the reading's fields; in its plan (221 lines), the `Badge` type (28-31, 43, 69-70, 99) takes its text from `frameLabel`, `badges.ts` leaves B1 (130) and F1 (162), the digest's frame-as-badge rule (192) names `frameLabel`, and B1 builds the topic-stretch helper as a module of its own under `src/interpret/` (line 7 now takes it from `syntax-highlighting.md`).
(2) `syntax-highlighting.md` (`docs/backlog/ideas/`, 94 lines): rewrite its data source (27-36, 43, 69) onto readings: fence extents from list terms, antecedents from links (not `resolve.anaphors`, line 31, nor the tree's `parts`, 32), topic stretches from that helper, positions from each term's words. Fix its six relative links, which resolve from the old folder: lines 31, 32 and 72 (`../../src/` to `../../../src/`), 39 and 94 (`../meta/` to `../../meta/`), 52 (`../grammar/` to `../../grammar/`).
**May edit:** `docs/backlog/epics/ready/mind-map-view.md`, `docs/plans/ready/mind-map-view.md`, `docs/backlog/ideas/syntax-highlighting.md`.

**N5 Rewrite the search, map and store ideas.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `ideas.md` (*What an idea holds*, *Folder and links*).
(1) In `docs/backlog/ideas/`: `structural-search.md` (71 lines): a heading names a standing path from `standingOf` and `commitment` (frames list 23, grouping 33, heading table 51-56); question 4 (70) is settled by the standing of `shared-interpretation.md`. `argument-map.md` (62 lines): the agreement list (35, 45) is `commitment`; question 5 (59) starts from `sameReadings` and `diffCanonical`. `knowledge-store.md` (99 lines): entry types (20-26) name `statementKind` and standing; tool entries (24, 34, 54-56) are action descriptions read by `readActions`; *hearsay is never a fact* (35) is `commitment`; question 2 (77) is settled by decision 3 and `inForce`.
**May edit:** `docs/backlog/ideas/structural-search.md`, `docs/backlog/ideas/argument-map.md`, `docs/backlog/ideas/knowledge-store.md`.

**N6 Rewrite the agent, interface and game ideas.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `ideas.md` (*What an idea holds*, *Folder and links*).
(1) In `docs/backlog/ideas/`: `agent-tool-permissions.md` (80 lines): the host's verdict (60) awaits `sayStands` and adds no precedence of its own (grantor rows 29, 51); questions 3 and 4 (68-69) are settled by decisions 1 and 8, question 7 (72) by decision 3. `generic-ui.md` (67 lines): a manifest (16, 27, 43-46) is a set of action descriptions read by `readActions`; question 1 (54) is settled by decision 4. `ageben-agent.md` (74 lines): the tool catalogue (47) is the same descriptions. `wizard-adventure.md` (362 lines): under *Upgrades from the interpreter and the solver* (225-239), one bullet: the engine's turn is async, and a familiar's standing orders and say words, when built, read `inForce` and `sayStands`.
**May edit:** `docs/backlog/ideas/agent-tool-permissions.md`, `docs/backlog/ideas/generic-ui.md`, `docs/backlog/ideas/ageben-agent.md`, `docs/backlog/ideas/wizard-adventure.md`.

**V1 Audit** (tail of phase 3).
Agent `worker` (fresh; has seen none of N1 to N6), `model: opus`, effort `medium`. No procedure.
(1) With `shared-interpretation.md#design` in the brief and the exports in [Findings](#findings), read the files N1 to N6 rewrote, by heading and slice. List every place that still classifies a frame path, labels a frame, ranks say words, compares readings frame by frame, decides what is in force, or lists what a verb does, in its own module; and every markdown link to a file under `docs/backlog/` or `docs/plans/`. Report file, line and the shared export it should name. Fix nothing.
**May edit:** none.

### Rule digest

> Story `shared-interpretation` (epic `shared-interpretation.md`): one home in `src/interpret/` for what a frame path, a pair of readings or a verb root means to a tool, and the say-word precedence rule on its grammar page.
>
> - Never change a form or what the parser accepts. Only G1 writes grammar prose, and only the reading [Findings](#findings) gives.
> - Everything here reads readings: `FramePath`, frame `values`, `party`, `content`, `hosted`, links. Never walk the parse tree or the resolve records. A value a reading does not carry is a reader finding to report, never a local walker.
> - A table that says what a frame does is a const with a grammar anchor per row, as `PASS_THROUGH` in `host.ts`. No host widens it. A row no page states is reported as an open decision, never written.
> - Standing: an empty path is asserted; `denied` flips; any other mode is not committed; an owner step hands the rest to that owner; an unsettled pair or an unrowed frame is never asserted.
> - *The same act* is `match()`; *the same reading* is `equal.ts`. Add no third comparison.
> - A solver row follows `solver.md` § Adding a row and uses only the text [Findings](#findings) says the user confirmed.
> - Never trust a form from memory. Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call (`--at <page>#<id>` on a stage page); see readings with `npm run -s reading -- --file <f>` in one call; solver probes in one `npm run -s reading -- probe <f>` file. Use `--llm-prompt` only when a reading leaves a meaning in doubt. Re-probe only surprises.
> - Engine checks, for a unit that edits an existing file under `src/interpret/` or `src/game/`: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. Only R1 may change output, and only the solver programs; report any other difference as a finding. A unit that edits `translate.ts` or adds doc examples runs `npm run round-trip -- --check` once, which says whether the change raised the ratchet and writes nothing.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need; `npm run class-row -- KEY` for a classification row. Source files: about 800 lines soft, 1,500 a ceiling.
> - Match the surrounding code's formatting by hand; no prettier. Edits by Edit calls; a scripted edit goes in a file under `tmp/scratch/`, never a heredoc, `sed -i` or `-e`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
> - Only the conductor commits; a worker never does.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `src/interpret/browser.ts`, `scripts/page-readers.ts`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, this plan, the epic `shared-interpretation.md`, the story files, and every file on another unit's **May edit** line. Report each edit they need as exact old and new text.
>
> *Report* (about 150 words, plus any table the brief asks for): **done** | **files touched** (count) | **API** (exported names and signatures) | **reader findings** | **registry edits** (exact text) | **open decisions** (options and a **Recommendation:**) | **verify** line, and the `engine-diff` and `round-trip` lines where run | **edited beyond the brief** | **skips** with reasons | **left:** | **read:** | **inefficient**

### Checks

- **At the start of each phase**, in the conductor's checkout: `npm run verify -- --baseline --reuse` (it falls back to a full baseline), before `npm run unit-worktree -- add`.
- **Each wave unit:** its scoped `npm run verify -- --changed`, `npm test -- FILE` for each test file it changed, and the engine and round-trip checks the digest names, before its commit.
- **After the merge**, in the order of [commits](../../meta/procedures/conducting.md#commits): the registry edits the units report (`src/interpret/browser.ts` re-exports of each new export, `scripts/page-readers.ts` entries for a new file that names a grammar path, `npm run test-doc-reads -- --write FILE…` for each new test that reads a doc, and in phase 3 the `AGENTS.md` row from M1); in phase 2, `npm run round-trip -- --check`, and if it can lower the ratchet, lower it per [the round trip](../../meta/realizer.md#round-trip) in its own commit; the tail; the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check); `npm run unit-worktree -- remove` for every unit, so no unit worktree is left (the last story's retro: a check run beside a live worktree skips the doc-reading tests); then one full `npm run verify` against the phase's baseline. It runs the build and the tests; don't run `npm run build` or `npm test` before or after it.
- **The final check** is phase 3's full `npm run verify`, which passes against the phase's baseline with nothing on a **generate** row.
- **Style:** Y1 is the one style pass, as phase 2's tail ([the style tail](#phases)).
- No recall check: no unit edits `say-*.md`, `english.md` or `src/english-helper/`. No checkpoint work: G1 never touches Practice.

### Commits

One commit per unit after its check, made by the conductor; V1 makes none. Phase 2: S1, S2, R1, F1, G1, the registry edits, a ratchet commit if one is due, Y1, the consolidation: eight or nine. Phase 3: C1, M1, N1 to N6, the registry and `AGENTS.md` edits, V1's fixes if any, the landing ([when a plan lands](../../meta/procedures/conducting.md#consolidate)): eleven or twelve. A `test-doc-reads --write` commit adds one where it writes. Messages start `shared-interpretation A1:` (and so on; `shared-interpretation phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line.

## Findings
<a id="findings"></a>

Filled at the end of phase 1 and kept up to date at each consolidation. Before phase 2 is briefed, copy the user's answers on the phase 1 decisions from the story's body (`shared-interpretation.md` under `docs/backlog/stories/`) into *Answers* below.

### Exports (phase 1)

- **A1** (`run.ts`, `host.ts`, `src/game/engine.ts`): `Host.verdict?: (question: Reading, matches: Match[], held: Held[]) => Verdict | Promise<Verdict>` (every other `Host` member synchronous); `export async function run<E>(text: string, session: Session<E>): Promise<TurnResult>` (the private `question` is async, readings awaited in order; `defaultVerdict` synchronous); `Engine.turn(input: string): Promise<TurnResult>` (`runTurn`, `perform` async; the game host's `verdict` synchronous); `WizardSandbox.vue` `start(replay)` and `send(text)` return `Promise<void>` through one `serial()` queue.
- **E1** (`equal.ts`): `diffCanonical(a: CanonicalReadings, b: CanonicalReadings): ReadingsDiff`. `ReadingsDiff = EqualResult & { missing: DiffFrame[]; extra: DiffFrame[]; changed: ChangedFrame[]; sentences: ChangedSentence[] }` (`verdict` and `pairs` from `compareCanonical`). `DiffFrame = { sentence: number; family; key; values; party?; frame: string }` (`frame` is the canonical frame's JSON); `ChangedFrame = { sentence; family; key; fields: string[]; a: DiffFrame; b: DiffFrame }`; `ChangedSentence = { sentence; fields: string[] }` (top-level fields other than `frames`, or `["sentence"]`). Sentences pair by position; frames as a multiset, exact matches first, then the rest by family and key. A changed frame also shows as `order` in `sentences`.
- **L1** (`evidence.ts`, `labels.ts`): `evidenceOf(path: FramePath): Evidence[]`, `Evidence = { channel?; strength?; source?: Term; hand?; sourceNumber?; likelihood?; numbers: Frame[]; whose: "speaker" | "holder"; holder?: Term; seam?: true; frame?: Frame; at: PathFrame; carried: boolean }`. `frameLabel(frame: Frame): string`; `FAMILY_LABELS: Readonly<Record<FrameFamily, string>>` (all 21 families). A stance number pairs with the nearest channel of the same owner before it (evidentiality.md#hand-depth). Reader findings: on a clause a seam's host channel is a sibling frame with `holderHost`, in `inner` only from `holderFrame`; the seam word is the speaker's channel (`whose: "speaker"`, `holder` names whose view); a carried channel's stance numbers are not on the path (the `carriedFrame` link carries only the channel and its source); `FramePath.via` does not say what boundary each nested reading sits behind, so holder reach uses `nestedKinds` and `crosses(kind, "holder", "nesting")`.
- **P1** (`src/interpret/fixtures/actions-wizard.txt`): 47 entries, labels `<verb>.<part>[-<what>]`, tags A `zwal`, O `dwol`, E `bwel`; a kind noun before a tag gives the kind that role takes.

### K1: standing

| Row | Key and values | Anchor | Sentence |
|---|---|---|---|
| denied: negation | none on the path; the claim verb is `list vul(…)`, polarity `joinSeries:u` at list reach | joins.md#negation-u | "To deny the event, the join goes on the verb" |
| denied: not yet | `overlay:phasal:th`, gloss not-yet | already-still-yet.md#stage-of-change | "the change is expected but has not come" |
| denied: bare never | `lexReading:restrictor` a/l, no `occasions` | restrictors.md#only-when-never-hal | "No occasion → empty closed list → *never*" |
| denied: no K | `joinSeries:u:kind` (inner `joinSeries:u`) | universals-domains.md#universals-domains-generics | "*No K* = `zul` + kind" |
| asked | `edge:force` e, `ask` yesNo / fillAsk | speech-moves.md#speech-act-statement-question-command | "`yel` question (yes/no and fill-in ask)" |
| directed | `edge:force` o / u | same | "`yol` command…, `yul` prohibition" |
| supposed: if / only if / iff | `overlay:clause_hinge:th`, gloss if / only-if / iff, `hosted` clause | causation.md#if | "None of the three claims that the condition is a fact." |
| supposed: NOTIONAL | `overlay:notional:th` | notional.md#notional-as-if-framing | "makes no claim that it happens" |
| conditional | the same hinge, on its own clause | causation.md#if | "whenever the condition holds, the outcome holds too" |
| possible | `overlay:may:th`; `lexReading:ability` (clause); `xFamily:ability` sits on the verb word, not the path | knowing.md#may, can-and-cant.md#ability | "claims neither that it happens nor why" |
| aimed | `overlay:want` / `plan` / `decision:th`, `overlay:attempt:h`; `thovam` (so-that) `hosted` | want-and-decide.md#want, try.md#trying, dependents.md#hinges | "no claim that the act happens"; "Unlike *because*, this doesn't claim the outcome happened" |
| former | `overlay:former_climate:h` FORMER (family residue); `overlay:phasal:h` no-longer | residue-and-former.md#former-climate | "you are not claiming it holds now"; "the state has stopped" |
| ruled | `wordFamily:say`: reach, part, answer, ending, source; `party` | permission-consent.md#say-words | "who has a say over an act and what they say" |
| scoped | restrictor with `occasions`, or ua/m, or -r; `joinSeries:ua` /m or with list items; `slot:newMember` plural x; `joinSeries:uo` | restrictors.md, joins.md#everything-ua | "`zuam` … as far as I know" |
| transparent | `edge:vocative`, `slot:th`, `lexReading:sake`, `overlay:mirative:th`, `hookJob:zone`, a second `edge:force`, phasal already / still, `overlay:residue:h`, restrictor ua/l with no occasions, `joinSeries:ua` /l with an empty list, `overlay:evidential:th` channel | contrary-to.md, mirative.md, more-turn-words.md#stacked-acts | "Azozon walks, contrary to my plan" |
| owners | sourced REPORTED: the channel with `hosted` thing; `xFamily:holder` with `party`; `unit:writingSpan` with `hosted` quote | evidentiality.md#source, holder.md#naming-a-holder, spans.md#writing | |

Every hinge frame carries the anchor `causation.md#if` whatever its gloss, so the hinge rows need anchors per gloss. `huvum … hwovol` reads as phase plus say: *no longer* composes with a say word. Not probed: CAUSE, fault, whereas, the result hinge, consent.

### K1: statement kinds

| Kind | Key and values | Anchor | Sentence |
|---|---|---|---|
| requirement | `wordFamily:say` (any answer or part) | permission-consent.md#say-words | "who has a say over an act and what they say" |
| norm | two `edge:force`, the first o, the second a (`yor yal` is r) | more-turn-words.md#stacked-acts | "`yol yal` gives an order and sounds like a statement of fact" |
| task | a single `edge:force` o | speech-moves.md#act-word-order | "`yol` command / instruction" |
| fact | `overlay:evidential:th` channel, no other force | evidentiality.md#evidentiality | |
| decision | `overlay:decision:th` | want-and-decide.md#decision-revisability | "the speaker has made a choice" |
| wish | `overlay:want:th` | want-and-decide.md#want | "the speaker wants the act" |
| question | `edge:force` e | questions.md#fill-ask | |
| scenario | `overlay:notional:th`, gloss NOTIONAL-rehearse | notional.md#follow-up-endings-notional | "`theyul` rehearse a possible scene to prepare for action" |

Nothing but the two `edge:force` frames marks a norm.

### W1: say precedence

Every say reading has key `wordFamily:say`, a `party` on `-m` and `bl-`, and no links; `Who` is `sp("<speaker>")`, `rules`, `unsaid` or the root.

| Case | Today: clashes / stands | Closest sentence | Decision 8 says |
|---|---|---|---|
| Same person `hwuvam` then `hwuvum` (and reverse) | clash; both undecided | #say-reach "cannot both allow and forbid" | later holds (withdrawal) |
| Rules `hwuval` / `hwuvul` | clash; both undecided | same | later holds |
| Two speakers, or `bl-` Alazun / Ahelan, grant vs ban | none; both in | "A different person … never clashes" | ban holds |
| `zazozon huvum vowurol hwuvam.` after a grant | second reading left out (`noRow overlay:phasal:h`); phase over say, no link | clause.md#which-covers-which | withdraws the grant |
| `zazozon vowurol hwuvam huvum.` | left out the same way; say over phase | same | not a withdrawal |
| `yol vowurol.` then `yul vowurol.` / `yul vezuvel.` / `yol huvum vowurol.` | `edge:force` left out (noRow) | speech-moves `yul` | not the solver's job |
| Rules' ban, person's grant (either order) | none; both in | "A ban takes permission away" (one source) | ban holds |
| Rules allow, person bans | none; both in | none | ban holds |
| Rules require, person bans | none; both in | none | requirement holds |
| Person requires, rules ban | none; both in | none | rules' ban holds |
| Two people, one requires, one bans | none; both in | none | not ordered |
| `hwovam` then `hwuvum`; `hwoval` / `hwuvul` | none; both in | "a standing permission … and a ban on this one walk together" | ban holds for this act |
| `hwuvar` vs `hwuvul`; `hwuvor` vs `hwuvum` | none; both in | `-r` "nobody said" | stated ban holds |
| `hwuvur` vs `hwuvam` / `hwuval`; `hwuvom` vs `hwuvur` | none; both in | `hwuvur`: "a *no* that nobody said aloud" | the tests conflict |
| `hwuvar` then `hwuvur` | clash; both undecided | none | later holds |
| `hwuvel` vs `hwuvul` | none | "the choice is left open" | not ordered |

Draft item 6 of [holders and say words](../../meta/solver.md#holders-and-say-words): "6. **Which say words clash, and which holds.** [the clash lines and the book clause stay as they are] Say words from different sources, reaches or endings never clash, but on a fitting act `sayStands(log, act)` ranks them (`permission-consent.md#say-precedence`, the anchor G1 writes). A later say with the opposite answer and the same `Who`, `Part`, `Reach` and `Ending` withdraws the earlier one, and so does the say repeated under `huvu-`. Then a ban beats a permission. Where a requirement meets a ban, the rules beat a person. A tacit say never outranks a stated one."

Draft rules (`every-program.ts`, cite `solver.md#holders-and-say-words`, `fits` forms as in row 6):

```
opp(a,u). opp(u,a). opp(o,u). opp(u,o).
withdrawn(I) :- fired(I, say(W,P,R,A,E,T)), fired(J, say(W,P,R,B,E,T)), opp(A,B), later(J,I).   % say.withdrawn
cand(I,A,W,E) :- fired(I, say(W,P,R,A,E,T)), ask(T), not withdrawn(I).
beats(J,I) :- cand(J,u,_,_), cand(I,a,_,_).                                % say.beats.ban
beats(J,I) :- cand(J,u,rules,_), cand(I,o,W,_), W != rules.                 % say.beats.rule
beats(J,I) :- cand(J,o,rules,_), cand(I,u,W,_), W != rules.
beaten(I) :- beats(J,I).   sayHolds(I) :- cand(I,_,_,_), not beaten(I).
```

Fixture entry for `solve-say.txt`: `@ p10` / `zazozon vowurol hwuvam blalazun.` / `= Alazun lets Azozon walk.`; with p2, `sayStands` gives p2, forbidden.

```ts
type SayStanding = { act: Term; fitting: SayEntry[]; withdrawn: { entry: SayEntry; by: string }[];
  holds: SayEntry[]; verdict: "allowed"|"forbidden"|"required"|"open"|"none"|"unsettled";
  test?: "withdrawn"|"ban"|"rule-over-person"|"stated-over-tacit"; readings: string[]; left: LeftOut[] };
type SayEntry = { reading: string; who: string; part: string; reach: string; answer: "a"|"u"|"o"|"e"; ending: "l"|"m"|"r"; to?: string };
```

Reader findings: withdrawing an order has no code (the solver leaves `edge:force` out); nothing links a withdrawal to the turn it withdraws, so the tie comes from `match()`.

### P1: action descriptions

Convention: **call** is the scenario kind `theyul` (`notional overlay:notional:th`; the role kind reads as `binder slot:newMember` hosting the kind noun); **needs** `thebem blarl` (`hinge overlay:clause_hinge:th`); **gives** `thewom thohem blarl` (`hinge overlay:cause:th` and `overlay:clause_hinge:th`, both hosting the clause); **yields** the question kind, `yel` plus a blank (`force edge:force`; the blank as `d blank dar`, `pred blank gar`, or `el of blank bar`). Ageben's *tell* is the talk handler's root (`v:tell`), so talk is described as `tell.*`.

| verb | call | needs | gives | yields |
|---|---|---|---|---|
| see | `zanozal zwal (dwol) vayebel` | none | none | `yel dar zwal vayebel`; `yel gar zwol` |
| find | `zanozal zwal dwol vumewel` | knows O if hidden; carries a magnifier if small | A knows O; A sees O | `yel el bar zwal dwol vumewel` |
| tell | `zwal vezuyol bwel`, plus `darl …` and `dorl …` | none | E hears A (`vebal`) | `yel dar zwel vezuyol bwal` |
| pay | `zwal daral varal banozal bwel` | A holds money; E is an animal | E holds the money | as tell |
| carry | `zwal dwol velobal` | O is not an animal; O is not big | A holds O | none |
| go | `zanozal zwal vavobol oel burahal bwel` | the door is open | A is in E (`zwal al bwel`) | `yel dar zwal vayebel` |
| open | `zwal dwol vohel`; `dwol vohel` | O can open (`vohexal`); O is not open | O is open (`gowobam`) | `yel dar zwal vayebel al bwol` |
| eat | `zanozal zwal dwol vozedal` | O can be eaten (`vozedaxal`) | O does not exist (`vuzuvem vul`) | none |
| burn | `zwal dwol vavulul`; `dwol vavulul` | O can burn; not an animal; not burning | O burns | none |
| give | `zwal dwol vewal beyel bwel` | A holds O | E holds O | as tell |

Gaps (no form invented): *O is no longer hidden* (a denied predicate as main clause under a hinge parses as a short reply; written as "that makes A see O"); *the door between here and E* (nothing ties the door to the path); *E is not A* (give); *not needed by a quest* (eat; host policy); the pay and give "thanks" approximated as "What does E tell A?"; a talk recipient approximated by the kind `beyel` (person), animate by `banozal`; carry's "already holds O" and "held by someone else". A second hinge nests inside the first's clause in find.needs, equal in plain logic to the intended reading. Open for C1: whether the role kind comes from `binder slot:newMember` or from the tag link's `tagged` term.

### Answers

The user's decisions of 2026-12-07 on the phase 1 blocking decisions, from the story's body:

1. **Say row text** (item 6 of `solver.md#holders-and-say-words`): W1's draft, confirmed as amended by answers 2 to 6.
2. **Withdrawal under *no longer*:** a solver pair row for a phase word over a say word, where only `huvu-` writes a withdrawal (`zazozon huvum vowurol hwuvam.` withdraws an earlier grant; say over phase does not). `huvur` (*paused*) does not withdraw. `sayStands` reads only the rules, never the frames itself.
3. **Tacit against stated:** the tacit clause applies first: a tacit say (`-r`) counts only when no stated say fits the act, before any other test.
4. **One source bans, then grants:** withdrawal comes before ranking, so the later grant withdraws the ban.
5. **One person requires, another person bans:** the ban wins (fails closed).
6. **An `e` say (`hwuvel`):** counts as a permission against a ban (so the ban beats it) and stays unranked against a requirement.
7. **Hinge standing:** follow the pages: the conditions of because, only-because and although are transparent; even-if's condition is supposed; the outcomes of because, although, so-that and even-if are transparent (if / only if / iff and NOTIONAL stay *supposed*, as K1's table has them).
8. **Negation:** `standingOf` also reads the claim's verb term (verb `vul` is denied; verb-internal ability is possible), and standalone `/th/` joins (`thul`) are transparent.
9. **First-mention noun:** a singular `slot:newMember` is transparent; a plural or numbered one is scoped.
10. **Bare `ham`** is scoped, like `zuam`; `zexual blezahol` (a hook-narrowed closed universal) is transparent.
11. **Kinds the list leaves out:** a plain statement with no channel is `fact`; MAY, plan, attempt, `theyur` and `theyum` are `other`; where two kinds' frames meet in one reading, the order is force (question, norm, task), then say (requirement), decision or want, rehearse (scenario), and fact last.

## Open decisions
<a id="open-decisions"></a>

1. **Where the precedence rules live** (autonomous, code shape). `translate.ts` is at 1,466 lines and `sayRules` sits in it. **Recommendation:** R1 moves `sayRules` to the new `solve-say.ts` with `npm run move-decl` before adding to it.
