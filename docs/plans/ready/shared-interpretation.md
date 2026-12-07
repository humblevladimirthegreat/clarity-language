# Shared interpretation: one home for what a frame or a root means to a tool

**Status:** READY, 2026-12-07; planned by the run queue. **P1** done 2026-12-07 (A1, E1, L1, P1 merged; full verify PASS, 0 new). **P2** done 2026-12-07 (S1, S2, R1, F1, G1 merged, Y1's style tail; R1 and S1 each needed continuation workers; registry edits, test-doc-reads and page-readers committed; round-trip ok 2340 → 2340; full verify PASS, 0 new). The user's answers on the P1 blocking decisions are carried out (story `shared-interpretation.md`, 2026-12-07). Settled 2026-12-07 (autonomous): a stance number pairs with the nearest channel of the same owner before it (evidentiality.md#hand-depth, medium); a closed binder join is labelled *list* beside *open list* (medium); action descriptions take the scenario kind `theyul` for the call (medium); no *tell* handler: talk is described as `tell.*` (high); of two act words the first is the kind's act (more-turn-words.md#stacked-acts, high); `sayRules` lives in `translate-helpers.ts`, not `solve-say.ts`, to keep `translate` free of a load-time cycle (code shape, high); the outcome of only-because and the quote's telling are transparent (answer 7, medium); `a` and `e` holding together give `allowed` (answer 6, medium); `huvul` withdraws like `huvum` (answer 2, high); frames with no standing row stay `unclassified` (high). **Decided by agent:** 2026-12-07, a lone `yul` is the kind *task* and `yul yal` a *norm* (more-turn-words.md's stacked-acts table puts `yul yal` beside `yol yal`), medium, not flagged, `90d4784ca`; 2026-12-07, only the speaker who gave an order withdraws it with a later *don't*, and only toward the same named listener, medium, not flagged, `df8531962`. Next: P3.

**Epic:** `shared-interpretation.md` (all of it): the async loop, the diff of readings, evidence and labels, standing, statement kinds, say standing with the precedence rule, in force, action descriptions, the meta notes, and the rewrite of the four epics, their plans and the eight ideas that would have decided these themselves. Nothing is handed back.

**Related:** [interpreter.md](../../meta/interpreter.md), [solver.md](../../meta/solver.md), [wizard-game.md](../../meta/wizard-game.md), [permission-consent.md](../../grammar/intermediate/permission-consent.md); code `src/interpret/run.ts`, `src/interpret/host.ts`, `src/interpret/match.ts`, `src/interpret/equal.ts`, `src/interpret/inspect-notes.ts`, `src/interpret/translate.ts`, `src/grammar/every-program.ts`, `src/game/engine.ts`, `src/game/verbs.ts`, `docs/grammar/.vitepress/components/WizardSandbox.vue`.

**Depends on:** none. **Order:** the stories `ageben-spec.md`, `who-knows-what.md`, `bounded-evaluator.md` and `mind-map-view.md` wait for this one (their `after`); phase 3 rewrites their epics and plans.

## Implementation plan

Three phases (P1 and P2 done), each one wave of units in their own worktrees ([step 9](../../meta/procedures/conducting.md#running-with-subagents)) and a tail. At the end of each phase, and if the user says to stop partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Each unit is briefed from earlier units' results as [Findings](#findings) holds them (exported names and signatures, K1's, W1's and P1's tables, the user's answers), never from their reports or diffs.

Surveyed on this worktree's fork of `main` (`588d79d2a`), 2026-12-07. Before briefing a code unit, the conductor checks its **May edit** list with `npm run -s deps -- --importers FILE` on each existing file it edits.

### Phases

- **P3 Action descriptions, the meta notes, the rewrites.** Units: C1, M1, N1, N2, N3, N4, N5, N6. Tail: V1 (audit). C1 adds `actions.ts`; M1 edits the three meta notes; each N unit holds its own epic, plan and idea files. No file is shared. M1 and the N units name C1's exports as this plan fixes them (`readActions`, `ActionRecord`), not from C1's report; if C1 reports other names, the conductor corrects them after the merge. This is the last phase; the plan then lands.

**The style pass is done.** Phase 2's tail (Y1) was the plan's one style pass over its only grammar prose; phase 3 edits none, and its tail is V1's audit.

### Units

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
> - Never change a form or what the parser accepts. No unit writes grammar prose.
> - Everything here reads readings: `FramePath`, frame `values`, `party`, `content`, `hosted`, links. Never walk the parse tree or the resolve records. A value a reading does not carry is a reader finding to report, never a local walker.
> - A table that says what a frame does is a const with a grammar anchor per row, as `PASS_THROUGH` in `host.ts`. No host widens it. A row no page states is reported as an open decision, never written.
> - Standing: an empty path is asserted; `denied` flips; any other mode is not committed; an owner step hands the rest to that owner; an unsettled pair or an unrowed frame is never asserted.
> - *The same act* is `match()`; *the same reading* is `equal.ts`. Add no third comparison.
> > - Never trust a form from memory. Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call (`--at <page>#<id>` on a stage page); see readings with `npm run -s reading -- --file <f>` in one call; solver probes in one `npm run -s reading -- probe <f>` file. Use `--llm-prompt` only when a reading leaves a meaning in doubt. Re-probe only surprises.
> - Engine checks, for a unit that edits an existing file under `src/interpret/` or `src/game/`: `npm run engine-diff -- --save --reuse` before your first edit (not `--save`: the worktree already holds the record saved on its fork commit), and `npm run engine-diff -- --diff` after it, in the foreground after `npm run verify -- --changed`, never in the background with a wait loop. No unit may change engine output; report any difference as a finding. A unit that edits `translate.ts` or adds doc examples runs `npm run round-trip -- --check` once, which says whether the change raised the ratchet and writes nothing.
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
- **After the merge**, in the order of [commits](../../meta/procedures/conducting.md#commits): the registry edits the units report (`src/interpret/browser.ts` re-exports of each new export, `scripts/page-readers.ts` entries for a new file that names a grammar path, `npm run test-doc-reads -- --write FILE…` for each new test that reads a doc, and in phase 3 the `AGENTS.md` row from M1); the tail; the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check); `npm run unit-worktree -- remove` for every unit, so no unit worktree is left (the last story's retro: a check run beside a live worktree skips the doc-reading tests); then one full `npm run verify` against the phase's baseline. It runs the build and the tests; don't run `npm run build` or `npm test` before or after it.
- **The final check** is phase 3's full `npm run verify`, which passes against the phase's baseline with nothing on a **generate** row.
- **Style:** done in phase 2 (Y1); phase 3 writes no grammar prose.
- No recall check: no unit edits `say-*.md`, `english.md` or `src/english-helper/`. No checkpoint work.

### Commits

One commit per unit after its check, made by the conductor; V1 makes none. Phase 3: C1, M1, N1 to N6, the registry and `AGENTS.md` edits, V1's fixes if any, the landing ([when a plan lands](../../meta/procedures/conducting.md#consolidate)): eleven or twelve. A `test-doc-reads --write` commit adds one where it writes. Messages start `shared-interpretation A1:` (and so on; `shared-interpretation phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line.

## Findings
<a id="findings"></a>

Kept up to date at each consolidation. The user's answers on the phase 1 decisions are in the story's body (`shared-interpretation.md` under `docs/backlog/stories/`) and are carried out in the code above.

### Exports (phase 1)

- **A1** (`run.ts`, `host.ts`, `src/game/engine.ts`): `Host.verdict?: (question: Reading, matches: Match[], held: Held[]) => Verdict | Promise<Verdict>` (every other `Host` member synchronous); `export async function run<E>(text: string, session: Session<E>): Promise<TurnResult>` (the private `question` is async, readings awaited in order; `defaultVerdict` synchronous); `Engine.turn(input: string): Promise<TurnResult>` (`runTurn`, `perform` async; the game host's `verdict` synchronous); `WizardSandbox.vue` `start(replay)` and `send(text)` return `Promise<void>` through one `serial()` queue.
- **E1** (`equal.ts`): `diffCanonical(a: CanonicalReadings, b: CanonicalReadings): ReadingsDiff`. `ReadingsDiff = EqualResult & { missing: DiffFrame[]; extra: DiffFrame[]; changed: ChangedFrame[]; sentences: ChangedSentence[] }` (`verdict` and `pairs` from `compareCanonical`). `DiffFrame = { sentence: number; family; key; values; party?; frame: string }` (`frame` is the canonical frame's JSON); `ChangedFrame = { sentence; family; key; fields: string[]; a: DiffFrame; b: DiffFrame }`; `ChangedSentence = { sentence; fields: string[] }` (top-level fields other than `frames`, or `["sentence"]`). Sentences pair by position; frames as a multiset, exact matches first, then the rest by family and key. A changed frame also shows as `order` in `sentences`.
- **L1** (`evidence.ts`, `labels.ts`): `evidenceOf(path: FramePath): Evidence[]`, `Evidence = { channel?; strength?; source?: Term; hand?; sourceNumber?; likelihood?; numbers: Frame[]; whose: "speaker" | "holder"; holder?: Term; seam?: true; frame?: Frame; at: PathFrame; carried: boolean }`. `frameLabel(frame: Frame): string`; `FAMILY_LABELS: Readonly<Record<FrameFamily, string>>` (all 21 families). A stance number pairs with the nearest channel of the same owner before it (evidentiality.md#hand-depth). Reader findings: on a clause a seam's host channel is a sibling frame with `holderHost`, in `inner` only from `holderFrame`; the seam word is the speaker's channel (`whose: "speaker"`, `holder` names whose view); a carried channel's stance numbers are not on the path (the `carriedFrame` link carries only the channel and its source); `FramePath.via` does not say what boundary each nested reading sits behind, so holder reach uses `nestedKinds` and `crosses(kind, "holder", "nesting")`.
- **P1** (`src/interpret/fixtures/actions-wizard.txt`): 47 entries, labels `<verb>.<part>[-<what>]`, tags A `zwal`, O `dwol`, E `bwel`; a kind noun before a tag gives the kind that role takes.

### Exports (phase 2)

- **S1** (`src/interpret/standing.ts`; `run.ts` imports `plain` from it): `type Mode` (10 modes); `OwnerKind = "told" | "view"`; `Place = "own" | "content"`; `StandingRow = { name; family; key?; place?; when?(frame, reading); does: Mode | OwnerKind | "transparent"; anchors; why }`; `STANDING: readonly StandingRow[]`; `NO_ROW: Partial<Record<FrameFamily, string>>` (`unknown`, `bar`); `standingRow(frame, reading, place = "own")`; `Step` = `mode` {mode, frame, reading, row} | `owner` {owner, party?, frame, reading, row} | `unclassified` {frame, reading, place} | `unsettled` {pair}; `standingOf(path: FramePath): Step[]`; `Owner = { kind: OwnerKind; party?: Term; frame?: Frame }`; `commitment(steps, owner?)` → `{value:"yes"}` | `{value:"denial", by}` | `{value:"no", why: "mode"|"owner"|"unsettled"|"unclassified"|"absent", step?, pair?}`; `plain(match)`: no switch, no unsettled pair, no step. `standingOf` reads the claim's reading's frames in `reading.order`, then the verb term (`vul` denied, verb-internal ability possible); the frame the next reading hangs from in its `content` place; a holder reaches in only across boundaries that let a holder through, other outer frames only across those that let outer frames through. The new `plain` counts a channel, RESIDUE, *still*, *always*, `thul`, a closed *every K*, a quote's telling and MIRATIVE, and no longer counts a logged command or question; engine output did not change.
- **S2** (`src/interpret/kinds.ts`): `StatementKind = "question"|"norm"|"task"|"requirement"|"decision"|"wish"|"scenario"|"fact"|"other"`; `statementKind(reading: Reading): StatementKind[]`, every kind that fits in answer 11's order, never empty (`["other"]`); `KIND_ROWS`, `KindRow`, `KindInput = { forces; frames }`; `NOT_STATED`, `notStated(frame)` (MAY, plan, attempt, NOTIONAL other than rehearse: they stop `fact` only).
- **F1** (`src/interpret/in-force.ts`): `inForce(log, pick, options?): Reading[]`; `inForceReport(log, pick, options?)` → `{ inForce; withdrawn: Withdrawal[]; unplaced }`; `Withdrawal = { reading; turn; by; byTurn; form: "opposite" | "noLonger" }`; `InForceOptions = { referent? }`; `WITHDRAWALS` (anchored rows: `edge:force` o/u, `wordFamily:say` a/u and o/u, `overlay:phasal:h` no-longer and no-longer.lasting). A withdrawing reading must hold only its move frames; one with more (a call, say) withdraws nothing, and its target is listed in `unplaced`.
- **R1** (`src/interpret/solve-say.ts`, `solve-browser.ts`): `sayStands(log, act: Reading | Claim, options?): Promise<SayStanding>`; types `SayEntry`, `SayStanding`, `SayVerdict`, `SayTest`. Rules `SAY_RANK` (rows `say.at` … `say.holds` in `every-program.ts`) and `sayRules` in `translate-helpers.ts`; the pair exception `phase.no-longer` over `say` in `src/grammar/residue/phase.ts` writes `nolonger(say(..))` (`huvur` and say over phase: no row). Item 6 of `solver.md#holders-and-say-words` holds the amended row text; the clash rule is unchanged and `sayStands` ranks on top of it. Unsettled pairs: rules vs rules with different reach, `e` against `o`.
- **G1** wrote `permission-consent.md#say-precedence` inside #say-reach. All new exports are re-exported from `src/interpret/browser.ts`.
- **Known gaps** (for M1's notes and the N rewrites, not to fix here): a clause nested in a claim term or detail (object or relative clause) gets no standing step; frames inside a list or bar never reach the path; the keys with no standing row stay `unclassified` (greetings, `ask:*`, every `:w` overlay, `clause_hinge:g` / `:h`, `cause:th`, `lexReading:number:th`, the standalone stance joins other than `thul`, `polarity:joinSeries:ue`, CAUSE, whereas, the result hinge); a command's addressee is not in its claim; nothing links a withdrawal to what it withdraws. `ageben-spec.md`'s mapping table (line 75) cites `questions#fill-ask`, which is no id: N1 fixes it to `questions.md#question`.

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

## Open decisions
<a id="open-decisions"></a>

None open.
