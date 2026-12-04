# A bounded evaluator: running commands the grammar composes

**Status:** READY, 2026-12-02.

**Proposal:** `bounded-evaluator.md` (all of it).

**Depends on:** nothing unlanded. **Order:** `reading-realizer.md` (in progress) also edits `reply.ts`, `log.ts` and `src/game/host.ts` (kind switches only), and `who-knows-what.md` (ready) edits the `Turn` type in `log.ts`; this plan edits other parts of those files, and each phase's rebase handles the rest. `grammar-newcomer-rewrite.md` (in progress) rewrites `causation.md`, `clause-sequence.md`, `joins.md` and `restrictors.md`; U1 and U7 add their sentences to whatever text those pages hold when the phase starts.

## Implementation plan

The work runs through subagents in four phases. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends. Each unit is one item, briefed from earlier units' results (the evaluator's exported API, the step result shape, U3's table), not from their reports or diffs. The design is the proposal's, `bounded-evaluator.md`: each unit cites the sections it builds.

Before briefing U2, U4, U6 and U9, the orchestrator runs one `node scripts/reading.mjs probe` file over 5 to 10 of the unit's sample commands ([step 16](../../meta/procedures/conducting.md#running-with-subagents)) and pastes the compact result into the brief: the frame keys, where `claim.clauses` and `content` sit, and the links. Before each code brief, it also checks the May-edit list with `npm run -s deps -- --importers FILE` on each file the unit edits.

### Phases

- **Phase 1, evaluator core, run meanings, standing-order check.** Wave: U1, U2, U3. After the merge, O1 (orchestrator). U1 edits three grammar pages, U2 edits `src/interpret/`, U3 edits nothing, so no file is shared; none needs another's output, since the run meanings are settled in the proposal and U3 reads only the existing reader. The walk's rows for this phase: *if* and *only if*, `xan`, `xen`. The phase ends here because phase 2 builds on U2's API, and a U3 finding that a settled form does not read as decision 9 assumes is a stop-and-alert finding the user sees before phase 3.
- **Phase 2, universals, pointing back, other joins, wizard proof.** Wave: U4, U5. After the merge, O2. U4 edits `src/interpret/`, U5 edits `src/game/` and `wizard-game.md`; U5 tests only phase 1's constructions, so it needs nothing from U4. The walk's rows for this phase: closed *every K*, pointing back, `xam`, `xun`, `xel`, and-list in one role.
- **Phase 3, standing orders.** Wave: U6, U7, U8. After the merge, O3. U6 edits `src/interpret/` (new `standing.ts`), U7 edits grammar pages, U8 edits `src/game/compose.test.ts` and the game host; U8 tests phase 2's constructions, so it needs nothing from U6, and decision 9 settles U7's meaning, so it needs nothing from U6's code. The walk's standing-order row, built from decision 9's forms, without cascades. The phase ends here because phase 4 builds on U6's firing result.
- **Phase 4, cascades, the wizard's standing orders.** Wave: U9, U10. Cascades, the last bullet of the proposal's standing orders. After the merge, O4, then the plan's landing (O4's second commit). Tail: S1, only if `grammar-newcomer-rewrite.md` has landed by then (see [gates](#gates)). U9 edits `standing.ts`, `reply.ts` and their tests, U10 edits `src/game/`; U10 shows replies through the engine's generic reply line, so it needs none of U9's new shapes.

### Units

**U1 Run meanings on the grammar pages.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State each settled reading from the proposal's design authority (`bounded-evaluator.md#design-authority`, the first five bullets) on its page, in a sentence or two, next to where the page already speaks of commands. On `causation.md`, after the paragraph that says an *if* hinge on a command limits the instruction ([if](/causation#if)): the condition is checked when the command is carried out, nothing happens if it doesn't hold or can't be told, and the command doesn't wait for it; the same for *only if* if that section shows a command. On `clause-sequence.md`, after the command example (`yol vehohel xan vowurol.`): steps in the order told, a step that can't be done stops the later ones, and with `xen` the backup is done when the step before can't be done or its condition can't be told; add one command example with `xen` if the page has none; after `xun` in a command, the later clause is a *don't*. On `joins.md`, near [new member in a command](/joins#new-member-in-a-command) or [everything](/joins#everything-ua), whichever already shows a command: a closed *every K* in a command covers each K there is when the command is given, and an and-list in one role is done for each member in the order told; in [clause joins](/joins#clause-joins): `xam` steps in a command are done in the order told, and with `xel` the listener does the first one that can be done. The group-acting-together exception goes only where [collectives](/collectives) is already taught: `joins.md` is beginner, so it never links forward to it. Never mention the evaluator, the loop, or hosts: the page says what the command means. Check every new example with `node scripts/parse.mjs --check-lexicon … --at <page>#<id>` in one call, and run `npm run round-trip -- --check` once before the report. Self-check the new sentences against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/beginner/joins.md` (the command paragraphs only; never a Practice section).

**U2 Evaluator core.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Today: `run.test.ts`, *a sake or feeling word on the clause … under a condition it is still beyond*, `y-command | v-sit | th-physical-met-for-a-while | [th-if | bl-that-clause] | z-Abodun | v-departure` → `beyond`, `frame` part `hinge`. Build where it sits (`bounded-evaluator.md#where-it-sits`) and the walk's *if* / *only if*, `xan` and `xen` rows, with its outcomes, step results and dry run (`bounded-evaluator.md#the-walk`): `COMPOSES` in `host.ts` (rows for the *if* and *only if* `/th/` hinges, anchored to [if](/causation#if) and [only if](/causation#only-if), in the pass-through rows' anchor format), with its anchor test; `src/interpret/evaluate.ts` exporting `evaluate` (runs a command reading, returns step results) and `plan` (the dry run); in `run.ts`, `beyondBefore` lets a command through when its frames are each on `PASS_THROUGH` or `COMPOSES` and its clause join is `xan` or `xen`, and `command()` hands such a reading to `evaluate`. A prohibition with any `COMPOSES` frame or clause join stays `beyond` (`bounded-evaluator.md#non-goals`); a condition that is a hosted noun stays `beyond` with its part named. Add `steps` to `TurnResult` and the walk's outcomes; add the `stepRefused` reply shape and draft to `reply.ts`, checked to parse. Ask a condition through the same `ask` / `holds` / verdict path `question()` uses; split a shared helper out of `question()` rather than copying it. Update the run tests and the loop probe rows that a conditional command or a clause sequence on a command now changes. Tests in `src/interpret/evaluate.test.ts` with the toy host: a condition yes / no / can't say; a sequence of three with the middle one refused; `xen` catching a refusal and a can't-say condition; `xen` not catching `beyond`; a conditional prohibition `beyond`; `plan` for each, with no handler or `holds` call. Report the exported names and signatures, and the `steps` entry shape, for U4, U5 and U6.
**May edit:** `src/interpret/evaluate.ts`, `src/interpret/evaluate.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/host.ts`, `src/interpret/reply.ts`, `src/interpret/reply.test.ts`.

**U3 Check: standing-order forms.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Confirm that the forms decision 9 (`bounded-evaluator.md#decisions`) settles read the way it assumes, so U6 and U7 are briefed from real shapes. Read [restrictors](/restrictors), [occasions](/more-occasions) (a whole sentence as the occasion), [if](/causation#if), [usually vs must](/usually-vs-must#how-things-work) and [no longer](/already-still-yet#stage-of-change), by heading and slice. In one batched `npm run -s reading -- --file` run, probe commands under: bare `hual`; `hual` with exceptions; listed occasions with `hal`, `ham` and `hael`; an `/h/` time hinge with `blarl` (*when the guard leaves, open the door*); an *if* hinge with `hual` on the clause; and the withdrawals (a later prohibition of the same act; the same order under *no longer*; a stand-in pointing back to the order under *no longer*). For each: does it parse, its frame keys, where the trigger sits (`occasions`, `content`), which link ties a withdrawal to its order, and the grammar sentence closest to what it means on a command. Report a table, at most 500 words. A form that does not parse, or reads in a way decision 9 does not fit (an *if* under `hual` that scopes the other way, a withdrawal with no link to its order), is a stop-and-alert finding: report it with the sentence and output, and propose nothing.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge, add a *Composing commands* section to `docs/meta/interpreter.md` under *The loop*, after *Pass-through list*: the `COMPOSES` table, the walk's phase 1 rows, outcomes, step results, the dry run, and why a `beyond` never runs a backup. Update the dispatch table's command row, step 2 of *A turn, in order*, and *What the loop probe settled* (a hinge on a command now runs). In `AGENTS.md`, add *composing commands* to the `interpreter.md` row. Copy U3's table into this plan, as a paragraph after U3's, for U6's and U7's briefs. One commit.
**May edit:** `docs/meta/interpreter.md`, `AGENTS.md` (that row), this plan.

**U4 Universals, pointing back, other joins.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Today: `run.test.ts`, *a universal stays beyond, names the binder, calls no handler*, `y-command | v-open | [d-everything | g-box]` → `beyond`, `frame` part `binder`. (1) The closed *every K* row of the walk (`bounded-evaluator.md#the-walk`): a `COMPOSES` row for the closed `zual` binder with a kind, anchored to [everything](/joins#everything-ua), in the pass-through rows' anchor format; `refer` on the universal's kind gives the set (a `several` here is the set, not *which one?*), leftovers each referred and removed; the body runs once per member, set fixed at the start. (2) Pointing back: the evaluator keeps the turn's referred terms; a role whose term the reader links to one of them (an `AnaphorBind`, `lexReading:standInBack`, `anaphor:tag` inside an *every* body) takes that entity. A form the reader does not link is a reader finding to report, not a rule to add. (3) Decision 10's rows of the walk (`bounded-evaluator.md#decisions`): `xam`, `xun` (the later member a prohibition step), `xel` and an and-list in one role, anchored to [clause joins](/joins#clause-joins), [clause sequence](/clause-sequence#clause-sequence) and [and-lists](/joins#and-lists-a) (check the id with `npm run page-refs`), and an and-list the reader marks collective staying `beyond`. Update `STILL_BEYOND` in `run.test.ts` (the universal and the and-list now run). Tests in `evaluate.test.ts`: every over three, over none (`ok`, nothing done), with a leftover, with a refused member mid-way; *take a book, then open it* binding the same entity; a bound tag per member; `xam` in text order; `xun` calling the handler with `prohibition: true`; `xel` moving on after a refusal; an and-list over two, and a collective one `beyond`; `plan` listing one call per member.
**May edit:** `src/interpret/evaluate.ts`, `src/interpret/evaluate.test.ts`, `src/interpret/host.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`.

**U5 Wizard: composed commands.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Today: `engine.test.ts`, *grammar the engine cannot read yet is beyond the game*; a conditional command to the guard is `beyond`. The engine shows a composed command's `steps` and its `stepRefused` and *can't say* replies as game lines, using U2's step shape. Give the game host a `holds` for the world states a condition asks about (an object's `state`, as the engine already keeps it) if it has none. Tests in a new `src/game/compose.test.ts`, with off-script lines to a called character: a command under *if* that runs, one whose condition is false, one the world can't tell; a three-step sequence; a sequence whose middle step is refused (the first step's effect stays); a `xen` backup after a refusal. Add a paragraph to `wizard-game.md` on what the engine shows for a composed command.
**May edit:** `src/game/engine.ts`, `src/game/types.ts`, `src/game/host.ts`, `src/game/compose.test.ts`, `docs/meta/wizard-game.md`.

**O2 Meta note, second part** (*orchestrator*).
After the merge, add to *Composing commands*: the *every* row, pointing back, and decision 10's rows. One commit.
**May edit:** `docs/meta/interpreter.md` (that section).

**U6 Standing orders.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per decision 9 (`bounded-evaluator.md#decisions`) and standing orders (`bounded-evaluator.md#standing-orders`), with U3's table of shapes in the brief, without cascades: `COMPOSES` rows for the standing forms (anchored to [restrictors](/restrictors) and [occasions](/more-occasions#occasions-vs-a-dependent-when)); the log holds a standing command (its reading, speaker and addressee); `src/interpret/standing.ts` lists the orders in force from the log, asks each trigger after every turn that is not `parse` or `beyond`, keeps the last answer per order on the session, and fires per the trigger rule; a firing runs through `evaluate`, and `TurnResult` gains `firings` (order, steps). A time-hinge order withdrawn once it fires; withdrawal by a later prohibition of the same act and by the order under *no longer*, through the link U3 names. One round of firings per turn: a firing's effects do not fire another order until U9. Tests in `src/interpret/standing.test.ts`: an order given and not run at once; fired when its trigger comes true, not again while it stays true, again after it goes false and true; a bare `hual` running after each turn; a time-hinge order firing once; withdrawn by each form; an order whose step is refused; `plan` on a standing order.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/log.ts`, `src/interpret/host.ts`, `src/interpret/evaluate.ts`.

**U7 Standing orders on the grammar pages.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State the last two bullets of the proposal's design authority (`bounded-evaluator.md#design-authority`) on their pages, with U3's table in the brief: on `restrictors.md`, a command with a restrictor stands and is done each time its occasion comes, a bare `hual` again and again; on `more-occasions.md` (a whole sentence as the occasion), an *if* hinge under `hual` on a command is done each time the condition comes true, and an `/h/` time hinge on a command waits and is done once when the time comes; on `already-still-yet.md` ([no longer](/already-still-yet#stage-of-change)), an order said again under *no longer* ends it; on `speech-moves.md` (speech acts), a later *don't* of the same act ends a standing order. Each page states only what its own band allows: `restrictors.md`, `already-still-yet.md` and `speech-moves.md` are beginner and never link forward to `more-occasions.md`. Same rules as U1: say what the command means, never the evaluator; examples checked with `--check-lexicon … --at`; `npm run round-trip -- --check` once; self-check against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/grammar/beginner/restrictors.md`, `docs/grammar/intermediate/more-occasions.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/beginner/speech-moves.md` (the command paragraphs only; never a Practice section).

**U8 Wizard: every and pointing back.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Add to `src/game/compose.test.ts`: *take every book*, over the books in the scene; *every book but one* with a leftover; *take a book, then open it*. Make the game host's `refer` give the set for a universal's kind if it does not.
**May edit:** `src/game/compose.test.ts`, `src/game/host.ts`.

**O3 Meta note, third part** (*orchestrator*).
After the merge, add *Standing orders* to `interpreter.md`'s *Composing commands*: the forms, the trigger rule, where the last answer lives, firings, withdrawal; and to *The log*, that a standing command is the one command it holds. One commit.
**May edit:** `docs/meta/interpreter.md`.

**U9 Cascades.**
Agent `proposal-worker`, `model: opus`, effort `high`.
The cascade bullet of standing orders (`bounded-evaluator.md#standing-orders`): rounds of firings within a turn until none fires; stop before a repeated (order, referents) pair with a `standingLoop` reply naming the orders in the cycle; `MAX_FIRINGS = 32` per turn with a `firingCap` reply; both replies as morph-gloss drafts checked to parse. Tests: two orders that chain (the second fires in the same turn); a toggle pair stopped as a loop, with the steps run before the stop kept; an order that creates a new referent each firing stopped by the cap; one order firing for three different referents, not a loop.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/reply.ts`, `src/interpret/reply.test.ts`.

**U10 Wizard: lasting enchantments.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
The engine shows a turn's `firings` as game lines, and every reply through its generic reply line. Tests in `compose.test.ts`: a standing order given to a character fires when the world changes on a later turn; one withdrawn does not; a refused firing step shows its reply. Add a paragraph to `wizard-game.md`.
**May edit:** `src/game/engine.ts`, `src/game/types.ts`, `src/game/host.ts`, `src/game/compose.test.ts`, `docs/meta/wizard-game.md`.

**O4 Meta note, last part** (*orchestrator*).
After the merge, add cascades, the loop stop and the cap (with why the cap guarantees the end and the loop stop only explains it, decision 6, `bounded-evaluator.md#decisions`) to `interpreter.md`. Then land the plan: add *plan `bounded-evaluator.md` landed <date>* to the proposal's Status line, delete this plan and its run state, and delete the proposal, since nothing of it is left unplanned. One commit each.
**May edit:** `docs/meta/interpreter.md`, this plan, the proposal.

**S1 Style gate** (tail of phase 4, only if `grammar-newcomer-rewrite.md` has landed).
Agent `style-editor`, `model: fable`, effort `high`.
Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this plan's first.
**May edit:** the sections on that list.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. Never change a form or what the parser accepts. A grammar unit states only the readings its brief gives.
> - The evaluator calls only `refer`, the yes / no question path (`ask`, `holds`, verdict) and `handler`; the dry run calls only `refer`. It never walks the parse tree: it reads `claim.clauses`, a frame's `content` and `occasions`, and links. A missing field is a reader finding to report, never a local walker.
> - `COMPOSES` is a const beside `PASS_THROUGH` in `host.ts`; every row cites its grammar section. No host widens it; `accepts` only narrows.
> - Bounded: no recursion, a loop only over a set fixed when the command starts, firings capped per turn. A `beyond` is found before anything runs and never runs a backup. Prohibitions with a composing construction stay `beyond`.
> - Each handler call goes through the host alone. Steps already run stay done.
> - Replies are morph-gloss drafts that `reply.ts` spells and checks; never write an Ageben string by hand.
> - Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call (`--at <page>#<id>` for a stage-page example); see readings with `npm run -s reading -- --file <f>` in one call. Use `parse.mjs --llm-prompt` only when a reading leaves a meaning in doubt. Probe in batches; re-probe only surprises.
> - Units that add doc examples run `npm run round-trip -- --check` once before the report; it writes nothing.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need. Source files: about 800 lines soft, 1500 a ceiling that warns; split with `npm run move-decl`.
> - Scripted edits go in a file under `tmp/scratch/`, never inline (`node -e`, heredoc to an interpreter).
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`.
> - Reserved (the orchestrator's): `docs/meta/interpreter.md`, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, this plan, its proposal, and every file on another wave unit's list.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any table the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures later units use), **reader findings** (a missing field or link, each with its sentence), **verify** line, **round-trip** line if run, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each wave unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After the merge: `npm run cheat-sheet-blocks -- --write` (committed alone, if it writes anything), the orchestrator part (O1 to O4), `npm run round-trip -- --lower` in phases 1 and 3 (U1 and U7 add examples), the tail if any, the [rebase onto `main`](../../meta/procedures/conducting.md#rebase-before-the-final-check), then one full `npm run verify` against the phase's baseline. A new test that reads a doc is recorded with `npm run test-doc-reads -- --write FILE…` before it.
- The final gate is phase 4's full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- **Style:** while `grammar-newcomer-rewrite.md` is in progress, the user's standing instruction is no `style-editor` run unless a page is new, and this plan adds none: U1 and U7 self-check against the doc-style checklist. If that proposal has landed by phase 4, S1 runs as phase 4's tail.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate; U3 makes none (its table goes into this plan in O1's commit). Phase 1: U1, U2, O1, the round-trip lower if it writes, the consolidation: four or five. Phase 2: U4, U5, O2, the consolidation: four. Phase 3: U6, U7, U8, O3, the round-trip lower if it writes, the consolidation: five or six. Phase 4: U9, U10, S1 (if it runs), O4, the landing: four or five. A `cheat-sheet-blocks --write` or `test-doc-reads --write` commit adds one where it writes. Messages start `bounded-evaluator U1:` (and so on; `bounded-evaluator phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Open decisions

None.
