# Shared interpretation: one home for what a frame or a root means to a tool

**Status:** READY, 2026-12-02. From a review of the twelve proposals in the `TODO.md` order. Decided 2026-12-02 (user), each under [Decisions](#decisions): one precedence rule for say words across sources (1); a `yol yal` norm and a say word stay two kinds (2); one pair of withdrawal forms for orders, grants and store entries (3); action descriptions use the spec's statement kinds where they fit and a convention for the rest, after a pilot (4); a host reaches the solver's rules through an async verdict in the loop, with speed tuned later (5); a standing is a path of owner and mode steps, with bare *always* asserted and *never* denied (6). Also decided 2026-12-02 (user, recommendations applied): a closed *every K* is asserted and *no K* denied (7); the order of the precedence rule (8). No open decisions. Plan `shared-interpretation.md` landed 2026-12-07 (three phases; `src/interpret/` standing, kinds, evidence, labels, in-force, actions and `diffCanonical`, the async loop, `sayStands`; [interpreter.md](../../../meta/interpreter.md) owns the result). **Decided by agent** (`shared-interpretation.md`): 2026-12-07, a lone `yul` is the kind *task* and `yul yal` a *norm* (more-turn-words.md's stacked-acts table puts `yul yal` beside `yol yal`), medium, not flagged, `90d4784ca`; 2026-12-07, only the speaker who gave an order withdraws it with a later *don't*, and only toward the same named listener, medium, not flagged, `df8531962`; 2026-12-07, in `who-knows-what.md` a REPORTED source gives `told` access when `commitment` for that source is *yes*, since its match is never plain (rewording that epic's user decision 1), high, not flagged, `c3a09833a`.

**Priority:** 2

**Related:** the interpreter's reader, matcher, host and loop ([interpreter.md](../../../meta/interpreter.md): [frame families](../../../meta/interpreter.md#frame-families), [parse or reading](../../../meta/interpreter.md#parse-or-reading), [the default verdict](../../../meta/interpreter.md#the-default-verdict), [equal readings](../../../meta/interpreter.md#equal-readings), [pass-through list](../../../meta/interpreter.md#pass-through-list), [the host](../../../meta/interpreter.md#the-host)); the solver ([solver.md](../../../meta/solver.md): [adding a row](../../../meta/solver.md#adding-a-row), [holders and say words](../../../meta/solver.md#holders-and-say-words), [jobs](../../../meta/solver.md#jobs)); code [`run.ts`](../../../../src/interpret/run.ts) (`plain`, `defaultVerdict`), [`host.ts`](../../../../src/interpret/host.ts), [`match.ts`](../../../../src/interpret/match.ts) (`FramePath`, `PathFrame`), [`equal.ts`](../../../../src/interpret/equal.ts), [`inspect-notes.ts`](../../../../src/interpret/inspect-notes.ts) (`FAMILY_TERMS`), [`translate-say.ts`](../../../../src/interpret/translate-say.ts), [`solve.ts`](../../../../src/interpret/solve.ts), the wizard's [engine](../../../../src/game/engine.ts) and [`WizardSandbox.vue`](../../../grammar/.vitepress/components/WizardSandbox.vue); grammar pages [say words](/permission-consent#say-words), [someone over the act](/permission-consent#permission), [stacked acts](/more-turn-words#stacked-acts), [no longer](/already-still-yet#stage-of-change). Proposals and ideas its plan rewrites in its last phase: `ageben-spec.md`, `who-knows-what.md`, `bounded-evaluator.md`, `mind-map-view.md`, `agent-tool-permissions.md`, `structural-search.md`, `generic-ui.md`, `syntax-highlighting.md`, `knowledge-store.md`, `wizard-adventure.md`, `argument-map.md`, `ageben-agent.md`.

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
- `STANDING` is a const table, one row per frame family and condition, each citing its grammar section. A coverage test holds that every family of [frame families](../../../meta/interpreter.md#frame-families) has a row or is listed transparent. No host widens it. Each row above is checked against its owning page before it is built; a row no page states is an open decision.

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

A solver job, `sayStands(log, act)` in a new `src/interpret/solve-say.ts` (`solve.ts` is at 1,312 lines): the say words that fit the act, and the one that holds by the precedence rule, with the readings behind it. Row 6 changes so that say words from different sources on a fitting act are ranked, not left standing together. The row's text is drafted from probes and confirmed by the user per [adding a row](../../../meta/solver.md#adding-a-row).

### In force

`src/interpret/in-force.ts`. `inForce(log, pick)` lists the readings `pick` selects (standing commands, say-framed readings, any reading) that no later turn withdraws. A later turn withdraws an earlier one by the two forms of decision 3: the opposite of the same act (for an order, a later *don't*; for a grant, the opposite answer from the same source), or the same reading said again under *no longer*. *The same act* is `match()` both ways, never a local rule. Probes confirm the shapes before it is built.

### Action descriptions

One convention for what a verb needs, gives and yields, written in Ageben (decision 4): the statement kinds above where they fit, a condition hinge for needs, CAUSE for gives and a fill question for yields otherwise. `src/interpret/actions.ts` reads a description text into records (verb root, the kind each role takes, needs, gives, yields, each a reading). The pilot is the wizard's first handlers, *tell* and *see* among them, in `src/interpret/fixtures/actions-wizard.txt`.

## Decisions
<a id="decisions"></a>

Decided by the user 2026-12-02.

1. **Does one source's say outrank another's?** Yes: one rule for every tool, stated on the grammar page (forbid over allow, rule over person, later over earlier within one source; the exact order is decision 8). A person hearing a rule and a grant expects one answer. Rejected: no precedence, both stand; each host its own.
2. **Is a norm said as `yol yal` the same as a say word?** No: two kinds, shown side by side. The say word carries a source and a reach the stacked act does not. This reverses the 2026-11-11 clause of `ageben-spec.md` that its IR normalizes both.
3. **What withdraws an earlier turn?** The same two forms for orders, grants and store entries: the opposite of the same act, or the reading said again under *no longer*, as decision 9 of `bounded-evaluator.md` has for orders. Whether *no longer* composes with a say word is checked by probe.
4. **Which forms carry an action description?** The statement kinds of `ageben-spec.md` where they fit, a convention (a condition hinge, CAUSE, a fill question) for the rest, never a new form, after a pilot on the wizard's handlers.
5. **How does a host reach solver rules?** An async verdict in the loop: one implementation of the rules, optimized later. Rejected: a TypeScript copy held equal by a test; hosts keep their own.
6. **Which standings?** A path of owner and mode steps with one derived commitment, as in [standing](#standing); a bare *always* is transparent (asserted) and a bare *never* is denied. Rejected: a flat list of names, which flattens a stack and needs a new name per case.

7. **Binders in a standing.** A closed *every K* is transparent (asserted) and *no K* is `denied`, the parallel of bare *always* and *never*; an open universal, a numbered noun and the like stay `scoped`. A learner who hears *no cat sleeps* takes it as a denial. A match that reaches one member still goes through the matcher's `infer` switch, so it is not plain either way. Rejected: every binder `scoped`.
8. **The order of the precedence rule.** First, a ban beats a permission from any source, so a person can forbid what a rule allows but not allow what it forbids. Then, where a requirement meets a ban, the rule beats the person. Then, within one source, the later beats the earlier. A tacit (`-r`) say never outranks a stated one. It is the order `agent-tool-permissions.md` gives, it fails closed, and it keeps a person's *no* effective. Rejected: source first, so a person cannot forbid what a rule allows; later beats earlier across sources. A pair the probes show these tests do not order comes back as an open decision.

## Open decisions
<a id="open-decisions"></a>

None open. The research units of its plan add theirs here, each with options and a **Recommendation:**, and the proposal moves to `draft/` until they are settled.
