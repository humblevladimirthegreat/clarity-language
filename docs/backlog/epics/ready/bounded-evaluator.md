# A bounded evaluator: running commands the grammar composes

**Status:** READY, 2026-12-02. Split out of `generic-ui.md` (its question 8, option (b)). Decided 2026-12-02 (user, recommendations applied): decisions 1 to 8 under [Decisions](#decisions), decision 6 as revised that day (firings may cascade within a turn, bounded by a loop stop and a hard cap); decisions 9 and 10 the same day. Revised 2026-12-07 for the user's decisions in `shared-interpretation.md`: a condition is asked through the async host verdict, and the orders in force and both withdrawals are `inForce`'s. No open decisions. When every part of it has landed, the rules live in a *Composing commands* section of `docs/meta/interpreter.md` and the run meanings on their grammar pages, and this proposal is deleted. Plan `bounded-evaluator.md` landed 2026-12-07 (four phases; `src/interpret/evaluate.ts`, `standing-orders.ts`, the composing rows in `host.ts`, the wizard's composed commands and lasting enchantments; [interpreter.md](../../../meta/interpreter.md#composing-commands) and the grammar pages' run meanings own the result). Nothing of it is left unplanned; it is deleted once its story is done and the entries below are reviewed. **Decided by agent** (`bounded-evaluator.md`): 2026-12-07, the loop logs a turn that holds a command, so standing orders and their withdrawals are in the log `inForce` reads (open decision 4, option a), medium, not flagged, 0ddbd840c. 2026-12-07, a fired time-hinge order is recorded as spent on the session and skipped from then on (open decision 2, option a), medium, not flagged, 482919ed6. 2026-12-07, a standing order is placed by `inForce` through a `riders` option, and a later *don't* of the same act ends it whatever its occasions (open decision 1, option a), medium, not flagged. 2026-12-07, a command under *no longer* is placed with the phase frame under its force edge, so `yol huvum vowurol.` withdraws `yol vowurol.` with or without riders, medium, not flagged, 3f301241f.

**Priority:** 5

**Related:** the loop, the host contract, the pass-through list and links ([interpreter.md](../../../meta/interpreter.md#the-loop), [the host](../../../meta/interpreter.md#the-host), [links](../../../meta/interpreter.md#links), [the log](../../../meta/interpreter.md#the-log)); code [`run.ts`](../../../../src/interpret/run.ts), [`host.ts`](../../../../src/interpret/host.ts), [`log.ts`](../../../../src/interpret/log.ts), [`in-force.ts`](../../../../src/interpret/in-force.ts), [`standing.ts`](../../../../src/interpret/standing.ts) (its `plain`, the default verdict's test), [`reply.ts`](../../../../src/interpret/reply.ts), the wizard's [engine](../../../../src/game/engine.ts) and [host](../../../../src/game/host.ts) ([wizard-game.md](../../../meta/wizard-game.md)); the solver ([solver.md](../../../meta/solver.md)); consumers `generic-ui.md`, `agent-tool-permissions.md`, `wizard-adventure.md` (spell proofreading, lasting enchantments), `ageben-agent.md` (methods), `knowledge-store.md`; grammar pages [if](/causation#if), [only if](/causation#only-if), [clause sequence](/clause-sequence#clause-sequence), [fallback](/try#fallback), [everything](/joins#everything-ua), [new member in a command](/joins#new-member-in-a-command), [bound tags](/universals-domains#bound-tags), [restrictors](/restrictors), [occasions](/more-occasions), [stand-in vowels](/stand-in-vowels#stand-in-back), [pronouns](/pronouns#resume-r), [no longer](/already-still-yet#stage-of-change).

**Depends on:** nothing unlanded.

<a id="design-authority"></a>
**Design authority:** these readings of a command, stated on their grammar pages; no form changes and the parser's accept / reject behavior does not change:

- An *if* or *only if* hinge (`/th/`) on a command: the condition is checked once, when the command is carried out. If it holds, do it; if it doesn't, or you can't tell, there is nothing to do, and the command does not wait for the condition. ([if](/causation#if))
- A clause sequence (`xan`) in a command: the steps are done in the order told. A step that can't be done stops the later ones, unless `xen` names a backup. Steps already done stay done. ([clause sequence](/clause-sequence#clause-sequence))
- `xen` in a command: the backup is done when the step before it can't be done, or when that step's condition can't be told. ([clause sequence](/clause-sequence#clause-sequence))
- A closed *every K* (`zual` with a kind) in a command: each K there is when the command is given; one that turns up later is not part of it. ([everything](/joins#everything-ua))
- Other joins in a command ([clause joins](/joins#clause-joins), [clause sequence](/clause-sequence#clause-sequence)): `xam` steps are done in the order told, with the `xan` failure rule; after `xun`, the later clause is a *don't*; with `xel`, the listener does the first one that can be done; an and-list in one role is done for each member in the order told, unless the list is a group acting together ([collectives](/collectives)).
- A standing order ([restrictors](/restrictors), [occasions](/more-occasions#occasions-vs-a-dependent-when)): a command with a restrictor (`hual` bare or with exceptions, or listed occasions) stands, and so does an *if* hinge under `hual`: it is done each time its occasion or condition comes true, and a bare `hual` with no occasion is done again after each turn. An `/h/` time hinge with `blarl` on a command waits: it is done once, when the time comes.
- Withdrawing a standing order ([speech acts](/speech-moves), [no longer](/already-still-yet#stage-of-change)): a later *don't* of the same act, or the order said again under *no longer*, ends it. These are the two withdrawals `inForce` reads (`in-force.ts`, its `WITHDRAWALS` rows); this proposal adds none of its own.

## Problem

The loop runs a command only when every frame on it is on the [pass-through list](../../../meta/interpreter.md#pass-through-list). Anything that composes commands makes the turn `beyond`: a condition hinge, a universal, a clause join or clause sequence, try and fallback, an occasion restrictor, a pronoun that carries one step's result to the next. So *if the door is open, take every book to the shelf, then close it* is grammatical, has one reading, and does nothing.

Three planned tools need these run: the generic UI's composed plans, the wizard's traps and lasting enchantments, and the agent's methods. (A permission grant with a condition is not one: a grant is a statement, which the evaluator never runs, and the permission host weighs it through its verdict.) If each host writes its own, they will disagree about what *if* means on a command, and the grammar's one reading per sentence stops meaning one behavior per sentence.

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
- **Composed prohibitions stay out.** A prohibition under a condition, a universal or a standing form stays `beyond`, and so does a prohibition turn with a clause join (a plain prohibition step inside a command's sequence is decision 10's). A ban lasts, so checking its condition once would turn *if the door is open, don't go in* into a ban on going in at all, or no ban. A lasting ban under a condition needs its own design, built on standing orders; it is an idea for after this proposal.
- **A condition given as a noun** (`[th-if | bl-rain]`, a hosted noun rather than a `blarl` clause) stays `beyond`, with its part named: the reader gives it no claim to ask. A reader row that gives it one is a separate change.
- **Open universals and the like.** Open `zuam`, the `-r` join, a numbered noun and a choice list in a role stay `beyond`, as today.
- **Undo.** Steps already run are never undone; the reply says what ran.

## Design

### Where it sits

A command whose frames are each on `PASS_THROUGH` or on a second const list, `COMPOSES` (`host.ts`), and whose clause join, if any, is one the walk runs, goes to the evaluator instead of being `beyond`. Anything else on it keeps the turn `beyond`, every part named, exactly as now. No host widens `COMPOSES`, just as no host widens the pass-through list; `accepts` still only narrows. Each `COMPOSES` row cites the grammar section that states what the construction does when run (the readings under [design authority](#design-authority)), and a test checks that every row has an anchor, as the pass-through test does.

The evaluator (`src/interpret/evaluate.ts`) calls only `refer`, the yes / no question path (`ask`, `holds` and the verdict, [the default verdict](../../../meta/interpreter.md#the-default-verdict) when the host gives none) and `handler`. A condition's answer goes through that path exactly as a question's does: the host's verdict when it has one, which may be async (`Host.verdict` returns `Verdict | Promise<Verdict>`, and may await a solver job such as `sayStands`), else the default verdict, which decides only on plain matches (`plain` in `standing.ts`). So `evaluate` is async wherever it asks a condition, and two hosts can answer a condition differently when it matches only framed claims (hearsay, a say word), as they can a question; what the command does with the answer (decision 2) is the evaluator's alone. It never walks the parse tree: it reads the reading's `claim.clauses` (a list term holding one reading per member), each frame's `content` (a hinge's `blarl` condition) and `occasions` (a restrictor's list), and the reading's links.

### The walk

| Construction | Runs as |
|--------------|---------|
| *if*, *only if* hinge with a `blarl` condition | ask the condition as a yes / no question and await the verdict; *yes* runs the body, *no* is `ok` with nothing done, *can't say* is `ok` with nothing done and a *can't say* reply (decision 2) |
| clause sequence `xan` | each member in text order; a refused member stops the rest (decision 4) |
| `xen` backup | the first; when it is refused, or its condition can't be told, the backup (decision 5) |
| closed *every K* | `refer` gives the members, minus each leftover the list names, referred the same way; the body runs once per member, over the set as it stands when the command starts (decision 3) |
| pointing back to an earlier step | a role whose term the reader [links](../../../meta/interpreter.md#links) to a term already referred in this turn (resume, role pointer, a stand-in [pointing back](/stand-in-vowels#stand-in-back), a [bound tag](/universals-domains#bound-tags) per member) takes that term's entity; `refer` is not asked again (decision 7) |
| `xam` | as `xan`, in text order (decision 10) |
| `xun` | as `xan`; the later member runs as a prohibition step (`prohibition: true`) (decision 10) |
| `xel` | as `xen`: the first member the host does not refuse; a can't-say condition moves on to the next (decision 10) |
| and-list in one role | the body once per member, in text order, as *every* over a fixed list; `beyond` where the reader marks the list collective (decision 10) |
| restrictor on a command, *if* under `hual`, `/h/` time hinge with `blarl` | a standing order (decisions 1, 6 and 9) |

A text is a finite tree of handler calls with conditions at the branches, so every command ends.

**Outcomes.** A turn is `refused` when a step is refused and no backup catches it; the steps already run stay done and their effects are reported. A `beyond` never runs a backup: it means a part was not read, and is found before anything runs. A role that refers to several (outside *every*) is still *which one?*.

**Step results.** `TurnResult` gains `steps`: one entry per handler call in run order, each with its path in the tree, the verb root, the referred roles, the outcome, the refusal reason and the effects. A refused step adds a `stepRefused` reply, a morph-gloss draft that `reply.ts` spells, as every reply is; it names the step by its verb and the referred roles the host gives leaves for.

**Dry run.** `plan(reading, session)` takes the same walk without calling `handler`, `holds` or `ask`: it calls `refer` (a lookup) and returns the tree, conditions at the branches, both sides of each condition and backup. A role whose referent an earlier step would create shows as unreferred. Since it asks no condition, `plan` stays synchronous; `evaluate`, which awaits each condition's verdict, returns a promise. The wizard's spell proofreading, a permission host and the solver read this tree; none of them is built here.

### Standing orders

- **Given.** A command with a standing form (a restrictor on the command, an *if* hinge under `hual`, an `/h/` time hinge with `blarl`) is not run when given. The turn is logged with the command's reading, and the order stands until withdrawn (decision 6). The log already holds every turn's readings, commands included; the orders in force are the standing commands `inForce` picks from it (below).
- **Checked.** After every turn that is not `parse` or `beyond`, the loop asks each standing order's trigger as a yes / no question (a listed occasion asked as its own claim, an *if* condition or time hinge through its `blarl` content). It fires when the trigger comes true: false or unasked at the last check, true now, so a lasting state fires once. A bare `hual` with no occasion has no trigger and runs after each such turn. The last answer per order lives on the session, not in the log; the log stays the same for the same turns.
- **Fires.** A firing runs the order's body through the evaluator, each handler call going through the host as it would alone. The turn's result lists firings apart from the turn's own steps. Whether a time-hinge order is withdrawn once it has fired waits on the plan's open decision on withdrawals `inForce` does not hold (`bounded-evaluator.md` in `docs/plans/ready/`).
- **Withdrawn.** The orders in force are `inForce(log, pick)` (`in-force.ts`), with `pick` selecting the standing commands, and its two forms are the two withdrawals: `opposite`, a later prohibition of the same act from the same speaker to the same listener (*the same act* is `match()` both ways, with the host's referents), and `noLonger`, the order said again under *no longer* (the phasal frame over it, [no longer](/already-still-yet#stage-of-change)). No link ties a withdrawal to its order; `inForce` tries every earlier one, so a stand-in pointing back withdraws an order only when it matches it. A withdrawal is logged like any turn, so the orders in force are always a function of the log. Today `inForce` places a reading only when its frames are the force frame alone (or *no longer* over it), so a standing order, which also carries its restrictor, occasion or hinge frame, comes back `unplaced` and nothing withdraws it; the plan for this proposal names that gap.
- **Cascades** (decision 6). After a round of firings, triggers are asked again within the same turn, so one order's effect can fire another. Two stops bound this. A repeat: the same order firing again on the same referents in one turn stops the turn before the repeat runs, with a `standingLoop` reply naming the orders in the cycle. A cap: `MAX_FIRINGS` (32) firings per turn, a const no host changes, stops the turn with a `firingCap` reply, a cutoff rather than a loop. Either way the steps already run stay done and the log records what ran.

### Worked example

*Ana, if the door is open, take every book to the shelf, then close the door.* (English for the sentence; the forms are the grammar pages'.)

1. The condition is asked: `holds` says the door is open.
2. `refer` gives three books; `handler(take)` runs three times.
3. The second sequence member runs `handler(close)`.
4. If the second *take* is refused, the turn is `refused`, a `stepRefused` reply names that step, and the first *take* stays done; `steps` records what ran.

## Decisions

Decided by the user 2026-12-02, each the recommendation.

1. **When a condition on a command is checked.** A plain condition (*if*, *only if*) is checked once, when the command runs, by awaiting the host's verdict on it as on a question ([where it sits](#where-it-sits)); a habitual or *whenever* form makes a standing order that fires when its trigger comes true. Which forms count is decision 9. Rejected: every condition standing (a one-off *if X, do Y* would then wait forever); every condition checked once (no lasting enchantments or standing grants).
2. **A condition that can't be told.** The command does not run, and the reply is *can't say*: failing closed. Whether the condition can be told is the verdict's answer, so a host's verdict may tell a framed match where the default verdict would not; what a *can't say* does to the command is fixed here, for every host. Rejected: the host deciding what a *can't say* does (hosts would differ on what *if* means).
3. **Every over a referred set.** Once per member, over the set as it stands when the command starts. It is what the binder says, and a fixed set always ends. Rejected: re-referring before each run (may never end); `beyond`.
4. **A failed step in a sequence.** It stops the rest, unless a backup is stated. Steps already run are not undone, and the reply says what ran.
5. **What a backup catches.** A refusal, and a condition that can't be told. Never `beyond`: it means a part was not read, and running the backup would hide that.
6. **Where a standing order lives, and cascades.** As a logged reading the loop checks again after each turn, withdrawn by a later turn (decision 9 settles the forms). Firings may set off further firings in the same turn, so the orders mean what they say (*whenever the door closes, ring the bell* rings when another order closes it). Two stops bound a turn: the same order firing again on the same referents stops before the repeat, with a reply naming the orders in the cycle; and a hard cap of 32 firings per turn, a const no host changes, reported as a cutoff. The cap guarantees the end, since an order that creates a new referent each time never repeats a pair; the loop stop gives most stops a useful reply. Rejected: halting only on a detected loop (doesn't guarantee an end); no cascades in a turn (silently drops firings the sentence asks for); a depth limit (doesn't bound fan-out under *every*).
7. **What carries a result to the next step.** Whatever the reader already links (resume, role pointer, a stand-in pointing back, a bound tag), with no evaluator rule; a form the reader does not link is a reader finding.
8. **The first consumer.** The wizard, where nothing real can break.
9. **Standing-order forms.** A restrictor on a command (`hual` bare or with exceptions, or listed occasions) and an *if* hinge under `hual` make a standing order; an `/h/` time hinge with `blarl` is one that fires once and is then withdrawn (*when the guard leaves, open the door* waits for the guard). An order fires when its trigger comes true, so a lasting state fires once; a bare `hual` with no trigger runs after each turn. A later prohibition of the same act and the order said again under *no longer* each withdraw it, since each arises naturally; they are `inForce`'s `opposite` and `noLonger` forms (`in-force.ts`), which withdraw a say word the same way, so an order and a grant end alike. Rejected: firing on every check while the trigger holds (a lasting state would repeat the order every turn); a plain *if* or time hinge checked only once with nothing standing (decision 1 keeps *if* once; a time hinge names a time still to come).
10. **Other joins on a command.** `xam` runs in text order like `xan`, with the same failure rule, since the listener needs some order and the text gives one. `xun`'s later clause runs as a prohibition step, as `xan` with `vul` would. `xel` runs like `xen`, the first that can be done, since the pick is the listener's ([new member in a command](/joins#new-member-in-a-command) leaves such a pick to them) and text order is as good as any. An and-list in one role runs once per member in text order, like *every* over a fixed list, and stays `beyond` where the reader marks it collective ([collectives](/collectives)). Rejected: leaving them `beyond` (each is a form a learner reaches for).

## Open decisions

None.
