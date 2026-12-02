# Shared interpretation: one home for what a frame or a root means to a tool

**Status:** READY, 2026-12-02. No phase started. From a review of the twelve proposals in the `TODO.md` order. Decided 2026-12-02 (user), each under [Decisions](#decisions): one precedence rule for say words across sources (1); a `yol yal` norm and a say word stay two kinds (2); one pair of withdrawal forms for orders, grants and store entries (3); action descriptions use the spec's statement kinds where they fit and a convention for the rest, after a pilot (4); a host reaches the solver's rules through an async verdict in the loop, with speed tuned later (5); a standing is a path of owner and mode steps, with bare *always* asserted and *never* denied (6). Also decided 2026-12-02 (user, recommendations applied): a closed *every K* is asserted and *no K* denied (7); the order of the precedence rule (8). No open decisions.

**Related:** the interpreter's reader, matcher, host and loop ([interpreter.md](../../meta/interpreter.md): [frame families](../../meta/interpreter.md#frame-families), [parse or reading](../../meta/interpreter.md#parse-or-reading), [the default verdict](../../meta/interpreter.md#the-default-verdict), [equal readings](../../meta/interpreter.md#equal-readings), [pass-through list](../../meta/interpreter.md#pass-through-list), [the host](../../meta/interpreter.md#the-host)); the solver ([solver.md](../../meta/solver.md): [adding a row](../../meta/solver.md#adding-a-row), [holders and say words](../../meta/solver.md#holders-and-say-words), [jobs](../../meta/solver.md#jobs)); code [`run.ts`](../../../src/interpret/run.ts) (`plain`, `defaultVerdict`), [`host.ts`](../../../src/interpret/host.ts), [`match.ts`](../../../src/interpret/match.ts) (`FramePath`, `PathFrame`), [`equal.ts`](../../../src/interpret/equal.ts), [`inspect-notes.ts`](../../../src/interpret/inspect-notes.ts) (`FAMILY_TERMS`), [`translate-say.ts`](../../../src/interpret/translate-say.ts), [`solve.ts`](../../../src/interpret/solve.ts), the wizard's [engine](../../../src/game/engine.ts) and [`WizardSandbox.vue`](../../grammar/.vitepress/components/WizardSandbox.vue); grammar pages [say words](/permission-consent#say-words), [someone over the act](/permission-consent#permission), [stacked acts](/more-turn-words#stacked-acts), [no longer](/already-still-yet#stage-of-change). Plans it rewrites in its last phase: `ageben-spec.md`, `who-knows-what.md`, `bounded-evaluator.md`, `mind-map-view.md`, `agent-tool-permissions.md`, `structural-search.md`, `generic-ui.md`, `syntax-highlighting.md`, `knowledge-store.md`, `wizard-adventure.md`, `argument-map.md`, `ageben-agent.md`.

**Depends on:** nothing unlanded. **Order:** this plan runs before every plan it rewrites; none of them starts until phase 4 has rewritten it. `reading-realizer.md` (in progress) edits `reply.ts`, `log.ts` and `src/game/host.ts` (kind switches only); A1 edits other parts of `src/game/`, and each phase's rebase handles the rest.

**Design authority:** one reading, stated on [say words](/permission-consent#say-words): when say words from different sources answer the same act differently, which one holds ([decisions 1 and 8](#decisions)). The solver's row 6 (*another source never clashes*) changes with it. Everything else is tooling: no form changes, and the parser's accept / reject behavior does not change.

## Problem

The reading is centralized: no tool walks the parse tree for meaning, and a missing field is a row in the classification table. The layer above the reading is not. What a frame path, a pair of readings, or a verb root *means to a tool* is decided again in each proposal, and the first two in the order (`ageben-spec.md`, `who-knows-what.md`) would put logic the later ones need inside their own modules. Two tools can then read the same sentence the same way and still act on it differently, which is the failure `bounded-evaluator.md` names for *if* on a command.

| Seam | Decided in |
|------|------------|
| 1. Which say word wins | the solver's rows 5 to 9; a host `verdict` in `agent-tool-permissions.md`; a *tension* check in `ageben-spec.md`. The loop is synchronous and never calls the solver, so a host re-codes rows 6 to 8 |
| 2. How a claim is put forward | headings in `structural-search.md`; statement kinds in `ageben-spec.md` (`src/spec/ir.ts`, which `generic-ui.md` and `knowledge-store.md` plan to reuse); entry types in `knowledge-store.md`; the agreement list in `argument-map.md`; the *plain* test and the evidence table in `who-knows-what.md`. `plain` in `run.ts` is private. Badge text in `mind-map-view.md` would be a second family-to-label table beside `FAMILY_TERMS` |
| 3. Two forms as one meaning | `ageben-spec.md` gives a say word and `yol yal` one requirement record |
| 4. Whether two claims are the same | `match()`; `sameReadings`; a new frame-by-frame diff in `ageben-spec.md`; *the same act* for a withdrawal in `bounded-evaluator.md`, which is not `match()` |
| 5. What is in force in a log | `standing.ts` for orders in `bounded-evaluator.md`; the permission host for grants; entry status in `knowledge-store.md`; the solver's withdraw hooks |
| 6. What a verb root does | TypeScript handlers in the wizard; a TypeScript list of tell and perception verbs in `who-knows-what.md`; Ageben manifests in `generic-ui.md`; a tool catalogue in `ageben-agent.md`; tool entries and a core pack in `knowledge-store.md` |

`syntax-highlighting.md` breaks the reading rule itself: it predates the interpreter and walks the tree and `resolve.anaphors`.

## Goals

1. Each shared answer lives once in `src/interpret/`, with a grammar anchor per row, as `PASS_THROUGH` has.
2. A host's verdict can await a solver job, so no host re-codes a solver row.
3. The say-word precedence rule is stated on its grammar page and carried out in one place.
4. Every plan that would have decided one of these itself is rewritten to import the shared answer.

## Non-goals

- No change to the reader, the classification table or the pair table: this is the layer that reads them.
- No consumer is built here: no spec tooling, view, evaluator, map, search, store or agent.
- No shared display beyond the label table; each tool keeps its own layout.
- Verb handlers stay host code. An action description says what a verb needs and gives, not how a world carries it out.
- No speed work on the async loop (decision 5).

## Design

### Standing

`src/interpret/standing.ts`. `standingOf(path: FramePath)` returns the steps of a frame path, outermost first; `commitment(steps, owner?)` returns whether that owner commits to the bare claim: `yes`, `denial`, or `no`. `plain(match)` moves here from `run.ts` and is exported: an empty step list, no switch, no unsettled pair.

- **Owner:** the speaker; a source (`told`: REPORTED with a source, a quote); a holder (`view`). Told and view stay apart.
- **Mode:**

| Mode | Frames |
|------|--------|
| `denied` | negation, *not yet*, a bare *never*, *no K* |
| `asked` | a question |
| `directed` | a command or prohibition |
| `supposed` | a hinge's condition, NOTIONAL |
| `conditional` | the outcome of *if*, *only if*, *iff* |
| `possible` | MAY, ability |
| `aimed` | want, plan, decision, attempt, an aim hinge |
| `former` | FORMER, *no longer* |
| `ruled` | a say word |
| `scoped` | any other restrictor, and any other binder (an open universal, a numbered noun, *everything but*) |

- **Transparent** (no step): a call, an attitude, a clause sake, MIRATIVE, contrary to a stance, a later act word, *already* / *still*, RESIDUE, a bare *always*, a closed *every K* with no leftovers, and every channel but MAY and a sourced REPORTED.
- **Deriving commitment:** an empty list is `yes`; `denied` flips; any other mode gives `no`; an owner step gives the speaker `no` and hands the rest to that owner. An unsettled pair gives `no` with the pair named. A frame with no row is `unclassified`, never asserted.
- `STANDING` is a const table, one row per frame family and condition, each citing its grammar section. A coverage test holds that every family of [frame families](../../meta/interpreter.md#frame-families) has a row or is listed transparent. No host widens it. K1 checks each row above against its owning page before S1 builds it; a row no page states is an open decision.

### Statement kinds

`src/interpret/kinds.ts`. `statementKind(reading)` returns one of: `requirement` (a say word), `norm` (`yol yal`, a stacked act; its own kind, decision 2), `task`, `fact`, `decision`, `wish`, `question`, `scenario`, or `other`. Each row cites the section the mapping table of `ageben-spec.md` cites for it.

### Evidence and labels

- `src/interpret/evidence.ts`: `evidenceOf(path)` gives the channel, its strength, the source, the hand number and whose channel it is (the speaker's, or a holder's when it sits under a holder seam), carried frames included.
- `src/interpret/labels.ts`: `frameLabel(frame)` gives a short English name from the frame's family and values (*if*, *reported*, *not*, *open list*). `FAMILY_TERMS` stays the learner-term table and `labels.ts` reads it. A test holds that every family has a label.

### A diff of readings

`equal.ts` gains `diffCanonical(a, b)`: for two canonical forms, the frames missing, extra and changed (family, key, values, party), under the same rules `compareCanonical` uses. `sameReadings` keeps its verdict.

### The async loop

`Host.verdict` may return a promise, and `run()` returns `Promise<TurnResult>`. `ask`, `refer`, `holds`, `handler` and `told` stay synchronous. The wizard's engine and `WizardSandbox.vue` await a turn. The log is still a function of its turns: a turn's result is awaited before the next turn is read.

### Say standing

A solver job, `sayStands(log, act)` in a new `src/interpret/solve-say.ts` (`solve.ts` is at 1,312 lines): the say words that fit the act, and the one that holds by the precedence rule, with the readings behind it. Row 6 changes so that say words from different sources on a fitting act are ranked, not left standing together. The row's text is drafted by W1 and confirmed by the user per [adding a row](../../meta/solver.md#adding-a-row).

### In force

`src/interpret/in-force.ts`. `inForce(log, pick)` lists the readings `pick` selects (standing commands, say-framed readings, any reading) that no later turn withdraws. A later turn withdraws an earlier one by the two forms of decision 3: the opposite of the same act (for an order, a later *don't*; for a grant, the opposite answer from the same source), or the same reading said again under *no longer*. *The same act* is `match()` both ways, never a local rule. W1 confirms the shapes.

### Action descriptions

One convention for what a verb needs, gives and yields, written in Ageben (decision 4): the statement kinds above where they fit, a condition hinge for needs, CAUSE for gives and a fill question for yields otherwise. `src/interpret/actions.ts` reads a description text into records (verb root, the kind each role takes, needs, gives, yields, each a reading). The pilot is the wizard's first handlers, *tell* and *see* among them, in `src/interpret/fixtures/actions-wizard.txt`.

## Implementation plan

The work runs through subagents in four phases, each one wave of units in their own worktrees ([step 9](../../meta/procedures/proposals.md#running-with-subagents)). At the end of each phase, and if the user says to stop partway, the orchestrator [consolidates this proposal](../../meta/procedures/proposals.md#consolidate) before the session ends. Each unit is briefed from earlier units' results (exported names and signatures, K1's and W1's tables), not from their reports or diffs.

Before briefing a code unit, the orchestrator checks its May-edit list with `npm run -s deps -- --importers FILE` on each file the unit edits. Before briefing L1, S1 and S2 it runs one `node scripts/reading.mjs probe` file over 5 to 10 sample sentences ([step 16](../../meta/procedures/proposals.md#running-with-subagents)) and pastes the frame keys and values into the brief.

### Phases

- **Phase 1, async loop, diff, evidence and labels, row research.** Wave: A1, E1, L1, K1. After the merge, O1. A1 edits `run.ts`, `host.ts` and `src/game/`; E1 edits `equal.ts`; L1 adds two files; K1 edits nothing; so no file is shared, and none needs another's output. The phase ends here because S1 and S2 are built from K1's tables, and any row K1 finds no page for goes to the user. **The run stops here for those decisions.**
- **Phase 2, standing, kinds, research for phase 3.** Wave: S1, S2, W1, P1. After the merge, O2. S1 edits `standing.ts` and `run.ts`; S2 adds `kinds.ts`; W1 edits nothing; P1 writes one fixture. None needs another's output: P1 uses the spec's kinds as its design names them, not S2's code. The phase ends here because phase 3 is built from W1's and P1's tables, and the solver row's text, P1's gaps and any pair decision 8 does not order go to the user. **The run stops here for those decisions.**
- **Phase 3, precedence, in force, actions.** Wave: G1, R1, F1, C1. After the merge, O3. G1 edits one grammar page; R1 edits the solver's say files and fixtures; F1 and C1 each add files; so no file is shared. R1 needs only the rule as decided, not G1's prose.
- **Phase 4, rewrite the affected plans.** Wave: N1, N2, N3, N4. Tail: V1 (audit). Then O4 and this proposal's deletion. Each unit holds its own proposal files; none reads another's.

### Units

**A1 Async loop.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [the async loop](#the-async-loop): `Host.verdict` returns `Verdict | Promise<Verdict>` in `host.ts`; `run()` in `run.ts` returns `Promise<TurnResult>` and awaits the verdict; every other host member stays synchronous. The engine's turn (`engine.ts` line 254 calls `run`) becomes async, with every caller in `src/game/` and `WizardSandbox.vue` awaiting it. Update `run.test.ts`, the game tests and the walkthroughs. Add one test with a host whose verdict resolves later, and one that two turns sent back to back are logged in order. Report the new signatures.
**May edit:** `src/interpret/run.ts`, `src/interpret/run.test.ts`, `src/interpret/host.ts`, `src/game/`, `docs/grammar/.vitepress/components/WizardSandbox.vue`.

**E1 Diff of readings.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per [a diff of readings](#a-diff-of-readings): `diffCanonical` in `equal.ts`, built on the canonical forms `canonicalReadings` already makes, so every rule of [equal readings](../../meta/interpreter.md#equal-readings) holds for the diff. Tests in `equal.test.ts`: a dropped condition, a changed say-word answer, an extra frame, a number written two ways (no diff), `yal` written and omitted (no diff), an unsettled pair in different order. Report the result type.
**May edit:** `src/interpret/equal.ts`, `src/interpret/equal.test.ts`.

**L1 Evidence and labels.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [evidence and labels](#evidence-and-labels), with the orchestrator's probe of channel, holder and hand-number frames in the brief. `evidence.ts` reads only `FramePath` and frame `values`; a channel under a holder seam is the holder's ([holder](/holder#what-the-holder-covers)). `labels.ts` gives every frame a label from its family and values. Tests beside each: a speaker's LIVE, MEMORY, REPORTED with a source and a hand number, a carried channel, a channel under a holder, no channel; a label for one frame of every family. A value the reading does not carry is a reader finding to report.
**May edit:** `src/interpret/evidence.ts`, `src/interpret/evidence.test.ts`, `src/interpret/labels.ts`, `src/interpret/labels.test.ts`.

**K1 Research: standing and kind rows.**
Agent `proposal-worker`, `model: opus`, effort `high`.
For each row of [standing](#standing) (modes and the transparent list), find the frame key and values that pick it out (`npm run class-row -- KEY …`, never a whole read of `interpreter.md`) and the grammar sentence that states what it does to the claim. Probe one sentence per row in one batched `npm run -s reading -- --file` run, with forms taken from the owning pages (`node scripts/find.mjs`). Cover the cases the table splits: a hinge's condition against its outcome for *if*, *only if*, *iff*, *because*, *although* and an aim hinge; bare *always* and *never* against the other restrictors; MAY and a sourced REPORTED against the other channels; *not yet*, *already*, *still*, *no longer*; a closed and an open universal and *no K* (decision 7). Then the same for each kind of [statement kinds](#statement-kinds), from the mapping table of `ageben-spec.md` (copied into the brief). Report two tables (row, family, key and values, anchor, quoted sentence), at most 600 words. A row no page states is reported as an open decision with options and a recommendation; propose nothing else.
**May edit:** none.

**O1 Meta note, first part** (*orchestrator*).
After the merge: in `interpreter.md`, change [the host](../../meta/interpreter.md#the-host) and [the loop](../../meta/interpreter.md#the-loop) for the async verdict, add `diffCanonical` to *Equal readings*, and add a short *Evidence and labels* section after *Matching*. In `solver.md`, change the last line of *Jobs* (the loop may now await a job through a host's verdict). Add the `browser.ts` re-exports. Copy K1's tables under [Design](#design), and its open decisions under [Open decisions](#open-decisions). Reads only those sections.
**May edit:** `docs/meta/interpreter.md`, `docs/meta/solver.md`, `src/interpret/browser.ts`, this proposal.

**S1 Standing.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [standing](#standing), from K1's table and the user's answers in the brief: the `STANDING` table with an anchor per row, `standingOf`, `commitment`, and `plain` moved out of `run.ts` (which imports it; `defaultVerdict` behaves as before). Tests in `standing.test.ts`: one case per row; stacks (a denial inside a report, a report inside a view); an unsettled pair; an `unknown` frame as `unclassified`; the coverage test over every frame family; and that `plain` agrees with the old test on the loop probe's cases in `run.test.ts`.
**May edit:** `src/interpret/standing.ts`, `src/interpret/standing.test.ts`, `src/interpret/run.ts`, `src/interpret/run.test.ts`.

**S2 Statement kinds.**
Agent `proposal-worker`, `model: opus`, effort `medium`.
Per [statement kinds](#statement-kinds), from K1's kind table: `statementKind`, a const table with an anchor per row, tests with one sentence per kind (each checked with `--check-lexicon`), a say word and a stacked act giving two kinds, and a reading that fits none giving `other`.
**May edit:** `src/interpret/kinds.ts`, `src/interpret/kinds.test.ts`.

**W1 Research: grants, withdrawal and precedence.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Read [say words](/permission-consent#say-words), [someone over the act](/permission-consent#permission), [say reach](/permission-consent#say-reach), [no longer](/already-still-yet#stage-of-change) and [holders and say words](../../meta/solver.md#holders-and-say-words), by slice. In one `node scripts/reading.mjs probe` file, probe: a grant then the opposite answer from the same source; a grant said again under *no longer* (does it parse, and which frame and link tie it to the grant); a rule's ban with a person's grant, a rule's requirement with a person's ban, two people; this-act against standing reach; a tacit (`-r`) grant against each. For each: the readings' frame keys, what `clashes` and `follows` answer today, and the grammar sentence closest to which one holds. Then draft the changed row 6 and the `sayStands` job's return shape, in the form [adding a row](../../meta/solver.md#adding-a-row) asks for. Report a table and the draft, at most 600 words. A form that does not parse or reads against decision 3 is a stop-and-alert finding.
**May edit:** none.

**P1 Pilot: action descriptions.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Write what ten of the wizard's handlers need and give (`src/game/verbs.ts`: open, give, carry, go, eat, burn, find, pay, and *tell* and *see*), each as a few Ageben sentences in the solver fixture format, per [action descriptions](#action-descriptions). Check all in one `--check-lexicon` call and read them in one `reading.mjs --file` run. Report, per part (call shape, needs, gives, yields): the form used, its frame keys, and whether a statement kind or the convention carried it; and each thing that would not go into an existing form, as a gap with the English and the nearest workaround. Invent no form.
**May edit:** `src/interpret/fixtures/actions-wizard.txt`.

**O2 Meta note, second part** (*orchestrator*).
After the merge: add *Standing* and *Statement kinds* sections to `interpreter.md` after *Matching* (the tables, the derivation, the coverage rule), and point [the default verdict](../../meta/interpreter.md#the-default-verdict) at the exported `plain`. Add the `browser.ts` re-exports and the `scripts/page-readers.ts` entries the units report. Copy W1's table and row draft and P1's findings into this proposal, the gaps under [Open decisions](#open-decisions).
**May edit:** `docs/meta/interpreter.md`, `src/interpret/browser.ts`, `scripts/page-readers.ts`, this proposal.

**G1 Precedence on the grammar page.**
Agent `proposal-worker`, `model: opus`, effort `high`.
State the rule of decisions 1 and 8 on `permission-consent.md` where the page already speaks of a rule and a person both having a say ([someone over the act](/permission-consent#permission)), in a few sentences with one example pair. Say what the listener takes to hold; never mention the solver or a host. Check examples with `node scripts/parse.mjs --check-lexicon … --at permission-consent.md#permission` in one call; run `npm run round-trip -- --check` once; self-check against the [checklist](../../meta/doc-style.md#checklist).
**May edit:** `docs/grammar/intermediate/permission-consent.md` (that section only; never Practice).

**R1 Solver: say precedence.**
Agent `proposal-worker`, `model: opus`, effort `high`.
One row, per [adding a row](../../meta/solver.md#adding-a-row), from the text the user confirmed (in the brief). Reproduction: W1's probe case of a rule's ban with a person's grant, `node scripts/reading.mjs clashes FILE` → no clash and both stand. Change row 6 in `translate-say.ts`, add `sayStands` in `solve-say.ts` with its browser entry, a fixture `solve-precedence.txt` with its golden, and tests for each pair W1 probed. A view's say words rank inside the view only.
**May edit:** `src/interpret/translate-say.ts`, `src/interpret/solve-say.ts`, `src/interpret/solve-say.test.ts`, `src/interpret/solve-browser.ts`, `src/interpret/fixtures/solve-precedence.*`, and any golden `solve-*.lp` the changed row rewrites.

**F1 In force.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [in force](#in-force), from W1's table: `inForce` and its two withdrawal forms, each tied to its target by `match()` and the link W1 names. Tests: a grant withdrawn by each form; a grant from another source not withdrawn by it; a command withdrawn by a later *don't* of the same act and not by one of a different act; a withdrawal withdrawn. A form the reader does not link is a reader finding.
**May edit:** `src/interpret/in-force.ts`, `src/interpret/in-force.test.ts`.

**C1 Action descriptions.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [action descriptions](#action-descriptions), from P1's table and the user's answers on its gaps: `readActions(log)` returning one record per described verb, reading only readings, `statementKind` and frame `content`. Tests on `actions-wizard.txt`: each of the ten verbs gives a record with the needs and gives P1 listed; a description with a part the convention does not cover is returned with that part named, never guessed.
**May edit:** `src/interpret/actions.ts`, `src/interpret/actions.test.ts`.

**O3 Meta note, third part** (*orchestrator*).
After the merge: add *In force* and *Action descriptions* to `interpreter.md`; in `solver.md`, the changed row 6, the `sayStands` job and its line in the jobs table; the `browser.ts` re-exports. In `AGENTS.md`, add *standing, statement kinds, evidence and labels, in force, action descriptions* to the `interpreter.md` row.
**May edit:** `docs/meta/interpreter.md`, `docs/meta/solver.md`, `src/interpret/browser.ts`, `AGENTS.md` (that row).

**N1 Rewrite `ageben-spec.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
Per [proposal-plans.md](../../meta/procedures/proposal-plans.md) (*The plan section*). `kind` comes from `statementKind`, and a say word and `yol yal` are two kinds shown side by side: change the Status line's 2026-11-11 clause and the *Statement kinds* bullet. T1 drops its frame lookups and imports `evidenceOf`. The tension check and the clash check call `sayStands`, and the *Cross-source tension* gap goes. T4's read-back uses `diffCanonical`. The checks on a missing or weak channel use `evidenceOf`. Update the digest's reuse line and each unit's May-edit list.
**May edit:** `ageben-spec.md` under `docs/proposals/`.

**N2 Rewrite `who-knows-what.md` and `bounded-evaluator.md`.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`who-knows-what.md`: the evidence table reads `evidenceOf`; *plain* is the exported `plain`; U2's shapes become rows checked against the *tell* and *see* action descriptions, and U4 reads them from there, not a verb list in `view-told.ts`. `bounded-evaluator.md`: the evaluator and `plan` are async where they ask a condition; its orders file is `standing-orders.ts` (`standing.ts` is taken); the orders in force and both withdrawals come from `inForce`; *Where it sits* says a condition's answer goes through the host's verdict, so hosts can differ on framed matches; conditional grants leave the Problem's list of consumers, since a grant is a statement.
**May edit:** those two files under `docs/proposals/`.

**N3 Rewrite the display plans.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`mind-map-view.md`: badge text is `frameLabel`, `badges.ts` goes from B1 and F1; setup states that shared items and answers come from the reading's fields; B1 builds the topic-stretch helper in `src/interpret/topic-stretch.ts`. `syntax-highlighting.md`: rewrite onto readings per [ideas.md](../../meta/procedures/ideas.md) (fence extents from list terms, antecedents from links, topic stretches from that helper, positions from each term's words), and fix its relative paths. `structural-search.md`: a heading is a name for a standing path; question 4 is settled by [standing](#standing). `argument-map.md`: the agreement list is `commitment`; question 5 starts from `sameReadings`.
**May edit:** those four files under `docs/proposals/`.

**N4 Rewrite the agent and store ideas.**
Agent `proposal-worker`, `model: opus`, effort `high`.
`agent-tool-permissions.md`: the verdict awaits `sayStands`; questions 3 and 7 are settled by decisions 1 and 3; the host adds no precedence of its own. `generic-ui.md`: a manifest is a set of action descriptions; question 1 is settled by decision 4. `ageben-agent.md`: the tool catalogue is the same descriptions. `knowledge-store.md`: entry types name `statementKind` and standing; tool entries are action descriptions; *hearsay is never a fact* is `commitment`; question 2 is settled by decision 3. `wizard-adventure.md`: under *Upgrades*, the familiar's standing orders and say words use `inForce` and `sayStands`; the engine is async.
**May edit:** those five files under `docs/proposals/`.

**V1 Audit** (tail of phase 4).
Agent `proposal-worker` (fresh, has seen none of N1 to N4), `model: opus`, effort `medium`.
With the [Design](#design) section in the brief, read the twelve rewritten files by heading and slice. List every place that still classifies a frame path, ranks say words, compares readings frame by frame, decides what is in force, or lists what a verb does, in its own module. Report file, line and the shared export it should name. Fix nothing.
**May edit:** none.

**O4 Close** (*orchestrator*).
Apply V1's findings when each is a few edits; a larger one goes back to its N unit. Then delete this proposal.
**May edit:** the twelve proposal files, this proposal.

### Rule digest (pasted into every brief)

> - Read `AGENTS.md` first; it routes. Never change a form or what the parser accepts. Only G1 writes grammar prose, and only the reading its brief gives.
> - Everything here reads readings: `FramePath`, frame `values`, `party`, `content`, links. Never walk the parse tree or the resolve records. A value a reading does not carry is a reader finding to report, never a local walker.
> - A table that says what a frame does is a const with a grammar anchor per row, as `PASS_THROUGH` in `host.ts`. No host widens it. A row no page states is reported as an open decision, never written.
> - Standing: empty path is asserted; `denied` flips; any other mode is not committed; an owner step hands the rest to that owner; an unsettled pair or an unrowed frame is never asserted.
> - *The same act* is `match()`; *the same reading* is `equal.ts`. Add no third comparison.
> - A solver row follows `solver.md` § Adding a row and uses only the text the brief says the user confirmed.
> - Never trust a form from memory. Check forms with `node scripts/parse.mjs --check-lexicon '<a>' '<b>' …` in one call (`--at <page>#<id>` on a stage page); see readings with `npm run -s reading -- --file <f>` in one call; solver probes in one `node scripts/reading.mjs probe` file. Use `--llm-prompt` only when a reading leaves a meaning in doubt. Re-probe only surprises.
> - Read slices: `npm run -s outline -- <file>` first, then the ranges you need; `npm run class-row -- KEY` for a classification row. Source files: about 800 lines soft, 1500 a ceiling that warns.
> - Scripted edits go in a file under `tmp/scratch/`, never inline. Never link to a file under `docs/proposals/`; name it in backticks.
> - Wave units: every Bash command starts `cd <wt> && `, every Read / Edit / Write path starts `<wt>/`.
> - Verify with `npm run verify -- --changed` at the end of the item, plus `npm test -- FILE` for each test file you changed; read only new error lines from `tmp/logs/verify-last.log`. Never run a full `verify`, `npm run build` or `npm test`. A unit that touches `src/realize/` or adds doc examples runs `npm run round-trip -- --check` once.
> - Reserved (the orchestrator's): `docs/meta/interpreter.md`, `docs/meta/solver.md`, `AGENTS.md`, `src/interpret/browser.ts`, `scripts/page-readers.ts`, `scripts/lib/test-doc-reads.json`, the round-trip ratchet, this proposal, and every file on another wave unit's list. Report each edit they need as exact text.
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

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-02.

1. **Does one source's say outrank another's?** Yes: one rule for every tool, stated on the grammar page (forbid over allow, rule over person, later over earlier within one source; the exact order is decision 8). A person hearing a rule and a grant expects one answer. Rejected: no precedence, both stand; each host its own.
2. **Is a norm said as `yol yal` the same as a say word?** No: two kinds, shown side by side. The say word carries a source and a reach the stacked act does not. This reverses the 2026-11-11 clause of `ageben-spec.md` that its IR normalizes both.
3. **What withdraws an earlier turn?** The same two forms for orders, grants and store entries: the opposite of the same act, or the reading said again under *no longer*, as decision 9 of `bounded-evaluator.md` has for orders. Whether *no longer* composes with a say word is W1's check.
4. **Which forms carry an action description?** The statement kinds of `ageben-spec.md` where they fit, a convention (a condition hinge, CAUSE, a fill question) for the rest, never a new form, after a pilot on the wizard's handlers (P1).
5. **How does a host reach solver rules?** An async verdict in the loop: one implementation of the rules, optimized later. Rejected: a TypeScript copy held equal by a test; hosts keep their own.
6. **Which standings?** A path of owner and mode steps with one derived commitment, as in [standing](#standing); a bare *always* is transparent (asserted) and a bare *never* is denied. Rejected: a flat list of names, which flattens a stack and needs a new name per case.

7. **Binders in a standing.** A closed *every K* is transparent (asserted) and *no K* is `denied`, the parallel of bare *always* and *never*; an open universal, a numbered noun and the like stay `scoped`. A learner who hears *no cat sleeps* takes it as a denial. A match that reaches one member still goes through the matcher's `infer` switch, so it is not plain either way. Rejected: every binder `scoped`.
8. **The order of the precedence rule.** First, a ban beats a permission from any source, so a person can forbid what a rule allows but not allow what it forbids. Then, where a requirement meets a ban, the rule beats the person. Then, within one source, the later beats the earlier. A tacit (`-r`) say never outranks a stated one. It is the order `agent-tool-permissions.md` gives, it fails closed, and it keeps a person's *no* effective. Rejected: source first, so a person cannot forbid what a rule allows; later beats earlier across sources. A pair W1's probes show these tests do not order comes back as an open decision.

## Open decisions
<a id="open-decisions"></a>

None open. K1, W1 and P1 add theirs here, each with options and a **Recommendation:**.
