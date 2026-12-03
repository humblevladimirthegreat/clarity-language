# Numeric prefix bodies: what a number in front of a root may hold

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`, whose surveys found the differences (D1 to D11). User decisions 2026-12-03, all recorded there under *What the second sitting decided* and *Decided after the second sitting*, none carried out: more than one digit and decimals are allowed; the group separator `the`, percent `yo`, the stacks `ruo` and `rue`, every exponent body a free number has (the bare `+eN` too) and `/th/` as any content word are allowed; `yu`, the stacks `rua` and `roe`, the `-rl`-type endings and the seven open cells are rejected.
**Related:** [numeric-derivation.md](../../grammar/advanced/numeric-derivation.md), [stacked-markers.md](../../grammar/advanced/stacked-markers.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md) (§ Numeric prefixes), [design-decisions.md](../../meta/design-decisions.md) (D-61, D-91, and the *still one digit* entry), `src/parse/word.peggy`, `src/grammar/numeric-prefixes.ts`, `src/parse/numeric-rows.test.ts`; evidence in `docs/proposals/run-state/executable-grammar-tables/m5-numeric-prefixes.md`.

## Problem

[numeric-derivation.md](../../grammar/advanced/numeric-derivation.md) teaches a numeric prefix with one digit, four endings and three markers. The word grammar takes far more, some of it with a wrong gloss and none of it taught, so a learner cannot tell what is grammar and what is an accident. The user has ruled on each case; nothing has landed.

## Sketch

One rule for the page: **the prefix takes a free number's body wherever that body gives the kind a reading.** A body with no kind reading is an open reservation row.

| Body | Ruling | Probe (2026-12-03; recheck) |
|---|---|---|
| Several digits, decimals | allow | `zragegexezuyol` → `z-33-x-speech`; `zrabayebaxezuyol` → `z-1.1-x-speech` |
| Group separator `the` | allow; the prefix inherits D-91 (a later group has three digits) | `zragethemomomoxezuyol` → `3,000`; `zragethegexezuyol` parses today and must not |
| Percent `yo` | allow: a portion of the kind (*half-truth*) | `zrageyoxezuyol` → `3yo` |
| Percentage points `yu` | reject, open | `zrageyuxezuyol` parses today |
| Stacks `ruo`, `rue` | allow: rank from the end, negative label | `zruobaxezuyol`, `zruebaxezuyol` |
| Stacks `rua`, `roe` | reject, open | `zruabaxezuyol`, `zroebaxezuyol` parse today |
| Digit with exponent, hyperbole with any sign, letters in a `_` code | allow | `zrawubayazaxaram`, `zrubawaxazulam`, `zrobawuxazulam`, `zrebawaxazulam` |
| Bare `+eN` | allow: *thousands of* a kind | `zrawagexolamal` → `+e3` |
| `-rl`-type endings | reject | `zragexezuyerl` parses today, and the gloss drops the ending |
| The seven open cells | reject; they stay open in `unassigned-reserved.md` | listed in `m5-numeric-prefixes.md` (D6) |
| `/th/` | allow as any content word on `/th/`; no row or sense of its own | `thragexezuyol` glosses with a free number's stance label today, a gloss bug |
| `/w/`, `/y/`, `bl-`, `gl-`, `x` | already taught; the page gains a `gl-` and an `x` example | `yrobaxobewom.` parses |

What lands:

- **The page** teaches the rule and the allowed bodies, with checkpoint practice for the new ones; the *still one digit* entry leaves `design-decisions.md`.
- **The word grammar** rejects what is ruled out, and each rejected body gets its reservation row and its generated `unassigned-reserved.md` entry.
- **Glosses:** a label for each allowed body (D10), with the `/th/` stance-label leak fixed.
- **Reader and solver:** the reader's word key reaches `xFamily:numeric` (D7); the solver keeps the number and `mx` in the term instead of dropping them (D8).

## Open questions

1. **`+e0`.** The user allowed the bare `+eN`, and `+e0` is one of the seven rejected cells. Options: (a) `+e0` stays rejected, the one exception; (b) it is allowed with the rest. **Recommendation: (medium)** (a): the ruling kept the seven cells, and *ones of* a kind says nothing a plain root does not.
2. **The solver's term for a numeric prefix** (D8). Options: (a) the number as an argument of the root's term; (b) a wrapping term, as a measure gets; (c) a new atom per prefix word. No basis to choose yet: it needs a read of how [solver.md](../../meta/solver.md) writes a free number on a noun.
3. **How many sittings.** The page grows by about seven body kinds. Whether they fit its present sittings or want a new one is for [restructure-sittings.md](../../meta/procedures/restructure-sittings.md) to measure.

## Not yet

Driving `word.peggy` from the rows is the idea `word-grammar-from-rows.md`. Here the grammar is edited by hand and the rows check it, as `numeric-rows.test.ts` does today.
