# A bounded evaluator: running commands the grammar composes

**Status:** READY, 2026-12-02. Split out of `generic-ui.md` (its question 8, option (b)). Decided 2026-12-02 (user, recommendations applied): decisions 1 to 8 under [Decisions](#decisions), decision 6 as revised that day (firings may cascade within a turn, bounded by a loop stop and a hard cap); decisions 9 and 10 the same day. No open decisions. When carried out, the rules live in a *Composing commands* section of `docs/meta/interpreter.md` and the run meanings on their grammar pages, and this file is deleted.

**Related:** the loop, the host contract, the pass-through list and links ([interpreter.md](../../meta/interpreter.md#the-loop), [the host](../../meta/interpreter.md#the-host), [links](../../meta/interpreter.md#links), [the log](../../meta/interpreter.md#the-log)); code [`run.ts`](../../../src/interpret/run.ts), [`host.ts`](../../../src/interpret/host.ts), [`log.ts`](../../../src/interpret/log.ts), [`reply.ts`](../../../src/interpret/reply.ts), the wizard's [engine](../../../src/game/engine.ts) and [host](../../../src/game/host.ts) ([wizard-game.md](../../meta/wizard-game.md)); the solver ([solver.md](../../meta/solver.md)); consumers `generic-ui.md`, `agent-tool-permissions.md`, `wizard-adventure.md` (spell proofreading, lasting enchantments), `ageben-agent.md` (methods), `knowledge-store.md`; grammar pages [if](/causation#if), [only if](/causation#only-if), [clause sequence](/clause-sequence#clause-sequence), [fallback](/try#fallback), [everything](/joins#everything-ua), [new member in a command](/joins#new-member-in-a-command), [bound tags](/universals-domains#bound-tags), [restrictors](/restrictors), [occasions](/more-occasions), [stand-in vowels](/stand-in-vowels#stand-in-back), [pronouns](/pronouns#resume-r), [no longer](/already-still-yet#stage-of-change).

**Depends on:** nothing unlanded. **Order:** `reading-realizer.md` (in progress) also edits `reply.ts`, `log.ts` and `src/game/host.ts` (kind switches only), and `who-knows-what.md` (ready) edits the `Turn` type in `log.ts`; this plan edits other parts of those files, and each phase's rebase handles the rest. `grammar-newcomer-rewrite.md` (in progress) rewrites `causation.md`, `clause-sequence.md`, `joins.md` and `restrictors.md`; U1 and U7 add their sentences to whatever text those pages hold when the phase starts.

**Design authority:** these readings of a command, stated on their grammar pages; no form changes and the parser's accept / reject behavior does not change:

- An *if* or *only if* hinge (`/th/`) on a command: the condition is checked once, when the command is carried out. If it holds, do it; if it doesn't, or you can't tell, there is nothing to do, and the command does not wait for the condition. ([if](/causation#if))
- A clause sequence (`xan`) in a command: the steps are done in the order told. A step that can't be done stops the later ones, unless `xen` names a backup. Steps already done stay done. ([clause sequence](/clause-sequence#clause-sequence))
- `xen` in a command: the backup is done when the step before it can't be done, or when that step's condition can't be told. ([clause sequence](/clause-sequence#clause-sequence))
- A closed *every K* (`zual` with a kind) in a command: each K there is when the command is given; one that turns up later is not part of it. ([everything](/joins#everything-ua))
- Other joins in a command ([clause joins](/joins#clause-joins), [clause sequence](/clause-sequence#clause-sequence)): `xam` steps are done in the order told, with the `xan` failure rule; after `xun`, the later clause is a *don't*; with `xel`, the listener does the first one that can be done; an and-list in one role is done for each member in the order told, unless the list is a group acting together ([collectives](/collectives)).
- A standing order ([restrictors](/restrictors), [occasions](/more-occasions#occasions-vs-a-dependent-when)): a command with a restrictor (`hual` bare or with exceptions, or listed occasions) stands, and so does an *if* hinge under `hual`: it is done each time its occasion or condition comes true, and a bare `hual` with no occasion is done again after each turn. An `/h/` time hinge with `blarl` on a command waits: it is done once, when the time comes.
- Withdrawing a standing order ([speech acts](/speech-moves), [no longer](/already-still-yet#stage-of-change)): a later *don't* of the same act, or the order said again under *no longer*, ends it.

## Problem

The loop runs a command only when every frame on it is on the [pass-through list](../../meta/interpreter.md#pass-through-list). Anything that composes commands makes the turn `beyond`: a condition hinge, a universal, a clause join or clause sequence, try and fallback, an occasion restrictor, a pronoun that carries one step's result to the next. So *if the door is open, take every book to the shelf, then close it* is grammatical, has one reading, and does nothing.

Four planned tools need these run: the generic UI's composed plans, permission grants with conditions, the wizard's traps and lasting enchantments, and the agent's methods. If each host writes its own, they will disagree about what *if* means on a command, and the grammar's one reading per sentence stops meaning one behavior per sentence.

## Goals

- One evaluator, inside the loop, runs a command built from the constructions in [the walk](#the-walk), calling only host members that exist today.
- Every text ends: no recursion, no user-defined procedure, a loop only over a set fixed when the command starts, and standing-order firings bounded per turn.
- A dry run gives the tree of handler calls with their conditions before anything runs.
- Each handler call still goes through the host alone, so composing never lets through a step that would be refused by itself.
- The wizard proves it first, where nothing real can break.

## Non-goals

- **No new forms.** No variables, types, recursion, loops over unbounded sets, or procedure definitions.
- **No planning.** The evaluator runs a text as written; finding a plan is the solver's job. The solver reading a dry-run tree as a plan to verify, the permission host checking one, and the generic UI handing one over are each that consumer's own proposal.
- **No change to statements or questions.** Only commands are evaluated.
- **Composed prohibitions stay out.** A prohibition under a condition, a universal or a standing form stays `beyond`, and so does a prohibition turn with a clause join (a plain prohibition step inside a command's sequence is decision 10's). A ban lasts, so checking its condition once would turn *if the door is open, don't go in* into a ban on going in at all, or no ban. A lasting ban under a condition needs its own design, built on standing orders; it is an idea for after this plan.
- **A condition given as a noun** (`[th-if | bl-rain]`, a hosted noun rather than a `blarl` clause) stays `beyond`, with its part named: the reader gives it no claim to ask. A reader row that gives it one is a separate change.
- **Open universals and the like.** Open `zuam`, the `-r` join, a numbered noun and a choice list in a role stay `beyond`, as today.
- **Undo.** Steps already run are never undone; the reply says what ran.

## Design

### Where it sits

A command whose frames are each on `PASS_THROUGH` or on a second const list, `COMPOSES` (`host.ts`), and whose clause join, if any, is one the walk runs, goes to the evaluator instead of being `beyond`. Anything else on it keeps the turn `beyond`, every part named, exactly as now. No host widens `COMPOSES`, just as no host widens the pass-through list; `accepts` still only narrows. Each `COMPOSES` row cites the grammar section that states what the construction does when run (the readings under **Design authority**), and a test checks that every row has an anchor, as the pass-through test does.

The evaluator (`src/interpret/evaluate.ts`) calls only `refer`, the yes / no question path (`ask`, `holds` and the verdict, [the default verdict](../../meta/interpreter.md#the-default-verdict) when the host gives none) and `handler`. It never walks the parse tree: it reads the reading's `claim.clauses` (a list term holding one reading per member), each frame's `content` (a hinge's `blarl` condition) and `occasions` (a restrictor's list), and the reading's links.

### The walk

| Construction | Runs as | Phase |
|--------------|---------|:-----:|
| *if*, *only if* hinge with a `blarl` condition | ask the condition as a yes / no question; *yes* runs the body, *no* is `ok` with nothing done, *can't say* is `ok` with nothing done and a *can't say* reply (decision 2) | 1 |
| clause sequence `xan` | each member in text order; a refused member stops the rest (decision 4) | 1 |
| `xen` backup | the first; when it is refused, or its condition can't be told, the backup (decision 5) | 1 |
| closed *every K* | `refer` gives the members, minus each leftover the list names, referred the same way; the body runs once per member, over the set as it stands when the command starts (decision 3) | 2 |
| pointing back to an earlier step | a role whose term the reader [links](../../meta/interpreter.md#links) to a term already referred in this turn (resume, role pointer, a stand-in [pointing back](/stand-in-vowels#stand-in-back), a [bound tag](/universals-domains#bound-tags) per member) takes that term's entity; `refer` is not asked again (decision 7) | 2 |
| `xam` | as `xan`, in text order (decision 10) | 2 |
| `xun` | as `xan`; the later member runs as a prohibition step (`prohibition: true`) (decision 10) | 2 |
| `xel` | as `xen`: the first member the host does not refuse; a can't-say condition moves on to the next (decision 10) | 2 |
| and-list in one role | the body once per member, in text order, as *every* over a fixed list; `beyond` where the reader marks the list collective (decision 10) | 2 |
| restrictor on a command, *if* under `hual`, `/h/` time hinge with `blarl` | a standing order (decisions 1, 6 and 9) | 3, 4 |

A text is a finite tree of handler calls with conditions at the branches, so every command ends.

**Outcomes.** A turn is `refused` when a step is refused and no backup catches it; the steps already run stay done and their effects are reported. A `beyond` never runs a backup: it means a part was not read, and is found before anything runs. A role that refers to several (outside *every*) is still *which one?*.

**Step results.** `TurnResult` gains `steps`: one entry per handler call in run order, each with its path in the tree, the verb root, the referred roles, the outcome, the refusal reason and the effects. A refused step adds a `stepRefused` reply, a morph-gloss draft that `reply.ts` spells, as every reply is; it names the step by its verb and the referred roles the host gives leaves for.

**Dry run.** `plan(reading, session)` takes the same walk without calling `handler`, `holds` or `ask`: it calls `refer` (a lookup) and returns the tree, conditions at the branches, both sides of each condition and backup. A role whose referent an earlier step would create shows as unreferred. The wizard's spell proofreading, a permission host and the solver read this tree; none of them is built here.

### Standing orders

Phase 3 builds these from decision 9's forms; phase 4 adds cascades.

- **Given.** A command with a standing form (a restrictor on the command, an *if* hinge under `hual`, an `/h/` time hinge with `blarl`) is not run when given. The turn is logged with the command's reading, and the order stands until withdrawn (decision 6). Logging a command is new: the log holds statements today, and a standing command is the one command it holds.
- **Checked.** After every turn that is not `parse` or `beyond`, the loop asks each standing order's trigger as a yes / no question (a listed occasion asked as its own claim, an *if* condition or time hinge through its `blarl` content). It fires when the trigger comes true: false or unasked at the last check, true now, so a lasting state fires once. A bare `hual` with no occasion has no trigger and runs after each such turn. The last answer per order lives on the session, not in the log; the log stays the same for the same turns.
- **Fires.** A firing runs the order's body through the evaluator, each handler call going through the host as it would alone. The turn's result lists firings apart from the turn's own steps. A time-hinge order is withdrawn once it has fired.
- **Withdrawn.** By a later prohibition of the same act (same verb root, roles referring to the same entities), or by the order said again under *no longer* (the phasal frame, [no longer](/already-still-yet#stage-of-change)), including through a stand-in pointing back to it. A withdrawal is logged like any turn, so the orders in force are always a function of the log.
- **Cascades** (phase 4, decision 6). After a round of firings, triggers are asked again within the same turn, so one order's effect can fire another. Two stops bound this. A repeat: the same order firing again on the same referents in one turn stops the turn before the repeat runs, with a `standingLoop` reply naming the orders in the cycle. A cap: `MAX_FIRINGS` (32) firings per turn, a const no host changes, stops the turn with a `firingCap` reply, a cutoff rather than a loop. Either way the steps already run stay done and the log records what ran.

### Worked example

*Ana, if the door is open, take every book to the shelf, then close the door.* (English for the sentence; the forms are the grammar pages'.)

1. The condition is asked: `holds` says the door is open.
2. `refer` gives three books; `handler(take)` runs three times (phase 2).
3. The second sequence member runs `handler(close)`.
4. If the second *take* is refused, the turn is `refused`, a `stepRefused` reply names that step, and the first *take* stays done; `steps` records what ran.

## Implementation plan

The work runs through subagents in four phases. At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is one item, briefed from earlier units' results (the evaluator's exported API, the step result shape, U3's table), not from their reports or diffs.

Before briefing U2, U4, U6 and U9, the orchestrator runs one `node scripts/reading.mjs probe` file over 5 to 10 of the unit's sample commands ([step 16](../../meta/procedures/proposals.md#running-with-subagents)) and pastes the compact result into the brief: the frame keys, where `claim.clauses` and `content` sit, and the links. Before each code brief, it also checks the May-edit list with `npm run -s deps -- --importers FILE` on each file the unit edits.

### Phases

- **Phase 1, evaluator core, run meanings, standing-order check.** Wave: U1, U2, U3. After the merge, O1 (orchestrator). U1 edits three grammar pages, U2 edits `src/interpret/`, U3 edits nothing, so no file is shared; none needs another's output, since the run meanings are settled in this plan and U3 reads only the existing reader. The phase ends here because phase 2 builds on U2's API, and a U3 finding that a settled form does not read as decision 9 assumes is a stop-and-alert finding the user sees before phase 3.
- **Phase 2, universals, pointing back, other joins, wizard proof.** Wave: U4, U5. After the merge, O2. U4 edits `src/interpret/`, U5 edits `src/game/` and `wizard-game.md`; U5 tests only phase 1's constructions, so it needs nothing from U4.
- **Phase 3, standing orders.** Wave: U6, U7, U8. After the merge, O3. U6 edits `src/interpret/` (new `standing.ts`), U7 edits grammar pages, U8 edits `src/game/compose.test.ts` and the game host; U8 tests phase 2's constructions, so it needs nothing from U6, and decision 9 settles U7's meaning, so it needs nothing from U6's code. The phase ends here because phase 4 builds on U6's firing result.
- **Phase 4, cascades, the wizard's standing orders.** Wave: U9, U10. After the merge, O4, then this proposal's deletion. Tail: S1, only if `grammar-newcomer-rewrite.md` has landed by then (see [gates](#gates)). U9 edits `standing.ts`, `reply.ts` and their tests, U10 edits `src/game/`; U10 shows replies through the engine's generic reply line, so it needs none of U9's new shapes.

### Units

**U1 Run meanings on the grammar pages.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State each settled reading from **Design authority** (the first five bullets) on its page, in a sentence or two, next to where the page already speaks of commands. On `causation.md`, after the paragraph that says an *if* hinge on a command limits the instruction ([if](/causation#if)): the condition is checked when the command is carried out, nothing happens if it doesn't hold or can't be told, and the command doesn't wait for it; the same for *only if* if that section shows a command. On `clause-sequence.md`, after the command example (`yol vehohel xan vowurol.`): steps in the order told, a step that can't be done stops the later ones, and with `xen` the backup is done when the step before can't be done or its condition can't be told; add one command example with `xen` if the page has none; after `xun` in a command, the later clause is a *don't*. On `joins.md`, near [new member in a command](/joins#new-member-in-a-command) or [everything](/joins#everything-ua), whichever already shows a command: a closed *every K* in a command covers each K there is when the command is given, and an and-list in one role is done for each member in the order told; in [clause joins](/joins#clause-joins): `xam` steps in a command are done in the order told, and with `xel` the listener does the first one that can be done. The group-acting-together exception goes only where [collectives](/collectives) is already taught: `joins.md` is beginner, so it never links forward to it. Never mention the evaluator, the loop, or hosts: the page says what the command means. Check every new example with `node scripts/parse.mjs --check-lexicon … --at <page>#<id>` in one call, and run `npm run round-trip -- --check` once before the report. Self-check the new sentences against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/grammar/beginner/causation.md`, `docs/grammar/beginner/clause-sequence.md`, `docs/grammar/beginner/joins.md` (the command paragraphs only; never a Practice section).

**U2 Evaluator core.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Today: `run.test.ts`, *a sake or feeling word on the clause … under a condition it is still beyond*, `y-command | v-sit | th-physical-met-for-a-while | [th-if | bl-that-clause] | z-Abodun | v-departure` → `beyond`, `frame` part `hinge`. Build [where it sits](#where-it-sits) and the phase 1 rows of [the walk](#the-walk): `COMPOSES` in `host.ts` (rows for the *if* and *only if* `/th/` hinges, anchored to `causation.md#if` and `causation.md#only-if`), with its anchor test; `src/interpret/evaluate.ts` exporting `evaluate` (runs a command reading, returns step results) and `plan` (the dry run); in `run.ts`, `beyondBefore` lets a command through when its frames are each on `PASS_THROUGH` or `COMPOSES` and its clause join is `xan` or `xen`, and `command()` hands such a reading to `evaluate`. A prohibition with any `COMPOSES` frame or clause join stays `beyond` ([non-goals](#non-goals)); a condition that is a hosted noun stays `beyond` with its part named. Add `steps` to `TurnResult` and the outcomes in [the walk](#the-walk); add the `stepRefused` reply shape and draft to `reply.ts`, checked to parse. Ask a condition through the same `ask` / `holds` / verdict path `question()` uses; split a shared helper out of `question()` rather than copying it. Update the run tests and the loop probe rows that a conditional command or a clause sequence on a command now changes. Tests in `src/interpret/evaluate.test.ts` with the toy host: a condition yes / no / can't say; a sequence of three with the middle one refused; `xen` catching a refusal and a can't-say condition; `xen` not catching `beyond`; a conditional prohibition `beyond`; `plan` for each, with no handler or `holds` call. Report the exported names and signatures, and the `steps` entry shape, for U4, U5 and U6.
**May edit:** `src/interpret/evaluate.ts`, `src/interpret/evaluate.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/host.ts`, `src/interpret/reply.ts`, `src/interpret/reply.test.ts`.

**U3 Check: standing-order forms.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Confirm that the forms [decision 9](#decisions) settles read the way it assumes, so U6 and U7 are briefed from real shapes. Read [restrictors](/restrictors), [occasions](/more-occasions) (a whole sentence as the occasion), [if](/causation#if), [usually vs must](/usually-vs-must#how-things-work) and [no longer](/already-still-yet#stage-of-change), by heading and slice. In one batched `npm run -s reading -- --file` run, probe commands under: bare `hual`; `hual` with exceptions; listed occasions with `hal`, `ham` and `hael`; an `/h/` time hinge with `blarl` (*when the guard leaves, open the door*); an *if* hinge with `hual` on the clause; and the withdrawals (a later prohibition of the same act; the same order under *no longer*; a stand-in pointing back to the order under *no longer*). For each: does it parse, its frame keys, where the trigger sits (`occasions`, `content`), which link ties a withdrawal to its order, and the grammar sentence closest to what it means on a command. Report a table, at most 500 words. A form that does not parse, or reads in a way decision 9 does not fit (an *if* under `hual` that scopes the other way, a withdrawal with no link to its order), is a stop-and-alert finding: report it with the sentence and output, and propose nothing.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge, add a *Composing commands* section to `docs/meta/interpreter.md` under *The loop*, after *Pass-through list*: the `COMPOSES` table, the walk's phase 1 rows, outcomes, step results, the dry run, and why a `beyond` never runs a backup. Update the dispatch table's command row, step 2 of *A turn, in order*, and *What the loop probe settled* (a hinge on a command now runs). In `AGENTS.md`, add *composing commands* to the `interpreter.md` row. Copy U3's table under decision 9 in this proposal, for U6's and U7's briefs. One commit.
**May edit:** `docs/meta/interpreter.md`, `AGENTS.md` (that row), this proposal.

**U4 Universals, pointing back, other joins.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Today: `run.test.ts`, *a universal stays beyond, names the binder, calls no handler*, `y-command | v-open | [d-everything | g-box]` → `beyond`, `frame` part `binder`. (1) The closed *every K* row of [the walk](#the-walk): a `COMPOSES` row for the closed `zual` binder with a kind, anchored to `joins.md#everything-ua`; `refer` on the universal's kind gives the set (a `several` here is the set, not *which one?*), leftovers each referred and removed; the body runs once per member, set fixed at the start. (2) Pointing back: the evaluator keeps the turn's referred terms; a role whose term the reader links to one of them (an `AnaphorBind`, `lexReading:standInBack`, `anaphor:tag` inside an *every* body) takes that entity. A form the reader does not link is a reader finding to report, not a rule to add. (3) Decision 10's rows of [the walk](#the-walk): `xam`, `xun` (the later member a prohibition step), `xel` and an and-list in one role, anchored to `joins.md#clause-joins`, `clause-sequence.md#clause-sequence` and `joins.md#and-lists-a` (check the id with `npm run page-refs`), and an and-list the reader marks collective staying `beyond`. Update `STILL_BEYOND` in `run.test.ts` (the universal and the and-list now run). Tests in `evaluate.test.ts`: every over three, over none (`ok`, nothing done), with a leftover, with a refused member mid-way; *take a book, then open it* binding the same entity; a bound tag per member; `xam` in text order; `xun` calling the handler with `prohibition: true`; `xel` moving on after a refusal; an and-list over two, and a collective one `beyond`; `plan` listing one call per member.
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
Per decision 9 and [standing orders](#standing-orders), with U3's table of shapes in the brief, without cascades: `COMPOSES` rows for the standing forms (anchored to `restrictors.md` and `more-occasions.md#occasions-vs-a-dependent-when`); the log holds a standing command (its reading, speaker and addressee); `src/interpret/standing.ts` lists the orders in force from the log, asks each trigger after every turn that is not `parse` or `beyond`, keeps the last answer per order on the session, and fires per the trigger rule; a firing runs through `evaluate`, and `TurnResult` gains `firings` (order, steps). A time-hinge order withdrawn once it fires; withdrawal by a later prohibition of the same act and by the order under *no longer*, through the link U3 names. One round of firings per turn: a firing's effects do not fire another order until U9. Tests in `src/interpret/standing.test.ts`: an order given and not run at once; fired when its trigger comes true, not again while it stays true, again after it goes false and true; a bare `hual` running after each turn; a time-hinge order firing once; withdrawn by each form; an order whose step is refused; `plan` on a standing order.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/log.ts`, `src/interpret/host.ts`, `src/interpret/evaluate.ts`.

**U7 Standing orders on the grammar pages.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State the last two **Design authority** bullets on their pages, with U3's table in the brief: on `restrictors.md`, a command with a restrictor stands and is done each time its occasion comes, a bare `hual` again and again; on `more-occasions.md` (a whole sentence as the occasion), an *if* hinge under `hual` on a command is done each time the condition comes true, and an `/h/` time hinge on a command waits and is done once when the time comes; on `already-still-yet.md` ([no longer](/already-still-yet#stage-of-change)), an order said again under *no longer* ends it; on `speech-moves.md` (speech acts), a later *don't* of the same act ends a standing order. Each page states only what its own band allows: `restrictors.md`, `already-still-yet.md` and `speech-moves.md` are beginner and never link forward to `more-occasions.md`. Same rules as U1: say what the command means, never the evaluator; examples checked with `--check-lexicon … --at`; `npm run round-trip -- --check` once; self-check against the [checklist](../../meta/doc-style.md#checklist).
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
The cascade bullet of [standing orders](#standing-orders): rounds of firings within a turn until none fires; stop before a repeated (order, referents) pair with a `standingLoop` reply naming the orders in the cycle; `MAX_FIRINGS = 32` per turn with a `firingCap` reply; both replies as morph-gloss drafts checked to parse. Tests: two orders that chain (the second fires in the same turn); a toggle pair stopped as a loop, with the steps run before the stop kept; an order that creates a new referent each firing stopped by the cap; one order firing for three different referents, not a loop.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/reply.ts`, `src/interpret/reply.test.ts`.

**U10 Wizard: lasting enchantments.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
The engine shows a turn's `firings` as game lines, and every reply through its generic reply line. Tests in `compose.test.ts`: a standing order given to a character fires when the world changes on a later turn; one withdrawn does not; a refused firing step shows its reply. Add a paragraph to `wizard-game.md`.
**May edit:** `src/game/engine.ts`, `src/game/types.ts`, `src/game/host.ts`, `src/game/compose.test.ts`, `docs/meta/wizard-game.md`.

**O4 Meta note, last part** (*orchestrator*).
After the merge, add cascades, the loop stop and the cap (with why the cap guarantees the end and the loop stop only explains it, decision 6) to `interpreter.md`. Then delete this proposal. One commit each.
**May edit:** `docs/meta/interpreter.md`, this proposal.

**S1 Style gate** (tail of phase 4, only if `grammar-newcomer-rewrite.md` has landed).
Agent `style-editor`, `model: fable`, effort `high`.
Review the `npm run changed-sections -- <rev>` list, where `<rev>` is the commit before this proposal's first.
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
> - Reserved (the orchestrator's): `docs/meta/interpreter.md`, `AGENTS.md`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, this proposal, and every file on another wave unit's list.
> - Stop and report, without working around, when: a premise here no longer holds; later units would need a different design or order; skipping would leave later units on a broken state; or enough is skipped that the goals can't be met.
> - At about 25 tool calls, check what is left. If it is small, finish the item, even past 25 calls. If a significant amount is left (more than a few edits, or pages you have not read yet), stop at a clean point, leave the tree green, and report: done, left (as steps), files touched. Stop by about 40 tool calls in any case.
> - Do not commit. Report in these fields, about 150 words plus any table the brief asks for: **done**, **files touched** (count), **API** (exported names and signatures later units use), **reader findings** (a missing field or link, each with its sentence), **verify** line, **round-trip** line if run, **edited beyond the brief**, **skips** with reasons, **left**, **inefficient**.

### Gates

- At the start of each phase, `npm run verify -- --baseline`, before `npm run unit-worktree -- add`.
- Each wave unit: its scoped `npm run verify -- --changed` and `npm test -- FILE` for its tests, before its commit in its worktree.
- After the merge: `npm run cheat-sheet-blocks -- --write` (committed alone, if it writes anything), the orchestrator part (O1 to O4), `npm run round-trip -- --lower` in phases 1 and 3 (U1 and U7 add examples), the tail if any, the [rebase onto `main`](../../meta/procedures/proposals.md#rebase-before-the-final-check), then one full `npm run verify` against the phase's baseline. A new test that reads a doc is recorded with `npm run test-doc-reads -- --write FILE…` before it.
- The final gate is phase 4's full `npm run verify`, passing with an empty baseline; neither `npm run build` nor `npm test` runs after it.
- **Style:** while `grammar-newcomer-rewrite.md` is in progress, the user's standing instruction is no `style-editor` run unless a page is new, and this plan adds none: U1 and U7 self-check against the doc-style checklist. If that proposal has landed by phase 4, S1 runs as phase 4's tail.
- No recall gate: no unit edits `say-*.md`, `english.md` or `src/english-helper/`.

### Commits

One commit per unit after its gate; U3 makes none (its table goes under decision 9 in O1's commit). Phase 1: U1, U2, O1, the round-trip lower if it writes, the consolidation: four or five. Phase 2: U4, U5, O2, the consolidation: four. Phase 3: U6, U7, U8, O3, the round-trip lower if it writes, the consolidation: five or six. Phase 4: U9, U10, S1 (if it runs), O4, the deletion: four or five. A `cheat-sheet-blocks --write` or `test-doc-reads --write` commit adds one where it writes. Messages start `bounded-evaluator U1:` (and so on; `bounded-evaluator phase 1:` for a consolidation), then `[skip-cd]`, then the co-author line. Only the orchestrator commits.

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-02, each the recommendation.

1. **When a condition on a command is checked.** A plain condition (*if*, *only if*) is checked once, when the command runs; a habitual or *whenever* form makes a standing order that fires when its trigger comes true. Which forms count is decision 9. Rejected: every condition standing (a one-off *if X, do Y* would then wait forever); every condition checked once (no lasting enchantments or standing grants).
2. **A condition that can't be told.** The command does not run, and the reply is *can't say*: failing closed. Rejected: the host deciding (hosts would differ on what *if* means).
3. **Every over a referred set.** Once per member, over the set as it stands when the command starts. It is what the binder says, and a fixed set always ends. Rejected: re-referring before each run (may never end); `beyond`.
4. **A failed step in a sequence.** It stops the rest, unless a backup is stated. Steps already run are not undone, and the reply says what ran.
5. **What a backup catches.** A refusal, and a condition that can't be told. Never `beyond`: it means a part was not read, and running the backup would hide that.
6. **Where a standing order lives, and cascades.** As a logged reading the loop checks again after each turn, withdrawn by a later turn (decision 9 settles the forms). Firings may set off further firings in the same turn, so the orders mean what they say (*whenever the door closes, ring the bell* rings when another order closes it). Two stops bound a turn: the same order firing again on the same referents stops before the repeat, with a reply naming the orders in the cycle; and a hard cap of 32 firings per turn, a const no host changes, reported as a cutoff. The cap guarantees the end, since an order that creates a new referent each time never repeats a pair; the loop stop gives most stops a useful reply. Rejected: halting only on a detected loop (doesn't guarantee an end); no cascades in a turn (silently drops firings the sentence asks for); a depth limit (doesn't bound fan-out under *every*).
7. **What carries a result to the next step.** Whatever the reader already links (resume, role pointer, a stand-in pointing back, a bound tag), with no evaluator rule; a form the reader does not link is a reader finding.
8. **The first consumer.** The wizard, where nothing real can break.
9. **Standing-order forms.** A restrictor on a command (`hual` bare or with exceptions, or listed occasions) and an *if* hinge under `hual` make a standing order; an `/h/` time hinge with `blarl` is one that fires once and is then withdrawn (*when the guard leaves, open the door* waits for the guard). An order fires when its trigger comes true, so a lasting state fires once; a bare `hual` with no trigger runs after each turn. A later prohibition of the same act and the order said again under *no longer* each withdraw it, as `agent-tool-permissions.md` recommends for grants (its question 7), since each arises naturally. Rejected: firing on every check while the trigger holds (a lasting state would repeat the order every turn); a plain *if* or time hinge checked only once with nothing standing (decision 1 keeps *if* once; a time hinge names a time still to come). U3 confirms the shapes; O1 copies its table here.
10. **Other joins on a command.** `xam` runs in text order like `xan`, with the same failure rule, since the listener needs some order and the text gives one. `xun`'s later clause runs as a prohibition step, as `xan` with `vul` would. `xel` runs like `xen`, the first that can be done, since the pick is the listener's ([new member in a command](/joins#new-member-in-a-command) leaves such a pick to them) and text order is as good as any. An and-list in one role runs once per member in text order, like *every* over a fixed list, and stays `beyond` where the reader marks it collective ([collectives](/collectives)). Rejected: leaving them `beyond` (each is a form a learner reaches for).
