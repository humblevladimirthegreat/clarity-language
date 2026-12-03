# Pilot ruling leftovers: hooks, the holder, and unbuilt solver rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`; its next step, `grammar-tables-first-families.md`, keeps only work that leaves every engine's output unchanged. Everything here changes what a sentence parses as or answers. User decisions, all recorded in the pilot's file and none carried out: 2026-12-02 (its decision 3) the engine work, the matcher bugs and *engines follow the pages*; 2026-12-03 (its second sitting) the two hook rejections, the second-hook solver rule and J1.
**Related:** [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [holder.md](../../grammar/intermediate/holder.md), [solver.md](../../meta/solver.md), [interpreter.md](../../meta/interpreter.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), `src/grammar/discourse-hooks.ts`, `src/grammar/holder.ts`, `src/parse/enforce-structure.ts`, `src/interpret/translate-links.ts`; repros in `p3-rows.md`, `p4-engines.md`, `u1-unassigned.md` and `p5-gate.md` under `docs/proposals/run-state/executable-grammar-tables/`. The idea `solver-gaps.md` holds other unbuilt solver rows.

## Problem

The pilot of the grammar tables compared three pages with the engines and the user ruled on every difference. The rulings that needed no behavior change, or that tested the tables, landed in the pilot. The rest are ruled and waiting: the engines still accept forms the pages reject, and leave `noRow` where a page gives a meaning.

## Sketch

**Rejections** (each with its page sentence, and a reservation row where the form is unassigned):

- **A hook that ends its clause.** `zazozon vowurol bazozon al.` parses; `hookBeforeJoin` already rejects the same hook before a clause join. The rule becomes *a hook with nothing on its right*, at a join or at the end of the clause. A `-r` hook is exempt, since it points back.
- **A resume hook with a noun, after a join.** `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses as an extra noun, while `ur bazozon zalazun vezuvel.` is `hookResumeNoun`. The check runs after a join too. A parser bug: the page's rule already covers it.
- **J1.** `/th/`…`-n` on a join (`zazozon than vowurol.` → `th-and.named`) is rejected, as its `unassigned-reserved.md` entry says.

**Solver rows the pages already promise** (the engine gives `noRow` or leaves a part unused):

- a second discourse hook, at the front (`al el …`) and after a join;
- a later clause's hook;
- the holder over a second channel, PLAN, a sake, *although*, an attitude;
- the *or* rows inside a holder's view;
- a written act word (`yal zazozon vowurol.`).

**Matcher bugs:** the matcher compares a holder by root, and compares a discourse hook, so `al zalazun vowurol.` no longer answers `yel zalazun vowurol.`.

**Engines follow the pages:**

- a carried holder reads the same as a stated one;
- `er al` covers `al er` (`interpreter.md:229`);
- `-n` on a join-relation does not read as `(named)`;
- a logged channel value keeps the ending a question keeps;
- the realizer gains a rule for a join-relation without its partner.

Each item lands alone with its `engine-diff`, so the records it moves are read as the change.

## Open questions

1. **Before or after the position field.** `grammar-tables-first-families.md` adds a closed vocabulary of positions to the row types. Options: (a) run this after that, so the two hook rejections are row diffs and test the field; (b) run it now, with engine lines as in the pilot. **Recommendation: (high)** (a): the pilot's main finding was that six of eight rulings needed engine code for want of that field, and these two are the next test of it.
2. **Whether the solver rows belong here or in `solver-gaps.md`.** Options: (a) here, since the same sitting ruled them; (b) move them there, so one idea holds every unbuilt solver row. **Recommendation: (low)** (a). Nothing but tidiness separates the two; what would settle it is whether the user plans the solver work as one proposal.

## Not yet

The numeric prefix rulings are the idea `numeric-prefix-bodies.md`. Stale meta text and code the rulings left unreachable are in `grammar-tables-first-families.md`, since they change no output.
